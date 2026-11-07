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

  // Close when clicked outside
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

  // Focus search input on open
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
        <label className="block text-xs font-bold text-[#071E41]">
          {label}
        </label>
        {infoTooltip}
      </div>

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full min-h-[42px] px-3 py-2 text-left bg-white border rounded-lg text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition cursor-pointer ${
          isOpen
            ? "border-[#1351B4] ring-2 ring-[#1351B4]/20"
            : "border-slate-300 hover:border-[#1351B4]"
        } ${disabled ? "opacity-60 cursor-not-allowed bg-slate-50" : ""}`}
      >
        <div className="flex-1 min-w-0 pr-1">
          {selectedOption ? (
            <div className="flex items-center gap-2 truncate">
              {selectedOption.badge && (
                <span className="shrink-0 px-1.5 py-0.5 text-[10px] font-bold bg-[#e8f0fe] text-[#1351B4] rounded border border-[#1351B4]/20">
                  {selectedOption.badge}
                </span>
              )}
              <span className="truncate text-[#071E41] font-semibold">
                {selectedOption.title}
              </span>
              {selectedOption.subtitle && (
                <span className="text-slate-400 text-xs hidden md:inline truncate">
                  ({selectedOption.subtitle})
                </span>
              )}
            </div>
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-[#1351B4]" : ""
          }`}
        />
      </button>

      {/* Dropdown Popover */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1.5 z-40 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Search Input Box */}
          <div className="p-2 border-b border-slate-100 bg-[#F8F8F8]">
            <div className="relative flex items-center">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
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
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-slate-300 rounded-lg text-[#071E41] placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#1351B4] focus:border-[#1351B4]"
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  className="absolute right-2 text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer"
                  aria-label="Limpar busca"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-56 sm:max-h-64 overflow-y-auto custom-scrollbar p-1">
            {filteredOptions.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">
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
                    className={`w-full px-3 py-2 text-left rounded-lg text-xs sm:text-sm flex items-center justify-between gap-2 transition cursor-pointer ${
                      isSelected
                        ? "bg-[#e8f0fe] text-[#071E41] font-bold"
                        : "text-slate-700 hover:bg-[#F8F8F8] hover:text-[#071E41]"
                    }`}
                  >
                    <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
                      <div className="flex items-center gap-1.5 truncate">
                        {opt.badge && (
                          <span
                            className={`shrink-0 px-1.5 py-0.5 text-[10px] font-bold rounded ${
                              isSelected
                                ? "bg-[#1351B4] text-white"
                                : "bg-slate-100 text-[#071E41] border border-slate-200"
                            }`}
                          >
                            {opt.badge}
                          </span>
                        )}
                        <span className="truncate">{opt.title}</span>
                      </div>
                      {opt.subtitle && (
                        <span className="text-[11px] text-slate-400 truncate sm:ml-auto">
                          {opt.subtitle}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[#1351B4] shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Footer count indicator */}
          <div className="px-3 py-1.5 bg-[#F8F8F8] border-t border-slate-100 text-[10px] text-slate-500 flex justify-between items-center">
            <span>
              {filteredOptions.length}{" "}
              {filteredOptions.length === 1 ? "opção" : "opções"}
            </span>
            {searchTerm && (
              <span className="text-[#1351B4] font-medium">Filtrado</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
