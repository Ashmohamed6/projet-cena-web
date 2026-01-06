// components/pv/TableauResultats.tsx
"use client";

import { useMemo } from "react";
import { Trash2 } from "lucide-react";

interface EntitePolitique {
  id: number;
  nom: string;
  sigle: string;
  numero_ordre: number;
}

interface ResultatLigne {
  id: string;
  nom: string;
  voix: Record<number, number>; // {entite_id: nombre_voix}
  bulletins_nuls: number;
}

interface TableauResultatsProps {
  lignes: ResultatLigne[];
  entites: EntitePolitique[];
  labelColonne: string;
  onUpdateVoix: (ligneId: string, entiteId: number, voix: number) => void;
  onUpdateBulletinsNuls: (ligneId: string, nuls: number) => void;
  onDeleteLigne: (ligneId: string) => void;
  showTotal?: boolean;
}

export default function TableauResultats({
  lignes,
  entites,
  labelColonne,
  onUpdateVoix,
  onUpdateBulletinsNuls,
  onDeleteLigne,
  showTotal = true,
}: TableauResultatsProps) {
  const entitesSorted = useMemo(
    () => [...entites].sort((a, b) => a.numero_ordre - b.numero_ordre),
    [entites]
  );

  const totals = useMemo(() => {
    const totalVoix: Record<number, number> = {};
    entitesSorted.forEach((e) => (totalVoix[e.id] = 0));
    let totalNuls = 0;

    lignes.forEach((l) => {
      entitesSorted.forEach((e) => {
        totalVoix[e.id] += Number(l.voix?.[e.id] ?? 0);
      });
      totalNuls += Number(l.bulletins_nuls ?? 0);
    });

    return { totalVoix, totalNuls };
  }, [lignes, entitesSorted]);

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase text-gray-700">
              {labelColonne}
            </th>
            {entitesSorted.map((entite) => (
              <th
                key={entite.id}
                className="px-4 py-3 text-center text-xs font-semibold uppercase text-gray-700"
              >
                {entite.sigle}
              </th>
            ))}
            <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-gray-700">
              Nuls
            </th>
            <th className="px-4 py-3 text-center text-xs font-semibold uppercase text-gray-700">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-gray-200 bg-white">
          {lignes.map((ligne) => (
            <tr key={ligne.id} className="hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3 text-sm font-medium text-gray-900 uppercase">
                {ligne.nom}
              </td>

              {entitesSorted.map((entite) => (
                <td key={entite.id} className="px-2 py-2 text-center">
                  <input
                    type="number"
                    min={0}
                    value={ligne.voix?.[entite.id] ?? 0}
                    onChange={(e) =>
                      onUpdateVoix(
                        ligne.id,
                        entite.id,
                        Number(e.target.value || 0)
                      )
                    }
                    className="w-20 rounded-lg border border-gray-200 px-2 py-1 text-sm text-center outline-none focus:border-benin-green-500"
                  />
                </td>
              ))}

              <td className="px-2 py-2 text-center">
                <input
                  type="number"
                  min={0}
                  value={ligne.bulletins_nuls ?? 0}
                  onChange={(e) =>
                    onUpdateBulletinsNuls(ligne.id, Number(e.target.value || 0))
                  }
                  className="w-20 rounded-lg border border-gray-200 px-2 py-1 text-sm text-center outline-none focus:border-benin-green-500"
                />
              </td>

              <td className="px-4 py-3 text-center">
                <button
                  type="button"
                  onClick={() => onDeleteLigne(ligne.id)}
                  className="inline-flex items-center justify-center rounded-lg p-2 text-red-600 hover:bg-red-50"
                  title="Supprimer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </td>
            </tr>
          ))}

          {showTotal ? (
            <tr className="bg-gray-50">
              <td className="px-4 py-3 text-sm font-bold text-gray-900">
                TOTAL
              </td>

              {entitesSorted.map((entite) => (
                <td key={entite.id} className="px-2 py-2 text-center">
                  <span className="text-sm font-bold text-gray-900">
                    {totals.totalVoix[entite.id].toLocaleString("fr-FR")}
                  </span>
                </td>
              ))}

              <td className="px-2 py-2 text-center">
                <span className="text-sm font-bold text-gray-900">
                  {totals.totalNuls.toLocaleString("fr-FR")}
                </span>
              </td>

              <td className="px-4 py-3" />
            </tr>
          ) : null}
        </tbody>
      </table>
    </div>
  );
}
