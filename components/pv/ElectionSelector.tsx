"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";

interface Election {
  id: number;
  code: string;
  nom: string;
  type_election_id: number;
}

interface ElectionSelectorProps {
  elections: Election[];
  selectedId: number | null;
  onChange: (id: number, nom: string) => void;
  loading?: boolean;
}

export default function ElectionSelector({
  elections,
  selectedId,
  onChange,
  loading = false,
}: ElectionSelectorProps) {
  
  // Grouper les élections par type (distinct)
  const uniqueElections = React.useMemo(() => {
    const seen = new Set<string>();
    return elections.filter(e => {
      if (seen.has(e.code)) return false;
      seen.add(e.code);
      return true;
    });
  }, [elections]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <div className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-benin-green-500 border-t-transparent"></div>
        <span>Chargement des élections...</span>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-700">
        Type d'élection *
      </label>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {uniqueElections.map((election) => {
          const isSelected = selectedId === election.id;
          
          return (
            <button
              key={election.id}
              type="button"
              onClick={() => onChange(election.id, election.nom)}
              className={`
                relative flex items-center gap-3 rounded-lg border-2 p-4 text-left transition-all
                ${isSelected
                  ? 'border-benin-green-600 bg-benin-green-50'
                  : 'border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50'
                }
              `}
            >
              <div className={`
                flex h-5 w-5 items-center justify-center rounded-full border-2
                ${isSelected
                  ? 'border-benin-green-600 bg-benin-green-600'
                  : 'border-gray-300 bg-white'
                }
              `}>
                {isSelected && <CheckCircle2 className="h-4 w-4 text-white" />}
              </div>
              
              <div className="flex-1">
                <p className={`text-sm font-semibold ${isSelected ? 'text-benin-green-900' : 'text-gray-900'}`}>
                  {election.nom}
                </p>
                <p className={`text-xs ${isSelected ? 'text-benin-green-700' : 'text-gray-500'}`}>
                  {election.code}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}