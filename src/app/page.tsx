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

  // Manipular troca de curso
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

  // Manipular troca de disciplina
  const handleSubjectChange = (newSubjectId: number) => {
    setSelectedSubjectId(newSubjectId);
    setActiveExample(null);
  };

  // Opções para o componente SearchableSelect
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

  // Carregamento de Exemplos
  const loadExample = (type: ExampleType) => {
    setActiveExample(type);
    setAnalysisError(null);
    setAnalysisResult(null);

    // Ajusta o curso e a disciplina alvo para Princípios de Programação em BSI (60h)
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
        workloadHours: "45", // 45h < 60h!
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
        finalGrade: "5.5", // 5.5 < 7.0!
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

  // Limpar formulário de disciplina cursada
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

  // Disparar Análise e abrir modal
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

  // Salvar no Banco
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
    <div className="max-w-4xl mx-auto space-y-5 pb-16 px-1 sm:px-4">
      {/* Cabeçalho da Página com Tooltip de Requisitos */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-[#071E41] tracking-tight">
              Simulador de Dispensa de Disciplinas
            </h1>
            <InfoTooltip title="Critérios para Aprovação da Dispensa" align="left">
              <div className="space-y-2 text-xs">
                <p className="font-semibold text-[#071E41]">
                  Para que a dispensa seja deferida pela UFRPE, o pedido deve cumprir simultaneamente os 3 requisitos:
                </p>
                <div className="space-y-1.5 pl-1">
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#1351B4] shrink-0">•</span>
                    <span>
                      <strong className="text-[#071E41]">Carga Horária:</strong> Deve ser igual ou superior (≥ 100%) à carga horária da disciplina na UFRPE.
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#1351B4] shrink-0">•</span>
                    <span>
                      <strong className="text-[#071E41]">Ementa / Conteúdo:</strong> Equivalência de pelo menos 80% dos tópicos essenciais.
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold text-[#1351B4] shrink-0">•</span>
                    <span>
                      <strong className="text-[#071E41]">Nota Final:</strong> Nota de aproveitamento mínima de 7,0 na disciplina cursada.
                    </span>
                  </div>
                </div>
              </div>
            </InfoTooltip>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Validação acadêmica de equivalência curricular e carga horária • UFRPE
          </p>
        </div>
      </div>

      {/* ======================================================== */}
      {/* SEÇÃO DE EXEMPLOS (LOCALIZADA NO TOPO DA PÁGINA)          */}
      {/* ======================================================== */}
      <div className="bg-white rounded-xl border border-slate-200 p-3.5 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#071E41] tracking-wide uppercase">
              Exemplos:
            </span>
            <span className="text-[11px] text-slate-500">
              Preencha automaticamente os dados da página para simular cada caso:
            </span>
          </div>
          {activeExample && (
            <button
              type="button"
              onClick={handleClearExternal}
              className="text-[11px] text-[#1351B4] hover:text-[#071E41] font-semibold flex items-center gap-1 self-start sm:self-auto cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Limpar campos</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Exemplo 1: Apto */}
          <button
            type="button"
            onClick={() => loadExample("apto")}
            className={`p-2.5 rounded-lg border text-left transition flex flex-col justify-between cursor-pointer ${
              activeExample === "apto"
                ? "bg-[#e8f0fe] border-[#1351B4] ring-2 ring-[#1351B4]/20"
                : "bg-[#F8F8F8] hover:bg-slate-100 border-slate-200 hover:border-[#1351B4]"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-bold text-[#071E41]">Apto</span>
              <span className="w-2 h-2 rounded-full bg-emerald-600" />
            </div>
            <span className="text-[10px] text-slate-500 leading-tight">
              UFPE • 60h • Nota 8.5
            </span>
          </button>

          {/* Exemplo 2: Inapto por Carga Horária */}
          <button
            type="button"
            onClick={() => loadExample("ch_menor")}
            className={`p-2.5 rounded-lg border text-left transition flex flex-col justify-between cursor-pointer ${
              activeExample === "ch_menor"
                ? "bg-[#e8f0fe] border-[#1351B4] ring-2 ring-[#1351B4]/20"
                : "bg-[#F8F8F8] hover:bg-slate-100 border-slate-200 hover:border-[#1351B4]"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-bold text-[#071E41]">
                Inapto por Carga Horária
              </span>
              <span className="w-2 h-2 rounded-full bg-red-600" />
            </div>
            <span className="text-[10px] text-slate-500 leading-tight">
              CH 45h &lt; 60h da UFRPE
            </span>
          </button>

          {/* Exemplo 3: Inapto por Nota */}
          <button
            type="button"
            onClick={() => loadExample("nota_baixa")}
            className={`p-2.5 rounded-lg border text-left transition flex flex-col justify-between cursor-pointer ${
              activeExample === "nota_baixa"
                ? "bg-[#e8f0fe] border-[#1351B4] ring-2 ring-[#1351B4]/20"
                : "bg-[#F8F8F8] hover:bg-slate-100 border-slate-200 hover:border-[#1351B4]"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-bold text-[#071E41]">
                Inapto por Nota
              </span>
              <span className="w-2 h-2 rounded-full bg-red-600" />
            </div>
            <span className="text-[10px] text-slate-500 leading-tight">
              Nota 5.5 &lt; 7.0 mínima
            </span>
          </button>

          {/* Exemplo 4: Inapto por Ementa */}
          <button
            type="button"
            onClick={() => loadExample("ementa_invalida")}
            className={`p-2.5 rounded-lg border text-left transition flex flex-col justify-between cursor-pointer ${
              activeExample === "ementa_invalida"
                ? "bg-[#e8f0fe] border-[#1351B4] ring-2 ring-[#1351B4]/20"
                : "bg-[#F8F8F8] hover:bg-slate-100 border-slate-200 hover:border-[#1351B4]"
            }`}
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-bold text-[#071E41]">
                Inapto por Ementa
              </span>
              <span className="w-2 h-2 rounded-full bg-red-600" />
            </div>
            <span className="text-[10px] text-slate-500 leading-tight">
              Informática vs Programação
            </span>
          </button>
        </div>
      </div>

      {/* Formulário Principal */}
      <div className="space-y-5 sm:space-y-6">
        {/* ======================================================== */}
        {/* BLOCO 1: DISCIPLINA A SER DISPENSADA                      */}
        {/* ======================================================== */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-7 h-7 rounded-lg bg-[#071E41] text-white flex items-center justify-center font-bold text-xs shrink-0">
              1
            </div>
            <h2 className="font-bold text-[#071E41] text-sm sm:text-base">
              Disciplina a ser dispensada
            </h2>
          </div>

          {loadingCourses ? (
            <div className="py-6 text-center text-xs text-slate-500">
              Carregando dados curriculares da UFRPE...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              {/* Busca de Curso com Tooltip BSI e ADM */}
              <SearchableSelect
                label="Curso da UFRPE"
                placeholder="Selecione ou busque o curso..."
                searchPlaceholder="Digite o nome ou código (ex: BSI, ADM)..."
                options={courseOptions}
                value={selectedCourseId}
                onChange={handleCourseChange}
                infoTooltip={
                  <InfoTooltip title="Abrangência de Cursos" align="left">
                    <p className="text-slate-700">
                      Por enquanto, o sistema abrange apenas as disciplinas dos cursos de{" "}
                      <strong className="text-[#071E41]">Sistemas de Informação (BSI)</strong> e{" "}
                      <strong className="text-[#071E41]">Administração (ADM)</strong> da UFRPE.
                    </p>
                    <p className="text-slate-500 text-[11px] mt-1">
                      Outros cursos da universidade serão integrados em atualizações futuras.
                    </p>
                  </InfoTooltip>
                }
              />

              {/* Busca da Disciplina com filtro em tempo real */}
              <SearchableSelect
                label="Disciplina a Dispensar"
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
            <div className="bg-[#F8F8F8] rounded-xl p-3.5 sm:p-4 border border-slate-200 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <span className="text-xs font-bold text-[#071E41] uppercase tracking-wide">
                  Ementa Oficial no PPC da UFRPE
                </span>
                <span className="px-2.5 py-1 rounded bg-[#e8f0fe] text-[#1351B4] font-bold text-xs border border-[#1351B4]/20 self-start sm:self-auto">
                  Carga Horária Obrigatória: {currentSubject.workloadHours}h
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic bg-white p-3 rounded-lg border border-slate-200">
                &ldquo;{currentSubject.syllabus}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* ======================================================== */}
        {/* BLOCO 2: DISCIPLINA CURSADA                              */}
        {/* ======================================================== */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4 sm:space-y-5">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-7 h-7 rounded-lg bg-[#071E41] text-white flex items-center justify-center font-bold text-xs shrink-0">
              2
            </div>
            <h2 className="font-bold text-[#071E41] text-sm sm:text-base">
              Disciplina Cursada
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-bold text-[#071E41] mb-1">
                Instituição de Origem *
              </label>
              <input
                type="text"
                placeholder="Ex: UFPE, IFPE, UPE, UNICAP"
                className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg text-[#071E41] bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1351B4] focus:border-[#1351B4]"
                value={externalSubject.sourceInstitution}
                onChange={(e) =>
                  setExternalSubject({ ...externalSubject, sourceInstitution: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#071E41] mb-1">
                Curso de Origem
              </label>
              <input
                type="text"
                placeholder="Ex: Ciência da Computação, Engenharia de Software"
                className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg text-[#071E41] bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1351B4] focus:border-[#1351B4]"
                value={externalSubject.sourceCourse}
                onChange={(e) =>
                  setExternalSubject({ ...externalSubject, sourceCourse: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#071E41] mb-1">
                Nome da Disciplina Cursada *
              </label>
              <input
                type="text"
                placeholder="Ex: Algoritmos e Programação de Computadores"
                className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg text-[#071E41] bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1351B4] focus:border-[#1351B4]"
                value={externalSubject.name}
                onChange={(e) =>
                  setExternalSubject({ ...externalSubject, name: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <div>
                <label className="block text-xs font-bold text-[#071E41] mb-1">
                  Carga Horária (h) *
                </label>
                <input
                  type="number"
                  placeholder="Ex: 60"
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg text-[#071E41] bg-white placeholder:text-slate-400 font-semibold focus:outline-none focus:ring-2 focus:ring-[#1351B4] focus:border-[#1351B4]"
                  value={externalSubject.workloadHours}
                  onChange={(e) =>
                    setExternalSubject({ ...externalSubject, workloadHours: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#071E41] mb-1">
                  Nota Final
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Ex: 8.5"
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg text-[#071E41] bg-white placeholder:text-slate-400 font-semibold focus:outline-none focus:ring-2 focus:ring-[#1351B4] focus:border-[#1351B4]"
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
              <label className="block text-xs font-bold text-[#071E41]">
                Ementa / Conteúdo Programático Cursado *
              </label>
              <span className="text-[11px] text-slate-500">
                Cole o texto do programa oficial
              </span>
            </div>
            <textarea
              rows={4}
              placeholder="Cole aqui os tópicos, objetivos e conteúdo programático da disciplina cursada..."
              className="w-full p-3 text-xs sm:text-sm border border-slate-300 rounded-lg text-[#071E41] bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1351B4] focus:border-[#1351B4] leading-relaxed"
              value={externalSubject.syllabus}
              onChange={(e) =>
                setExternalSubject({ ...externalSubject, syllabus: e.target.value })
              }
            />
          </div>

          {/* Alerta de Carga Horária Dinâmico */}
          {currentSubject && externalSubject.workloadHours && (
            <div
              className={`p-3 sm:p-3.5 rounded-lg text-xs font-medium flex items-start sm:items-center gap-2.5 border ${
                Number(externalSubject.workloadHours) >= currentSubject.workloadHours
                  ? "bg-emerald-50 text-emerald-950 border-emerald-300"
                  : "bg-red-50 text-red-950 border-red-300"
              }`}
            >
              {Number(externalSubject.workloadHours) >= currentSubject.workloadHours ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5 sm:mt-0" />
              )}
              <div className="leading-relaxed">
                <strong>Carga Horária:</strong> Você informou{" "}
                <span className="font-bold underline">{externalSubject.workloadHours}h</span> contra{" "}
                <span className="font-bold">{currentSubject.workloadHours}h</span> exigidas pela UFRPE.{" "}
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
            <div className="p-3 sm:p-3.5 rounded-lg text-xs font-medium flex items-start sm:items-center gap-2.5 border bg-red-50 text-red-950 border-red-300">
              <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5 sm:mt-0" />
              <div className="leading-relaxed">
                <strong>Nota Final:</strong> Você informou nota{" "}
                <span className="font-bold underline">{externalSubject.finalGrade}</span>. A UFRPE exige nota final igual ou superior a 7,0 para aprovação do pedido de dispensa.
              </div>
            </div>
          )}

          {analysisError && (
            <div className="p-3 bg-red-50 text-red-900 rounded-lg text-xs border border-red-300 flex items-center gap-2 font-medium">
              <XCircle className="w-4 h-4 shrink-0 text-red-700" />
              <span>{analysisError}</span>
            </div>
          )}

          {/* Botão Principal de Disparo */}
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={handleAnalyze}
            className={`w-full py-3.5 px-4 sm:px-6 rounded-xl font-bold text-sm sm:text-base text-white flex items-center justify-center gap-2 shadow-xs transition ${
              isAnalyzing
                ? "bg-[#071E41] opacity-90 cursor-wait"
                : "bg-[#1351B4] hover:bg-[#0e3f8c] cursor-pointer"
            }`}
          >
            <Sparkles className="w-5 h-5 text-white/90 shrink-0" />
            <span>Analisar Viabilidade com IA</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </button>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MODAL DE RESULTADO DA IA (TOTALMENTE RESPONSIVO)         */}
      {/* ======================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/70 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-200 shadow-2xl overflow-hidden my-auto sm:my-8 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[#071E41] text-white flex items-center justify-between border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2 sm:gap-2.5">
                <Sparkles className="w-5 h-5 text-[#1351B4] shrink-0" />
                <h3 className="font-bold text-white text-sm sm:text-base truncate">
                  Parecer Técnico de Dispensa
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-white/70 hover:text-white p-1 rounded-lg transition cursor-pointer"
                aria-label="Fechar modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="p-4 sm:p-6 space-y-4 sm:space-y-6 overflow-y-auto flex-1">
              {/* Estado de Carregamento */}
              {isAnalyzing && (
                <div className="py-10 sm:py-16 px-4 text-center space-y-4">
                  <div className="w-12 h-12 border-4 border-[#1351B4] border-t-transparent rounded-full animate-spin mx-auto" />
                  <div className="space-y-1">
                    <p className="text-base font-bold text-[#071E41]">
                      Avaliando ementa com inteligência computacional...
                    </p>
                    <p className="text-xs text-slate-600 max-w-sm mx-auto">
                      Realizando leitura semântica detalhada, conferindo regras de carga horária e tópicos do PPC da UFRPE.
                    </p>
                  </div>
                </div>
              )}

              {/* Erro na análise */}
              {!isAnalyzing && analysisError && (
                <div className="p-4 bg-red-50 text-red-900 rounded-xl border border-red-300 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm">
                    <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                    <span>Erro ao processar análise</span>
                  </div>
                  <p className="text-xs text-red-800">{analysisError}</p>
                </div>
              )}

              {/* Resultado Completo */}
              {!isAnalyzing && analysisResult && (
                <div className="space-y-5 sm:space-y-6">
                  {/* Banner de Veredito */}
                  <div
                    className={`p-4 sm:p-5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      analysisResult.verdict === "APTO"
                        ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                        : "bg-red-50 border-red-300 text-red-950"
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:gap-3.5">
                      {analysisResult.verdict === "APTO" ? (
                        <CheckCircle2 className="w-9 h-9 sm:w-10 sm:h-10 text-emerald-700 shrink-0" />
                      ) : (
                        <XCircle className="w-9 h-9 sm:w-10 sm:h-10 text-red-700 shrink-0" />
                      )}
                      <div>
                        <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider block text-slate-700">
                          Veredito Regulamentar
                        </span>
                        <h4 className="text-lg sm:text-xl font-black">
                          {analysisResult.verdict === "APTO"
                            ? "APTO À DISPENSA"
                            : "INAPTO À DISPENSA"}
                        </h4>
                      </div>
                    </div>

                    <span
                      className={`text-xs px-3 py-1.5 rounded-full font-extrabold uppercase tracking-wide self-start sm:self-auto ${
                        analysisResult.verdict === "APTO"
                          ? "bg-emerald-200 text-emerald-950"
                          : "bg-red-200 text-red-950"
                      }`}
                    >
                      {analysisResult.verdict === "APTO" ? "Deferível" : "Indeferível"}
                    </span>
                  </div>

                  {/* 3 Cartões de Métricas (Responsivos) */}
                  <div className="grid grid-cols-3 gap-2 sm:gap-3">
                    <div className="bg-[#F8F8F8] p-2.5 sm:p-3 rounded-xl border border-slate-200 text-center space-y-1">
                      <span className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-700 block truncate">
                        Carga Horária
                      </span>
                      <span
                        className={`text-base sm:text-xl font-black block ${
                          analysisResult.passedWorkloadRequirement
                            ? "text-emerald-700"
                            : "text-red-700"
                        }`}
                      >
                        {analysisResult.workloadPercentage}%
                      </span>
                      <span
                        className={`text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full inline-block truncate max-w-full ${
                          analysisResult.passedWorkloadRequirement
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-red-100 text-red-900"
                        }`}
                      >
                        {analysisResult.passedWorkloadRequirement ? "≥ 100% (Aprovado)" : "< 100%"}
                      </span>
                    </div>

                    <div className="bg-[#F8F8F8] p-2.5 sm:p-3 rounded-xl border border-slate-200 text-center space-y-1">
                      <span className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-700 block truncate">
                        Ementa
                      </span>
                      <span
                        className={`text-base sm:text-xl font-black block ${
                          analysisResult.passedSyllabusRequirement
                            ? "text-emerald-700"
                            : "text-red-700"
                        }`}
                      >
                        {analysisResult.syllabusPercentage}%
                      </span>
                      <span
                        className={`text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full inline-block truncate max-w-full ${
                          analysisResult.passedSyllabusRequirement
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-red-100 text-red-900"
                        }`}
                      >
                        {analysisResult.passedSyllabusRequirement ? "≥ 80% (Aprovado)" : "< 80%"}
                      </span>
                    </div>

                    <div className="bg-[#F8F8F8] p-2.5 sm:p-3 rounded-xl border border-slate-200 text-center space-y-1">
                      <span className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-700 block truncate">
                        Nota
                      </span>
                      <span
                        className={`text-base sm:text-xl font-black block ${
                          analysisResult.passedGradeRequirement
                            ? "text-emerald-700"
                            : "text-red-700"
                        }`}
                      >
                        {analysisResult.passedGradeRequirement ? "Aprovado" : "Reprovado"}
                      </span>
                      <span
                        className={`text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full inline-block truncate max-w-full ${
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
                  <div className="space-y-3 bg-[#F8F8F8] p-3.5 sm:p-4 rounded-xl border border-slate-200">
                    {analysisResult.topicsMatched.length > 0 && (
                      <div>
                        <span className="text-xs font-bold text-[#071E41] flex items-center gap-1 mb-1.5">
                          <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          Conteúdos Contemplados:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {analysisResult.topicsMatched.map((topic, i) => (
                            <span
                              key={i}
                              className="bg-emerald-100 text-emerald-950 font-medium border border-emerald-300 px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {analysisResult.topicsMissing.length > 0 && (
                      <div>
                        <span className="text-xs font-bold text-[#071E41] flex items-center gap-1 mb-1.5">
                          <X className="w-3.5 h-3.5 text-red-600 shrink-0" />
                          Conteúdos Faltantes da UFRPE:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {analysisResult.topicsMissing.map((topic, i) => (
                            <span
                              key={i}
                              className="bg-red-100 text-red-950 font-medium border border-red-300 px-2 sm:px-2.5 py-1 rounded-md text-[11px] sm:text-xs"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Parecer Acadêmico Formal */}
                  <div className="bg-[#F8F8F8] p-3.5 sm:p-4 rounded-xl border border-slate-200 space-y-2">
                    <span className="text-xs font-bold text-[#071E41] flex items-center gap-1.5 uppercase tracking-wide">
                      <FileText className="w-4 h-4 text-[#1351B4] shrink-0" />
                      Parecer Consolidado da Avaliação:
                    </span>
                    <p className="text-xs text-slate-800 leading-relaxed italic bg-white p-3 sm:p-3.5 rounded-lg border border-slate-200 whitespace-pre-line">
                      &ldquo;{analysisResult.reasoning}&rdquo;
                    </p>
                  </div>

                  {/* Formulário para Oficializar e Salvar */}
                  <div className="p-3.5 sm:p-4 bg-[#F8F8F8] rounded-xl border border-slate-200 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h4 className="text-xs font-bold text-[#071E41] uppercase tracking-wide">
                        Oficializar Simulação
                      </h4>
                      <span className="text-[11px] text-slate-500">
                        Opcional para protocolo
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                      <input
                        type="text"
                        placeholder="Nome Completo do Aluno *"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg text-[#071E41] bg-white placeholder:text-slate-400 font-medium focus:ring-2 focus:ring-[#1351B4] focus:outline-none"
                        value={studentData.name}
                        onChange={(e) =>
                          setStudentData({ ...studentData, name: e.target.value })
                        }
                      />
                      <input
                        type="text"
                        placeholder="CPF *"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg text-[#071E41] bg-white placeholder:text-slate-400 font-medium focus:ring-2 focus:ring-[#1351B4] focus:outline-none"
                        value={studentData.cpf}
                        onChange={(e) =>
                          setStudentData({ ...studentData, cpf: e.target.value })
                        }
                      />
                      <input
                        type="text"
                        placeholder="Matrícula UFRPE"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg text-[#071E41] bg-white placeholder:text-slate-400 font-medium focus:ring-2 focus:ring-[#1351B4] focus:outline-none"
                        value={studentData.enrollmentNumber}
                        onChange={(e) =>
                          setStudentData({ ...studentData, enrollmentNumber: e.target.value })
                        }
                      />
                      <input
                        type="text"
                        placeholder="Telefone de Contato"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg text-[#071E41] bg-white placeholder:text-slate-400 font-medium focus:ring-2 focus:ring-[#1351B4] focus:outline-none"
                        value={studentData.phone}
                        onChange={(e) =>
                          setStudentData({ ...studentData, phone: e.target.value })
                        }
                      />
                    </div>

                    {savedSuccess ? (
                      <div className="p-3 bg-emerald-100 text-emerald-950 rounded-lg text-xs font-bold border border-emerald-300 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                        <span>Requerimento registrado com sucesso! Protocolo #{savedRequestId}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={handleSave}
                        className="w-full py-2.5 px-4 bg-[#071E41] hover:bg-[#041228] text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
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

                    {/* Botão de Download do PDF Oficial da UFRPE */}
                    <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
                      <div className="text-left">
                        <span className="text-xs font-bold text-[#071E41] block">
                          Formulário Oficial de Dispensa
                        </span>
                        <span className="text-[11px] text-slate-500 block">
                          Baixe o documento padrão para preenchimento e formalização do processo na UFRPE.
                        </span>
                      </div>
                      <a
                        href="/dispensa-de-disciplina-ufrpe.pdf"
                        download="DISPENSA DE DISCIPLINA - UFRPE.pdf"
                        className="px-3.5 py-2 bg-white hover:bg-[#e8f0fe] text-[#1351B4] border border-[#1351B4] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition shrink-0 shadow-xs cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Baixar PDF de Dispensa</span>
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-4 sm:px-6 py-3 bg-[#F8F8F8] border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
              <span className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                UFRPE • Pró-Reitoria de Ensino
              </span>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-1.5 sm:py-2 bg-white hover:bg-slate-50 text-[#071E41] border border-slate-300 rounded-lg text-xs font-bold transition cursor-pointer"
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
