import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Image from "next/image";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "UFRPE • Dispensa de Disciplinas",
  description:
    "Sistema oficial de simulação e validação prévia de dispensa de disciplinas - Universidade Federal Rural de Pernambuco (UFRPE).",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8F8F8] text-[#071E41] font-sans">
        {/* ======================================================== */}
        {/* BARRA SUPERIOR INSTITUCIONAL (PADRÃO GOV.BR / UFRPE)     */}
        {/* ======================================================== */}
        <div className="w-full bg-[#071E41] text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-1.5 flex items-center justify-between text-[11px] sm:text-xs">
            <div className="flex items-center gap-2 font-semibold tracking-wider">
              <span className="font-bold text-slate-200">BRASIL</span>
              <span className="text-white/40">|</span>
              <span className="text-slate-300 hidden sm:inline">
                MINISTÉRIO DA EDUCAÇÃO
              </span>
              <span className="text-white/40 hidden sm:inline">|</span>
              <span className="text-slate-200">UFRPE</span>
            </div>

            <nav className="flex items-center gap-3 sm:gap-5 text-slate-300 font-medium">
              <a
                href="https://www.ufrpe.br"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition"
              >
                Portal UFRPE
              </a>
              <span className="text-white/30 hidden sm:inline">•</span>
              <span className="hidden sm:inline text-slate-400">
                Pró-Reitoria de Ensino (PREG)
              </span>
            </nav>
          </div>
        </div>

        {/* ======================================================== */}
        {/* CABEÇALHO PRINCIPAL DA UFRPE (BORDA A BORDA)             */}
        {/* ======================================================== */}
        <header className="w-full bg-white border-b-4 border-[#1351B4] shadow-xs sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 sm:py-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <div className="relative w-12 h-12 sm:w-16 sm:h-16 shrink-0">
                <Image
                  src="/logo-ufrpe.png"
                  alt="Brasão Oficial UFRPE"
                  width={64}
                  height={64}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>

              <div className="flex flex-col min-w-0">
                <span className="text-[10px] sm:text-xs font-bold text-slate-600 tracking-wider uppercase truncate">
                  UNIVERSIDADE FEDERAL RURAL DE PERNAMBUCO
                </span>
                <h1 className="text-base sm:text-xl md:text-2xl font-black text-[#071E41] tracking-tight leading-tight uppercase truncate">
                  Dispensa de Disciplinas
                </h1>
                <span className="text-[11px] sm:text-xs font-semibold text-[#1351B4] tracking-wide hidden sm:block uppercase">
                  Validação Acadêmica e Equivalência Curricular
                </span>
              </div>
            </div>

            <div className="hidden lg:flex items-center gap-2">
              <div className="text-right border-r-2 border-slate-200 pr-3">
                <span className="block text-[10px] font-bold text-slate-500 uppercase">
                  Ambiente Oficial
                </span>
                <span className="block text-xs font-extrabold text-[#071E41]">
                  Graduação Presencial
                </span>
              </div>
              <span className="px-3 py-1.5 bg-[#071E41] text-white text-xs font-black uppercase tracking-wider">
                PREG • UFRPE
              </span>
            </div>
          </div>
        </header>

        {/* ======================================================== */}
        {/* CONTEÚDO PRINCIPAL (LARGURA AMPLA / ATÉ AS BORDAS)      */}
        {/* ======================================================== */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 md:px-8 py-5 sm:py-8">
          {children}
        </main>

        {/* ======================================================== */}
        {/* RODAPÉ OFICIAL UFRPE (BORDA A BORDA)                     */}
        {/* ======================================================== */}
        <footer className="w-full bg-[#071E41] text-white border-t-4 border-[#1351B4] mt-16 pt-8 pb-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 pb-8 border-b border-white/10 text-xs text-slate-300">
            {/* Coluna 1: Endereço Institucional */}
            <div className="space-y-2">
              <span className="font-extrabold text-white text-sm uppercase tracking-wider block border-b border-white/20 pb-1">
                UFRPE • Sede Dois Irmãos
              </span>
              <p className="leading-relaxed">
                Rua Dom Manoel de Medeiros, s/n, Dois Irmãos
                <br />
                Recife - PE | CEP: 52171-900
                <br />
                CNPJ: 24.416.174/0001-06
              </p>
            </div>

            {/* Coluna 2: Órgãos Acadêmicos */}
            <div className="space-y-2">
              <span className="font-extrabold text-white text-sm uppercase tracking-wider block border-b border-white/20 pb-1">
                Órgãos de Graduação
              </span>
              <p className="leading-relaxed">
                Pró-Reitoria de Ensino de Graduação (PREG)
                <br />
                Departamento de Registro e Controle Acadêmico (DRCA)
                <br />
                Coordenações dos Cursos de BSI e ADM
              </p>
            </div>

            {/* Coluna 3: Links e Suporte */}
            <div className="space-y-2">
              <span className="font-extrabold text-white text-sm uppercase tracking-wider block border-b border-white/20 pb-1">
                Acesso Rápido
              </span>
              <ul className="space-y-1">
                <li>
                  <a
                    href="https://www.ufrpe.br"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white underline transition"
                  >
                    Portal Institucional UFRPE
                  </a>
                </li>
                <li>
                  <a
                    href="https://sigaa.ufrpe.br"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white underline transition"
                  >
                    SIGAA — Sistema Integrado de Gestão de Atividades Acadêmicas
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
            <span>
              Universidade Federal Rural de Pernambuco • Sistema de Pré-Validação Curricular
            </span>
            <span>
              Ex Semine Seges
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}
