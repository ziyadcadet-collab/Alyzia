
-- PAPRIPACT main document
CREATE TABLE public.papripacts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  entity_id TEXT NOT NULL,
  site_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  employer_name TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  activity_description TEXT NOT NULL DEFAULT '',
  headcount INTEGER NOT NULL DEFAULT 0,
  designated_person TEXT NOT NULL DEFAULT '',
  actors TEXT NOT NULL DEFAULT '',
  orientations_bilan TEXT NOT NULL DEFAULT '',
  orientations_programme TEXT NOT NULL DEFAULT '',
  created_by UUID NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.papripacts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users can view papripacts" ON public.papripacts FOR SELECT USING (true);
CREATE POLICY "Auth users can create papripacts" ON public.papripacts FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Creators can update own papripacts" ON public.papripacts FOR UPDATE USING (auth.uid() = created_by);
CREATE POLICY "Admins can update all papripacts" ON public.papripacts FOR UPDATE USING (has_role(auth.uid(), 'group_qse_admin'::app_role) OR has_role(auth.uid(), 'site_qse_admin'::app_role));
CREATE POLICY "Creators can delete own papripacts" ON public.papripacts FOR DELETE USING (auth.uid() = created_by);
CREATE POLICY "Admins can delete papripacts" ON public.papripacts FOR DELETE USING (has_role(auth.uid(), 'group_qse_admin'::app_role) OR has_role(auth.uid(), 'site_qse_admin'::app_role));

CREATE TRIGGER update_papripacts_updated_at BEFORE UPDATE ON public.papripacts FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- PAPRIPACT work units
CREATE TABLE public.papripact_work_units (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  papripact_id UUID NOT NULL REFERENCES public.papripacts(id) ON DELETE CASCADE,
  unit_number TEXT NOT NULL DEFAULT '',
  name TEXT NOT NULL DEFAULT '',
  jobs TEXT NOT NULL DEFAULT '',
  staff_count INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE public.papripact_work_units ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users can view work units" ON public.papripact_work_units FOR SELECT USING (true);
CREATE POLICY "Auth users can insert work units" ON public.papripact_work_units FOR INSERT WITH CHECK (true);
CREATE POLICY "Auth users can update work units" ON public.papripact_work_units FOR UPDATE USING (true);
CREATE POLICY "Auth users can delete work units" ON public.papripact_work_units FOR DELETE USING (true);

-- PAPRIPACT measures (bilan + programme)
CREATE TABLE public.papripact_measures (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  papripact_id UUID NOT NULL REFERENCES public.papripacts(id) ON DELETE CASCADE,
  section TEXT NOT NULL DEFAULT 'bilan', -- 'bilan' or 'programme'
  work_unit TEXT NOT NULL DEFAULT '',
  risk_family TEXT NOT NULL DEFAULT '',
  dangerous_situation TEXT NOT NULL DEFAULT '',
  residual_risk NUMERIC DEFAULT NULL,
  measure_type TEXT NOT NULL DEFAULT 'Organisationnel', -- Organisationnel, Technique, Humain
  measure_description TEXT NOT NULL DEFAULT '',
  objectives TEXT NOT NULL DEFAULT '',
  responsible TEXT NOT NULL DEFAULT '',
  resources TEXT NOT NULL DEFAULT '',
  deadline TEXT NOT NULL DEFAULT '',
  cost NUMERIC DEFAULT NULL,
  advancement_status TEXT NOT NULL DEFAULT 'en cours', -- en cours, suspendu, terminé, rejeté
  comments TEXT NOT NULL DEFAULT ''
);

ALTER TABLE public.papripact_measures ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users can view measures" ON public.papripact_measures FOR SELECT USING (true);
CREATE POLICY "Auth users can insert measures" ON public.papripact_measures FOR INSERT WITH CHECK (true);
CREATE POLICY "Auth users can update measures" ON public.papripact_measures FOR UPDATE USING (true);
CREATE POLICY "Auth users can delete measures" ON public.papripact_measures FOR DELETE USING (true);
