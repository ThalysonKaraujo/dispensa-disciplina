import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const courses = await db.query.internalCourses.findMany({
      with: {
        subjects: {
          where: (subjects, { eq }) => eq(subjects.isActive, true),
        },
      },
    });

    return NextResponse.json(courses);
  } catch (error: any) {
    console.error("Erro ao buscar cursos:", error);
    return NextResponse.json(
      { error: "Erro ao buscar cursos da UFRPE" },
      { status: 500 }
    );
  }
}
