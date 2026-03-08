import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel } from "docx";
import { saveAs } from "file-saver";
import { ProjectData, BudgetCategory } from "./types";

export const generateDocx = async (data: ProjectData) => {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: data.title || "Projeto Sem Título",
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Área de Atuação: ", bold: true }),
              new TextRun(data.area || "Não informada"),
            ],
            spacing: { before: 400 },
          }),

          new Paragraph({ text: "Resumo Executivo", heading: HeadingLevel.HEADING_2, spacing: { before: 400, after: 120 } }),
          ...data.executiveSummary.split('\n').map(p => new Paragraph({ text: p, spacing: { after: 120 } })),

          new Paragraph({ text: "Justificativa", heading: HeadingLevel.HEADING_2, spacing: { before: 400, after: 120 } }),
          ...data.justification.split('\n').map(p => new Paragraph({ text: p, spacing: { after: 120 } })),

          new Paragraph({ text: "Objetivo Geral", heading: HeadingLevel.HEADING_2, spacing: { before: 400, after: 120 } }),
          ...data.generalObjective.split('\n').map(p => new Paragraph({ text: p, spacing: { after: 120 } })),

          new Paragraph({ text: "Objetivos Específicos", heading: HeadingLevel.HEADING_2, spacing: { before: 400, after: 120 } }),
          ...data.specificObjectives.split('\n').map(p => new Paragraph({ text: p, spacing: { after: 120 } })),

          new Paragraph({ text: "Público Alvo", heading: HeadingLevel.HEADING_2, spacing: { before: 400 } }),
          new Paragraph({
            children: [
              new TextRun({ text: "Público Direto: ", bold: true }),
              new TextRun(data.directPublic || "N/A"),
            ],
          }),
          new Paragraph({
            children: [
              new TextRun({ text: "Público Indireto: ", bold: true }),
              new TextRun(data.indirectPublic || "N/A"),
            ],
          }),

          new Paragraph({ text: "Metas e Etapas", heading: HeadingLevel.HEADING_2, spacing: { before: 400 } }),
          ...data.goals.flatMap((goal, gIdx) => [
            new Paragraph({
              children: [
                ...(goal.title.startsWith("Meta") ? [] : [new TextRun({ text: `Meta ${gIdx + 1}: `, bold: true })]),
                new TextRun(goal.title || "Meta sem título"),
              ],
              spacing: { before: 200 },
            }),
            new Table({
              columnWidths: [4500, 2000, 1500, 2000],
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Etapa", bold: true })] })] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Período", bold: true })] })] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Qtd/Unid", bold: true })] })] }),
                    new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Aferição", bold: true })] })] }),
                  ],
                }),
                ...goal.stages.map(stage => new TableRow({
                  children: [
                    new TableCell({ children: [new Paragraph(stage.description || "-")] }),
                    new TableCell({ children: [new Paragraph(`Mês ${stage.startMonth} - ${stage.endMonth}`)] }),
                    new TableCell({ children: [new Paragraph(`${stage.quantity} ${stage.unit}`)] }),
                    new TableCell({ children: [new Paragraph(stage.verification || "-")] }),
                  ],
                })),
              ],
            }),
          ]),

          new Paragraph({ text: "Orçamento", heading: HeadingLevel.HEADING_2, spacing: { before: 400 } }),
          new Table({
            columnWidths: [3500, 1500, 1000, 1000, 1500, 1500],
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Item", bold: true })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Cat.", bold: true })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Qtd", bold: true })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Meses", bold: true })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Unit.", bold: true })] })] }),
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: "Total", bold: true })] })] }),
                ],
              }),
              ...data.budget.map(item => new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph(item.item || "-")] }),
                  new TableCell({ children: [new Paragraph(item.category)] }),
                  new TableCell({ children: [new Paragraph(item.quantity.toString())] }),
                  new TableCell({ children: [new Paragraph(item.months.toString())] }),
                  new TableCell({ children: [new Paragraph(item.unitValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))] }),
                  new TableCell({ children: [new Paragraph((item.quantity * item.months * item.unitValue).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }))] }),
                ],
              })),
              new TableRow({
                children: [
                  new TableCell({ columnSpan: 5, children: [new Paragraph({ children: [new TextRun({ text: "TOTAL GERAL", bold: true })], alignment: AlignmentType.RIGHT })] }),
                  new TableCell({ children: [new Paragraph({
                    children: [new TextRun({
                      text: data.budget.reduce((acc, item) => acc + (item.quantity * item.months * item.unitValue), 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
                      bold: true
                    })]
                  })] }),
                ],
              }),
            ],
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${data.title || 'projeto'}.docx`);
};

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
};
