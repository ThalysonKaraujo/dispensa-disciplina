import { jsPDF } from "jspdf";

export interface PdfReportParams {
  courseName: string;
  courseCode: string;
  ppcVersion: string;
  internalSubject: {
    code: string;
    name: string;
    workloadHours: number;
  };
  externalSubject: {
    name: string;
    sourceInstitution: string;
    sourceCourse: string;
    workloadHours: string;
    isApproved: boolean;
  };
  analysis: {
    verdict: "APTO" | "INAPTO";
    workloadPercentage: number;
    syllabusPercentage: number;
    passedWorkloadRequirement: boolean;
    passedSyllabusRequirement: boolean;
    passedGradeRequirement: boolean;
    topicsMatched: string[];
    topicsMissing: string[];
    reasoning: string;
  };
}

function sanitizePdfText(text: string): string {
  if (!text) return "";
  return text
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/≠/g, "!=")
    .replace(/[→➔]/g, "->")
    .replace(/[•●]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/[^\x00-\xFF]/g, "");
}

export function generateAnalysisPdf(params: PdfReportParams): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 15;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  // Cabeçalho institucional UFRPE
  doc.setFillColor(7, 30, 65); // #071E41
  doc.rect(0, 0, pageWidth, 28, "F");
  doc.setFillColor(19, 81, 180); // #1351B4
  doc.rect(0, 28, pageWidth, 2, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("UNIVERSIDADE FEDERAL RURAL DE PERNAMBUCO (UFRPE)", margin, 11);

  doc.setFontSize(14);
  doc.text("PARECER TÉCNICO DE PRÉ-VALIDAÇÃO DE DISPENSA", margin, 19);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  const nowStr = new Date().toLocaleString("pt-BR");
  doc.text(`Gerado em: ${nowStr}`, margin, 25);

  y = 38;

  // Caixa de Veredito
  const isApto = params.analysis.verdict === "APTO";
  if (isApto) {
    doc.setFillColor(236, 253, 245);
    doc.setDrawColor(5, 150, 105);
    doc.setTextColor(6, 78, 59);
  } else {
    doc.setFillColor(254, 242, 242);
    doc.setDrawColor(220, 38, 38);
    doc.setTextColor(127, 29, 29);
  }
  doc.setLineWidth(0.6);
  doc.rect(margin, y, contentWidth, 16, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("RESULTADO DA PRÉ-AVALIAÇÃO:", margin + 4, y + 6);

  doc.setFontSize(12);
  const verdictText = isApto
    ? "A SOLICITAÇÃO ESTÁ APTA PARA A DISPENSA"
    : "A SOLICITAÇÃO ESTÁ INAPTA PARA PEDIR DISPENSA";
  doc.text(verdictText, margin + 4, y + 12.5);

  y += 23;

  // Métricas (3 colunas)
  const colW = (contentWidth - 6) / 3;
  const metrics = [
    {
      label: "CARGA HORÁRIA",
      value: `${params.analysis.workloadPercentage}%`,
      status: params.analysis.passedWorkloadRequirement ? "Apto (>= 100%)" : "Inapto (< 100%)",
      ok: params.analysis.passedWorkloadRequirement,
    },
    {
      label: "EMENTA",
      value: `${params.analysis.syllabusPercentage}%`,
      status: params.analysis.passedSyllabusRequirement ? "Apto (>= 80%)" : "Inapto (< 80%)",
      ok: params.analysis.passedSyllabusRequirement,
    },
    {
      label: "SITUAÇÃO",
      value: params.analysis.passedGradeRequirement ? "Aprovado" : "Reprovado",
      status: params.analysis.passedGradeRequirement ? "Apto" : "Inapto",
      ok: params.analysis.passedGradeRequirement,
    },
  ];

  metrics.forEach((m, idx) => {
    const x = margin + idx * (colW + 3);
    doc.setFillColor(248, 248, 248);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.rect(x, y, colW, 20, "FD");

    doc.setTextColor(7, 30, 65);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.text(m.label, x + colW / 2, y + 5.5, { align: "center" });

    doc.setTextColor(m.ok ? 4 : 185, m.ok ? 120 : 28, m.ok ? 87 : 28);
    doc.setFontSize(12);
    doc.text(m.value, x + colW / 2, y + 12, { align: "center" });

    doc.setFontSize(8);
    doc.text(m.status, x + colW / 2, y + 17.5, { align: "center" });
  });

  y += 27;

  const drawSectionTitle = (title: string) => {
    ensureSpace(14);
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(19, 81, 180);
    doc.rect(margin, y, contentWidth, 7, "F");
    doc.setLineWidth(1);
    doc.line(margin, y, margin, y + 7);
    doc.setTextColor(7, 30, 65);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.text(title.toUpperCase(), margin + 3.5, y + 4.8);
    y += 10;
  };

  const drawKeyValue = (label: string, value: string) => {
    const cleanValue = sanitizePdfText(value || "Não informado");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(7, 30, 65);
    const labelText = `${label}: `;
    const labelWidth = doc.getTextWidth(labelText);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(cleanValue, contentWidth - labelWidth - 2);
    ensureSpace(lines.length * 4.5 + 2);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(7, 30, 65);
    doc.text(labelText, margin, y);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(51, 65, 85);
    doc.text(lines, margin + labelWidth, y);
    y += lines.length * 4.5 + 1.5;
  };

  // Seção 1: Disciplina a ser dispensada
  drawSectionTitle("1. Disciplina a ser dispensada (UFRPE)");
  drawKeyValue("Curso", `${params.courseName} (${params.courseCode}) - ${params.ppcVersion}`);
  drawKeyValue("Disciplina", `${params.internalSubject.code} - ${params.internalSubject.name}`);
  drawKeyValue("Carga Horária Exigida", `${params.internalSubject.workloadHours}h`);
  y += 3;

  // Seção 2: Disciplina cursada
  drawSectionTitle("2. Disciplina Cursada (Instituição de Origem)");
  drawKeyValue("Instituição", params.externalSubject.sourceInstitution || "Não informada");
  drawKeyValue("Curso de Origem", params.externalSubject.sourceCourse || "Não informado");
  drawKeyValue("Disciplina", params.externalSubject.name);
  drawKeyValue("Carga Horária Cursada", `${params.externalSubject.workloadHours}h`);
  drawKeyValue("Situação", params.externalSubject.isApproved ? "Aprovado" : "Reprovado");
  y += 3;

  // Seção 3: Conteúdos
  if (params.analysis.topicsMatched.length > 0 || params.analysis.topicsMissing.length > 0) {
    drawSectionTitle("3. Análise de Conteúdo Programático");
    if (params.analysis.topicsMatched.length > 0) {
      drawKeyValue("Conteúdos Contemplados", params.analysis.topicsMatched.join("; "));
    }
    if (params.analysis.topicsMissing.length > 0) {
      drawKeyValue("Conteúdos Faltantes", params.analysis.topicsMissing.join("; "));
    }
    y += 3;
  }

  // Seção 4: Parecer Consolidado
  drawSectionTitle("4. Parecer Consolidado da Avaliação");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(30, 41, 59);
  const cleanReasoning = sanitizePdfText(params.analysis.reasoning);
  const reasoningLines = doc.splitTextToSize(cleanReasoning, contentWidth);
  for (const line of reasoningLines) {
    ensureSpace(5);
    doc.text(line, margin, y);
    y += 4.8;
  }

  y += 6;
  ensureSpace(16);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.3);
  doc.line(margin, y, pageWidth - margin, y);
  y += 5;

  doc.setFont("helvetica", "italic");
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  const disclaimer =
    "Aviso: Este documento é uma pré-validação automatizada para auxiliar o estudante a verificar se a solicitação está apta para pedir dispensa. O deferimento oficial depende exclusivamente da análise da coordenação do curso e da PREG/UFRPE.";
  const disclaimerLines = doc.splitTextToSize(disclaimer, contentWidth);
  doc.text(disclaimerLines, margin, y);

  const safeSubjectName = params.internalSubject.name
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .toLowerCase();
  doc.save(`parecer-dispensa-${safeSubjectName || "ufrpe"}.pdf`);
}
