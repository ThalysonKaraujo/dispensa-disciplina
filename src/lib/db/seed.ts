import { db } from "./index";
import { internalCourses, internalSubjects } from "./schema";
import { and, eq } from "drizzle-orm";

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

  // 2. DISCIPLINAS DE ADMINISTRAÇÃO (PPC: 2023_3 - Obrigatórias 1º ao 8º Período + Optativas, exceto TCC e Estágio)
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
    {
      internalCourseId: admCourse.id,
      code: "04166",
      name: "Teoria Geral da Administração",
      workloadHours: 60,
      syllabus:
        "Conceitos básicos sobre Administração e o trabalho dos administradores. A evolução do pensamento em Administração. Ambiente, cultura corporativa e valores éticos. Análise de problemas e a tomada de decisão gerencial. Conflito, poder e política nas organizações. Práticas contemporâneas e novos paradigmas da Administração.",
      suggestedTerm: 2,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04222",
      name: "Introdução aos Sistemas de Informação",
      workloadHours: 60,
      syllabus:
        "Fundamentos e classificação dos sistemas de informação - por que as empresas precisam de SI? os papéis fundamentais dos SI e os tipos de SI. Os sistemas de informação para operações das empresas e o comércio eletrônico. Sistema de Informação Gerencial (SIG) e Sistema de Informação de Apoio às Decisões (SAD). Sistemas de Informações para Vantagem Competitiva. Metodologia para Desenvolvimento e Manutenção de Sistemas de Informações.",
      suggestedTerm: 2,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "05324",
      name: "Psicologia Organizacional",
      workloadHours: 60,
      syllabus:
        "Exame das vertentes psicológicas e dos processos psicológicos relacionados com o desempenho humano nas atividades administrativas. O indivíduo e a organização. Estudo das relações interpessoais e intergrupais. Comunicação e desenvolvimento organizacional. Aplicação de Teorias e Modelos conceituais aos problemas atuais na Administração. Variáveis organizacionais: organização/ambiente; grupo/grupo; indivíduo/organização. Sofrimento psíquico e adoecimento mental no trabalho.",
      suggestedTerm: 2,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "06275",
      name: "Estatística Básica",
      workloadHours: 60,
      syllabus:
        "Estatística Descritiva. Probabilidade. Distribuições Probabilísticas. Inferência Estatística. Modelos Lineares.",
      suggestedTerm: 2,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04405",
      name: "Sociologia das Organizações",
      workloadHours: 60,
      syllabus:
        "As organizações são analisadas como: máquinas, organismos, cérebros, sistemas políticos, sistema de reprodução e de mudança social, política e econômica, instrumento de dominação, elo de cadeias organizacionais.",
      suggestedTerm: 3,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04210",
      name: "Comportamento Organizacional",
      workloadHours: 60,
      syllabus:
        "Motivação. Liderança. Equipes de Trabalho. Comportamento individual e em grupo. Comunicação. Poder e política. Conflito e negociação. Cultura organizacional. Mudança Organizacional.",
      suggestedTerm: 3,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04205",
      name: "Economia de Empresas",
      workloadHours: 60,
      syllabus:
        "A visão ortodoxa da empresa: a empresa como uma Função de Produção. A Visão Moderna da Empresa: Custos de Transação, Problema de Agência, Recursos e Capacitações. Tópicos complementares; Concentração Industrial e Economias de Escala e de Escopo. Teoria dos jogos como instrumento de análise do comportamento da empresa.",
      suggestedTerm: 3,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04206",
      name: "Introdução à Contabilidade",
      workloadHours: 60,
      syllabus:
        "A Contabilidade e o contador. Princípios fundamentais de Contabilidade como norteadores da ação. Relatórios contábeis e introdução ao Balanço Patrimonial. Grupos de contas. Apuração de resultado de forma algébrica. Contabilidade por balanços sucessivos. Escrituração contábil (razonete/razão). Balancete de verificação e apuração contábil do resultado. Livros contábeis e ciclo contábil.",
      suggestedTerm: 3,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04704",
      name: "Instituições de Direito",
      workloadHours: 60,
      syllabus:
        "Visão panorâmica da Constituição Federal e a legislação específica. Noções de Direito Empresarial. Noções de Direito Tributário. Noções de Direito do Consumidor.",
      suggestedTerm: 4,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04207",
      name: "Gestão de Pessoas I",
      workloadHours: 60,
      syllabus:
        "Evolução da área de Recursos Humanos e Gestão de Pessoas nas Organizações. Formulação de Políticas Públicas e Estratégias de Recursos Humanos. Mercado de Trabalho. A postura do Gestor de Pessoas. O processo de Recrutamento de Pessoas. O Processo de Seleção de Pessoal. Administração de Cargos, Carreiras e Remuneração. Relações Trabalhistas.",
      suggestedTerm: 4,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04214",
      name: "Marketing I",
      workloadHours: 60,
      syllabus:
        "Conceitos, escopo, tendências e tarefas fundamentais de marketing. Planejamento estratégico em marketing. Sistema de Informações em Marketing (SIM). Análise do ambiente de marketing. Pesquisa de marketing. Comportamento do consumidor. Segmentação de mercado. Gestão de marcas. Análise da concorrência",
      suggestedTerm: 4,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04209",
      name: "Análise de Balanços",
      workloadHours: 60,
      syllabus:
        "Conceitos, objetivos, finalidades. Estrutura das demonstrações. Análise por meio de indicadores econômico-financeiros. Análise horizontal e vertical. Análise dos índices de prazos médios, índices padrão, alavancagem financeira e operacional. Estudos das necessidades líquidas de capital de giro.",
      suggestedTerm: 4,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04590",
      name: "Ética Profissional A",
      workloadHours: 60,
      syllabus:
        "Capacitar o discente a compreender as diversas abordagens filosóficas sobre a Ética e sua aplicação na vida cotidiana e profissional. Erigir conhecimento crítico sobre a Teoria dos Valores e aplicação do agir ético. Construir visão de mundo abrangente sobre a relação entre Sociedade e Ética na história do Ocidente. Capacitar o discente a conhecer com acuidade o Código de Ética de sua profissão.",
      suggestedTerm: 5,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04237",
      name: "Gestão de Pessoas II",
      workloadHours: 60,
      syllabus:
        "Educação Corporativa, Treinamento e Desenvolvimento de Pessoas. Avaliação de Desempenho e Performance. Qualidade de Vida no Trabalho. Segurança e Relações Trabalhistas. Responsabilidade Social Corporativa. Peculiaridades da Gestão de Pessoas em Pequenas Empresas. Tendências e desafios da Área de Gestão de Pessoas.",
      suggestedTerm: 5,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04218",
      name: "Marketing II",
      workloadHours: 60,
      syllabus:
        "Estratégias de Marketing (produto, preço, praça e promoção). Marketing de serviços. Marketing internacional. Marketing de relacionamento. Marketing digital. Marketing interno. Marketing ecológico. Marketing social.",
      suggestedTerm: 5,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04213",
      name: "Análise de Custos",
      workloadHours: 60,
      syllabus:
        "Terminologias da contabilidade de custos. Classificação dos custos. Sistemas de custos. Custos de oportunidade. Custos-alvo. Custos conjuntos. Métodos de avaliação de estoques. Análise das relações custo/volume/lucro.",
      suggestedTerm: 5,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04215",
      name: "Gestão Administrativa da Produção",
      workloadHours: 60,
      syllabus:
        "Sistemas de produção. Planejamento da capacidade de produção. Localização das instalações. Arranjo físico. Projeto do produto e do processo. Medição do trabalho. Gerenciamento de projetos. Técnicas avançadas de administração da produção. Programação e controle da produção.",
      suggestedTerm: 6,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04212",
      name: "Administração Pública",
      workloadHours: 60,
      syllabus:
        "Conceito de Estado e suas principais vertentes. Formas de Estado: totalitário, autoritário, burocrático-autoritário, socialista, capitalista, dentre outros. Estado provedor, Keynesiano, Estado liberal, Estado de Bem-Estar-Social (WS). Conceitos e modelos de políticas públicas. Burocracia e organizações públicas. Modelos de gestão pública. Gestão e políticas públicas.",
      suggestedTerm: 6,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04216",
      name: "Gestão Ambiental e Responsabilidade Social",
      workloadHours: 60,
      syllabus:
        "Desenvolvimento Sustentável. Gestão Ambiental Empresarial. Aspectos e Impactos Ambientais. Sistemas de Gestão Ambiental. A repercussão das questões ambientais e sociais na organização. Gerenciamento Social. Indicadores de responsabilidade Social. Marketing Social e Ecológico. Normas de Gestão Ambiental e Responsabilidade Social.",
      suggestedTerm: 6,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04163",
      name: "Administração Financeira",
      workloadHours: 60,
      syllabus:
        "Introdução à administração financeira. Administração do ativo e passivo circulantes. Administração de capital de giro. Estrutura de capital. Estudo da alavancagem operacional e financeira. Estudo de políticas: dividendo, financiamento e investimento.",
      suggestedTerm: 6,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04211",
      name: "Administração de Materiais",
      workloadHours: 60,
      syllabus:
        "Gestão de estoques e patrimônio. Classificação e especificação de materiais. Sistemas básicos de estocagem, transporte, movimentação e manuseio de materiais. Compras: procedimentos, determinação do lote econômico, seleção de fornecedores. Previsão e atendimento de demanda.",
      suggestedTerm: 7,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04219",
      name: "Administração Estratégica",
      workloadHours: 60,
      syllabus:
        "Introdução à Administração Estratégica: histórico e conceitos. As escolas do processo de formação de estratégia. Modelos de planejamento estratégico e Modelagem de negócios. Competitividade e inovação. Ambiente externo (geral, industrial e concorrência). Ambiente interno (recursos, capacidades e competências). Construção de cenários. Objetivos estratégicos. Níveis da estratégia: internacional, corporativa, genérica e funcional. Implementação: indicadores de desempenho e controle. Liderança Estratégica e Cultura Organizacional. Elaboração de Plano Estratégico.",
      suggestedTerm: 7,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04234",
      name: "Gestão de Micro e Pequenas Empresas",
      workloadHours: 60,
      syllabus:
        "Conceitos básicos e importância das MPE. Características das MPE. Aspectos legais e tributários. O processo de abertura e gestão das MPE’s.",
      suggestedTerm: 7,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04204",
      name: "Processo Decisório",
      workloadHours: 60,
      syllabus:
        "Processo de tomada de decisão nas organizações. Modelo de decisão baseado na teoria comportamental da empresa: modelo de decisão do “homo-economicus” (otimização) e do homem administrativo (satisfatoriedade). Tipos de problemas e níveis de decisão. Etapas do processo de formulação e análise de problemas. Técnicas heurísticas de tomada de decisão. Árvore de decisão. Sistemas de Apoio a Decisão (SAD). Tomada de decisão em grupo – gestão, vantagens, problemas potenciais e negociação.",
      suggestedTerm: 7,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04217",
      name: "Gestão da Cadeia de Suprimento",
      workloadHours: 60,
      syllabus:
        "Logística empresarial. Cadeia de suprimentos. Estratégia e planejamento. Sistemas, instrumentos de controle e avaliação. Serviço ao cliente. O produto logístico. Processamento do pedido e sistemas de informação. Estratégia do transporte, fundamentos e decisões. Estratégia e gerenciamento de estoques. Compras e a programação de suprimentos. Sistema de estocagem e manuseios. Estratégia de localização. Organização e controle de suprimentos/Logística empresarial.",
      suggestedTerm: 8,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04245",
      name: "Elaboração e Gestão de Projetos em Administração",
      workloadHours: 60,
      syllabus:
        "Introdução ao Estudo de Projetos. Ambiente de Projetos. Fator humano e gestão de conflitos em Projetos. Elaboração de Projetos em Administração. Execução e controle de Projetos. Encerramento e avaliação de projetos.",
      suggestedTerm: 8,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04246",
      name: "Gestão de Organizações do Terceiro Setor",
      workloadHours: 60,
      syllabus:
        "A inserção do Terceiro Setor na esfera econômica. Origens e importância do Terceiro Setor. Os diversos tipos de organizações do Terceiro Setor e suas formas de atuação. Terceiro Setor e responsabilidade socioambiental. Inovação, empreendedorismo e tecnologias sociais relacionados às organizações do Terceiro Setor. Advocacy e accountability nas organizações do Terceiro Setor. Aspectos jurídicos. Estrutura organizacional, modelagem Institucional e governança no Terceiro Setor. Cultura organizacional e liderança nas organizações do Terceiro Setor. Estratégias de captação de recursos e prestação de contas. Sustentabilidade das organizações do Terceiro Setor.",
      suggestedTerm: 8,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04180",
      name: "Empreendedorismo",
      workloadHours: 60,
      syllabus:
        "Conceito, características e origens do empreendedorismo. Empreendedorismo, inovação e desenvolvimento econômico. Empreendedorismo no Brasil. Empreendedores, empresários e gerentes. Redes de negócios. Gestão estratégica de negócios. Cenários, aprendizagem e inovação. Estratégias empreendedoras. Incubadoras de empresas. Avaliando oportunidades. Aspectos jurídicos, contábeis e tributários na criação de empresas. Estratégias de negociação. Estudos de casos. Plano de Negócio Simplificado.",
      suggestedTerm: 8,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04208",
      name: "Educação Física A",
      workloadHours: 30,
      syllabus:
        "Oportunizar aos acadêmicos espaços para a prática de atividades físicas e esportivas com o objetivo dos alunos manterem-se fisicamente ativo ao longo do curso. Proporcionar informações que permita uma autonomia na gestão relacionado a qualidade de vida.",
      suggestedTerm: 8,
      isMandatory: true,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04255",
      name: "Administração de Instituições de Saúde",
      workloadHours: 60,
      syllabus:
        "Organização do sistema de saúde no Brasil; SUS: Sistema Único de Saúde; Estrutura de atendimento à saúde no Brasil; Hospital moderno – unidades assistenciais e práticas comuns de Administração Hospitalar; Tecnologia hospitalar – uso da Tecnologia da Informação no ambiente hospitalar; Finanças e custos hospitalares; Processos hospitalares; Gestão da qualidade em instituições de saúde.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04167",
      name: "Administração e Planejamento Rural",
      workloadHours: 60,
      syllabus:
        "Fundamentos e funções da Administração. Gestão do Agronegócio. Organizações e Contexto Ambiental. Planejamento e Gestão: Formulação de Planos e Estratégias voltados para a Administração de Empresas Rurais.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04197",
      name: "Agronegócios",
      workloadHours: 60,
      syllabus:
        "Definição, evolução e importância do agronegócio na economia brasileira. Mercado de produtos agrícolas. Segmentos dos sistemas agroindustriais. Cadeias produtivas. Arranjos Produtivos Locais. Planejamento da Produção agroindustrial. Custos rurais. Mercados futuros e produtos agroindustriais.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04224",
      name: "Análise de Investimentos",
      workloadHours: 60,
      syllabus:
        "Introdução ao mercado de ações. Funcionamento das bolsas de valores. Risco e retornos de ativos. Teoria das carteiras. Modelos de precificação de ativos (CAPM e APT). Avaliação do desempenho de investimentos. Eficiência de mercado. Testes de eficiência. Finanças comportamentais.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04202",
      name: "Análise Organizacional e de Processos",
      workloadHours: 60,
      syllabus:
        "Introdução aos estudos de OSM – Organização, Sistemas e Métodos – Visão contemporânea da área. Estrutura organizacional: componentes e condicionantes. Departamentalização. Representações gráficas de estruturas: Organogramas; Fluxogramas; Quadro de Distribuição do Trabalho. Formulários. Layout. Manuais Administrativos. Definição de processos de negócios e sua gestão. Tecnologia da Informação para a gestão por processos de negócios (BPM). Notação para modelagem de processos de negócios (BPMN).",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "06507",
      name: "Cálculo NI",
      workloadHours: 60,
      syllabus:
        "Funções Reais de uma Variável Real. Limite e Continuidade. Derivadas: conceito, regras e aplicações.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04243",
      name: "Casos em Administração",
      workloadHours: 60,
      syllabus:
        "Estudos de casos empresariais de sucesso. Evolução da gestão organizacional. Processos de inovação. Desenvolvimento de negócios.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04242",
      name: "Consultoria Organizacional",
      workloadHours: 60,
      syllabus:
        "Conceitos, tipos, evolução e tendências da consultoria organizacional. Perfil e postura profissional dos consultores. Etapas e contratação dos serviços de consultoria. O cliente de consultoria e a identificação de suas necessidades. Práticas de consultoria organizacional.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04707",
      name: "Direito Administrativo",
      workloadHours: 60,
      syllabus:
        "Conceito. Campo de Aplicação. Administração Pública. Poderes Administrativos. Organização Administrativa. Órgãos Administrativos. Atos Administrativos. Processos e Procedimentos Administrativos. Licitação. Contratos Administrativos. Poder de Polícia. Desapropriação. Servidão Administrativa. Domínio Público. Bens Públicos. Regime Jurídico do Funcionalismo. Serviço Público.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "05145",
      name: "Educação das Relações Étnico-raciais",
      workloadHours: 60,
      syllabus:
        "Formação das identidades brasileiras: elementos históricos. Relações sociais e étnico-raciais. África e Brasil, semelhanças e diferenças em suas formações. Interações Brasil-África na contemporaneidade. Preconceito, estereótipo, etnia, interculturalidade. A Educação indígena no Brasil, historicidade e perspectivas teórico-metodológicas. Ensino e aprendizagem na perspectiva da pluralidade cultural. Pluralidade étnica do Nordeste e de Pernambuco: especificidades e situação sócio-educacional. Multiculturalismo e Transculturalismo crítico.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04521",
      name: "Fundamentos de Filosofia",
      workloadHours: 60,
      syllabus:
        "As origens do Filosofar e do Pensamento Clássico Grego. Visão Geral da Filosofia Medieval - As características fundamentais entre o Pensamento Renascentista e o Pensamento Moderno. As correntes filosóficas do Pós Modernismo e do Pensamento Contemporâneo - Ética.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04253",
      name: "Fundamentos do Comportamento do consumidor",
      workloadHours: 60,
      syllabus:
        "Fundamentos do comportamento do consumidor. Influências internas sobre o comportamento do consumidor- influências externas sobre o comportamento do consumidor. O envolvimento e a experiência de compra do consumidor. Processo de Decisão do Consumidor. Comportamento do comprador organizacional. Cenário contemporâneo e o comportamento do consumidor. Pesquisas sobre comportamento do consumidor.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04227",
      name: "Gestão da Inovação",
      workloadHours: 60,
      syllabus:
        "Definição de Inovação. Tipos de Inovação. Inovação Organizacional e Tecnológica. A revolução científico-tecnológica em curso. Novas perspectivas e demandas da inovação. A informação e o conhecimento na gestão empresarial. Formas de acesso à tecnologia. Estratégias de inovação e aprendizado. Criatividade individual e organizacional. Fontes de Inovação na Empresa. Atividades de estímulo à criação. Sistemas Nacionais de Inovação; Indicadores de Inovação.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04232",
      name: "Gestão da Qualidade na Administração",
      workloadHours: 60,
      syllabus:
        "Histórico da Gestão da Qualidade. Dimensões da Qualidade. Custos da (má) qualidade. Qualidade em Serviços. Gerenciamento da Rotina, Padronização. Programa 5S. Método de Solução de Problemas. PDCA. Gestão à Vista. Gente e Qualidade Total. Gerenciamento pelas Diretrizes. Ferramentas da Qualidade. Modelo de Garantia da Qualidade Segundo as Normas da Série ISO 9000.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04244",
      name: "Gestão de Cadeias Agroindustriais",
      workloadHours: 60,
      syllabus:
        "Coordenação e governança de sistemas agroindustriais. Gestão de contratos e convênios no agronegócio. Relacionamentos Interorganizacionais. Planejamento e Gestão: Formulação de Planos e Estratégias voltados à Administração de organizações agroindustriais. Gestão do Agronegócio no contexto da sustentabilidade. Cooperativismo no agronegócio. Tecnologias aplicadas ao agronegócio.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04254",
      name: "Gestão de serviços",
      workloadHours: 60,
      syllabus:
        "O papel dos serviços na economia. Natureza dos serviços. Dimensões de serviços. Sistemas de operações de serviço. Gestão da qualidade de serviços. Melhoria de processos. Tecnologia em serviços. Relacionamento com clientes. Marketing de serviços.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04231",
      name: "Gestão do Conhecimento",
      workloadHours: 60,
      syllabus:
        "Conceitos, diferentes visões e implicações para a organização. O conhecimento como vantagem competitiva. Aspectos fundamentais sobre aprendizagem e inovação nas organizações. O fator humano como capital intelectual. Ciclo de vida de conhecimento. Conhecimento tácito e conhecimento explícito. Invenção e inovação. Criação de conhecimento nas organizações: aprendizagem individual, aprendizagem em equipe, aprendizagem organizacional. Os processos de compartilhamento e difusão do conhecimento nas organizações. Organização em aprendizagem.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04229",
      name: "Gestão de tecnologia da informação",
      workloadHours: 60,
      syllabus:
        "Tecnologias de informação. Planejamento estratégico da TI. Alinhamento Estratégico da TI. Fatores Críticos de sucesso na Gestão da TI. Os papeis do administrador frente aos avanços da TI. Ferramentas utilizadas na Gestão da TI.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04508",
      name: "Introdução à Filosofia",
      workloadHours: 60,
      syllabus:
        "Origens de Filosofar. A Filosofia Pré-Socrática. Período Socrático. Visão do Homem nos Grandes Sistemas Filosóficos da História.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04450",
      name: "Introdução à Sociologia",
      workloadHours: 60,
      syllabus:
        "A sociologia enquanto ciência: histórico, objeto, método de construção do conhecimento. Os principais conceitos para compreensão da dinâmica social segundo os fundadores da sociologia – Karl Marx, Emile Durkheim, Max Weber. Processos institucionais da análise macrossocial: Trabalho, estrutura de classes e desigualdades sociais; Política, democracia e participação; Cultura, indústria cultural e meios de comunicação; Religião. Processos sociais interativos e análise microssocial: Ação Coletiva e Movimentos Sociais; Sexualidade, feminismo e relações de gênero; identidades étnico-raciais e geracionais. Mudança social e Globalização.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04341",
      name: "Língua Brasileira de Sinais – LIBRAS",
      workloadHours: 60,
      syllabus:
        "Reflexão sobre os aspectos históricos da inclusão das pessoas surdas na sociedade em geral e na escola; a Língua Brasileira de Sinais como língua de comunicação social em contextos de comunicação entre pessoas surdas e como segunda língua. Estrutura linguística e gramatical da Libras. Especificidades da escrita do aluno surdo na produção de texto em língua portuguesa. O papel do intérprete de Libras na escola inclusiva.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04138",
      name: "Mercado de Capitais",
      workloadHours: 60,
      syllabus:
        "Conceito, abrangência e características do mercado de capitais. Sistema financeiro nacional. Mercado financeiro. Dinâmica do mercado. Produtos financeiros. Mercados de ações e de futuros. Mercado de derivativos. Risco e retorno. Seleção de carteiras. Análise do risco de crédito.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04440",
      name: "Organização do Trabalho Científico",
      workloadHours: 60,
      syllabus:
        "Noções sobre ciência. Principais tipos de pesquisa. Tipos de trabalho científico. O argumento de um trabalho científico. Estrutura textual do trabalho científico (trabalho acadêmico, projeto de pesquisa, projeto de estágio, relatório de estágio, monografia). Tópicos do trabalho científico. A redação, a publicação e divulgação. O reconhecimento dos leitores. O uso social dos trabalhos científicos. Os usos sociais da ciência e a normalização brasileira e internacional.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "06440",
      name: "Pesquisa Operacional",
      workloadHours: 60,
      syllabus:
        "Modelos matemáticos em programação linear e inteira, com aplicações a problemas industriais aplicados à Engenharia de Produção. Método simplex, método de branch-and-bound e o método dos cortes de Gomory. Aplicação e utilização de programas computacionais na solução de problemas de otimização.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04756",
      name: "Políticas Públicas",
      workloadHours: 60,
      syllabus:
        "Conceito de Estado e suas principais vertentes. Formas de Estado: totalitário, autoritário, burocrático-autoritário, socialista, capitalista, dentre outros. Estado provedor, Keynesiano, Estado liberal, Estado de Bem-Estar-Social (WS). Conceitos e modelos de políticas públicas. Burocracia e organizações públicas. Políticas de gestão pública e de reformas administrativas: principais dimensões e características. Políticas Públicas Contemporâneas. A participação do terceiro setor nas políticas públicas. As PPPs ( Parcerias Público - Privadas).",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04309",
      name: "Português I",
      workloadHours: 60,
      syllabus:
        "Aperfeiçoamento do desempenho em linguagem oral, particularmente em situações formais e do grupo. Estudos dos significados inscritos no interior do texto e da correlação de tais significados com o conhecimento de mundo em que o texto se insere de modo a promover a habilidade de construção de novos textos.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "06251",
      name: "Projeto de Desenvolvimento de Software",
      workloadHours: 60,
      syllabus:
        "Instanciação de um processo de desenvolvimento de software: fluxo, atividades, papéis e produtos de trabalho. Desenvolvimento de projeto multidisciplinar em equipe. Implementação de um produto de software. Uso de padrões de projeto e de codificação de software. Realização de testes automatizados de software.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04225",
      name: "Redes de Cooperação",
      workloadHours: 60,
      syllabus:
        "Novo contexto competitivo das empresas e da era do conhecimento. Definição de redes de cooperação. Objetivos, características e diferentes tipos de redes. Governança de redes interorganizacionais e seu papel nos três setores da economia. Análise de redes em termos de competição e cooperação. Redes e geração de capital social. Redes como ferramenta de desenvolvimento local.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04233",
      name: "Rotinas e cálculos trabalhistas",
      workloadHours: 60,
      syllabus:
        "Rotinas de admissão, permanência e de desligamento de pessoas. Violações dos direitos humanos no mundo do trabalho. Cálculos relacionados à geração da folha de pagamento. Cálculos rescisórios.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
    {
      internalCourseId: admCourse.id,
      code: "04230",
      name: "Tópicos Especiais em Administração",
      workloadHours: 60,
      syllabus:
        "Estudos aprofundados sobre temas emergentes e conjunturais relativos à Administração.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "2023_3",
      isActive: true,
    },
  ];

  // 3. DISCIPLINAS DE SISTEMAS DE INFORMAÇÃO (PPC: v.3 - Obrigatórias 1º ao 8º Período + Optativas, exceto TCC)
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
    {
      internalCourseId: bsiCourse.id,
      code: "2-1",
      name: "Projeto Interdisciplinar para Sistemas de Informação II",
      workloadHours: 60,
      syllabus:
        "Esta disciplina consiste em um projeto individual onde espera-se que o aluno adquira as habilidades iniciais para identificar problemas reais e desenvolver soluções para eles através da aplicação de técnicas de engenharia de software, algoritmos clássicos, estruturas de dados e linguagens de programação.",
      suggestedTerm: 2,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "2-2",
      name: "Fundamentos Matemáticos para Sistemas de Informação II",
      workloadHours: 60,
      syllabus:
        "O objetivo desta disciplina é fornecer ao estudante os conceitos fundamentais de matemática para o embasamento sobre custo computacional de algoritmos e análise de dados. Para isso, serão abordados conteúdos sobre crescimento de funções, somas, contagem e análise combinatória e probabilidade discreta.",
      suggestedTerm: 2,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "2-3",
      name: "Fundamentos de Problemas Computacionais I",
      workloadHours: 60,
      syllabus:
        "Tipos de linguagens de programação. Análise de algoritmos: notação O e análise assintótica. Recursão. Busca linear e binária. Algoritmos de ordenação. Alocação estática e dinâmica de memória. Estruturas de dados básicas: matrizes, listas, pilhas e tabelas hash. Noções de orientação a objetos.",
      suggestedTerm: 2,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "2-4",
      name: "Elementos de Sistemas Computacionais",
      workloadHours: 60,
      syllabus:
        "Esta disciplina trata da organização interna e operação de computadores digitais. Dentre os tópicos abordados estão: arquitetura da máquina, suporte a linguagens de alto nível, sistemas operacionais e fundamentos de sistemas embarcados",
      suggestedTerm: 2,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "2-5",
      name: "Fundamentos de Sistemas de Informação",
      workloadHours: 60,
      syllabus:
        "Introdução aos sistemas de informação (porque as empresas precisam da TI? os papéis fundamentais dos SI e tipos de SI), Os sistemas de informação para operações das empresas e o comércio eletrônico, Sistema de Informação Gerencial (SIG) e Sistema de Informação de Apoio às Decisões (SAD), Sistemas de Informações para Vantagem Competitiva, Metodologia para Desenvolvimento e Manutenção de Sistemas de Informações.",
      suggestedTerm: 2,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "3-1",
      name: "Projeto Interdisciplinar para Sistemas de Informação III",
      workloadHours: 60,
      syllabus:
        "Mineração de Dados; Aprendizado de Máquina; Ciência de Dados; Ferramentas de Mineração e Análise de Dados; Análises Estatísticas. Desenvolvimento de Aplicações em Problemas Reais que Demandam Análises no Cenário de Big Data.",
      suggestedTerm: 3,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "3-2",
      name: "Desenvolvimento de Sistemas de Informação",
      workloadHours: 60,
      syllabus:
        "Princípios de projeto e arquitetura de software orientados a objetos. Introdução à programação orientada a objetos. Análise estática de código. Introdução à UML.",
      suggestedTerm: 3,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "3-3",
      name: "Engenharia para Sistemas de Informação I",
      workloadHours: 60,
      syllabus:
        "Este é um curso sobre pôr em prática Programação, que é mais que escrever código, e Engenharia de Software, que é mais que só Programação. Temos vários objetivos. Como primeiro objetivo, aprender os princípios de organização e gerenciamento de processo e ciclo de vida de projeto de desenvolvimento de software. Como segundo objetivo, modelar situações da vida real em sistemas de informação construídos por métodos, processos e ferramentas da Engenharia de Software. Como terceiro objetivo, aplicar conceitos de Estruturas Matemáticas e Fundamentos de Máquinas Computacionais nas soluções dos sistemas a engenhar.",
      suggestedTerm: 3,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "3-4",
      name: "Introdução ao Armazenamento e Análise de Dados",
      workloadHours: 60,
      syllabus:
        "Sistemas de Gerenciamento de Bancos de Dados (SGBD); Modelo Conceitual; Modelo Relacional; Normalização; Álgebra Relacional; Processamento de transações; Execução e Otimização de Consultas; Dados semiestruturados; Banco de Dados NoSQL; Database as a Service (DaaS).",
      suggestedTerm: 3,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "4-1",
      name: "Projeto Interdisciplinar para Sistemas de Informação IV",
      workloadHours: 60,
      syllabus:
        "Comunicação entre processos: sockets, invocação remota, comunicação indireta, multiprocessos, multithreading, objetos distribuídos. Tecnologia de engenhos de busca para Internet (recuperação, indexação, recomendação). Serviços na Internet: Peer-to-peer, Web, Virtualização, Arquitetura multicamadas e Nuvem. Internet das coisas: protocolos e tecnologias. Aplicações em problemas reais que demandam computação em larga escala.",
      suggestedTerm: 4,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "4-2",
      name: "Princípios de Software Básico",
      workloadHours: 60,
      syllabus:
        "Modelo de um sistema de computação. Histórico de Processadores e Arquiteturas. Conjunto de Instruções. Processador: Controle e Dados. Fundamentos de Sistemas Operacionais. Gerenciamento de processos. Concorrência e sincronismo entre processos. Gerenciamento de memória. Gerenciamento de entrada e saída. Sistemas Operacionais em Camadas. Sistemas Multiprocessados. Arquiteturas Avançadas.",
      suggestedTerm: 4,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "4-3",
      name: "Fundamentos de Problemas Computacionais II",
      workloadHours: 60,
      syllabus:
        "Estruturas de dados: árvores e grafos. Análise combinatória. Noções de problemas computacionais: decisão, busca e otimização. Metaheurísticas.",
      suggestedTerm: 4,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "4-4",
      name: "Sistemas de Informação na Internet",
      workloadHours: 60,
      syllabus:
        "A Internet: princípios, estrutura e componentes. Aspectos de Engenharia da Internet (endereçamento, encaminhamento, roteamento, transporte confiável, controle de fluxo e controle de congestionamento). Aplicações e sistemas distribuídos: arquiteturas e protocolos. Aspectos de Engenharia de aplicações distribuídas (sincronização, coordenação, concorrência e tolerância a falhas).",
      suggestedTerm: 4,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "5-1",
      name: "Projeto de Desenvolvimento Tecnológico para o Mundo I",
      workloadHours: 60,
      syllabus:
        "Projetar e entregar protótipos de sistemas de informação passíveis de comercialização e operação real. Os sistemas desenvolvidos aqui possuem complexidade tecnológica de problemas de escala mundial. As atividades deste componente curricular são realizadas de forma individual pelo estudante. Espera-se que a partir dos conteúdos deste componente sejam construídos empreendimentos sociais, econômicos ou tecnológicos. Os resultados serão apresentados em uma mostra de projetos com possibilidade de vizualização mundial.",
      suggestedTerm: 5,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "5-2",
      name: "Segurança e Auditoria de Sistemas",
      workloadHours: 60,
      syllabus:
        "Histórico da Segurança da Informação. Evolução, Fatos e eventos históricos, Tipos de hackers, Engenharia social. Virologia Computacional. Malwares, Anti-vírus e anti-spywares. Criptografia. Criptografia x criptoanálise. Algoritmos simétricos e assimétricos.Infraestrutura de chave pública e privada. Educação, Tecnologia e Segurança da Informação - Cartilha Diálogo Virtual. Internet, E-mail, Browser, Lan House, Redes de Relacionamento, P2P, Justiceiros. Mensageiro Instantâneo, Chat, Roubo de Dados, Blogs, Vírus e Pragas Virtuais. Crime Digital, Invasão, Denúncia, Responsabilidade Social, Software Livre, VoIP. Segurança para Internet - Cartilha Cert.br. Conceitos de Segurança, Análise de Malwares, Avaliação de sites suspeitos e fraudes on-line, Denúncias na Web. Segurança em Códigos. Bugs, exploits e vulnerabilidades. Depuração de aplicações. Sql Injection, Cross Site Scripting. Auditoria de vulnerabilidades em sites Internet. Firewalls. Conceitos e arquiteturas. Projeto de rewall em camadas. Zonas Desmilitarizadas. Redes Privadas Virtuais - VPN. Segurança em Redes sem Fio. Norma Internacional: ISO/IEC 17799:2000.",
      suggestedTerm: 5,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "5-3",
      name: "Engenharia para Sistemas de Informação II",
      workloadHours: 60,
      syllabus:
        "Projeto de software: conceitos gerais e modelagem. Gerência de configuração: conceitos gerais e ferramentas de automação. Teste de software: conceitos gerais, ferramentas e frameworks para automação. Modelagem UML.",
      suggestedTerm: 5,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "5-4",
      name: "Empreendedorismo e Inovação",
      workloadHours: 60,
      syllabus:
        "A sociedade do conhecimento, a economia criativa, economia empreendedora e o profissional desta era; o empreendedorismo e o comportamento empreendedor; o intraempreendedorismo e o comportamento intraempreendedor; tendências, desafios e mercado; como ter ideias; ideias e oportunidade de negócio; criatividade, inovação e agregação de valor; conceitos de negócio com foco em Startups; planejando e desenvolvendo uma ideia de negócio; ferramentas de desenho de negócio; Atividade prática modelagem de negócio e desenvolvendo ideias de negócio;",
      suggestedTerm: 5,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "6-1",
      name: "Projeto de Desenvolvimento Tecnológico para o Mundo II",
      workloadHours: 60,
      syllabus:
        "Os sistemas desenvolvidos aqui possuem complexidade tecnológica de problemas de escala mundial. Nestes projetos são empregados conceitos fundamentais da matemática do contínuo para o embasamento teórico das soluções propostas. As atividades deste componente curricular são realizadas de forma individual pelo estudante. Espera-se que a partir dos conteúdos deste componente sejam construídos empreendimentos sociais, econômicos ou tecnológicos. Os resultados serão apresentados em uma mostra de projetos com possibilidade de vizualização mundial.",
      suggestedTerm: 6,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "6-2",
      name: "Cálculo N1",
      workloadHours: 60,
      syllabus:
        "Funções Reais de uma Variável Real. Limite e Continuidade. Derivadas: conceito, regras e aplicações",
      suggestedTerm: 6,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "6-3",
      name: "Engenharia para Sistemas de Informação III",
      workloadHours: 60,
      syllabus:
        "Neste componente curricular são aplicadas as melhores e mais recentes técnicas, ferramentas e processos de gestão de projetos e garantia de qualidade de software. Os sistemas de informação aqui engenhados possuem em suas soluções a complexidade da matemática do Espaço Contínuo e a densidade e manipulação de dados presentes em repositórios de tamanho compatíveis com empresas de abrangência mundial. A Programação aqui é estimulada, mas não como escrita de código e a Engenharia aqui praticada é muito mais que técnicas de programação.",
      suggestedTerm: 6,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "6-4",
      name: "Modelagem de Dados",
      workloadHours: 60,
      syllabus:
        "Processos de negócio, tomada de decisão, inteligência empresarial. Características, componentes, implementação e gestão de Business Intelligence (BI). Modelagem multidimensional. Data warehouse e Data Marts. Ferramentas de suporte a Data Warehousing e BI.",
      suggestedTerm: 6,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "7-1",
      name: "Projeto de Soluções Complexas I",
      workloadHours: 60,
      syllabus:
        "Projetar e desenvolver sistemas de informações cujas soluções possuam complexidade algorítmica, matemática ou estatística. As soluções propostas para os problemas devem preferencialmente usar matemática infinitesimal. Assim, esperam-se soluções que o mercado ainda não escalou por causa da complexidade. Protótipos ainda não escaláveis são bem-vindos.",
      suggestedTerm: 7,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "7-2",
      name: "Projetos para Sociedade I",
      workloadHours: 60,
      syllabus:
        "Visão geral do Design Thinking, pensamento criativo de solução de problemas reais e de como formular questionamentos através da compreensão dos fenômenos, a partir da observação do universo do problema. Aplicação de métodos e técnicas de suporte à fase de Imersão (caracterização e compreensão do problema), incluindo pesquisa desk, pesquisa exploratória e sessões generativas. Delimitação do escopo através de técnicas da engenharia de requisitos.",
      suggestedTerm: 7,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "7-3",
      name: "Estatística Aplicada a Análise de Dados",
      workloadHours: 60,
      syllabus:
        "Experimentos aleatórios, freqüência relativa. Probabilidade, probabilidade condicionada, variáveis aleatórias discretas e contínuas. Noções de amostragem. Distribuição de freqüência, estimativas de parâmetros. Gráficos. Intervalos de confiança. Teste de hipótese e ajustamento.",
      suggestedTerm: 7,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "7-4",
      name: "Princípios da Teoria da Computação",
      workloadHours: 60,
      syllabus:
        "Autômatos: Finitos, a Pilha e Máquina de Turing (linearmente limitada). Linguagens Formais: Regular, Livre e Sensível ao Contexto, Estrutura de Frases. Hierarquia de Chomsky. Aplicações em compiladores. Computabilidade: modelos computacionais (funções recursivas, linguagens de programação), funções não computáveis, problema da parada, decidibilidade.",
      suggestedTerm: 7,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "8-1",
      name: "Projeto de Soluções Complexas II",
      workloadHours: 60,
      syllabus:
        "Serão propostos desafios para problemas de relevância mundial, envolvendo as mais diversas áreas do conhecimento. As soluções propostas para os problemas devem apresentar complexidade algorítmica, matemática ou estatística. Os projetos são individuais e serão apresentados em um workshop ao final da disciplina. Os projetos desenvolvidos devem ter potencial para serem evoluídos para o trabalho de conclusão de curso.",
      suggestedTerm: 8,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "8-2",
      name: "Projetos para Sociedade II",
      workloadHours: 60,
      syllabus:
        "Aprofundamento do projeto iniciado na disciplina anterior (vide pré-requisito), com ênfase na ideação e prototipação da solução do problema. Abordagem de técnicas de geração de idéias, prototipação e especificação dos requisitos da solução. Concepção do projeto do sistema de informação.",
      suggestedTerm: 8,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "8-3",
      name: "Gestão do Conhecimento",
      workloadHours: 60,
      syllabus:
        "Conceitos, diferentes visões e implicações para a organização. O conhecimento como vantagem competitiva. Aspectos fundamentais sobre aprendizagem e inovação nas organizações. O fator humano como capital intelectual. Ciclo de vida de conhecimento. Conhecimento tácito e conhecimento explícito. Invenção e inovação. Criação de conhecimento nas organizações: aprendizagem individual, aprendizagem em equipe, aprendizagem organizacional. Os processos de compartilhamento e difusão do conhecimento nas organizações. Organização em aprendizagem..",
      suggestedTerm: 8,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "8-4",
      name: "Fundamentos da Estratégia Competitiva",
      workloadHours: 60,
      syllabus:
        "Competitividade. Estratégia Competitiva. Cultura Organizacional. Vantagem Competitiva. Recursos Humanos e a Estratégia Competitiva. Inovação. Modelos de Inovação Organizacional.",
      suggestedTerm: 8,
      isMandatory: true,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "06278",
      name: "Elementos de Epidemiologia Computacional",
      workloadHours: 60,
      syllabus:
        "Elementos de análise de algoritmos. Análise e projeto de algoritmos clássicos. NP-Completude e técnicas de tratamento de problemas NP-Completos. Fundamentos de biologia de populações. Conceitos evolucionários. Teoria e prática de modelagem. Teoria geral de epidemias. Estudo de Caso. Modelagem por autômatos celulares. Modelagem por equações diferenciais. Modelagem por métodos de programação linear. Implementação e análise de algoritmos.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14028",
      name: "Fundamentos de Autômatos Celulares",
      workloadHours: 60,
      syllabus:
        "Introdução a Autômatos Celulares. Análise de Complexidade de Algoritmos em Autômatos Celulares. Implementação de Autômatos Celulares. Modelagem e estudos-de-caso em Autômatos Celulares.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14030",
      name: "Fundamentos de Bioinformática",
      workloadHours: 60,
      syllabus:
        "Visão geral da bioinformática. Genoma, biologia molecular e computação. Alinhamento de Sequências. Montagem do Genoma. Análise de Transcriptomas. Bancos de Dados em Biologia Molecular. Anotação de genomas. Algoritmos especializados.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "06280",
      name: "Modelagem Matemático Computacional Aplicada à Epidemiologia",
      workloadHours: 60,
      syllabus:
        "Conceitos e Fundamentos de Modelagem Computacional. Autômatos Celulares. Definições. Aspectos de complexidade computacional na implementação de Autômatos Celulares. Projeto e Desenvolvimento de Autômatos Celulares. Aplicação de Autômatos Celulares em fenômenos epidemiológicos.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14027",
      name: "Modelos em Redes",
      workloadHours: 60,
      syllabus:
        "Redes Complexas. Modelagem de sistemas em rede. Grafos: conceitos gerais. Redes Regulares. Grafos aleatórios. Redes Small Worlds. Redes Scale-Free. Aplicações de redes complexas: vulnerabilidade; busca e navegabilidade. Redes sociais.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14033",
      name: "Algoritmos Numéricos",
      workloadHours: 60,
      syllabus:
        "Computação Numérica. Sistemas Lineares. Interpolação. Ajuste de curvas. Integração numérica. Raízes de equações.Equações Diferenciais Ordinárias.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14034",
      name: "Análise e Projeto de Algoritmos de Simulação",
      workloadHours: 60,
      syllabus:
        "As bases probabilísticas-teóricas da simulação estatística. Problemas da otimização estocástica e da programação estocástica. Princípios da simulação computacional de processos aleatórios. Aplicação do método de Monte-Carlo à programação estocástica não-linear. Métodos de decomposição para a programação estocástica linear. O método de Monte-Carlo para a programação estocástica linear em duas etapas. Programação estocástica de caráter multi-estágio e o controle estocástico. Introdução às cadeias de Markov Monte-Carlo. A importância da especificação de amostras e o plano ótimo estocástico. Introdução à gestão da cadeia de suprimentos. Simulated annealing e otimização heurística.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "06115",
      name: "Introdução às Equações Diferenciais",
      workloadHours: 60,
      syllabus:
        "Equações diferenciais de primeira ordem; Equações diferenciais de segunda ordem; Equações lineares de ordem superior.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14032",
      name: "Programação Linear",
      workloadHours: 60,
      syllabus:
        "Introdução. Modelagem e Técnicas de Solução. Fundamentos de álgebra linear. Método Simplex. Teoria da Dualidade. Problemas de Fluxo em Redes. Introdução a métodos de pontos interiores.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "06202",
      name: "Programação Paralela e Distribuída",
      workloadHours: 60,
      syllabus:
        "Conceitos Básicos de concorrência e paralelismo. Conceitos de avaliação de desempenho. Modelos de programação paralela. Modelos de programação por troca de mensagens. Primitivas de Sincronização em memória compartilhada. Algoritmos paralelos. Tecnologias e paradigmas atuais.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14037",
      name: "Tópicos em Ambientes Computacionais de Alto Desempenho",
      workloadHours: 60,
      syllabus:
        "Introdução a computação de alto desempenho. Fundamentos de Hardware e Software paralelos. Programação paralela utilizando MPI, pthreads e OpenMP. Computação de alto desempenho em arquiteturas não convencionais. Programação paralela em GPUs utilizando CUDA e OpenCL.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14036",
      name: "Tópicos em Modelagem Computacional",
      workloadHours: 60,
      syllabus:
        "Modelagem: Conceitos básicos e utilidade. Avaliação de modelos: Análise e Simulação. Problemas de decisão, busca e otimização. Redução de problemas. Problemas NP-hard. Modelagem de Sistemas Computacionais. Otimização de Sistemas Computacionais. Gerência de recursos em Sistemas Computacionais.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "06277",
      name: "Tópicos em Otimização",
      workloadHours: 60,
      syllabus:
        "Introdução. Fundamentos de modelagem. Modelos de Otimização e Simulação. Modelos e Métodos Lineares de Otimização. Programação Dinâmica. Modelos e Métodos de Otimização Discreta. Modelos e Métodos de Otimização não Linear. Aplicação prática: Softwares para solução de problemas de Programação Linear, Implementação de algoritmos de programação dinâmica e em algoritmos para otimização não linear..",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14039",
      name: "Heurísticas para Solução de Problemas NP-Completos",
      workloadHours: 60,
      syllabus:
        "Fundamentar o estudante nos conceitos e definições de Computabilidade e Complexidade Computacional. Solução de problemas clássicos utilizando paradigmas distintos. O entendimento de tais algoritmos é imprescindível para o desenvolvimento de soluções ótimas para problemas computacionais presentes nos sistemas de informação complexos. Algoritmos - paradigmas: Programação Dinâmica, Algoritmos Gulosos, Algoritmos em Grafos. NP-Completude - Heurísticas. Problemas NP-Completos.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14013",
      name: "Teoria da Computabilidade",
      workloadHours: 60,
      syllabus:
        "Linguagens não recursivas e redução entre problemas: problema da parada e da correspondência de Post. Décimo problema de Hilbert. Teorema da incompletude de Gödel. Teorema de Rice. Funções recursivas de Kleene. Linguagem LOOP. Lambda Cálculo. Máquina de registradores. Teorema da recursão.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14016",
      name: "Teoria de Grafos e Matróides",
      workloadHours: 60,
      syllabus:
        "Conceitos Fundamentais. Definições e propriedades básicas. Problemas clássicos em Grafos e Matróides. Algoritmos Gulosos. Aplicações.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "06255",
      name: "Introdução à Inteligência Artificial",
      workloadHours: 60,
      syllabus:
        "Aprendizagem de máquina. Agentes inteligentes. Resolução de problemas por meio de busca. Problema de satisfação de restrições. Lógica proposicional. Tópicos avançados: sistemas multiagentes; algoritmos evolutivos; percepção computacional; representação do conhecimento; planejamento; ética e fundamentos filosóficos da Inteligência Artificial; outros tópicos de Inteligência Artificial.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14019",
      name: "Reconhecimento de Padrões",
      workloadHours: 60,
      syllabus:
        "Proporcionar ao aluno uma visão horizontal e abrangente sobre tópicos em reconhecimento de padrões por meio das aulas expositivas e uma visão vertical aprofundada sobre tópicos específicos obtidos por meio do estudo, implementação e documentação de um problema da área de reconhecimento de padrões. Introdução; Extração de Características; Aprendizagem Não Supervisionada; Classificação de padrões e regressão de funções; Avaliação de técnicas de classificação e testes estatísticos; Tratamento dos dados; Projeto.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14020",
      name: "Redes Neurais",
      workloadHours: 60,
      syllabus:
        "Processos de aprendizagem de máquina. Perceptrons de camada única. Perceptrons de múltiplas camadas. Redes de função de base radial. Mapas auto-organizáveis. Tópicos avançados em Redes Neurais: máquinas de vetor de suporte, análise de componentes principais, outros tópicos.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14022",
      name: "Sistemas Especialistas",
      workloadHours: 60,
      syllabus:
        "Introdução a Sistemas Especialistas (SE) com Base no Conhecimento, Aquisição do conhecimento e construção de bases de conhecimento, Representação do conhecimento e mecanismos de Inferência, Construção de SE, Introdução ao tratamento de incerteza, Shells para Desenvolvimento de SE. Aplicações de Sistemas Especialistas. Projeto: desenvolvimento de uma aplicação de pequeno porte.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14018",
      name: "Sistemas Inteligentes",
      workloadHours: 60,
      syllabus:
        "Estudo sobre sistemas inteligentes baseados em fundamentos da inteligência artificial e processo estocástico com ênfase no desenvolvimento de sistemas baseados em conhecimento e sistemas de suporte a decisão.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14024",
      name: "Tópicos Avançados em Inteligência Artificial",
      workloadHours: 60,
      syllabus:
        "O objetivo principal desta disciplina é fornecer ao estudante a introdução a técnicas avançadas da inteligência artificial, especialmente algoritmos evolucionários aplicados à solução de problemas de otimização. Introdução à Computação Evolucionária, Algoritmos Evolucionários: Algoritmos Genéticos, Estratégias de Evolução, Programação Evolucionária, Programação Genética. Controle de Parâmetros em Algoritmos Evolucionários. Problemas Multi-modais e Multi-objetivos. MOEAs: Algoritmos Evolucionários Multiobjetivo. Algoritmos Meméticos (híbridos). Algoritmos Evolucionários para Problemas com Restrições. Como Implementar e Testar Algoritmos Evolucionários",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14304",
      name: "Arquitetura de Software",
      workloadHours: 60,
      syllabus:
        "Conceitos gerais. Padrões arquiteturais, padrões de projeto, GRASP. Refatoração. Documentação. Qualidade de código: técnicas e métricas. Frameworks e técnicas de desenvolvimento. Projeto: desenvolvimento de sistema WEB com linguagem orientada a objetos.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14306",
      name: "Desenvolvimento Distribuído de Software",
      workloadHours: 60,
      syllabus:
        "Vantagens e Desvantagens, Impactos do desenvolvimento distribuído na Engenharia de Software Tradicional, Modelagem de Processos para equipes Distribuídas, Projeto e implementação Projetos de Software em ambientes distribuídos, ferramentas para desenvolvimento distribuído.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14237",
      name: "Desenvolvimento Ágil de Software",
      workloadHours: 60,
      syllabus:
        "Contextualização das Metodologias Ágeis de Desenvolvimento de Software. Comparação entre Metodologias Tradicionais e Ágeis. Extreme Programming. Gerenciando Projetos de Software com SCRUM. Desenvolvimento com XP e SCRUM. Desenvolvimento de Software guiado por testes. Novas metodologias ágeis para desenvolvimento de software.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14300",
      name: "Engenharia de Software Orientada a Modelos",
      workloadHours: 60,
      syllabus:
        "Engenharia de software orientada a Modelos (MDSE): visão e fundamentos. Tipos de Modelos. Linguagens utilizadas. Ferramentas. Re-engenharia. Estudo de Caso.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14303",
      name: "Fábricas de Software",
      workloadHours: 60,
      syllabus:
        "Conhecimento teórico aplicado à prática na área de desenvolvimento ágil de software, compreendendo cultura, metodologias, práticas e métricas ágeis.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14301",
      name: "Modelos de Qualidade",
      workloadHours: 60,
      syllabus:
        "Introdução a Qualidade de Software. Qualidade de Produto X Qualidade de Processo. Padrões e Modelos de Qualidade. Medição e Análise. Verificação e Validação de Software. Introdução a Lean-Six Sigma. Gerência da Qualidade de Software.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14307",
      name: "Programação de Sistemas Interativos",
      workloadHours: 60,
      syllabus:
        "Engenharia Cognitiva e Semiótica de Sistemas Interativos. Avaliação de Sistemas Interativos: Inspeção e Testes com Usuários. Metodologias, técnicas e ferramentas de concepção, projeto e implementação de sistemas interativos. Fatores humanos e software interativo(engenharia de sistemas interativos, definições básicas, tipos de sistemas e elementos da diversidade humana). Programação de sistemas interativos multimídia (web apps, apps para dispositivos móveis). Jogos digitais.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "06235",
      name: "Tópicos em Engenharia de Software",
      workloadHours: 60,
      syllabus:
        "Fundamentos, Processo, Métodos de Análise de Sistemas, Técnicas e Ferramentas de Testes de Softwares.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14328",
      name: "Inovação em TIC",
      workloadHours: 60,
      syllabus:
        "A inovação nas Tecnologias de Informação e Comunicação (TIC): do conceito ao produto, métodos de concepção de novos produtos, tendências tecnológicas, processos de desenvolvimento e organização do trabalho de forma a relacionar a inovação com a estratégia e o desempenho dos mercados. Sistemas de inovação, trabalho em redes e desenvolvimento de inovação.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "04341",
      name: "Língua Brasileira de Sinais - LIBRAS",
      workloadHours: 60,
      syllabus:
        "Fundamentos gramaticais da Língua Brasileira de Sinais – Libras. Relação entre Libras e cultura das comunidades surdas. Ensino básico da Libras. Legislação e políticas de inclusão.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
    {
      internalCourseId: bsiCourse.id,
      code: "14326",
      name: "Data Warehousing e Business Intelligence",
      workloadHours: 60,
      syllabus:
        "Processos de negócio, tomada de decisão, inteligência empresarial. Características, componentes, implementação e gestão de Business Intelligence (BI). Data warehouse e Data Marts. Ferramentas de suporte a Data Warehousing e BI.",
      suggestedTerm: null,
      isMandatory: false,
      subjectVersion: "v.3",
      isActive: true,
    },
  ];

  const allSubjects = [...admSubjects, ...bsiSubjects];

  for (const subject of allSubjects) {
    const existing = await db
      .select()
      .from(internalSubjects)
      .where(
        and(
          eq(internalSubjects.internalCourseId, subject.internalCourseId),
          eq(internalSubjects.code, subject.code),
          eq(internalSubjects.subjectVersion, subject.subjectVersion)
        )
      )
      .limit(1);

    if (existing.length === 0) {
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
