"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  Save,
  Check,
  FileText,
  X,
  RotateCcw,
  Download,
} from "lucide-react";
import { SearchableSelect } from "@/components/SearchableSelect";
import { InfoTooltip } from "@/components/InfoTooltip";

interface InternalSubject {
  id: number;
  internalCourseId: number;
  code: string;
  name: string;
  workloadHours: number;
  syllabus: string;
  suggestedTerm: number;
  isMandatory: boolean;
  subjectVersion: string;
  isActive: boolean;
}

interface InternalCourse {
  id: number;
  name: string;
  code: string;
  ppcVersion: string;
  subjects: InternalSubject[];
}

interface AnalysisResult {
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

type ExampleType = "apto" | "ch_menor" | "nota_baixa" | "ementa_invalida";

export default function HomePage() {
  const [courses, setCourses] = useState<InternalCourse[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Seleção UFRPE
  const [selectedCourseId, setSelectedCourseId] = useState<number | "">("");
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | "">("");

  // Exemplo selecionado no momento
  const [activeExample, setActiveExample] = useState<ExampleType | null>(null);

  // Dados da Disciplina Externa
  const [externalSubject, setExternalSubject] = useState({
    name: "",
    sourceInstitution: "",
    sourceCourse: "",
    workloadHours: "",
    finalGrade: "",
    completionTerm: "2023.2",
    syllabus: "",
  });

  // Modal & Análise
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Dados do Estudante (para salvar)
  const [studentData, setStudentData] = useState({
    name: "",
    cpf: "",
    enrollmentNumber: "",
    phone: "",
    email: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [savedRequestId, setSavedRequestId] = useState<number | null>(null);

  useEffect(() => {
    async function loadCourses() {
      try {
        const res = await fetch("/api/courses");
        if (res.ok) {
          const data = await res.json();
          setCourses(data);
          if (data.length > 0) {
            setSelectedCourseId(data[0].id);
            if (data[0].subjects && data[0].subjects.length > 0) {
              setSelectedSubjectId(data[0].subjects[0].id);
            }
          }
        }
      } catch (err) {
        console.error("Falha ao carregar cursos", err);
      } finally {
        setLoadingCourses(false);
      }
    }
    loadCourses();
  }, []);

  const currentCourse = courses.find((c) => c.id === Number(selectedCourseId));
  const currentSubject = currentCourse?.subjects.find(
    (s) => s.id === Number(selectedSubjectId)
  );

  const handleCourseChange = (newCourseId: number) => {
    setSelectedCourseId(newCourseId);
    setActiveExample(null);
    const course = courses.find((c) => c.id === newCourseId);
    if (course && course.subjects && course.subjects.length > 0) {
      setSelectedSubjectId(course.subjects[0].id);
    } else {
      setSelectedSubjectId("");
    }
  };

  const handleSubjectChange = (newSubjectId: number) => {
    setSelectedSubjectId(newSubjectId);
    setActiveExample(null);
  };

  const courseOptions = courses.map((c) => ({
    id: c.id,
    title: c.name,
    subtitle: c.ppcVersion,
    badge: c.code,
    searchKey: `${c.name} ${c.code} ${c.ppcVersion}`,
  }));

  const subjectOptions = (currentCourse?.subjects || []).map((s) => ({
    id: s.id,
    title: `${s.code} - ${s.name}`,
    subtitle: `${s.workloadHours}h ${s.isMandatory ? "• Obrigatória" : "• Optativa"}`,
    badge: `${s.workloadHours}h`,
    searchKey: `${s.code} ${s.name} ${s.workloadHours}h`,
  }));

  const loadExample = (type: ExampleType) => {
    setActiveExample(type);
    setAnalysisError(null);
    setAnalysisResult(null);

    const bsiCourse = courses.find((c) => c.code === "BSI");
    if (bsiCourse) {
      setSelectedCourseId(bsiCourse.id);
      const progSubject = bsiCourse.subjects.find((s) => s.code === "0-3");
      if (progSubject) {
        setSelectedSubjectId(progSubject.id);
      } else if (bsiCourse.subjects.length > 0) {
        setSelectedSubjectId(bsiCourse.subjects[0].id);
      }
    }

    if (type === "apto") {
      setExternalSubject({
        name: "Algoritmos e Estrutura de Dados I",
        sourceInstitution: "UFPE - Universidade Federal de Pernambuco",
        sourceCourse: "Ciência da Computação",
        workloadHours: "60",
        finalGrade: "8.5",
        completionTerm: "2023.2",
        syllabus:
          "Conceitos fundamentais de algoritmos. Variáveis, operadores aritméticos e expressões lógicas. Estruturas condicionais e de repetição. Vetores e matrizes. Modularização e subprogramas: funções, procedimentos e passagem de parâmetros. Recursão e noções de complexidade de algoritmos.",
      });
    } else if (type === "ch_menor") {
      setExternalSubject({
        name: "Fundamentos de Programação",
        sourceInstitution: "Faculdade Integrada do Recife",
        sourceCourse: "Sistemas para Internet",
        workloadHours: "45",
        finalGrade: "9.0",
        completionTerm: "2024.1",
        syllabus:
          "Introdução à programação estruturada. Variáveis, expressões, operadores lógicos e estruturas condicionais. Laços de repetição (while, for). Modularização com funções e procedimentos. Estruturas de dados básicas e recursividade.",
      });
    } else if (type === "nota_baixa") {
      setExternalSubject({
        name: "Algoritmos e Lógica de Programação",
        sourceInstitution: "UPE - Universidade de Pernambuco",
        sourceCourse: "Engenharia de Software",
        workloadHours: "60",
        finalGrade: "5.5",
        completionTerm: "2023.2",
        syllabus:
          "Lógica de programação e construção de algoritmos. Tipos de dados, variáveis e operadores. Estruturas de controle de fluxo e repetição. Vetores e matrizes. Subprogramação: funções e procedimentos com passagem de parâmetros. Recursão.",
      });
    } else if (type === "ementa_invalida") {
      setExternalSubject({
        name: "Informática Básica e Ferramentas Digitais",
        sourceInstitution: "Faculdade Metropolitana",
        sourceCourse: "Administração",
        workloadHours: "60",
        finalGrade: "9.5",
        completionTerm: "2023.1",
        syllabus:
          "Conceitos fundamentais de informática e sistemas operacionais. Navegação na internet e segurança básica para usuários. Processamento de texto e formatação de documentos no Microsoft Word. Elaboração de planilhas eletrônicas e fórmulas simples no Microsoft Excel. Apresentações corporativas com PowerPoint.",
      });
    }
  };

  const handleClearExternal = () => {
    setActiveExample(null);
    setExternalSubject({
      name: "",
      sourceInstitution: "",
      sourceCourse: "",
      workloadHours: "",
      finalGrade: "",
      completionTerm: "2023.2",
      syllabus: "",
    });
    setAnalysisError(null);
    setAnalysisResult(null);
  };

  const handleAnalyze = async () => {
    if (!currentSubject) {
      setAnalysisError("Selecione uma disciplina da UFRPE a ser dispensada.");
      return;
    }
    if (!externalSubject.name || !externalSubject.workloadHours || !externalSubject.syllabus) {
      setAnalysisError("Preencha ao menos o nome, a carga horária e a ementa da disciplina cursada.");
      return;
    }

    setAnalysisError(null);
    setIsAnalyzing(true);
    setAnalysisResult(null);
    setSavedSuccess(false);
    setIsModalOpen(true);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          internalSubjectId: currentSubject.id,
          externalSubject: {
            ...externalSubject,
            workloadHours: Number(externalSubject.workloadHours),
            finalGrade: externalSubject.finalGrade ? Number(externalSubject.finalGrade) : null,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro na análise técnica");
      }

      setAnalysisResult(data.analysis);
    } catch (err: any) {
      setAnalysisError(err.message || "Falha ao se comunicar com o servidor de análise");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!analysisResult || !currentSubject) return;

    if (!studentData.name || !studentData.cpf) {
      alert("Por favor, preencha ao menos seu Nome e CPF.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/exemption/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student: studentData,
          internalCourseId: selectedCourseId,
          internalSubjectId: currentSubject.id,
          externalSubject,
          analysis: analysisResult,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSavedSuccess(true);
        setSavedRequestId(data.requestId);
      } else {
        alert(data.error || "Erro ao salvar simulação");
      }
    } catch (err: any) {
      alert("Erro ao conectar com o servidor: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full space-y-6 pb-16">
      {/* ======================================================== */}
      {/* BARRA DE TÍTULO INSTITUCIONAL (BORDA A BORDA / NOMES MAIORES) */}
      {/* ======================================================== */}
      <div className="bg-white border-2 border-slate-300 p-4 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-[#071E41] tracking-tight uppercase">
              Simulador de Dispensa de Disciplinas
            </h2>
            <InfoTooltip title="Critérios para Aprovação da Dispensa" align="left">
              <div className="space-y-2 text-xs">
                <p className="font-bold text-[#071E41]">
                  Para deferimento da dispensa pela UFRPE, o pedido deve cumprir simultaneamente os 3 requisitos:
                </p>
                <div className="space-y-1.5 pl-1">
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#1351B4] shrink-0">•</span>
                    <span>
                      <strong className="text-[#071E41]">Carga Horária (CH):</strong> Deve ser igual ou superior (≥ 100%) à da disciplina da UFRPE.
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#1351B4] shrink-0">•</span>
                    <span>
                      <strong className="text-[#071E41]">Ementa / Conteúdo:</strong> Equivalência temática de pelo menos 80% dos tópicos essenciais.
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#1351B4] shrink-0">•</span>
                    <span>
                      <strong className="text-[#071E41]">Nota Final:</strong> Nota final mínima de 7,0 na disciplina cursada.
                    </span>
                  </div>
                </div>
              </div>
            </InfoTooltip>
          </div>
          <p className="text-xs sm:text-sm font-semibold text-slate-600 mt-1 uppercase tracking-wide">
            Pró-Reitoria de Ensino de Graduação • Pré-Validação de Equivalência Curricular
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <span className="px-3 py-1 bg-[#F1F5F9] text-[#071E41] border border-slate-300 text-xs font-bold uppercase tracking-wider">
            Norma Acadêmica UFRPE
          </span>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SEÇÃO DE EXEMPLOS (PAINEL RETANGULAR / BORDA SUPERIOR)    */}
      {/* ======================================================== */}
      <div className="bg-white border-t-4 border-[#1351B4] border-x-2 border-b-2 border-slate-300 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="text-xs sm:text-sm font-black text-[#071E41] uppercase tracking-wider">
              Exemplos:
            </span>
            <span className="text-xs text-slate-600 font-medium hidden sm:inline">
              Selecione um caso para carregar os dados de simulação em toda a página:
            </span>
          </div>

          {activeExample && (
            <button
              type="button"
              onClick={handleClearExternal}
              className="text-xs text-[#1351B4] hover:text-[#071E41] font-bold uppercase tracking-wide flex items-center gap-1 self-start sm:self-auto cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar formulário</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {/* Exemplo 1: Apto */}
          <button
            type="button"
            onClick={() => loadExample("apto")}
            className={`p-3 border-2 text-left transition flex flex-col justify-between cursor-pointer rounded-none ${
              activeExample === "apto"
                ? "bg-[#e8f0fe] border-[#1351B4]"
                : "bg-[#F8F8F8] hover:bg-white border-slate-300 hover:border-[#1351B4]"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs sm:text-sm font-black text-[#071E41] uppercase tracking-wide">
                Apto
              </span>
              <span className="w-2.5 h-2.5 bg-emerald-600" />
            </div>
            <span className="text-[11px] text-slate-600 font-semibold leading-tight">
              UFPE • CH 60h • Nota 8.5
            </span>
          </button>

          {/* Exemplo 2: Inapto por Carga Horária */}
          <button
            type="button"
            onClick={() => loadExample("ch_menor")}
            className={`p-3 border-2 text-left transition flex flex-col justify-between cursor-pointer rounded-none ${
              activeExample === "ch_menor"
                ? "bg-[#e8f0fe] border-[#1351B4]"
                : "bg-[#F8F8F8] hover:bg-white border-slate-300 hover:border-[#1351B4]"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs sm:text-sm font-black text-[#071E41] uppercase tracking-wide">
                Inapto por Carga Horária
              </span>
              <span className="w-2.5 h-2.5 bg-red-600" />
            </div>
            <span className="text-[11px] text-slate-600 font-semibold leading-tight">
              CH 45h &lt; 60h da UFRPE
            </span>
          </button>

          {/* Exemplo 3: Inapto por Nota */}
          <button
            type="button"
            onClick={() => loadExample("nota_baixa")}
            className={`p-3 border-2 text-left transition flex flex-col justify-between cursor-pointer rounded-none ${
              activeExample === "nota_baixa"
                ? "bg-[#e8f0fe] border-[#1351B4]"
                : "bg-[#F8F8F8] hover:bg-white border-slate-300 hover:border-[#1351B4]"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs sm:text-sm font-black text-[#071E41] uppercase tracking-wide">
                Inapto por Nota
              </span>
              <span className="w-2.5 h-2.5 bg-red-600" />
            </div>
            <span className="text-[11px] text-slate-600 font-semibold leading-tight">
              Nota 5.5 &lt; 7.0 mínima
            </span>
          </button>

          {/* Exemplo 4: Inapto por Ementa */}
          <button
            type="button"
            onClick={() => loadExample("ementa_invalida")}
            className={`p-3 border-2 text-left transition flex flex-col justify-between cursor-pointer rounded-none ${
              activeExample === "ementa_invalida"
                ? "bg-[#e8f0fe] border-[#1351B4]"
                : "bg-[#F8F8F8] hover:bg-white border-slate-300 hover:border-[#1351B4]"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs sm:text-sm font-black text-[#071E41] uppercase tracking-wide">
                Inapto por Ementa
              </span>
              <span className="w-2.5 h-2.5 bg-red-600" />
            </div>
            <span className="text-[11px] text-slate-600 font-semibold leading-tight">
              Informática vs Programação
            </span>
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* FORMULÁRIO PRINCIPAL EM PAINÉIS INSTITUCIONAIS           */}
      {/* ======================================================== */}
      <div className="space-y-6">
        {/* BLOCO 1: DISCIPLINA A SER DISPENSADA */}
        <div className="bg-white border-t-4 border-[#1351B4] border-x-2 border-b-2 border-slate-300 p-4 sm:p-6 shadow-xs space-y-5">
          <div className="flex items-center gap-3 pb-3 border-b-2 border-slate-200">
            <span className="px-3 py-1 bg-[#071E41] text-white font-black text-xs uppercase tracking-wider">
              Passo 1
            </span>
            <h3 className="font-black text-[#071E41] text-base sm:text-lg uppercase tracking-wide">
              Disciplina a ser dispensada
            </h3>
          </div>

          {loadingCourses ? (
            <div className="py-8 text-center text-xs font-semibold text-slate-500 uppercase">
              Carregando dados curriculares da UFRPE...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              {/* Busca do Curso com Tooltip */}
              <SearchableSelect
                label="Curso da UFRPE"
                placeholder="Selecione ou busque o curso..."
                searchPlaceholder="Digite o nome ou código (ex: BSI, ADM)..."
                options={courseOptions}
                value={selectedCourseId}
                onChange={handleCourseChange}
                infoTooltip={
                  <InfoTooltip title="Abrangência de Cursos" align="left">
                    <p className="text-slate-800">
                      Por enquanto, o sistema abrange apenas as disciplinas dos cursos de{" "}
                      <strong className="text-[#071E41]">Sistemas de Informação (BSI)</strong> e{" "}
                      <strong className="text-[#071E41]">Administração (ADM)</strong> da UFRPE.
                    </p>
                    <p className="text-slate-500 text-[11px] mt-1">
                      Outros cursos da universidade serão integrados progressivamente.
                    </p>
                  </InfoTooltip>
                }
              />

              {/* Busca da Disciplina */}
              <SearchableSelect
                label="Disciplina da UFRPE a Dispensar"
                placeholder="Selecione ou busque a disciplina..."
                searchPlaceholder="Digite o código ou nome (ex: 0-3, Programação)..."
                options={subjectOptions}
                value={selectedSubjectId}
                onChange={handleSubjectChange}
              />
            </div>
          )}

          {/* Visualizador da Ementa UFRPE */}
          {currentSubject && (
            <div className="border-l-4 border-[#1351B4] border-y border-r border-slate-300 bg-[#F8F8F8] p-4 sm:p-5 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-black text-[#071E41] uppercase tracking-wide">
                  Ementa Oficial no PPC da UFRPE
                </span>
                <span className="px-3 py-1 bg-[#071E41] text-white font-extrabold text-xs uppercase tracking-wider self-start sm:self-auto">
                  Carga Horária Exigida: {currentSubject.workloadHours}h
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-800 leading-relaxed italic bg-white p-3.5 border border-slate-300">
                &ldquo;{currentSubject.syllabus}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* BLOCO 2: DISCIPLINA CURSADA */}
        <div className="bg-white border-t-4 border-[#1351B4] border-x-2 border-b-2 border-slate-300 p-4 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b-2 border-slate-200">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 bg-[#071E41] text-white font-black text-xs uppercase tracking-wider">
                Passo 2
              </span>
              <h3 className="font-black text-[#071E41] text-base sm:text-lg uppercase tracking-wide">
                Disciplina Cursada
              </h3>
            </div>

            {/* Opção para baixar o DOC de solicitação com tooltip explicativo */}
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-[#071E41] uppercase tracking-wide hidden lg:inline">
                  Solicitação de Documentos:
                </span>
                <InfoTooltip title="Requerimento para Faculdade de Origem (.doc)" align="right">
                  <p className="text-slate-800 font-semibold mb-1">
                    Documento para envio à sua faculdade anterior
                  </p>
                  <p className="text-slate-600 leading-relaxed">
                    Utilize este modelo editável (.doc) para solicitar à instituição onde você cursou a disciplina anteriormente a emissão oficial do histórico escolar autenticado e das ementas/programas carimbados, necessários para comprovar o pedido de dispensa na UFRPE.
                  </p>
                </InfoTooltip>
              </div>
              <a
                href="/solicitacao-aproveitamento-disciplina.doc"
                download="SOLICITACAO DE DOCUMENTOS - APROVEITAMENTO DE DISCIPLINA.doc"
                className="px-3 py-1.5 bg-[#F8F8F8] hover:bg-[#e8f0fe] text-[#1351B4] border-2 border-[#1351B4] text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Baixar Modelo (.DOC)</span>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label className="block text-xs sm:text-sm font-extrabold text-[#071E41] uppercase tracking-wide mb-1.5">
                Instituição de Origem *
              </label>
              <input
                type="text"
                placeholder="Ex: UFPE, IFPE, UPE, UNICAP"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border-2 border-slate-300 rounded-none text-[#071E41] bg-white placeholder:text-slate-400 font-medium focus:outline-none focus:border-[#1351B4] focus:ring-1 focus:ring-[#1351B4]"
                value={externalSubject.sourceInstitution}
                onChange={(e) =>
                  setExternalSubject({ ...externalSubject, sourceInstitution: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-extrabold text-[#071E41] uppercase tracking-wide mb-1.5">
                Curso de Origem
              </label>
              <input
                type="text"
                placeholder="Ex: Ciência da Computação, Engenharia de Software"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border-2 border-slate-300 rounded-none text-[#071E41] bg-white placeholder:text-slate-400 font-medium focus:outline-none focus:border-[#1351B4] focus:ring-1 focus:ring-[#1351B4]"
                value={externalSubject.sourceCourse}
                onChange={(e) =>
                  setExternalSubject({ ...externalSubject, sourceCourse: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-extrabold text-[#071E41] uppercase tracking-wide mb-1.5">
                Nome da Disciplina Cursada *
              </label>
              <input
                type="text"
                placeholder="Ex: Algoritmos e Programação de Computadores"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm border-2 border-slate-300 rounded-none text-[#071E41] bg-white placeholder:text-slate-400 font-medium focus:outline-none focus:border-[#1351B4] focus:ring-1 focus:ring-[#1351B4]"
                value={externalSubject.name}
                onChange={(e) =>
                  setExternalSubject({ ...externalSubject, name: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-[#071E41] uppercase tracking-wide mb-1.5">
                  Carga Horária (h) *
                </label>
                <input
                  type="number"
                  placeholder="Ex: 60"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm border-2 border-slate-300 rounded-none text-[#071E41] bg-white placeholder:text-slate-400 font-bold focus:outline-none focus:border-[#1351B4] focus:ring-1 focus:ring-[#1351B4]"
                  value={externalSubject.workloadHours}
                  onChange={(e) =>
                    setExternalSubject({ ...externalSubject, workloadHours: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-extrabold text-[#071E41] uppercase tracking-wide mb-1.5">
                  Nota Final
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Ex: 8.5"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm border-2 border-slate-300 rounded-none text-[#071E41] bg-white placeholder:text-slate-400 font-bold focus:outline-none focus:border-[#1351B4] focus:ring-1 focus:ring-[#1351B4]"
                  value={externalSubject.finalGrade}
                  onChange={(e) =>
                    setExternalSubject({ ...externalSubject, finalGrade: e.target.value })
                  }
                />
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs sm:text-sm font-extrabold text-[#071E41] uppercase tracking-wide">
                Ementa / Conteúdo Programático Cursado *
              </label>
              <span className="text-[11px] text-slate-500 font-semibold uppercase">
                Cole o texto do programa oficial
              </span>
            </div>
            <textarea
              rows={5}
              placeholder="Cole aqui os tópicos, objetivos e conteúdo programático da disciplina cursada..."
              className="w-full p-3.5 text-xs sm:text-sm border-2 border-slate-300 rounded-none text-[#071E41] bg-white placeholder:text-slate-400 font-medium focus:outline-none focus:border-[#1351B4] focus:ring-1 focus:ring-[#1351B4] leading-relaxed"
              value={externalSubject.syllabus}
              onChange={(e) =>
                setExternalSubject({ ...externalSubject, syllabus: e.target.value })
              }
            />
          </div>

          {/* Alerta de Carga Horária Dinâmico */}
          {currentSubject && externalSubject.workloadHours && (
            <div
              className={`p-4 border-l-4 flex items-start sm:items-center gap-3 ${
                Number(externalSubject.workloadHours) >= currentSubject.workloadHours
                  ? "bg-emerald-50 text-emerald-950 border-emerald-600"
                  : "bg-red-50 text-red-950 border-red-600"
              }`}
            >
              {Number(externalSubject.workloadHours) >= currentSubject.workloadHours ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5 sm:mt-0" />
              )}
              <div className="text-xs sm:text-sm leading-relaxed">
                <strong className="uppercase">Carga Horária:</strong> Você informou{" "}
                <span className="font-black underline">{externalSubject.workloadHours}</span> de{" "}
                <span className="font-black">{currentSubject.workloadHours} horas</span> exigidas pela UFRPE.{" "}
                {Number(externalSubject.workloadHours) >= currentSubject.workloadHours ? (
                  <span className="text-emerald-800 font-bold block sm:inline">
                    Atende à exigência da Rural (CH igual ou superior).
                  </span>
                ) : (
                  <span className="text-red-800 font-bold block sm:inline">
                    CH insuficiente! A Rural indefere qualquer dispensa com CH menor.
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Alerta de Nota Dinâmico */}
          {externalSubject.finalGrade && Number(externalSubject.finalGrade) < 7.0 && (
            <div className="p-4 border-l-4 border-red-600 bg-red-50 text-red-950 flex items-start sm:items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5 sm:mt-0" />
              <div className="text-xs sm:text-sm leading-relaxed">
                <strong className="uppercase">Nota de Aproveitamento:</strong> Você informou nota{" "}
                <span className="font-black underline">{externalSubject.finalGrade}</span>. A UFRPE exige nota mínima de 7,0 para aprovação do pedido de dispensa.
              </div>
            </div>
          )}

          {analysisError && (
            <div className="p-4 bg-red-50 text-red-900 border-l-4 border-red-600 flex items-center gap-2 text-xs sm:text-sm font-bold">
              <XCircle className="w-5 h-5 shrink-0 text-red-700" />
              <span>{analysisError}</span>
            </div>
          )}

          {/* Botão Principal de Disparo */}
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={handleAnalyze}
            className={`w-full py-4 px-6 rounded-none font-black text-sm sm:text-base text-white uppercase tracking-wider flex items-center justify-center gap-2.5 transition shadow-xs ${
              isAnalyzing
                ? "bg-[#071E41] opacity-90 cursor-wait"
                : "bg-[#1351B4] hover:bg-[#071E41] cursor-pointer"
            }`}
          >
            <Sparkles className="w-5 h-5 text-white shrink-0" />
            <span>Analisar Viabilidade com IA</span>
            <ArrowRight className="w-5 h-5 shrink-0" />
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MODAL DE RESULTADO DA IA (PAINEL OFICIAL RETANGULAR)     */}
      {/* ======================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-none max-w-3xl w-full border-2 border-[#071E41] shadow-2xl overflow-hidden my-auto sm:my-8 max-h-[94vh] flex flex-col animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-5 py-4 bg-[#071E41] text-white flex items-center justify-between border-b-2 border-[#1351B4] shrink-0">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-[#1351B4] shrink-0" />
                <h3 className="font-black text-white text-base sm:text-lg uppercase tracking-wide truncate">
                  Parecer Técnico de Dispensa
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-white hover:text-slate-300 p-1 rounded-none transition cursor-pointer"
                aria-label="Fechar modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-7 space-y-6 overflow-y-auto flex-1">
              {/* Carregamento */}
              {isAnalyzing && (
                <div className="py-12 sm:py-20 px-4 text-center space-y-4">
                  <div className="w-12 h-12 border-4 border-[#1351B4] border-t-transparent animate-spin mx-auto" />
                  <div className="space-y-1">
                    <p className="text-base font-black text-[#071E41] uppercase tracking-wide">
                      Avaliando equivalência curricular com IA...
                    </p>
                    <p className="text-xs text-slate-600 max-w-md mx-auto">
                      Realizando leitura semântica comparativa com as ementas oficiais do PPC da UFRPE.
                    </p>
                  </div>
                </div>
              )}

              {/* Erro */}
              {!isAnalyzing && analysisError && (
                <div className="p-4 bg-red-50 text-red-900 border-l-4 border-red-600 space-y-1">
                  <div className="flex items-center gap-2 font-black text-sm uppercase">
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                    <span>Erro ao processar análise</span>
                  </div>
                  <p className="text-xs text-red-800">{analysisError}</p>
                </div>
              )}

              {/* Resultado */}
              {!isAnalyzing && analysisResult && (
                <div className="space-y-6">
                  {/* Banner de Veredito */}
                  <div
                    className={`p-4 sm:p-5 border-l-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      analysisResult.verdict === "APTO"
                        ? "bg-emerald-50 border-emerald-600 text-emerald-950"
                        : "bg-red-50 border-red-600 text-red-950"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      {analysisResult.verdict === "APTO" ? (
                        <CheckCircle2 className="w-10 h-10 sm:w-12 sm:h-12 text-emerald-700 shrink-0" />
                      ) : (
                        <XCircle className="w-10 h-10 sm:w-12 sm:h-12 text-red-700 shrink-0" />
                      )}
                      <div>
                        <span className="text-[11px] font-black uppercase tracking-wider block text-slate-700">
                          Veredito Regulamentar da Análise
                        </span>
                        <h4 className="text-xl sm:text-2xl md:text-3xl font-black uppercase tracking-tight">
                          {analysisResult.verdict === "APTO"
                            ? "APTO À DISPENSA"
                            : "INAPTO À DISPENSA"}
                        </h4>
                      </div>
                    </div>

                    <span
                      className={`text-xs px-3.5 py-1.5 font-black uppercase tracking-wider self-start sm:self-auto ${
                        analysisResult.verdict === "APTO"
                          ? "bg-emerald-200 text-emerald-950"
                          : "bg-red-200 text-red-950"
                      }`}
                    >
                      {analysisResult.verdict === "APTO" ? "Deferido" : "Indeferido"}
                    </span>
                  </div>

                  {/* 3 Cartões de Métricas (Tabela Oficial) */}
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
                    <div className="bg-[#F8F8F8] p-3 sm:p-4 border-2 border-slate-300 text-center space-y-1">
                      <span className="text-[10px] sm:text-xs uppercase font-black text-[#071E41] block truncate">
                        Carga Horária
                      </span>
                      <span
                        className={`text-lg sm:text-2xl font-black block ${
                          analysisResult.passedWorkloadRequirement
                            ? "text-emerald-700"
                            : "text-red-700"
                        }`}
                      >
                        {analysisResult.workloadPercentage}%
                      </span>
                      <span
                        className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 inline-block uppercase truncate max-w-full ${
                          analysisResult.passedWorkloadRequirement
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-red-100 text-red-900"
                        }`}
                      >
                        {analysisResult.passedWorkloadRequirement ? "≥ 100% (Aprovado)" : "< 100%"}
                      </span>
                    </div>

                    <div className="bg-[#F8F8F8] p-3 sm:p-4 border-2 border-slate-300 text-center space-y-1">
                      <span className="text-[10px] sm:text-xs uppercase font-black text-[#071E41] block truncate">
                        Ementa
                      </span>
                      <span
                        className={`text-lg sm:text-2xl font-black block ${
                          analysisResult.passedSyllabusRequirement
                            ? "text-emerald-700"
                            : "text-red-700"
                        }`}
                      >
                        {analysisResult.syllabusPercentage}%
                      </span>
                      <span
                        className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 inline-block uppercase truncate max-w-full ${
                          analysisResult.passedSyllabusRequirement
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-red-100 text-red-900"
                        }`}
                      >
                        {analysisResult.passedSyllabusRequirement ? "≥ 80% (Aprovado)" : "< 80%"}
                      </span>
                    </div>

                    <div className="bg-[#F8F8F8] p-3 sm:p-4 border-2 border-slate-300 text-center space-y-1">
                      <span className="text-[10px] sm:text-xs uppercase font-black text-[#071E41] block truncate">
                        Nota
                      </span>
                      <span
                        className={`text-lg sm:text-2xl font-black block ${
                          analysisResult.passedGradeRequirement
                            ? "text-emerald-700"
                            : "text-red-700"
                        }`}
                      >
                        {analysisResult.passedGradeRequirement ? "Aprovado" : "Reprovado"}
                      </span>
                      <span
                        className={`text-[10px] sm:text-xs font-bold px-2 py-0.5 inline-block uppercase truncate max-w-full ${
                          analysisResult.passedGradeRequirement
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-red-100 text-red-900"
                        }`}
                      >
                        {analysisResult.passedGradeRequirement ? "≥ 7.0 (Aprovado)" : "< 7.0"}
                      </span>
                    </div>
                  </div>

                  {/* Tópicos Identificados */}
                  <div className="space-y-3 bg-[#F8F8F8] p-4 border-2 border-slate-300">
                    {analysisResult.topicsMatched.length > 0 && (
                      <div>
                        <span className="text-xs font-black text-[#071E41] uppercase tracking-wide flex items-center gap-1.5 mb-2">
                          <Check className="w-4 h-4 text-emerald-700 shrink-0 stroke-[3]" />
                          Conteúdos Contemplados:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {analysisResult.topicsMatched.map((topic, i) => (
                            <span
                              key={i}
                              className="bg-emerald-100 text-emerald-950 font-bold border border-emerald-300 px-2.5 py-1 text-xs"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysisResult.topicsMissing.length > 0 && (
                      <div>
                        <span className="text-xs font-black text-[#071E41] uppercase tracking-wide flex items-center gap-1.5 mb-2">
                          <X className="w-4 h-4 text-red-700 shrink-0 stroke-[3]" />
                          Conteúdos Faltantes da UFRPE:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {analysisResult.topicsMissing.map((topic, i) => (
                            <span
                              key={i}
                              className="bg-red-100 text-red-950 font-bold border border-red-300 px-2.5 py-1 text-xs"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Parecer Acadêmico Formal */}
                  <div className="border-l-4 border-[#1351B4] bg-[#F8F8F8] p-4 border-y border-r border-slate-300 space-y-2">
                    <span className="text-xs sm:text-sm font-black text-[#071E41] flex items-center gap-1.5 uppercase tracking-wide">
                      <FileText className="w-4 h-4 text-[#1351B4] shrink-0" />
                      Parecer Consolidado da Avaliação:
                    </span>
                    <p className="text-xs sm:text-sm text-slate-800 leading-relaxed italic bg-white p-3.5 border border-slate-300 whitespace-pre-line">
                      &ldquo;{analysisResult.reasoning}&rdquo;
                    </p>
                  </div>

                  {/* Oficializar Simulação */}
                  <div className="p-4 sm:p-5 bg-[#F8F8F8] border-2 border-slate-300 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-slate-300">
                      <h4 className="text-xs sm:text-sm font-black text-[#071E41] uppercase tracking-wide">
                        Oficializar Simulação
                      </h4>
                      <span className="text-[11px] text-slate-500 font-semibold uppercase">
                        Opcional para protocolo acadêmico
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Nome Completo do Aluno *"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-none text-[#071E41] bg-white placeholder:text-slate-400 font-medium focus:border-[#1351B4] focus:outline-none"
                        value={studentData.name}
                        onChange={(e) =>
                          setStudentData({ ...studentData, name: e.target.value })
                        }
                      />
                      <input
                        type="text"
                        placeholder="CPF *"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-none text-[#071E41] bg-white placeholder:text-slate-400 font-medium focus:border-[#1351B4] focus:outline-none"
                        value={studentData.cpf}
                        onChange={(e) =>
                          setStudentData({ ...studentData, cpf: e.target.value })
                        }
                      />
                      <input
                        type="text"
                        placeholder="Matrícula UFRPE"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-none text-[#071E41] bg-white placeholder:text-slate-400 font-medium focus:border-[#1351B4] focus:outline-none"
                        value={studentData.enrollmentNumber}
                        onChange={(e) =>
                          setStudentData({ ...studentData, enrollmentNumber: e.target.value })
                        }
                      />
                      <input
                        type="text"
                        placeholder="Telefone de Contato"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-none text-[#071E41] bg-white placeholder:text-slate-400 font-medium focus:border-[#1351B4] focus:outline-none"
                        value={studentData.phone}
                        onChange={(e) =>
                          setStudentData({ ...studentData, phone: e.target.value })
                        }
                      />
                    </div>

                    {savedSuccess ? (
                      <div className="p-3 bg-emerald-100 text-emerald-950 text-xs font-bold border border-emerald-400 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                        <span>Requerimento registrado com sucesso! Protocolo #{savedRequestId}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={handleSave}
                        className="w-full py-3 px-4 bg-[#071E41] hover:bg-[#041228] text-white text-xs sm:text-sm font-black uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        {isSaving ? (
                          <span>Salvando requerimento...</span>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            <span>Salvar Requerimento</span>
                          </>
                        )}
                      </button>
                    )}

                    {/* Documentos Oficiais para Download */}
                    <div className="pt-3 border-t-2 border-slate-300 space-y-3">
                      <span className="text-xs font-black text-[#071E41] uppercase tracking-wide block">
                        Documentos para Formalização do Pedido
                      </span>

                      {/* 1. Formulário de Dispensa UFRPE (PDF) */}
                      <div className="p-3 bg-white border border-slate-300 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <div className="text-left">
                          <span className="text-xs font-bold text-[#071E41] uppercase block">
                            Formulário Oficial de Dispensa (UFRPE)
                          </span>
                          <span className="text-[11px] text-slate-600 block">
                            Documento oficial para preenchimento e abertura de processo acadêmico na UFRPE.
                          </span>
                        </div>
                        <a
                          href="/dispensa-de-disciplina-ufrpe.pdf"
                          download="DISPENSA DE DISCIPLINA - UFRPE.pdf"
                          className="px-3.5 py-2 bg-white hover:bg-[#e8f0fe] text-[#1351B4] border-2 border-[#1351B4] text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition shrink-0 cursor-pointer"
                        >
                          <Download className="w-4 h-4 stroke-[2.5]" />
                          <span>Baixar PDF Oficial</span>
                        </a>
                      </div>

                      {/* 2. Requerimento para Faculdade Anterior (DOC) */}
                      <div className="p-3 bg-white border border-slate-300 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                        <div className="text-left">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-[#071E41] uppercase block">
                              Solicitação à Faculdade Anterior (.DOC)
                            </span>
                            <InfoTooltip title="Requerimento para Faculdade de Origem (.doc)" align="left">
                              <p className="text-slate-800 font-semibold mb-1">
                                Documento para envio à sua faculdade anterior
                              </p>
                              <p className="text-slate-600 leading-relaxed">
                                Modelo de requerimento formal editável para você encaminhar à sua faculdade ou universidade anterior, solicitando a emissão de histórico escolar autenticado e ementas carimbadas para instruir o processo de dispensa na UFRPE.
                              </p>
                            </InfoTooltip>
                          </div>
                          <span className="text-[11px] text-slate-600 block">
                            Modelo editável para solicitar histórico e ementas carimbadas na instituição de origem.
                          </span>
                        </div>
                        <a
                          href="/solicitacao-aproveitamento-disciplina.doc"
                          download="SOLICITACAO DE DOCUMENTOS - APROVEITAMENTO DE DISCIPLINA.doc"
                          className="px-3.5 py-2 bg-white hover:bg-[#e8f0fe] text-[#1351B4] border-2 border-[#1351B4] text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition shrink-0 cursor-pointer"
                        >
                          <Download className="w-4 h-4 stroke-[2.5]" />
                          <span>Baixar Modelo (.DOC)</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 bg-[#F1F5F9] border-t-2 border-slate-300 flex items-center justify-between gap-2 shrink-0">
              <span className="text-xs text-slate-600 font-bold uppercase tracking-wide truncate">
                UFRPE • Pró-Reitoria de Ensino
              </span>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-5 py-2 bg-white hover:bg-slate-100 text-[#071E41] border border-slate-300 text-xs font-bold uppercase tracking-wider transition cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
