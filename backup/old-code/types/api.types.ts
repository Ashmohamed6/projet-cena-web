/**
 * Types API - CENA Bénin
 * 
 * Types TypeScript stricts pour toutes les réponses API Laravel
 */

// ============================================
// TYPES DE BASE
// ============================================

export interface ApiEnvelope<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: Record<string, string[]>;
  error?: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  current_page: number;
  from: number;
  last_page: number;
  per_page: number;
  to: number;
  total: number;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  created_at: string;
  updated_at: string;
}

export interface Election {
  id: number;
  nom: string;
  type: "presidentielle" | "legislative" | "communale";
  date_scrutin: string;
  statut: "preparation" | "en_cours" | "termine";
  created_at: string;
  updated_at: string;
}

export interface Departement {
  id: number;
  nom: string;
  code: string;
}

export interface Circonscription {
  id: number;
  nom: string;
  code: string;
  departement_id: number;
  nombre_sieges?: number;
}

export interface Commune {
  id: number;
  nom: string;
  code: string;
  departement_id: number;
}

export interface Arrondissement {
  id: number;
  nom: string;
  code: string;
  commune_id: number;
}

export interface VillageQuartier {
  id: number;
  nom: string;
  code: string;
  arrondissement_id: number;
}

export interface CentreVote {
  id: number;
  nom: string;
  code: string;
  village_quartier_id: number;
  nombre_inscrits?: number;
}

export interface PosteVote {
  id: number;
  numero: string;
  centre_vote_id: number;
  nombre_inscrits?: number;
}

export interface Candidature {
  id: number;
  election_id: number;
  entite_politique_id: number;
  numero_ordre: number;
  statut: "en_attente" | "validee" | "rejetee";
  circonscription_id?: number;
  commune_id?: number;
  created_at: string;
  updated_at: string;
}

export interface ProcesVerbal {
  id: number;
  election_id: number;
  poste_vote_id: number;
  statut: "en_attente" | "valide" | "litigieux";
  nombre_inscrits: number;
  nombre_votants: number;
  nombre_exprimes: number;
  nombre_blancs: number;
  nombre_nuls: number;
  scan_url?: string;
  created_by: number;
  validated_by?: number;
  validated_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Resultat {
  id: number;
  pv_id: number;
  candidature_id: number;
  nombre_voix: number;
  created_at: string;
  updated_at: string;
}

export interface Incident {
  id: number;
  election_id: number;
  type: string;
  description: string;
  poste_vote_id?: number;
  statut: "ouvert" | "en_cours" | "resolu";
  created_by: number;
  created_at: string;
  updated_at: string;
}

// ============================================
// TYPES DASHBOARD
// ============================================

export interface DashboardStats {
  total_inscrits: number;
  total_votants: number;
  taux_participation: number;
  pv_attendus: number;
  pv_recus: number;
  pv_valides: number;
  pv_litigieux: number;
  progression_saisie: number;
}

export interface ResultatParti {
  candidature_id: number;
  entite_politique: string;
  sigle: string;
  couleur?: string;
  nombre_voix: number;
  pourcentage: number;
  nombre_sieges?: number;
}

export interface ParticipationData {
  niveau: string;
  nom: string;
  inscrits: number;
  votants: number;
  taux: number;
}

export interface ProgressionSaisie {
  niveau: string;
  nom: string;
  pv_attendus: number;
  pv_recus: number;
  pourcentage: number;
}

export interface CartographieData {
  niveau: string;
  id: number;
  nom: string;
  resultats: ResultatParti[];
  participation: {
    inscrits: number;
    votants: number;
    taux: number;
  };
}

export interface RepartitionSieges {
  candidature_id: number;
  entite_politique: string;
  nombre_voix: number;
  pourcentage: number;
  nombre_sieges: number;
  reste: number;
}

// ============================================
// TYPES RÉPONSES API
// ============================================

export interface LoginResponse {
  success: boolean;
  data: {
    token: string;
    user: User;
  };
}

export interface MeResponse {
  success: boolean;
  data: {
    user: User;
  };
}

export interface ElectionsResponse {
  success: boolean;
  data: Election[];
}

export interface DashboardStatsResponse {
  success: boolean;
  data: DashboardStats;
}

export interface ResultatsResponse {
  success: boolean;
  data: ResultatParti[];
}

export interface ParticipationResponse {
  success: boolean;
  data: ParticipationData[];
}

export interface ProgressionResponse {
  success: boolean;
  data: ProgressionSaisie[];
}

export interface CartographieResponse {
  success: boolean;
  data: CartographieData[];
}

export interface RepartitionSiegesResponse {
  success: boolean;
  data: RepartitionSieges[];
}

// ============================================
// TYPES REQUÊTES
// ============================================

export interface LoginPayload {
  email: string;
  password: string;
  remember?: boolean;
}

export interface CreatePVPayload {
  election_id: number;
  poste_vote_id: number;
  nombre_inscrits: number;
  nombre_votants: number;
  nombre_exprimes: number;
  nombre_blancs: number;
  nombre_nuls: number;
  resultats: Array<{
    candidature_id: number;
    nombre_voix: number;
  }>;
}

export interface UpdateProfilePayload {
  name?: string;
  email?: string;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}