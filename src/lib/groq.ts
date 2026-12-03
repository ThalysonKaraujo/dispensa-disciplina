import Groq from "groq-sdk";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });

export const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export const DEFAULT_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

export interface InternalSubjectData {
  name: string;
  code?: string;
  workloadHours: number;
  syllabus: string;
}

export interface ExternalSubjectData {
  name: string;
  sourceInstitution: string;
  sourceCourse?: string;
  workloadHours: number;
  syllabus: string;
  isApproved?: boolean;
}

export interface ExemptionAnalysisResult {
  verdict: "APTO" | "INAPTO";
  workloadPercentage: number;
  syllabusPercentage: number;
  passedWorkloadRequirement: boolean;
  passedSyllabusRequirement: boolean;
  passedGradeRequirement: boolean;
  topicsMatched: string[];
  topicsMissing: string[];
  reasoning: string;
}

export async function analyzeExemptionWithAI(
  internal: InternalSubjectData,
  external: ExternalSubjectData
): Promise<ExemptionAnalysisResult> {
  if (!process.env.GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY não configurada no arquivo .env");
  }

  // 1. Cálculo objetivo da carga horária (Regra estrita UFRPE: Carga horária DEVE ser igual ou maior, >= 100%)
  const workloadPercentage = Number(
    ((external.workloadHours / internal.workloadHours) * 100).toFixed(1)
  );
  const passedWorkloadRequirement = external.workloadHours >= internal.workloadHours;

  // 2. Validação objetiva de aprovação na disciplina
  const passedGradeRequirement = external.isApproved !== false;

  const prompt = `
Você é o avaliador acadêmico de pré-análise da Pró-Reitoria de Ensino de Graduação da UFRPE (Universidade Federal Rural de Pernambuco), responsável por verificar se uma solicitação está apta para pedir dispensa de disciplinas.

### REGRAS NORMATIVAS DA UFRPE (ESTRITAS):
1. Carga Horária OBRIGATÓRIA: Na UFRPE, a carga horária da disciplina externa DEVE SER IGUAL OU SUPERIOR (100% ou mais) à carga horária da disciplina da UFRPE. Se a carga horária externa for menor que a interna (mesmo que por poucas horas), a solicitação está AUTOMATICAMENTE INAPTA para pedir dispensa por carga horária insuficiente, mesmo que a ementa seja 100% compatível.
2. Ementa e Conteúdo Programático: A convergência temática entre as ementas deve ser de no mínimo 80% do conteúdo essencial da UFRPE.
3. Situação na Disciplina: O estudante deve ter sido APROVADO na disciplina cursada (independentemente da nota/média numérica). Se tiver sido reprovado, a solicitação está inapta para pedir dispensa.

IMPORTANTE SOBRE A LINGUAGEM: Nunca afirme que a dispensa já está "deferida" ou "indeferida". Esta é uma pré-avaliação para informar se a solicitação está APTA ou INAPTA para pedir dispensa junto à UFRPE.

---

### DADOS DA DISCIPLINA INTERNA (UFRPE):
- Nome: ${internal.name} (Código: ${internal.code || "N/A"})
- Carga Horária Exigida pela UFRPE: ${internal.workloadHours}h
- Ementa Oficial UFRPE:
"${internal.syllabus}"

---

### DADOS DA DISCIPLINA CURSADA PELO ALUNO (EXTERNA):
- Nome: ${external.name}
- Instituição de Origem: ${external.sourceInstitution}
- Carga Horária Cursada: ${external.workloadHours}h (${passedWorkloadRequirement ? "ATENDE: Carga horária igual ou superior" : "NÃO ATENDE: Carga horária inferior à exigida pela UFRPE"})
- Situação na Disciplina: ${passedGradeRequirement ? "Aprovado" : "Reprovado"}
- Ementa da Disciplina Cursada:
"${external.syllabus}"

---

### SUA TAREFA:
1. Analise detalhadamente os tópicos cobertos pela ementa externa em relação à ementa da UFRPE.
2. Identifique os tópicos que correspondem ("topicsMatched") e tópicos essenciais da UFRPE que não foram contemplados ("topicsMissing").
3. Atribua um percentual semântico de convergência de ementa de 0 a 100 ("syllabusPercentage").
4. Elabore um parecer acadêmico formal e construtivo em língua portuguesa justificando se a solicitação está apta ou inapta para pedir dispensa ("reasoning"). Se a carga horária for inferior à exigida (${external.workloadHours}h < ${internal.workloadHours}h), deixe explícito no parecer que, segundo as normas da UFRPE, a carga horária cursada é insuficiente, tornando a solicitação inapta para o pedido de dispensa. Se o aluno foi reprovado, deixe explícito que a aprovação prévia na disciplina é obrigatória.

Responda ESTRITAMENTE em formato JSON com o seguinte schema:
{
  "syllabusPercentage": 85,
  "topicsMatched": ["Conceitos básicos", "Estruturas de repetição"],
  "topicsMissing": ["Recursão"],
  "reasoning": "Texto explicativo do parecer acadêmico..."
}
`;

  let rawContent = "{}";
  const modelToUse = DEFAULT_MODEL;

  try {
    const completion = await groq.chat.completions.create({
      model: modelToUse,
      messages: [
        {
          role: "system",
          content:
            "Você é um especialista em regulação acadêmica universitária. Responda exclusivamente em formato JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
    });
    rawContent = completion.choices[0]?.message?.content || "{}";
  } catch (err: any) {
    // Fallback se necessário
    if (modelToUse !== "qwen/qwen3.8-27b") {
      const fallback = await groq.chat.completions.create({
        model: "qwen/qwen3.8-27b",
        messages: [
          {
            role: "system",
            content: "Você é um avaliador acadêmico. Responda em JSON.",
          },
          { role: "user", content: prompt },
        ],
        response_format: { type: "json_object" },
        temperature: 0.1,
      });
      rawContent = fallback.choices[0]?.message?.content || "{}";
    } else {
      throw err;
    }
  }

  const parsed = JSON.parse(rawContent);

  const syllabusPercentage = Number(parsed.syllabusPercentage || 0);
  const passedSyllabusRequirement = syllabusPercentage >= 80.0;

  // Veredito final: Apto somente se cumprir os 3 critérios
  const isApto =
    passedWorkloadRequirement &&
    passedSyllabusRequirement &&
    passedGradeRequirement;

  return {
    verdict: isApto ? "APTO" : "INAPTO",
    workloadPercentage,
    syllabusPercentage,
    passedWorkloadRequirement,
    passedSyllabusRequirement,
    passedGradeRequirement,
    topicsMatched: parsed.topicsMatched || [],
    topicsMissing: parsed.topicsMissing || [],
    reasoning:
      parsed.reasoning ||
      "Análise concluída com base nos critérios de carga horária e convergência temática.",
  };
}
