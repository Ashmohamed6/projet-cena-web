"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Plus, Search, X } from "lucide-react";
import { apiGet, type ApiEnvelope } from "@/lib/api";

type Option = {
  id: number;
  nom: string;
  code?: string | null;
  [key: string]: any;
};

interface Props {
  label: string;
  value: string;
  onChange: (value: string, id?: number | null) => void;
  apiEndpoint: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  filters?: Record<string, any>;
  onCreateNew?: (nom: string) => Promise<number>;
  excludeIds?: number[];
  formatOptionLabel?: (opt: Option) => string;
  emptyLabel?: string;
}

const normalizeText = (v: unknown) =>
  String(v ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim();

const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(" ").trim();

export default function AutocompleteWithCreate({
  label,
  value,
  onChange,
  apiEndpoint,
  placeholder,
  required,
  disabled,
  filters,
  onCreateNew,
  excludeIds,
  formatOptionLabel,
  emptyLabel = "Aucun résultat",
}: Props) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [options, setOptions] = useState<Option[]>([]);
  const [query, setQuery] = useState("");

  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const getLabel = (o: Option) => (formatOptionLabel ? formatOptionLabel(o) : o.nom);

  const collator = useMemo(
    () => new Intl.Collator("fr", { numeric: true, sensitivity: "base" }),
    []
  );

  // Fermer au clic extérieur
  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (!wrapperRef.current) return;
      if (!wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  // Focus dans la recherche quand on ouvre
  useEffect(() => {
    if (open) {
      setTimeout(() => searchInputRef.current?.focus(), 0);
    } else {
      setQuery("");
    }
  }, [open]);

  // Si filters changent, vider les options
  useEffect(() => {
    setOptions([]);
    setError(null);
  }, [apiEndpoint, JSON.stringify(filters ?? {})]);

  // Construire params
  const params = useMemo(() => {
    const p: Record<string, any> = { ...(filters || {}) };
    if (query.trim()) {
      p.search = query.trim();
      p.q = query.trim();
    }
    return p;
  }, [filters, query]);

  // Fetch options
  useEffect(() => {
    if (!open) return;
    if (disabled) return;

    if (typeof window === 'undefined') {
      console.warn('⚠️ AutocompleteWithCreate: SSR détecté');
      return;
    }

    let cancelled = false;

    const run = async () => {
      setLoading(true);
      setError(null);

      try {
        // ✅ UTILISE apiGet de lib/api.ts (gère token automatiquement)
        const response = await apiGet<ApiEnvelope<Option[]>>(apiEndpoint, params);

        if (cancelled) return;

        if (response && response.success) {
          const data = response.data ?? [];
          const list = Array.isArray(data) ? data : [];
          const normalized = list
            .map((o: any) => ({ ...o, id: Number(o?.id) }))
            .filter((o: any) => Number.isFinite(o.id));
          setOptions(normalized);
        } else {
          setOptions([]);
          setError(response?.message || "Erreur chargement");
        }
      } catch (e: any) {
        if (cancelled) return;
        console.error('Erreur fetch:', e);
        setOptions([]);
        
        // Gérer les erreurs d'authentification
        if (e?.message?.includes('401')) {
          setError("Session expirée. Veuillez vous reconnecter.");
        } else {
          setError(e?.message || "Erreur réseau");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    const t = setTimeout(run, query.trim() ? 250 : 0);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [open, disabled, apiEndpoint, JSON.stringify(params)]);

  const filteredOptions = useMemo(() => {
    let list = options;

    // Filtrage en cascade côté front
    if (filters) {
      const entries = Object.entries(filters).filter(
        ([, v]) => v !== undefined && v !== null && String(v).length > 0
      );
      if (entries.length > 0) {
        list = list.filter((o) =>
          entries.every(([k, v]) => String(o?.[k]) === String(v))
        );
      }
    }

    // Recherche tolérante
    const q = normalizeText(query);
    if (q) {
      list = list.filter((o) => {
        const nom = normalizeText(o?.nom);
        const code = normalizeText(o?.code);
        const display = normalizeText(getLabel(o));
        return nom.includes(q) || code.includes(q) || display.includes(q);
      });
    }

    // Exclure des IDs
    if (excludeIds && excludeIds.length > 0) {
      const excluded = new Set(
        excludeIds
          .map((x) => Number(x))
          .filter((x) => Number.isFinite(x))
      );
      list = list.filter((o) => !excluded.has(Number(o.id)));
    }

    // Tri alphabétique
    const sorted = [...list].sort((a, b) => {
      const res = collator.compare(getLabel(a), getLabel(b));
      if (res !== 0) return res;
      return Number(a.id) - Number(b.id);
    });

    return sorted;
  }, [options, query, filters, excludeIds, collator, formatOptionLabel]);

  const canCreate = !!onCreateNew && query.trim().length >= 3;

  const handleSelect = (o: Option) => {
    onChange(getLabel(o), o.id);
    setOpen(false);
  };

  const handleClear = () => {
    onChange("", null);
    setOpen(false);
  };

  const handleCreate = async () => {
    if (!onCreateNew) return;
    const nom = query.trim();
    if (!nom) return;

    setLoading(true);
    setError(null);

    try {
      const newId = await onCreateNew(nom);
      onChange(nom.toUpperCase(), newId);
      setOpen(false);
      setQuery("");
    } catch (e: any) {
      setError(e?.message || "Impossible de créer");
    } finally {
      setLoading(false);
    }
  };

  const fieldClass = cn(
    "relative flex w-full items-center gap-2 rounded-lg border bg-white px-3 py-2.5",
    "transition",
    disabled
      ? "cursor-not-allowed border-gray-200 bg-gray-50 text-gray-400"
      : "border-gray-300 hover:border-gray-400",
    open && !disabled ? "ring-2 ring-benin-green-500/20 border-benin-green-500" : ""
  );

  return (
    <div className="space-y-2" ref={wrapperRef}>
      {label ? (
        <label className="block text-sm font-medium text-gray-700">
          {label}
          {required ? " *" : ""}
        </label>
      ) : null}

      <button
        type="button"
        className={fieldClass}
        onClick={() => !disabled && setOpen((v) => !v)}
        disabled={disabled}
      >
        <Search className={cn("h-4 w-4", disabled ? "text-gray-300" : "text-gray-400")} />
        <span className={cn("flex-1 text-left text-sm", value ? "text-gray-900" : "text-gray-400")}>
          {value || placeholder || "Sélectionner"}
        </span>

        {value && !disabled ? (
          <span
            onClick={(e) => {
              e.stopPropagation();
              handleClear();
            }}
            className="rounded-md p-1 text-gray-500 hover:bg-gray-100"
            title="Effacer"
          >
            <X className="h-4 w-4" />
          </span>
        ) : null}

        <ChevronDown className={cn("h-4 w-4", open ? "rotate-180" : "", disabled ? "text-gray-300" : "text-gray-500")} />
      </button>

      {open && !disabled ? (
        <div className="rounded-lg border border-gray-200 bg-white shadow-lg">
          <div className="p-2">
            <input
              ref={searchInputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher..."
              className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm focus:border-benin-green-500 focus:outline-none"
            />
          </div>

          <div className="max-h-64 overflow-auto px-1 pb-1">
            {loading ? (
              <div className="px-3 py-2 text-sm text-gray-500">Chargement...</div>
            ) : error ? (
              <div className="px-3 py-2 text-sm text-red-600">{error}</div>
            ) : filteredOptions.length === 0 ? (
              <div className="px-3 py-2 text-sm text-gray-500">{emptyLabel}</div>
            ) : (
              filteredOptions.map((o) => (
                <button
                  type="button"
                  key={o.id}
                  onClick={() => handleSelect(o)}
                  className="flex w-full items-start justify-between gap-2 rounded-md px-3 py-2 text-left text-sm hover:bg-gray-50"
                >
                  <span className="font-medium text-gray-900">{getLabel(o)}</span>
                  {o.code ? (
                    <span className="text-xs text-gray-500">Code: {o.code}</span>
                  ) : null}
                </button>
              ))
            )}
          </div>

          {canCreate ? (
            <div className="border-t border-gray-100 p-2">
              <button
                type="button"
                onClick={handleCreate}
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-benin-green-600 px-3 py-2 text-sm font-semibold text-white hover:bg-benin-green-700 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                Créer "{query.trim().toUpperCase()}"
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}