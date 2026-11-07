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

  // Alignment classes for desktop/mobile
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
        className="inline-flex items-center justify-center w-5 h-5 rounded-full text-[#1351B4] hover:text-[#071E41] hover:bg-[#e8f0fe] transition-colors focus:outline-none focus:ring-2 focus:ring-[#1351B4] focus:ring-offset-1 cursor-pointer"
        aria-label={ariaLabel}
        aria-expanded={isOpen}
      >
        <Info className="w-4 h-4" />
      </button>

      {isOpen && (
        <div
          role="tooltip"
          className={`absolute top-full mt-2 z-50 w-72 sm:w-84 max-w-[calc(100vw-2rem)] p-3.5 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 text-xs leading-relaxed animate-in fade-in zoom-in-95 duration-150 ${alignClasses}`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-2 pb-2 mb-2 border-b border-slate-100">
            {title && (
              <span className="font-bold text-[#071E41] text-xs flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-[#1351B4]" />
                {title}
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-slate-600 p-0.5 rounded sm:hidden"
              aria-label="Fechar"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-slate-600 text-xs space-y-1.5">{children}</div>
        </div>
      )}
    </div>
  );
}
