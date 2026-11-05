import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { internalSubjects } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { analyzeExemptionWithAI } from "@/lib/groq";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { internalSubjectId, externalSubject } = body;

    if (!internalSubjectId || !externalSubject) {
      return NextResponse.json(
        { error: "internalSubjectId e externalSubject são obrigatórios." },
        { status: 400 }
      );
    }

    if (!externalSubject.name || !externalSubject.workloadHours || !externalSubject.syllabus) {
      return NextResponse.json(
        { error: "Dados da disciplina externa incompletos (nome, CH e ementa são obrigatórios)." },
        { status: 400 }
      );
    }

    // Buscar a disciplina da UFRPE no banco
    const [internal] = await db
      .select()
      .from(internalSubjects)
      .where(eq(internalSubjects.id, Number(internalSubjectId)))
      .limit(1);

    if (!internal) {
      return NextResponse.json(
        { error: "Disciplina da UFRPE não encontrada." },
        { status: 404 }
      );
    }

    // Executar a análise com Groq Llama/GPT-OSS
    const analysis = await analyzeExemptionWithAI(
      {
        name: internal.name,
        code: internal.code,
        workloadHours: internal.workloadHours,
        syllabus: internal.syllabus,
      },
      {
        name: externalSubject.name,
        sourceInstitution: externalSubject.sourceInstitution || "Instituição Externa",
        sourceCourse: externalSubject.sourceCourse,
        workloadHours: Number(externalSubject.workloadHours),
        syllabus: externalSubject.syllabus,
        finalGrade: externalSubject.finalGrade ? Number(externalSubject.finalGrade) : null,
      }
    );

    return NextResponse.json({
      internalSubject: {
        id: internal.id,
        name: internal.name,
        code: internal.code,
        workloadHours: internal.workloadHours,
        syllabus: internal.syllabus,
      },
      externalSubject,
      analysis,
    });
  } catch (error: any) {
    console.error("Erro na rota de análise:", error);
    return NextResponse.json(
      { error: error.message || "Erro interno ao processar a análise." },
      { status: 500 }
    );
  }
}
