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
  finalGrade?: number | null;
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

  // 2. Validação objetiva da nota
  const finalGrade =
    external.finalGrade !== undefined && external.finalGrade !== null
      ? Number(external.finalGrade)
      : null;
  const passedGradeRequirement = finalGrade === null || finalGrade >= 7.0;

  const prompt = `
Você é o avaliador acadêmico oficial da Pró-Reitoria de Ensino de Graduação da UFRPE (Universidade Federal Rural de Pernambuco), responsável pela análise técnica de equivalência e dispensa de disciplinas.

### REGRAS NORMATIVAS DA UFRPE (ESTRITAS):
1. Carga Horária OBRIGATÓRIA: Na UFRPE, a carga horária da disciplina externa DEVE SER IGUAL OU SUPERIOR (100% ou mais) à carga horária da disciplina da UFRPE. Se a carga horária externa for menor que a interna (mesmo que por poucas horas), a dispensa é AUTOMATICAMENTE INDEFERIDA/INAPTA por carga horária insuficiente, mesmo que a ementa seja 100% compatível.
2. Ementa e Conteúdo Programático: A convergência temática entre as ementas deve ser de no mínimo 80% do conteúdo essencial da UFRPE.
3. Nota mínima de aproveitamento: Deve ser igual ou superior a 7,0.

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
- Nota Obtida: ${finalGrade !== null ? finalGrade : "Não informada (considerada suficiente)"}
- Ementa da Disciplina Cursada:
"${external.syllabus}"

---

### SUA TAREFA:
1. Analise detalhadamente os tópicos cobertos pela ementa externa em relação à ementa da UFRPE.
2. Identifique os tópicos que correspondem ("topicsMatched") e tópicos essenciais da UFRPE que não foram contemplados ("topicsMissing").
3. Atribua um percentual semântico de convergência de ementa de 0 a 100 ("syllabusPercentage").
4. Elabore um parecer acadêmico formal e construtivo em língua portuguesa justificando a decisão técnica ("reasoning"). Se a carga horária for inferior à exigida (${external.workloadHours}h < ${internal.workloadHours}h), deixe explícito no parecer que, segundo as normas da UFRPE, a carga horária cursada é insuficiente, constituindo impedimento legal para a dispensa.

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
