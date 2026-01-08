// types/auth.ts

export type ElectionType = "legislative" | "communale" | "presidentielle" | string;

export type User = {
  id?: number;
  nom?: string;
  prenoms?: string;
  email?: string;
  photo?: string | null;
  [k: string]: any;
};

export type Election = {
  id: number;
  code?: string;
  nom: string;
  type: ElectionType;
  date_scrutin?: string | null;
  [k: string]: any;
};

export type Affectation = {
  id?: number;

  // formats possibles
  election_id?: number;
  election?: Election;

  // parfois le backend aplatit
  election_code?: string;
  election_nom?: string;
  election_type?: string;

  [k: string]: any;
};

export type LoginCredentials = {
  email: string;
  password: string;
  remember?: boolean;
};

export type LoginData = {
  token: string;
  user: User;
  affectations?: Affectation[];
  elections?: Election[]; // optionnel
};
