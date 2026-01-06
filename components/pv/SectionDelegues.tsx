"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, X } from "lucide-react";

interface EntitePolitique {
  id: number;
  nom: string;
  sigle: string;
}

/**
 * Délégué UI (ajout PV): { entite_id, nom, signature, motif_absence }
 * Délégué (modification PV): peut contenir aussi { nom_signataire, a_signe }
 */
interface Delegue {
  entite_id: number;
  nom?: string;
  signature?: boolean;
  motif_absence?: string;

  // tolérance (si un mapper existe déjà ailleurs)
  nom_signataire?: string;
  a_signe?: boolean;
}

interface Props {
  entites: EntitePolitique[];
  delegues: Delegue[];
  onUpdateDelegue: (entiteId: number, data: Partial<Delegue>) => void;
  coordonnateur?: string;
  coordonnateurSigne?: boolean;
}

const safeStr = (v: any) => (typeof v === "string" ? v : "");

const getNomDelegue = (d?: Partial<Delegue>) => {
  if (!d) return "";
  return safeStr((d as any).nom ?? (d as any).nom_signataire ?? "");
};

const isSigned = (d?: Partial<Delegue>) => {
  if (!d) return false;
  return Boolean((d as any).signature ?? (d as any).a_signe ?? false);
};

export default function SectionDelegues({
  entites,
  delegues,
  onUpdateDelegue,
  coordonnateur,
  coordonnateurSigne = false,
}: Props) {
  const [localError, setLocalError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const signedCount = delegues.filter((d) => {
      const nom = getNomDelegue(d).trim();
      return nom.length > 0 && isSigned(d);
    }).length;

    const nonSignedCount = delegues.filter((d) => {
      const nom = getNomDelegue(d).trim();
      return nom.length > 0 && !isSigned(d);
    }).length;

    const withMotifCount = delegues.filter((d) => {
      const nom = getNomDelegue(d).trim();
      const motif = safeStr((d as any).motif_absence).trim();
      return nom.length === 0 && motif.length > 0;
    }).length;

    return { signedCount, nonSignedCount, withMotifCount };
  }, [delegues]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Signatures</h2>
        <p className="text-sm text-gray-500">
          Enregistrer les noms et signatures des délégués présents
        </p>
      </div>

      {localError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {localError}
        </div>
      )}

      {/* Coordonnateur */}
      {coordonnateur && safeStr(coordonnateur).trim().length > 0 && (
        <div className="rounded-lg border-2 border-benin-green-200 bg-benin-green-50 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">
                Nom, prénom et signature du coordonnateur
              </p>
              <p className="mt-1 text-lg font-bold text-benin-green-900">
                {coordonnateur}
              </p>
            </div>
            {coordonnateurSigne && (
              <div className="flex items-center gap-2 text-benin-green-700">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-sm font-semibold">Signé</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Récapitulatif */}
      <div className="rounded-lg bg-blue-50 p-4">
        <h3 className="mb-2 text-sm font-bold text-blue-900">
          Récapitulatif des signatures
        </h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-blue-600">{stats.signedCount}</p>
            <p className="text-xs text-blue-700">Délégués signés</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-orange-600">{stats.nonSignedCount}</p>
            <p className="text-xs text-orange-700">Non signés</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-600">{stats.withMotifCount}</p>
            <p className="text-xs text-gray-700">Avec motif d'absence</p>
          </div>
        </div>
      </div>

      {/* Liste */}
      <div className="space-y-3">
        {entites.map((entite) => {
          const raw =
            delegues.find((d) => Number(d.entite_id) === Number(entite.id)) ??
            ({ entite_id: entite.id, nom: "", signature: false, motif_absence: "" } as Delegue);

          const nom = getNomDelegue(raw);
          const motif = safeStr((raw as any).motif_absence);
          const signed = isSigned(raw);
          const nomFilled = nom.trim().length > 0;

          const variant = signed && nomFilled
            ? "border-green-300 bg-green-50"
            : nomFilled && !signed
            ? "border-orange-300 bg-orange-50"
            : signed && !nomFilled
            ? "border-yellow-300 bg-yellow-50"
            : "border-gray-200 bg-white";

          const toggleSignature = () => {
            setLocalError(null);
            const nextSigned = !signed;

            // Empêche de signer sans nom
            if (nextSigned && !nomFilled) {
              setLocalError(
                `Renseignez le nom du délégué pour « ${entite.sigle} » avant de cocher "Signé".`
              );
              return;
            }

            onUpdateDelegue(entite.id, {
              nom, // on renvoie le nom pour éviter toute perte si le parent remplace l'objet
              signature: nextSigned,
              motif_absence: nextSigned ? "" : motif,
            });
          };

          const onChangeNom = (value: string) => {
            setLocalError(null);
            const upper = value.toUpperCase();
            if (upper.trim().length === 0) {
              // Si on vide le nom, on enlève la signature pour éviter un état incohérent
              onUpdateDelegue(entite.id, { nom: "", signature: false });
              return;
            }
            onUpdateDelegue(entite.id, { nom: upper });
          };

          return (
            <div
              key={entite.id}
              className={`rounded-lg border-2 p-4 transition-all ${variant}`}
            >
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-900">{entite.nom}</h3>
                  <p className="text-xs text-gray-500">{entite.sigle}</p>
                </div>

                <button
                  type="button"
                  onClick={toggleSignature}
                  className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ${
                    signed && nomFilled
                      ? "bg-green-600 text-white hover:bg-green-700"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                  title={
                    !nomFilled && !signed
                      ? "Renseignez le nom du délégué avant de signer"
                      : undefined
                  }
                >
                  {signed && nomFilled ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Signé
                    </>
                  ) : (
                    <>
                      <X className="h-4 w-4" />
                      Non signé
                    </>
                  )}
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Nom du délégué
                  </label>
                  <input
                    type="text"
                    value={nom}
                    onChange={(e) => onChangeNom(e.target.value)}
                    placeholder="NOM ET PRÉNOM"
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm uppercase focus:border-benin-green-500 focus:outline-none"
                    style={{ textTransform: "uppercase" }}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Motif d'absence (si non signé)
                  </label>
                  <input
                    type="text"
                    value={motif}
                    onChange={(e) =>
                      onUpdateDelegue(entite.id, { motif_absence: e.target.value })
                    }
                    placeholder="Ex: Absent, Refus, etc."
                    disabled={signed}
                    className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-benin-green-500 focus:outline-none disabled:bg-gray-100 disabled:text-gray-400"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
