import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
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
  title: "Dispensa UFRPE - Validador Inteligente com IA",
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
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900 font-sans">
        <header className="border-b border-slate-200 bg-white sticky top-0 z-50">
          <div className="max-w-6xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-700 text-white flex items-center justify-center font-bold text-base sm:text-lg shadow-sm">
                R
              </div>
              <div>
                <span className="font-bold text-slate-900 text-base sm:text-lg tracking-tight">
                  Rural<span className="text-emerald-700">Dispensa</span>
                </span>
                <span className="hidden sm:inline-block ml-2 text-xs px-2 py-0.5 bg-emerald-50 text-emerald-700 font-medium rounded-full border border-emerald-200">
                  UFRPE • IA Groq
                </span>
              </div>
            </div>

            <nav className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm font-medium text-slate-600">
              <span className="text-xs text-slate-400 hidden lg:inline">
                PPC BSI v.3 & ADM 2023_3
              </span>
              <span className="text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md text-xs font-semibold border border-emerald-200">
                UFRPE
              </span>
            </nav>
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-4 py-3 sm:py-6">
          {children}
        </main>

        <footer className="border-t border-slate-200 bg-white py-6 mt-12 text-center text-xs text-slate-500">
          <div className="max-w-6xl mx-auto px-4">
            Validador Acadêmico Experimental • Universidade Federal Rural de Pernambuco (UFRPE) • Desenvolvido para agilizar a vida dos estudantes.
          </div>
        </footer>
      </body>
    </html>
  );
}
