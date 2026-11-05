import { db } from "./index";
import { internalCourses, internalSubjects } from "./schema";
import { eq } from "drizzle-orm";

async function main() {
  console.log("🌱 Iniciando o seed do banco de dados...");

  // 1. CARGA DE CURSOS
  console.log("Inserindo cursos da UFRPE...");
  
  const coursesToInsert = [
    { name: "Administração", code: "ADM", ppcVersion: "PPC ADMINISTRAÇÃO 2023_3" },
    { name: "Sistemas de Informação", code: "BSI", ppcVersion: "PPC BSI v.3" },
  ];

  for (const course of coursesToInsert) {
    const existing = await db
      .select()
      .from(internalCourses)
      .where(eq(internalCourses.code, course.code))
      .limit(1);

    if (existing.length === 0) {
      await db.insert(internalCourses).values(course);
      console.log(` Curso inserido: ${course.name} (${course.code})`);
    } else {
      console.log(` Curso já existe: ${course.name} (${course.code})`);
    }
  }

  // Obter IDs dos cursos
  const [admCourse] = await db
    .select()
    .from(internalCourses)
    .where(eq(internalCourses.code, "ADM"))
    .limit(1);

  const [bsiCourse] = await db
    .select()
    .from(internalCourses)
    .where(eq(internalCourses.code, "BSI"))
    .limit(1);

  if (!admCourse || !bsiCourse) {
    throw new Error("Erro ao carregar IDs dos cursos inseridos.");
  }

  // 2. DISCIPLINAS DE ADMINISTRAÇÃO (PPC: 2023_3 - 1º Período)
  console.log("Inserindo disciplinas de Administração...");
  const admSubjects = [
    {
      internalCourseId: admCourse.id,
      code: "04109",
      name: "Introdução à Administração",
      workloadHours: 60,
      syllabus:
        "Conceitos básicos e funções administrativas. O papel do Administrador. Abordagens clássicas e contemporâneas da Administração. Organizações. Configurações estruturais. Ambiente externo e interno. Cultura organizacional. Tomada de decisão administrativa. Planejamento e gestão estratégica. Ética e responsabilidade social. Empreendedorismo e plano de negócio. Administração internacional. Motivação e Liderança. Comunicação. Áreas funcionais das organizações.",
      suggestedTerm: 1,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04291",
      name: "Comunicação organizacional",
      workloadHours: 60,
      syllabus:
        "Introdução à comunicação nas organizações. Comunicação interna. Comunicação Interpessoal. Comunicação oral, escrita e não verbal. Redação de documentos organizacionais. Planos de comunicação. Comunicação Institucional.",
      suggestedTerm: 1,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04106",
      name: "Introdução à Economia",
      workloadHours: 60,
      syllabus:
        "Micro e Macroeconomia aplicadas. Evolução dos Sistemas Econômicos e medidas das atividades econômicas. Teoria Monetária. Crédito e sistema financeiro. A inflação. O comércio internacional. Preços e mercados. Produção e custos. Noções de Desenvolvimento e sub-desenvolvimento.",
      suggestedTerm: 1,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04122",
      name: "Matemática financeira",
      workloadHours: 60,
      syllabus:
        "O curso apresenta conceitos e aplicações relevantes a respeito da matemática financeira, campo de estudo que se utiliza de uma série de conceitos matemáticos para voltar-se à análise de dados financeiros em geral. Dessa forma, os problemas em análise direcionam-se principalmente a questões que tratam do valor do dinheiro no tempo, especialmente juros e inflação, bem como seus desdobramentos sobre aspectos relativos a empréstimos, investimentos e avaliação de projetos. Nesse sentido, o curso aborda conceitos e práticas de juros simples e compostos, séries de capital, valor presente, taxa de retorno e sistemas de amortização.",
      suggestedTerm: 1,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04248",
      name: "Tópicos de pesquisa em administração I",
      workloadHours: 60,
      syllabus:
        "Tipos e especificidades do Trabalho de Conclusão de Curso em Administração. Contextualização de temas de pesquisa em Administração. Bases de dados de pesquisa em Administração. Métodos de pesquisa em Administração. Sistematização da pesquisa em Administração. Normas da ABNT.",
      suggestedTerm: 1,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
  ];

  // 3. DISCIPLINAS DE SISTEMAS DE INFORMAÇÃO (PPC: v.3 - 1º Período)
  console.log("Inserindo disciplinas de Sistemas de Informação...");
  const bsiSubjects = [
    {
      internalCourseId: bsiCourse.id,
      code: "0-1",
      name: "Projeto Interdisciplinar para Sistemas de Informação I",
      workloadHours: 60,
      syllabus:
        "Nesta disciplina, espera-se que o aluno desenvolva o pensamento computacional e aprenda a criar sistemas computacionais. Os projetos deverão ser individuais, permitindo que os alunos adquiram o conhecimento inicial em técnicas de programação e robótica. Temas como psicologia, ética, filosofia, sociologia e sustentabilidade devem ser abordados ao longo da disciplina. Esta disciplina também deve contribuir para a leitura e escrita de textos técnicos e científicos.",
      suggestedTerm: 1,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "0-2",
      name: "Fundamentos Matemáticos para Sistemas de Informação I",
      workloadHours: 60,
      syllabus:
        "O objetivo dessa disciplina é fornecer os conceitos fundamentais de matemática para desenvolvimento da capacidade de abstração, de raciocínio lógico e de modelagem. Para isso, serão abordados fundamentos de Lógica e métodos de provas, conjuntos, relações e funções e matrizes. Serão apresentadas técnicas de modelagem matemática em aplicações do mundo real.",
      suggestedTerm: 1,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "0-3",
      name: "Princípios de Programação",
      workloadHours: 60,
      syllabus:
        "O objetivo desta disciplina é fornecer ao estudante uma introdução à lógica de programação e às principais estruturas necessárias para resolver problemas. Isso será alcançado através do uso de ambientes que permitam o desenvolvimento com linguagens de programação textual ou visual. Os conceitos básicos abordados serão: variáveis, operadores e expressões, estruturas de controle e repetição. Estruturas de dados. Modularização do código com o uso de subprogramas: funções, procedimentos. Uso de recursão. Utilização de paradigmas de programação de vanguarda.",
      suggestedTerm: 1,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "0-4",
      name: "Sustentabilidade em Sistemas de Informação",
      workloadHours: 60,
      syllabus:
        "Impacto econômico, social e ambiental de novas tecnologias. TI Verde. Legislação de Software e Propriedade Intelectual. Software Livre e Cidadania. Ética e filosofia na computação e inteligência artificial.",
      suggestedTerm: 1,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "0-5",
      name: "Introdução à Administração",
      workloadHours: 60,
      syllabus:
        "Conceitos básicos e funções administrativas. O papel do Administrador. Abordagens clássicas e contemporâneas da Administração. Organizações. Configurações estruturais. Ambiente externo e interno. Cultura organizacional. Tomada de decisão administrativa. Planejamento e gestão estratégica. Ética e responsabilidade social. Empreendedorismo e plano de negócio. Administração internacional. Motivação e Liderança. Comunicação. Áreas funcionais das organizações.",
      suggestedTerm: 1,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
  ];

  const allSubjects = [...admSubjects, ...bsiSubjects];

  for (const subject of allSubjects) {
    const existing = await db
      .select()
      .from(internalSubjects)
      .where(eq(internalSubjects.code, subject.code))
      .limit(1);

    const existsForCourse = existing.find(
      (s) => s.internalCourseId === subject.internalCourseId && s.subjectVersion === subject.subjectVersion
    );

    if (!existsForCourse) {
      await db.insert(internalSubjects).values(subject);
      console.log(` Disciplina inserida: ${subject.name} (${subject.code})`);
    } else {
      console.log(` Disciplina já existe: ${subject.name} (${subject.code})`);
    }
  }

  console.log("✅ Seed concluído com sucesso!");
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Erro durante o seed:", err);
  process.exit(1);
});
