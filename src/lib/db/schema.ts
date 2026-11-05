import {
  pgTable,
  bigserial,
  varchar,
  text,
  integer,
  decimal,
  boolean,
  timestamp,
  jsonb,
  unique,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ==========================================
// 1. INTERNAL CONTEXT (Sua Instituição / PPCs)
// ==========================================

export const internalCourses = pgTable("internal_course", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 50 }).unique(),
  ppcVersion: varchar("ppc_version", { length: 50 }).notNull(),
});

export const internalSubjects = pgTable(
  "internal_subject",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    internalCourseId: bigserial("internal_course_id", { mode: "number" })
      .notNull()
      .references(() => internalCourses.id),
    code: varchar("code", { length: 50 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    workloadHours: integer("workload_hours").notNull(),
    syllabus: text("syllabus").notNull(),
    suggestedTerm: integer("suggested_term"),
    isMandatory: boolean("is_mandatory").default(true),
    subjectVersion: varchar("subject_version", { length: 50 }).notNull(),
    isActive: boolean("is_active").default(true),
  },
  (table) => [
    unique("uq_course_code_version").on(
      table.internalCourseId,
      table.code,
      table.subjectVersion
    ),
  ]
);

export const students = pgTable("student", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  enrollmentNumber: varchar("enrollment_number", { length: 50 }).unique().notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  internalCourseId: bigserial("internal_course_id", { mode: "number" })
    .notNull()
    .references(() => internalCourses.id),
  cpf: varchar("cpf", { length: 20 }),
  phone: varchar("phone", { length: 50 }),
  email: varchar("email", { length: 255 }),
});

// ==========================================
// 2. EXEMPTION REQUEST (Core da solicitação)
// ==========================================

export const exemptionRequests = pgTable("exemption_request", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  studentId: bigserial("student_id", { mode: "number" })
    .notNull()
    .references(() => students.id),
  internalSubjectId: bigserial("internal_subject_id", { mode: "number" })
    .notNull()
    .references(() => internalSubjects.id),
  
  status: varchar("status", { length: 50 }).default("UNDER_REVIEW"), // PENDING, APPROVED, REJECTED, UNDER_REVIEW
  compatibilityPercentage: decimal("compatibility_percentage", { precision: 5, scale: 2 }),
  coordinatorFeedback: text("coordinator_feedback"),

  // Metadados da análise da IA
  aiVerdict: varchar("ai_verdict", { length: 50 }), // 'APTO', 'INAPTO'
  aiReasoning: text("ai_reasoning"),
  topicsMatched: jsonb("topics_matched").$type<string[]>(),
  topicsMissing: jsonb("topics_missing").$type<string[]>(),

  requestDate: timestamp("request_date").defaultNow(),
  analysisDate: timestamp("analysis_date"),
});

// Dados desnormalizados que o aluno preencheu no formulário (Snapshot)
export const submittedExternalSubjects = pgTable("submitted_external_subject", {
  id: bigserial("id", { mode: "number" }).primaryKey(),
  exemptionRequestId: bigserial("exemption_request_id", { mode: "number" })
    .notNull()
    .references(() => exemptionRequests.id),
  
  // Dados da Instituição/Curso de origem
  sourceInstitution: varchar("source_institution", { length: 255 }).notNull(),
  sourceCourse: varchar("source_course", { length: 255 }).notNull(),
  isInstitutionMecRecognized: boolean("is_institution_mec_recognized"),
  
  // Dados da Disciplina externa
  subjectName: varchar("subject_name", { length: 255 }).notNull(),
  workloadHours: integer("workload_hours").notNull(),
  syllabus: text("syllabus").notNull(),
  finalGrade: decimal("final_grade", { precision: 5, scale: 2 }),
  completionTerm: varchar("completion_term", { length: 20 }),
});

// ==========================================
// RELATIONS
// ==========================================

export const internalCoursesRelations = relations(internalCourses, ({ many }) => ({
  subjects: many(internalSubjects),
  students: many(students),
}));

export const internalSubjectsRelations = relations(internalSubjects, ({ one, many }) => ({
  course: one(internalCourses, {
    fields: [internalSubjects.internalCourseId],
    references: [internalCourses.id],
  }),
  exemptionRequests: many(exemptionRequests),
}));

export const studentsRelations = relations(students, ({ one, many }) => ({
  course: one(internalCourses, {
    fields: [students.internalCourseId],
    references: [internalCourses.id],
  }),
  exemptionRequests: many(exemptionRequests),
}));

export const exemptionRequestsRelations = relations(exemptionRequests, ({ one, many }) => ({
  student: one(students, {
    fields: [exemptionRequests.studentId],
    references: [students.id],
  }),
  internalSubject: one(internalSubjects, {
    fields: [exemptionRequests.internalSubjectId],
    references: [internalSubjects.id],
  }),
  submittedExternalSubjects: many(submittedExternalSubjects),
}));

export const submittedExternalSubjectsRelations = relations(
  submittedExternalSubjects,
  ({ one }) => ({
    exemptionRequest: one(exemptionRequests, {
      fields: [submittedExternalSubjects.exemptionRequestId],
      references: [exemptionRequests.id],
    }),
  })
);
