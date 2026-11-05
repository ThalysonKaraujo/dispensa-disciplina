import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  students,
  exemptionRequests,
  submittedExternalSubjects,
} from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      student,
      internalCourseId,
      internalSubjectId,
      externalSubject,
      analysis,
    } = body;

    if (!student || !internalSubjectId || !externalSubject || !analysis) {
      return NextResponse.json(
        { error: "Dados incompletos para salvar o requerimento." },
        { status: 400 }
      );
    }

    // 1. Obter ou criar o estudante
    const enrollment =
      student.enrollmentNumber ||
      `ALU-${Date.now().toString().slice(-6)}`;

    let [studentRecord] = await db
      .select()
      .from(students)
      .where(eq(students.enrollmentNumber, enrollment))
      .limit(1);

    if (!studentRecord) {
      const [newStudent] = await db
        .insert(students)
        .values({
          enrollmentNumber: enrollment,
          name: student.name || "Estudante UFRPE",
          internalCourseId: Number(internalCourseId) || 1,
          cpf: student.cpf,
          phone: student.phone,
          email: student.email,
        })
        .returning();
      studentRecord = newStudent;
    }

    // 2. Criar a solicitação de dispensa (exemption_request)
    const [requestRecord] = await db
      .insert(exemptionRequests)
      .values({
        studentId: studentRecord.id,
        internalSubjectId: Number(internalSubjectId),
        status: analysis.verdict === "APTO" ? "PENDING" : "UNDER_REVIEW",
        compatibilityPercentage: analysis.syllabusPercentage?.toString(),
        aiVerdict: analysis.verdict,
        aiReasoning: analysis.reasoning,
        topicsMatched: analysis.topicsMatched,
        topicsMissing: analysis.topicsMissing,
        analysisDate: new Date(),
      })
      .returning();

    // 3. Salvar o snapshot da disciplina externa
    const [externalRecord] = await db
      .insert(submittedExternalSubjects)
      .values({
        exemptionRequestId: requestRecord.id,
        sourceInstitution: externalSubject.sourceInstitution || "Instituição Externa",
        sourceCourse: externalSubject.sourceCourse || "Curso Externo",
        isInstitutionMecRecognized: true,
        subjectName: externalSubject.name,
        workloadHours: Number(externalSubject.workloadHours),
        syllabus: externalSubject.syllabus,
        finalGrade: externalSubject.finalGrade ? externalSubject.finalGrade.toString() : null,
        completionTerm: externalSubject.completionTerm || "2023.2",
      })
      .returning();

    return NextResponse.json({
      success: true,
      requestId: requestRecord.id,
      studentId: studentRecord.id,
      externalSubjectId: externalRecord.id,
    });
  } catch (error: any) {
    console.error("Erro ao salvar requerimento:", error);
    return NextResponse.json(
      { error: error.message || "Erro ao persistir requerimento." },
      { status: 500 }
    );
  }
}
