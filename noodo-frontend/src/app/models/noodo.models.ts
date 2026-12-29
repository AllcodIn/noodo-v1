export interface Utilisateur {
  id?: number | string;
  nom?: string;
  prenom?: string;
  telephone?: string;
  offre?: string;
  plan?: string;
  role?: string;
}

export interface AuthResponse {
  token: string;
  utilisateur: Utilisateur;
}

export interface LoginPayload {
  telephone: string;
  motDePasse: string;
}

export interface RegisterPayload {
  nom: string;
  prenom: string;
  telephone: string;
  motDePasse: string;
}

export type Periode = 'JOUR' | 'SEMAINE' | 'MOIS';

export interface AlerteBudget {
  categorie: string;
  pourcentage: number;
  niveau: string;
  message: string;
}

export interface DashboardResponse {
  totalRecu: number;
  totalPaye: number;
  resultatNetTresorerie: number;
  mentionLegale: string;
  alertesBudget: AlerteBudget[];
}

export type SensOperation = 'RECU' | 'PAYE';

export interface Operation {
  id: number | string;
  uuidClient?: string;
  sens: SensOperation;
  montantFcfa: number;
  libelle: string;
  categorie: string;
  moyenPaiement: string;
  statut: string;
  dateOperation?: string;
  creeLe?: string;
  createdAt?: string;
  operationOrigineId?: number | string | null;
}

export interface CreateOperationPayload {
  uuidClient: string;
  sens: SensOperation;
  montantFcfa: number;
  libelle: string;
  categorie: string;
  moyenPaiement: string;
}

export interface QueuedOperation extends CreateOperationPayload {
  queuedAt: string;
}

export interface ContrepassationPayload {
  nouveauMontantFcfa: number;
  nouveauLibelle: string;
}

export interface Facture {
  id: number | string;
  tiersNom: string;
  reference: string;
  echeance: string;
  montantTotal: number;
  montantPaye: number;
  resteAPayer: number;
  statut: string;
}

export interface ReglementPayload {
  montantFcfa: number;
}

export interface Noeud {
  id: number | string;
  nom: string;
  type?: string;
  objectifFcfa: number;
  montantEpargne: number;
  pourcentage: number;
  mention?: string;
}

export interface CreateNoeudPayload {
  type: 'NOEUD';
  nom: string;
  objectifFcfa: number;
}

export interface VersementPayload {
  montantFcfa: number;
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

export const CATEGORIES_RECU = [
  'Ventes',
  'Prestation',
  'Commande client',
  'Remboursement',
  'Autre recette',
] as const;

export const CATEGORIES_PAYE = [
  'Marchandises',
  'Transport',
  'Loyer',
  'Téléphone & Data',
  'Électricité & Eau',
  'Main-d’œuvre',
  'Autre dépense',
] as const;

export const MOYENS_PAIEMENT = [
  'Espèces',
  'Orange Money',
  'Moov Money',
  'Wave',
  'Virement',
] as const;

export type TiersType = 'CLIENT' | 'FOURNISSEUR';
export type TiersFormule = 'SUR_PLACE' | 'TRAITEUR' | 'ABONNEMENT';

export interface Tiers {
  id: number | string;
  type: TiersType;
  nom: string;
  telephone?: string;
  formule?: TiersFormule;
}

export interface CreateTiersPayload {
  type: TiersType;
  nom: string;
  telephone: string;
  formule: TiersFormule;
}

export interface CreateFacturePayload {
  tiersId: number | string;
  reference: string;
  echeance: string;
  montantTotal: number;
}

export interface CreateBudgetPayload {
  categorie: string;
  plafondFcfa: number;
}

export const FORMULES_TIERS: readonly {value: TiersFormule; label: string}[] = [
  {value: 'SUR_PLACE', label: 'Sur place'},
  {value: 'TRAITEUR', label: 'Traiteur'},
  {value: 'ABONNEMENT', label: 'Abonnement'},
];
