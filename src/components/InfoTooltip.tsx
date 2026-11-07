"use client";

import React, { useState, useRef, useEffect } from "react";
import { Info, X } from "lucide-react";

interface InfoTooltipProps {
  title?: string;
  children: React.ReactNode;
  ariaLabel?: string;
  align?: "left" | "right" | "center";
}

export function InfoTooltip({
  title,
  children,
  ariaLabel = "Informações adicionais",
  align = "left",
}: InfoTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const alignClasses =
    align === "right"
      ? "right-0 sm:right-0 sm:left-auto"
      : align === "center"
      ? "left-1/2 -translate-x-1/2"
      : "left-0 sm:left-0 sm:right-auto";

  return (
    <div
      ref={containerRef}
      className="relative inline-flex items-center align-middle"
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen((prev) => !prev);
        }}
        className="inline-flex items-center justify-center w-5 h-5 rounded-none border border-[#1351B4] bg-[#e8f0fe] text-[#1351B4] hover:bg-[#071E41] hover:text-white hover:border-[#071E41] transition cursor-pointer"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
      >
        <Info className="w-3.5 h-3.5" />
      </button>

      {isOpen && (
        <div
          role="tooltip"
          className={`absolute top-full mt-1.5 z-50 w-72 sm:w-88 max-w-[calc(100vw-2rem)] p-4 bg-white text-slate-800 rounded-none shadow-2xl border-2 border-[#071E41] text-xs leading-relaxed animate-in fade-in zoom-in-95 duration-100 ${alignClasses}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-2 pb-2 mb-2.5 border-b-2 border-slate-200">
            {title && (
              <span className="font-black text-[#071E41] text-xs uppercase tracking-wide flex items-center gap-1.5">
                <Info className="w-4 h-4 text-[#1351B4] shrink-0" />
                {title}
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-700 p-0.5 rounded-none sm:hidden"
              aria-label="Fechar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="text-slate-700 text-xs space-y-2">{children}</div>
        </div>
      )}
    </div>
  );
}
