"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { Search, ChevronDown, Check, X } from "lucide-react";

export interface SearchOption {
  id: number;
  title: string;
  subtitle?: string;
  badge?: string;
  searchKey?: string;
}

interface SearchableSelectProps {
  label: string;
  options: SearchOption[];
  value: number | "";
  onChange: (id: number) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  infoTooltip?: React.ReactNode;
  disabled?: boolean;
}

function removeAccents(str: string): string {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export function SearchableSelect({
  label,
  options,
  value,
  onChange,
  placeholder = "Selecione uma opção...",
  searchPlaceholder = "Digite para buscar...",
  infoTooltip,
  disabled = false,
}: SearchableSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    } else {
      setSearchTerm("");
    }
  }, [isOpen]);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.id === value),
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    if (!searchTerm.trim()) return options;
    const cleanSearch = removeAccents(searchTerm.trim());

    return options.filter((opt) => {
      const fullText = `${opt.title} ${opt.subtitle || ""} ${opt.badge || ""} ${opt.searchKey || ""}`;
      return removeAccents(fullText).includes(cleanSearch);
    });
  }, [options, searchTerm]);

  return (
    <div className="relative w-full" ref={containerRef}>
      <div className="flex items-center gap-1.5 mb-1.5">
        <label className="block text-xs sm:text-sm font-extrabold text-[#071E41] uppercase tracking-wide">
          {label}
        </label>
        {infoTooltip}
      </div>

      {/* Trigger Button (Retangular / Estilo Portal UFRPE) */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full min-h-[46px] px-3.5 py-2 text-left bg-white border-2 rounded-none text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition cursor-pointer ${
          isOpen
            ? "border-[#1351B4] ring-1 ring-[#1351B4]"
            : "border-slate-300 hover:border-[#1351B4]"
        } ${disabled ? "opacity-60 cursor-not-allowed bg-slate-100" : ""}`}
      >
        <div className="flex-1 min-w-0 pr-1">
          {selectedOption ? (
            <div className="flex items-center gap-2 truncate">
              {selectedOption.badge && (
                <span className="shrink-0 px-2 py-0.5 text-[11px] font-black bg-[#071E41] text-white rounded-none uppercase">
                  {selectedOption.badge}
                </span>
              )}
              <span className="truncate text-[#071E41] font-bold text-xs sm:text-sm">
                {selectedOption.title}
              </span>
              {selectedOption.subtitle && (
                <span className="text-slate-500 text-xs hidden md:inline truncate">
                  ({selectedOption.subtitle})
                </span>
              )}
            </div>
          ) : (
            <span className="text-slate-400 font-normal">{placeholder}</span>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-600 shrink-0 transition-transform duration-150 ${
            isOpen ? "rotate-180 text-[#1351B4]" : ""
          }`}
        />
      </button>

      {/* Dropdown Popover (Retangular / Sólido) */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1 z-40 bg-white border-2 border-[#071E41] shadow-2xl rounded-none overflow-hidden animate-in fade-in zoom-in-95 duration-100">
          {/* Caixa de Busca com bordas retas */}
          <div className="p-2.5 border-b-2 border-slate-200 bg-[#F1F5F9]">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none" />
              <input
                ref={inputRef}
                type="text"
                placeholder={searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && filteredOptions.length > 0) {
                    onChange(filteredOptions[0].id);
                    setIsOpen(false);
                  }
                }}
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-none text-[#071E41] placeholder:text-slate-400 font-medium focus:outline-none focus:border-[#1351B4] focus:ring-1 focus:ring-[#1351B4]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2 text-slate-400 hover:text-slate-700 p-1 rounded-none cursor-pointer"
                  aria-label="Limpar busca"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Lista de Opções */}
          <div className="max-h-60 sm:max-h-72 overflow-y-auto custom-scrollbar p-1 divide-y divide-slate-100">
            {filteredOptions.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-600 font-medium">
                Nenhum resultado encontrado para &ldquo;{searchTerm}&rdquo;
              </div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = opt.id === value;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onChange(opt.id);
                      setIsOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 text-left rounded-none text-xs sm:text-sm flex items-center justify-between gap-2 transition cursor-pointer ${
                      isSelected
                        ? "bg-[#e8f0fe] text-[#071E41] font-black border-l-4 border-[#1351B4]"
                        : "text-slate-800 hover:bg-[#F8F8F8] hover:text-[#071E41]"
                    }`}
                  >
                    <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <div className="flex items-center gap-2 truncate">
                        {opt.badge && (
                          <span
                            className={`shrink-0 px-2 py-0.5 text-[10px] font-black rounded-none ${
                              isSelected
                                ? "bg-[#1351B4] text-white"
                                : "bg-slate-200 text-[#071E41]"
                            }`}
                          >
                            {opt.badge}
                          </span>
                        )}
                        <span className="truncate">{opt.title}</span>
                      </div>
                      {opt.subtitle && (
                        <span className="text-[11px] text-slate-500 truncate sm:ml-auto font-normal">
                          {opt.subtitle}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[#1351B4] shrink-0 stroke-[3]" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Indicador de Quantidade */}
          <div className="px-3 py-1.5 bg-[#F1F5F9] border-t border-slate-200 text-[11px] text-slate-600 flex justify-between items-center font-medium">
            <span>
              {filteredOptions.length}{" "}
              {filteredOptions.length === 1 ? "registro encontrado" : "registros encontrados"}
            </span>
            {searchTerm && (
              <span className="text-[#1351B4] font-bold uppercase text-[10px]">
                Filtro ativo
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
