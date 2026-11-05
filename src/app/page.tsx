"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  GraduationCap,
  Save,
  Check,
  Building2,
  Clock,
  FileText,
  X,
  Send,
  HelpCircle,
  ExternalLink,
} from "lucide-react";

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

export default function HomePage() {
  const [courses, setCourses] = useState<InternalCourse[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(true);

  // Seleção UFRPE
  const [selectedCourseId, setSelectedCourseId] = useState<number | "">("");
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | "">("");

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

  // Exemplos rápidos
  const loadExamplePositive = () => {
    const bsiCourse = courses.find((c) => c.code === "BSI");
    if (bsiCourse) {
      setSelectedCourseId(bsiCourse.id);
      const progSubject = bsiCourse.subjects.find((s) => s.code === "0-3");
      if (progSubject) setSelectedSubjectId(progSubject.id);
    }
    setExternalSubject({
      name: "Algoritmos e Estrutura de Dados I",
      sourceInstitution: "UFPE - Universidade Federal de Pernambuco",
      sourceCourse: "Ciência da Computação",
      workloadHours: "60",
      finalGrade: "8.5",
      completionTerm: "2023.2",
      syllabus:
        "Conceitos fundamentais de algoritmos. Variáveis, operadores aritméticos e expressões lógicas. Estruturas condicionais e de repetição. Vetores e matrizes. Modularização e subprogramas: funções, procedimentos e passagem de parâmetros. Recursão e noções de complexidade.",
    });
    setAnalysisError(null);
  };

  const loadExampleInsufficientWorkload = () => {
    const bsiCourse = courses.find((c) => c.code === "BSI");
    if (bsiCourse) {
      setSelectedCourseId(bsiCourse.id);
      const progSubject = bsiCourse.subjects.find((s) => s.code === "0-3");
      if (progSubject) setSelectedSubjectId(progSubject.id);
    }
    setExternalSubject({
      name: "Fundamentos de Programação",
      sourceInstitution: "Faculdade Externa",
      sourceCourse: "Sistemas para Internet",
      workloadHours: "45", // Menor que 60h!
      finalGrade: "9.0",
      completionTerm: "2024.1",
      syllabus:
        "Introdução à programação. Lógica de programação estruturada. Variáveis, expressões, laços de repetição (for, while) e funções. Estruturas de dados básicas e recursividade.",
    });
    setAnalysisError(null);
  };

  // Disparar Análise e abrir modal
  const handleAnalyze = async () => {
    if (!currentSubject) {
      setAnalysisError("Selecione uma disciplina da UFRPE.");
      return;
    }
    if (!externalSubject.name || !externalSubject.workloadHours || !externalSubject.syllabus) {
      setAnalysisError("Preencha o nome, carga horária e ementa da disciplina cursada.");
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
        throw new Error(data.error || "Erro na análise da IA");
      }

      setAnalysisResult(data.analysis);
    } catch (err: any) {
      setAnalysisError(err.message || "Falha ao se comunicar com a IA");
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
      {/* Título simples e direto */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-200">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Simulador de Dispensa de Disciplinas
          </h1>
          <p className="text-xs text-slate-500">
            Validação acadêmica de equivalência curricular • UFRPE
          </p>
        </div>
        <div className="text-[11px] text-slate-600 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200 self-start sm:self-auto font-medium">
          Regra Rural: CH ≥ 100% • Ementa ≥ 80% • Nota ≥ 7,0
        </div>
      </div>

      {/* Formulário Centralizado e Limpo */}
      <div className="space-y-5 sm:space-y-6">
        {/* Bloco 1: Disciplina da UFRPE */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
              1
            </div>
            <h2 className="font-bold text-slate-900 text-sm sm:text-base">
              Disciplina Alvo na UFRPE
            </h2>
          </div>

          {loadingCourses ? (
            <div className="py-4 text-center text-sm text-slate-600">
              Carregando dados da UFRPE...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Curso da UFRPE
                </label>
                <select
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  value={selectedCourseId}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setSelectedCourseId(val);
                    const course = courses.find((c) => c.id === val);
                    if (course && course.subjects.length > 0) {
                      setSelectedSubjectId(course.subjects[0].id);
                    }
                  }}
                >
                  {courses.map((c) => (
                    <option key={c.id} value={c.id} className="text-slate-900">
                      {c.name} ({c.code}) - {c.ppcVersion}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Disciplina a Dispensar
                </label>
                <select
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white font-medium focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
                >
                  {currentCourse?.subjects.map((s) => (
                    <option key={s.id} value={s.id} className="text-slate-900">
                      {s.code} - {s.name} ({s.workloadHours}h)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Visualizador da Ementa UFRPE */}
          {currentSubject && (
            <div className="bg-slate-50 rounded-lg p-3.5 sm:p-4 border border-slate-200 space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                  Ementa Oficial no PPC da UFRPE
                </span>
                <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-900 font-bold text-xs border border-emerald-200 self-start sm:self-auto">
                  Carga Horária Obrigatória: {currentSubject.workloadHours}h
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed italic bg-white p-3 rounded border border-slate-200">
                &ldquo;{currentSubject.syllabus}&rdquo;
              </p>
            </div>
          )}
        </div>

        {/* Bloco 2: Disciplina Cursada Anteriormente */}
        <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4 sm:space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold text-xs shrink-0">
                2
              </div>
              <h2 className="font-bold text-slate-900 text-sm sm:text-base">
                Disciplina Cursada Anteriormente
              </h2>
            </div>

            {/* Presets Responsivos */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-slate-600 font-medium hidden lg:inline">
                Testar rápido:
              </span>
              <button
                type="button"
                onClick={loadExamplePositive}
                className="flex-1 sm:flex-initial text-xs px-2.5 py-1.5 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-300 rounded-lg font-semibold transition text-center"
              >
                ⚡ Exemplo Apto (UFPE)
              </button>
              <button
                type="button"
                onClick={loadExampleInsufficientWorkload}
                className="flex-1 sm:flex-initial text-xs px-2.5 py-1.5 bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-300 rounded-lg font-semibold transition text-center"
              >
                ⚡ Exemplo CH Menor (45h)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Instituição de Origem *
              </label>
              <input
                type="text"
                placeholder="Ex: UFPE, IFPE, UNICAP"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                value={externalSubject.sourceInstitution}
                onChange={(e) =>
                  setExternalSubject({ ...externalSubject, sourceInstitution: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Curso de Origem
              </label>
              <input
                type="text"
                placeholder="Ex: Ciência da Computação"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                value={externalSubject.sourceCourse}
                onChange={(e) =>
                  setExternalSubject({ ...externalSubject, sourceCourse: e.target.value })
                }
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Nome da Disciplina Cursada *
              </label>
              <input
                type="text"
                placeholder="Ex: Algoritmos e Programação"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700"
                value={externalSubject.name}
                onChange={(e) =>
                  setExternalSubject({ ...externalSubject, name: e.target.value })
                }
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Carga Horária (h) *
                </label>
                <input
                  type="number"
                  placeholder="Ex: 60"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white placeholder-slate-400 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-700"
                  value={externalSubject.workloadHours}
                  onChange={(e) =>
                    setExternalSubject({ ...externalSubject, workloadHours: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1">
                  Nota Final
                </label>
                <input
                  type="number"
                  step="0.1"
                  placeholder="Ex: 8.5"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white placeholder-slate-400 font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-700"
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
              <label className="block text-xs font-bold text-slate-800">
                Ementa / Conteúdo Programático Cursado *
              </label>
              <span className="text-[11px] text-slate-500">
                Cole o texto do programa
              </span>
            </div>
            <textarea
              rows={4}
              placeholder="Cole aqui os tópicos e objetivos da ementa cursada..."
              className="w-full p-3 text-sm border border-slate-300 rounded-lg text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-700 leading-relaxed"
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
                    ✓ Atende à exigência da Rural (CH igual ou superior).
                  </span>
                ) : (
                  <span className="text-red-800 font-bold block sm:inline">
                    ✗ CH insuficiente! A Rural indefere qualquer dispensa com CH menor.
                  </span>
                )}
              </div>
            </div>
          )}

          {analysisError && (
            <div className="p-3 bg-red-100 text-red-900 rounded-lg text-xs border border-red-300 flex items-center gap-2 font-medium">
              <XCircle className="w-4 h-4 shrink-0 text-red-700" />
              <span>{analysisError}</span>
            </div>
          )}

          {/* Botão Principal de Disparo */}
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={handleAnalyze}
            className={`w-full py-3.5 px-4 sm:px-6 rounded-xl font-bold text-sm sm:text-base text-white flex items-center justify-center gap-2 shadow-sm transition ${
              isAnalyzing
                ? "bg-emerald-900 opacity-90 cursor-wait"
                : "bg-emerald-700 hover:bg-emerald-800 cursor-pointer"
            }`}
          >
            <Sparkles className="w-5 h-5 text-emerald-300 shrink-0" />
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
            <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
              <div className="flex items-center gap-2 sm:gap-2.5">
                <Sparkles className="w-5 h-5 text-emerald-400 shrink-0" />
                <h3 className="font-bold text-white text-sm sm:text-base truncate">
                  Parecer Técnico de Dispensa • UFRPE
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg transition"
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
                  <div className="w-12 h-12 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
                  <div className="space-y-1">
                    <p className="text-base font-bold text-slate-900">
                      Avaliando ementa com IA Groq...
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
                    <div className="bg-slate-50 p-2.5 sm:p-3 rounded-xl border border-slate-200 text-center space-y-1">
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
                        {analysisResult.passedWorkloadRequirement ? "≥ 100% (OK)" : "< 100%"}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2.5 sm:p-3 rounded-xl border border-slate-200 text-center space-y-1">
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
                        {analysisResult.passedSyllabusRequirement ? "≥ 80% (OK)" : "< 80%"}
                      </span>
                    </div>

                    <div className="bg-slate-50 p-2.5 sm:p-3 rounded-xl border border-slate-200 text-center space-y-1">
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
                        {analysisResult.passedGradeRequirement ? "≥ 7.0 (OK)" : "< 7.0"}
                      </span>
                    </div>
                  </div>

                  {/* Tópicos Identificados */}
                  <div className="space-y-3 bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200">
                    {analysisResult.topicsMatched.length > 0 && (
                      <div>
                        <span className="text-xs font-bold text-slate-900 block mb-1.5">
                          ✓ Conteúdos Contemplados:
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
                        <span className="text-xs font-bold text-slate-900 block mb-1.5">
                          ✗ Conteúdos Faltantes da UFRPE:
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
                  <div className="bg-slate-50 p-3.5 sm:p-4 rounded-xl border border-slate-200 space-y-2">
                    <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase tracking-wide">
                      <FileText className="w-4 h-4 text-emerald-700 shrink-0" />
                      Parecer Consolidado da Avaliação:
                    </span>
                    <p className="text-xs text-slate-800 leading-relaxed italic bg-white p-3 sm:p-3.5 rounded-lg border border-slate-200 whitespace-pre-line">
                      &ldquo;{analysisResult.reasoning}&rdquo;
                    </p>
                  </div>

                  {/* Formulário para Oficializar e Salvar */}
                  <div className="p-3.5 sm:p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                        Oficializar Simulação (Salvar no Banco)
                      </h4>
                      <span className="text-[11px] text-slate-500">
                        Opcional para protocolo
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
                      <input
                        type="text"
                        placeholder="Nome Completo do Aluno *"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white placeholder-slate-400 font-medium focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                        value={studentData.name}
                        onChange={(e) =>
                          setStudentData({ ...studentData, name: e.target.value })
                        }
                      />
                      <input
                        type="text"
                        placeholder="CPF *"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white placeholder-slate-400 font-medium focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                        value={studentData.cpf}
                        onChange={(e) =>
                          setStudentData({ ...studentData, cpf: e.target.value })
                        }
                      />
                      <input
                        type="text"
                        placeholder="Matrícula UFRPE"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white placeholder-slate-400 font-medium focus:ring-2 focus:ring-emerald-700 focus:outline-none"
                        value={studentData.enrollmentNumber}
                        onChange={(e) =>
                          setStudentData({ ...studentData, enrollmentNumber: e.target.value })
                        }
                      />
                      <input
                        type="text"
                        placeholder="Telefone de Contato"
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg text-slate-900 bg-white placeholder-slate-400 font-medium focus:ring-2 focus:ring-emerald-700 focus:outline-none"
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
                        className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
                      >
                        {isSaving ? (
                          <span>Salvando no banco de dados...</span>
                        ) : (
                          <>
                            <Save className="w-4 h-4" />
                            <span>Salvar Requerimento no Banco de Dados</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-4 sm:px-6 py-3 bg-slate-100 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
              <span className="text-[11px] sm:text-xs text-slate-500 font-medium truncate">
                UFRPE • Pró-Reitoria de Ensino
              </span>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-1.5 sm:py-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded-lg text-xs font-bold transition cursor-pointer"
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
