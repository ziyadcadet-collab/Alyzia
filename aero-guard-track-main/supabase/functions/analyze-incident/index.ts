import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { incident } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const systemPrompt = `Tu es un expert en sécurité au travail (SST) spécialisé dans l'assistance aéroportuaire.
Tu analyses les accidents du travail selon la méthodologie suivante :
1. Chronologie des faits (timeline)
2. Faits établis vs hypothèses
3. Analyse Ishikawa 5M (Matériel, Humain, Méthode, Environnement, Management)
4. 5 Pourquoi (arbre des causes)
5. Recommandations STOP (Substitution, Technique, Organisationnel, EPI/Formation)

Tu dois retourner une analyse structurée en JSON via l'outil fourni.`;

    const userPrompt = `Analyse cet accident du travail :
- Type : ${incident.type}
- Date : ${incident.date}
- Lieu : ${incident.location}
- Site : ${incident.site_name || ""}
- Entité : ${incident.entity_name || ""}
- Activité : ${incident.activity_name || ""}
- Description : ${incident.description}
- Blessure : ${incident.injury_type || "Non renseignée"}
- Arrêt de travail : ${incident.stop_work ? "Oui, " + incident.days_lost + " jours" : "Non"}
- Intérimaire : ${incident.temp_worker ? "Oui" : "Non"}

Génère une analyse complète.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        tools: [
          {
            type: "function",
            function: {
              name: "submit_analysis",
              description: "Submit the structured AT analysis",
              parameters: {
                type: "object",
                properties: {
                  chronology: {
                    type: "string",
                    description: "Récit chronologique de l'accident"
                  },
                  facts: {
                    type: "array",
                    items: { type: "string" },
                    description: "Liste des faits établis"
                  },
                  assumptions: {
                    type: "array",
                    items: { type: "string" },
                    description: "Hypothèses à vérifier"
                  },
                  ishikawa_material: { type: "string", description: "Causes matérielles" },
                  ishikawa_human: { type: "string", description: "Causes humaines" },
                  ishikawa_method: { type: "string", description: "Causes méthodologiques" },
                  ishikawa_environment: { type: "string", description: "Causes environnementales" },
                  ishikawa_management: { type: "string", description: "Causes managériales" },
                  five_whys: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        why: { type: "string" },
                        answer: { type: "string" }
                      },
                      required: ["why", "answer"]
                    },
                    description: "Les 5 Pourquoi"
                  },
                  stop_recommendations: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        action: { type: "string" },
                        stop_level: { type: "string", enum: ["substitution", "technical", "organizational", "ppe_training"] },
                        priority: { type: "string", enum: ["critical", "high", "medium", "low"] }
                      },
                      required: ["action", "stop_level", "priority"]
                    },
                    description: "Recommandations selon hiérarchie STOP"
                  }
                },
                required: ["chronology", "facts", "assumptions", "ishikawa_material", "ishikawa_human", "ishikawa_method", "ishikawa_environment", "ishikawa_management", "five_whys", "stop_recommendations"]
              }
            }
          }
        ],
        tool_choice: { type: "function", function: { name: "submit_analysis" } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Limite de requêtes atteinte, réessayez dans quelques instants." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Crédits IA épuisés, veuillez recharger votre compte." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "Erreur du service IA" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];
    
    if (!toolCall) {
      return new Response(JSON.stringify({ error: "L'IA n'a pas retourné d'analyse structurée" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const analysis = JSON.parse(toolCall.function.arguments);

    return new Response(JSON.stringify({ analysis }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("analyze-incident error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Erreur inconnue" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
