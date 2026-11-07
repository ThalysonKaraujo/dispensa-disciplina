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
  title: "Dispensa UFRPE - Validador Inteligente",
  description:
    "Sistema inteligente para simulação e pré-validação de dispensa de disciplinas na Universidade Federal Rural de Pernambuco (UFRPE).",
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
        <header className="border-b border-slate-200 bg-white sticky top-0 z-50 shadow-xs">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 shrink-0">
                <Image
                  src="/logo-ufrpe.png"
                  alt="Brasão UFRPE"
                  width={40}
                  height={40}
                  className="w-full h-full object-contain"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-[#071E41] text-base sm:text-lg tracking-tight leading-tight">
                  Rural<span className="text-[#1351B4]">Dispensa</span>
                </span>
                <span className="text-[11px] text-slate-500 font-medium leading-none hidden sm:block">
                  Universidade Federal Rural de Pernambuco
                </span>
              </div>
            </div>

            <nav className="flex items-center gap-2 sm:gap-3 text-xs font-medium">
              <span className="text-[#071E41] bg-[#e8f0fe] px-2.5 py-1 rounded-md text-xs font-bold border border-[#1351B4]/20 tracking-wide">
                UFRPE
              </span>
            </nav>
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-8">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-center text-xs text-slate-500">
          <div className="max-w-6xl mx-auto px-4 space-y-1">
            <p className="font-medium text-slate-600">
              Universidade Federal Rural de Pernambuco • Sistema de Pré-Validação de Dispensa Curricular
            </p>
            <p className="text-[11px] text-slate-400">
              Desenvolvido para apoio discente na análise de equivalências e requisitos acadêmicos.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
