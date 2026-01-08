// types/api.ts

// ============================================
// USER & AUTH
// ============================================

export interface User {
  id: number;
  code: string;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  photo?: string | null;
  statut: "actif" | "inactif" | "suspendu";
  derniere_connexion?: string;
  ip_derniere_connexion?: string;
}

export interface Role {
  id: number;
  name: string;
  slug: string;
  description?: string;
  niveau_hierarchique?: number;
  restriction_geographique?: boolean;
}

export interface Election {
  id: number;
  code: string;
  nom: string;
  type: "legislative" | "communale" | "presidentielle";
  date_scrutin: string;
  statut: string;
}

export interface Affectation {
  id: number;
  role: Role;
  election: Election | null;
  niveau_affectation: string;
  niveau_affectation_id: number;
  date_debut?: string;
  date_fin?: string;
  actif: boolean;
}

export interface LoginInput {
  email: string;
  password: string;
  remember?: boolean;
}

export interface LoginOutput {
  success: boolean;
  message: string;
  data: {
    user: User;
    affectations: Affectation[];
    token: string;
    elections: Election[];
  };
}

export interface MeOutput {
  success: boolean;
  data: {
    user: User;
    affectations: Affectation[];
  };
}

export interface ElectionsOutput {
  success: boolean;
  message: string;
  data: {
    elections: Election[];
  };
}

export interface UpdateProfileInput {
  nom?: string;
  prenom?: string;
  telephone?: string;
  email?: string;
}

export interface UpdateProfileOutput {
  success: boolean;
  message: string;
  data: {
    user: Partial<User>;
  };
}

export interface ChangePasswordInput {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}

export interface ChangePasswordOutput {
  success: boolean;
  message: string;
  data: {
    token: string;
  };
}

export interface Permission {
  id: number;
  name: string;
  slug: string;
  module: string;
  description?: string;
}

export interface PermissionsOutput {
  success: boolean;
  data: {
    permissions: Permission[];
    permissions_par_module: Record<string, Permission[]>;
    total: number;
  };
}

export interface RolesOutput {
  success: boolean;
  data: Role[];
}

// ============================================
// DASHBOARD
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

export interface DashboardStatsOutput {
  success: boolean;
  data: DashboardStats;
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

export interface ResultatsOutput {
  success: boolean;
  data: ResultatParti[];
}

export interface ParticipationData {
  niveau: string;
  nom: string;
  inscrits: number;
  votants: number;
  taux: number;
}

export interface ParticipationOutput {
  success: boolean;
  data: ParticipationData[];
}

export interface ProgressionSaisie {
  niveau: string;
  nom: string;
  pv_attendus: number;
  pv_recus: number;
  pourcentage: number;
}

export interface ProgressionOutput {
  success: boolean;
  data: ProgressionSaisie[];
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

export interface CartographieOutput {
  success: boolean;
  data: CartographieData[];
}

export interface RepartitionSieges {
  candidature_id: number;
  entite_politique: string;
  nombre_voix: number;
  pourcentage: number;
  nombre_sieges: number;
  reste: number;
}

export interface RepartitionSiegesOutput {
  success: boolean;
  data: RepartitionSieges[];
}

export interface PartiDetail {
  candidature_id: number;
  entite_politique: string;
  sigle: string;
  couleur?: string;
  numero_ordre: number;
  nombre_voix: number;
  pourcentage: number;
  nombre_sieges: number;
}

export interface PartisOutput {
  success: boolean;
  data: PartiDetail[];
}

export interface PartiOutput {
  success: boolean;
  data: PartiDetail;
}

export interface CirconscriptionDetail {
  id: number;
  nom: string;
  nombre_sieges: number;
  inscrits: number;
  votants: number;
  taux_participation: number;
  resultats: ResultatParti[];
}

export interface CirconscriptionsDetailOutput {
  success: boolean;
  data: CirconscriptionDetail[];
}

export interface CirconscriptionDetailOutput {
  success: boolean;
  data: CirconscriptionDetail;
}

// ============================================
// GEOGRAPHIE
// ============================================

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

export interface DepartementsOutput {
  success: boolean;
  data: Departement[];
}

export interface CirconscriptionsOutput {
  success: boolean;
  data: Circonscription[];
}

export interface CommunesOutput {
  success: boolean;
  data: Commune[];
}

export interface ArrondissementsOutput {
  success: boolean;
  data: Arrondissement[];
}

export interface VillagesQuartiersOutput {
  success: boolean;
  data: VillageQuartier[];
}

export interface CentresVoteOutput {
  success: boolean;
  data: CentreVote[];
}

export interface PostesVoteOutput {
  success: boolean;
  data: PosteVote[];
}

// ============================================
// PV
// ============================================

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

export interface CreatePVInput {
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

export interface CreatePVOutput {
  success: boolean;
  message: string;
  data?: {
    pv: ProcesVerbal;
  };
}

export interface CheckPVExistantInput {
  election_id: number;
  poste_vote_id: number;
}

export interface CheckPVExistantOutput {
  success: boolean;
  data: {
    exists: boolean;
    pv?: ProcesVerbal;
  };
}

export interface ValidatePVOutput {
  success: boolean;
  message: string;
  data?: {
    pv: ProcesVerbal;
  };
}

export interface PVsOutput {
  success: boolean;
  data: ProcesVerbal[];
}

export interface PVOutput {
  success: boolean;
  data: ProcesVerbal;
}

// ============================================
// CANDIDATURES
// ============================================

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

export interface CandidaturesOutput {
  success: boolean;
  data: Candidature[];
}

export interface CandidatureOutput {
  success: boolean;
  data: Candidature;
}

// ============================================
// INCIDENTS
// ============================================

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

export interface IncidentsOutput {
  success: boolean;
  data: Incident[];
}

export interface IncidentOutput {
  success: boolean;
  data: Incident;
}

export interface CreateIncidentInput {
  election_id: number;
  type: string;
  description: string;
  poste_vote_id?: number;
}

export interface CreateIncidentOutput {
  success: boolean;
  message: string;
  data?: {
    incident: Incident;
  };
}

// ============================================
// GENERIC
// ============================================

export interface ApiError {
  success: false;
  message: string;
  error?: string;
  errors?: Record<string, string[]>;
}
