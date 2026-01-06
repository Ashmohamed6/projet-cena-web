"use client";

import { MapPin, Home } from "lucide-react";

type ModePV = "arrondissement" | "village";

interface ModeSelectorPVProps {
  mode: ModePV;
  onChange: (mode: ModePV) => void;
  disabled?: boolean;
}

export default function ModeSelectorPV({
  mode,
  onChange,
  disabled = false,
}: ModeSelectorPVProps) {
  return (
    <div className="rounded-lg border-2 border-gray-200 bg-white p-4">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-gray-900">
          Mode de saisie du PV
        </h3>
        <p className="text-xs text-gray-500 mt-1">
          Sélectionnez le niveau correspondant au PV physique
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {/* Mode Arrondissement */}
        <button
          type="button"
          onClick={() => onChange("arrondissement")}
          disabled={disabled}
          className={`group relative flex flex-col items-center gap-3 rounded-lg border-2 p-4 transition-all ${
            mode === "arrondissement"
              ? "border-benin-green-500 bg-benin-green-50"
              : "border-gray-300 bg-white hover:border-benin-green-300 hover:bg-gray-50"
          } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        >
          <div
            className={`rounded-full p-3 ${
              mode === "arrondissement"
                ? "bg-benin-green-500"
                : "bg-gray-200 group-hover:bg-benin-green-100"
            }`}
          >
            <MapPin
              className={`h-6 w-6 ${
                mode === "arrondissement" ? "text-white" : "text-gray-600"
              }`}
            />
          </div>
          <div className="text-center">
            <p
              className={`text-sm font-semibold ${
                mode === "arrondissement"
                  ? "text-benin-green-700"
                  : "text-gray-700"
              }`}
            >
              PV Arrondissement
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Compilation par arrondissement/zone
            </p>
          </div>
          {mode === "arrondissement" && (
            <div className="absolute top-2 right-2">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-benin-green-500">
                <svg
                  className="h-3 w-3 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
          )}
        </button>

        {/* Mode Village */}
        <button
          type="button"
          onClick={() => onChange("village")}
          disabled={disabled}
          className={`group relative flex flex-col items-center gap-3 rounded-lg border-2 p-4 transition-all ${
            mode === "village"
              ? "border-benin-green-500 bg-benin-green-50"
              : "border-gray-300 bg-white hover:border-benin-green-300 hover:bg-gray-50"
          } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        >
          <div
            className={`rounded-full p-3 ${
              mode === "village"
                ? "bg-benin-green-500"
                : "bg-gray-200 group-hover:bg-benin-green-100"
            }`}
          >
            <Home
              className={`h-6 w-6 ${
                mode === "village" ? "text-white" : "text-gray-600"
              }`}
            />
          </div>
          <div className="text-center">
            <p
              className={`text-sm font-semibold ${
                mode === "village"
                  ? "text-benin-green-700"
                  : "text-gray-700"
              }`}
            >
              PV Village/Quartier
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Compilation par village ou quartier de ville
            </p>
          </div>
          {mode === "village" && (
            <div className="absolute top-2 right-2">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-benin-green-500">
                <svg
                  className="h-3 w-3 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={3}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
              </div>
            </div>
          )}
        </button>
      </div>
    </div>
  );
}