import { create } from "zustand";
import type { User, Election } from "@/types/api";

/**
 * Store Zustand pour l'authentification
 * 
 * ⚠️ IMPORTANT : Le token n'est PLUS géré ici !
 * Le token est dans un cookie HTTPOnly géré par le Route Handler Next.js
 */

interface AuthState {
  user: User | null;
  elections: Election[];
  activeElectionId: number | null;
  activeElectionType: string | null;
  
  setUser: (user: User | null) => void;
  setElections: (elections: Election[]) => void;
  setActiveElection: (electionId: number, electionType: string) => void;
  clearActiveElection: () => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  elections: [],
  activeElectionId: null,
  activeElectionType: null,

  setUser: (user) => set({ user }),
  
  setElections: (elections) => set({ elections }),
  
  setActiveElection: (electionId, electionType) => {
    // Sauvegarder dans les cookies (accessibles par JS)
    document.cookie = `cena_active_election_id=${electionId}; path=/; max-age=${7 * 24 * 60 * 60}`;
    document.cookie = `cena_active_election_type=${electionType}; path=/; max-age=${7 * 24 * 60 * 60}`;
    
    set({
      activeElectionId: electionId,
      activeElectionType: electionType,
    });
  },
  
  clearActiveElection: () => {
    document.cookie = "cena_active_election_id=; path=/; max-age=0";
    document.cookie = "cena_active_election_type=; path=/; max-age=0";
    
    set({
      activeElectionId: null,
      activeElectionType: null,
    });
  },
  
  clearAuth: () => {
    // Supprimer les cookies d'élection
    document.cookie = "cena_active_election_id=; path=/; max-age=0";
    document.cookie = "cena_active_election_type=; path=/; max-age=0";
    
    // ⚠️ Le token HTTPOnly sera supprimé par le Route Handler lors du logout
    
    set({
      user: null,
      elections: [],
      activeElectionId: null,
      activeElectionType: null,
    });
  },
}));