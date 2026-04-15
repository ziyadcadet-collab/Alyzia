import { Document, Packer, Paragraph, Table, TableRow, TableCell, TextRun, WidthType, AlignmentType, BorderStyle, HeadingLevel, ShadingType, PageBreak } from "docx";
import { saveAs } from "file-saver";
import type { Papripact, PapripactWorkUnit, PapripactMeasure } from "@/hooks/usePapripact";
import { RISK_FAMILIES } from "@/data/risk-families";
import { ENTITIES, SITES } from "@/data/mock";

// ─── Helpers ────────────────────────────────────────
const cell = (text: string, opts?: { bold?: boolean; shading?: string; width?: number; alignment?: typeof AlignmentType[keyof typeof AlignmentType] }) =>
  new TableCell({
    width: opts?.width ? { size: opts.width, type: WidthType.PERCENTAGE } : undefined,
    shading: opts?.shading ? { type: ShadingType.SOLID, color: opts.shading } : undefined,
    children: [new Paragraph({ alignment: opts?.alignment, children: [new TextRun({ text, bold: opts?.bold, size: 18, font: "Calibri" })] })],
  });

const headerCell = (text: string, width?: number) => cell(text, { bold: true, shading: "1F3864", width });

const sectionTitle = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 300, after: 100 }, children: [new TextRun({ text, bold: true, color: "1F3864", font: "Calibri" })] });

// ─── Word Export ────────────────────────────────────
export async function exportPapripactWord(p: Papripact, workUnits: PapripactWorkUnit[], measures: PapripactMeasure[]) {
  const entity = ENTITIES.find((e) => e.id === p.entity_id);
  const site = SITES.find((s) => s.id === p.site_id);
  const bilanMeasures = measures.filter((m) => m.section === "bilan");
  const progMeasures = measures.filter((m) => m.section === "programme");

  // Cover page
  const coverRows = [
    ["Employeur", p.employer_name],
    ["Adresse", p.address],
    ["Activité", p.activity_description],
    ["Effectif", String(p.headcount)],
    ["Entité", entity?.code || p.entity_id],
    ["Site", site?.code || p.site_id],
    ["Année", String(p.year)],
    ["Salarié(s) désigné(s)", p.designated_person],
    ["Acteurs associés", p.actors],
  ];

  const coverTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: coverRows.map(([label, value]) =>
      new TableRow({ children: [cell(label, { bold: true, shading: "D6E4F0", width: 30 }), cell(value || "—", { width: 70 })] })
    ),
  });

  // Work Units table
  const wuHeaderRow = new TableRow({ children: [headerCell("N° UT", 15), headerCell("Nom", 30), headerCell("Métiers", 35), headerCell("Effectif", 20)] });
  const wuRows = workUnits.map((wu) =>
    new TableRow({ children: [cell(wu.unit_number), cell(wu.name), cell(wu.jobs), cell(String(wu.staff_count), { alignment: AlignmentType.CENTER })] })
  );

  const wuTable = new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [wuHeaderRow, ...wuRows],
  });

  // Measures table builder
  const buildMeasuresTable = (items: PapripactMeasure[]) => {
    const hRow = new TableRow({
      children: [
        headerCell("UT", 8), headerCell("Famille de risques", 15), headerCell("Situation dangereuse", 15),
        headerCell("Risque rés.", 7), headerCell("Type", 8), headerCell("Mesure", 15),
        headerCell("Objectifs", 10), headerCell("Resp.", 7), headerCell("Délai", 5),
        headerCell("Coût", 5), headerCell("Avancement", 5),
      ],
    });
    const rows = items.map((m) =>
      new TableRow({
        children: [
          cell(m.work_unit), cell(m.risk_family), cell(m.dangerous_situation),
          cell(m.residual_risk != null ? String(m.residual_risk) : "—", { alignment: AlignmentType.CENTER }),
          cell(m.measure_type), cell(m.measure_description), cell(m.objectives),
          cell(m.responsible), cell(m.deadline),
          cell(m.cost != null ? `${m.cost} €` : "—", { alignment: AlignmentType.RIGHT }),
          cell(m.advancement_status),
        ],
      })
    );
    if (items.length === 0) {
      rows.push(new TableRow({ children: [cell("Aucune mesure renseignée", { bold: false })] }));
    }
    return new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [hRow, ...rows] });
  };

  // Orientations
  const orientationsParagraphs = [
    sectionTitle("Orientations — Bilan"),
    new Paragraph({ children: [new TextRun({ text: p.orientations_bilan || "—", font: "Calibri", size: 20 })] }),
    sectionTitle("Orientations — Programme"),
    new Paragraph({ children: [new TextRun({ text: p.orientations_programme || "—", font: "Calibri", size: 20 })] }),
  ];

  const doc = new Document({
    sections: [{
      properties: { page: { size: { orientation: "landscape" as any } } },
      children: [
        new Paragraph({ heading: HeadingLevel.TITLE, alignment: AlignmentType.CENTER, spacing: { after: 200 }, children: [new TextRun({ text: "PAPRIPACT", bold: true, size: 36, color: "1F3864", font: "Calibri" })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 100 }, children: [new TextRun({ text: `Programme Annuel de Prévention des Risques Professionnels`, size: 22, font: "Calibri" })] }),
        new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 }, children: [new TextRun({ text: `${entity?.code || ""} — ${site?.code || ""} — ${p.year}`, size: 24, bold: true, font: "Calibri" })] }),

        sectionTitle("1. Identification de l'établissement"),
        coverTable,

        sectionTitle("2. Unités de travail"),
        wuTable,

        ...orientationsParagraphs,

        new Paragraph({ children: [new PageBreak()] }),
        sectionTitle(`3. Bilan ${p.year - 1}`),
        buildMeasuresTable(bilanMeasures),

        new Paragraph({ children: [new PageBreak()] }),
        sectionTitle(`4. Programme ${p.year}`),
        buildMeasuresTable(progMeasures),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `PAPRIPACT_${entity?.code || "export"}_${p.year}.docx`);
}

// ─── Excel Export ────────────────────────────────────
export async function exportPapripactExcel(p: Papripact, workUnits: PapripactWorkUnit[], measures: PapripactMeasure[]) {
  const ExcelJS = await import("exceljs");
  const entity = ENTITIES.find((e) => e.id === p.entity_id);
  const site = SITES.find((s) => s.id === p.site_id);

  const wb = new ExcelJS.Workbook();
  wb.creator = "ALYZIA SST";

  // ── Sheet 1: Couverture ──
  const wsCover = wb.addWorksheet("Couverture");
  wsCover.columns = [{ width: 30 }, { width: 50 }];
  wsCover.addRow(["PAPRIPACT"]).font = { size: 18, bold: true, color: { argb: "FF1F3864" } };
  wsCover.addRow([`Programme Annuel de Prévention — ${entity?.code || ""} — ${site?.code || ""} — ${p.year}`]);
  wsCover.addRow([]);
  const coverData = [
    ["Employeur", p.employer_name], ["Adresse", p.address], ["Activité", p.activity_description],
    ["Effectif", p.headcount], ["Entité", entity?.code || p.entity_id], ["Site", site?.code || p.site_id],
    ["Année", p.year], ["Salarié(s) désigné(s)", p.designated_person], ["Acteurs associés", p.actors],
    ["Orientations — Bilan", p.orientations_bilan], ["Orientations — Programme", p.orientations_programme],
  ];
  coverData.forEach(([label, value]) => {
    const row = wsCover.addRow([label, value ?? ""]);
    row.getCell(1).font = { bold: true };
    row.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFD6E4F0" } };
  });

  // ── Sheet 2: Unités de travail ──
  const wsUT = wb.addWorksheet("Unités de travail");
  wsUT.columns = [{ header: "N° UT", width: 12 }, { header: "Nom", width: 30 }, { header: "Métiers", width: 40 }, { header: "Effectif", width: 12 }];
  const utHeader = wsUT.getRow(1);
  utHeader.font = { bold: true, color: { argb: "FFFFFFFF" } };
  utHeader.eachCell((c) => { c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F3864" } }; });
  workUnits.forEach((wu) => wsUT.addRow([wu.unit_number, wu.name, wu.jobs, wu.staff_count]));

  // ── Sheet 3 & 4: Bilan & Programme ──
  const measuresHeaders = ["UT", "Famille de risques", "Situation dangereuse", "Risque résiduel", "Type", "Mesure", "Objectifs", "Responsable", "Ressources", "Délai", "Coût (€)", "Avancement", "Commentaires"];
  const measuresWidths = [10, 35, 30, 12, 15, 30, 25, 18, 18, 12, 12, 14, 25];

  const addMeasureSheet = (name: string, items: PapripactMeasure[]) => {
    const ws = wb.addWorksheet(name);
    ws.columns = measuresHeaders.map((h, i) => ({ header: h, width: measuresWidths[i] }));
    const hRow = ws.getRow(1);
    hRow.font = { bold: true, color: { argb: "FFFFFFFF" } };
    hRow.eachCell((c) => { c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1F3864" } }; });
    items.forEach((m) => {
      ws.addRow([
        m.work_unit, m.risk_family, m.dangerous_situation,
        m.residual_risk ?? "", m.measure_type, m.measure_description,
        m.objectives, m.responsible, m.resources, m.deadline,
        m.cost ?? "", m.advancement_status, m.comments,
      ]);
    });
    // Auto-filter
    ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: items.length + 1, column: measuresHeaders.length } };
  };

  addMeasureSheet(`Bilan ${p.year - 1}`, measures.filter((m) => m.section === "bilan"));
  addMeasureSheet(`Programme ${p.year}`, measures.filter((m) => m.section === "programme"));

  const buf = await wb.xlsx.writeBuffer();
  saveAs(new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }), `PAPRIPACT_${entity?.code || "export"}_${p.year}.xlsx`);
}
