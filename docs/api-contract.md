# Contrat d'API REST — NOODO V1

**Base URL :** `http://localhost:8080/api`
**Authentification :** Header `Authorization: Bearer <token>` (sauf `/auth/register` et `/auth/login`)
**Règle d'or :** Tous les montants (`montant`, `montantTotal`, `objectifFcfa`, etc.) sont des **entiers (`Long`) en FCFA**.

---

## 1. Authentification (`identity`)

### `POST /api/auth/register`
- **Entrée :** `{"nom": "OUATTARA", "prenom": "Chaïda", "telephone": "+22670123456", "motDePasse": "Password123"}`
- **Sortie (201) :** `{"token": "eyJ...", "utilisateur": {"id": 1, "nom": "OUATTARA", "prenom": "Chaïda", "telephone": "+22670123456", "offre": "GRATUIT"}}`

### `POST /api/auth/login`
- **Entrée :** `{"telephone": "+22670123456", "motDePasse": "Password123"}`
- **Sortie (200) :** `{"token": "eyJ...", "utilisateur": {"id": 1, "nom": "OUATTARA", "prenom": "Chaïda", "telephone": "+22670123456", "offre": "PREMIUM"}}`

### `GET /api/auth/me`
- **Sortie (200) :** `{"id": 1, "nom": "OUATTARA", "prenom": "Chaïda", "telephone": "+22670123456", "offre": "PREMIUM"}`

---

## 2. Tableau de Bord (`reporting`)

### `GET /api/dashboard?periode=JOUR|SEMAINE|MOIS`
- **Sortie (200) :**
```json
{
  "periode": "MOIS",
  "totalRecu": 120000,
  "totalPaye": 75000,
  "resultatNetTresorerie": 45000,
  "alertesBudget": [
    {"categorie": "Courses & Ingrédients", "pourcentage": 82, "niveau": "ORANGE", "message": "Attention : plus de 80 % dépensé"}
  ]
}
```

---

## 3. Journal des Opérations (`journal`)

### `GET /api/operations`
- **Sortie (200) :** Liste d'opérations `[{"id": 1, "uuidClient": "...", "dateOp": "2026-12-27", "libelle": "Vente 3 bols de riz gras", "sens": "RECU", "montantFcfa": 15000, "categorie": "Ventes sur place", "moyenPaiement": "ESPECES", "statut": "CONFIRME", "refContrepassation": null}]`

### `POST /api/operations`
- **Entrée :** `{"uuidClient": "uuid-v4", "dateOp": "2026-12-27", "libelle": "Vente 3 bols de riz gras", "sens": "RECU", "montantFcfa": 15000, "categorie": "Ventes sur place", "moyenPaiement": "ESPECES", "statut": "CONFIRME"}`
- **Sortie (201) :** L'opération créée.

### `POST /api/operations/{id}/contrepasser`
- **Entrée :** `{"nouveauMontantFcfa": 18000, "nouveauLibelle": "Correction : Vente 3 bols + jus", "categorie": "Ventes sur place", "moyenPaiement": "ESPECES"}`
- **Sortie (200) :** `{"message": "Opération contrepassée avec succès", "operationAnnulationId": 2, "nouvelleOperationId": 3}`

---

## 4. Tiers & Factures (`tiers`)

### `GET /api/tiers?type=CLIENT|FOURNISSEUR` & `POST /api/tiers`
- **Entrée POST :** `{"type": "CLIENT", "nom": "SONABEL", "telephone": "+22625306100", "formule": "TRAITEUR"}`
- **Note :** Retourne `403` si offre `GRATUIT` et déjà 5 clients actifs.

### `GET /api/factures` & `POST /api/factures`
- **Sortie GET :** `[{"id": 1, "tiersNom": "SONABEL", "reference": "F-012", "echeance": "2026-12-20", "montantTotal": 100000, "montantPaye": 50000, "resteAPayer": 50000, "statut": "EN_RETARD"}]`

### `POST /api/factures/{id}/reglements`
- **Entrée :** `{"montantFcfa": 25000, "moyenPaiement": "VIREMENT", "datePaiement": "2026-12-27"}`
- **Sortie (200) :** Facture mise à jour avec nouveau `resteAPayer` et nouveau `statut` (`PAYE_EN_PARTIE` ou `PAYE`).

---

## 5. Épargne & Budgets (`epargne`)

### `GET /api/noeuds` & `POST /api/noeuds`
- **Entrée POST :** `{"type": "NOEUD", "nom": "Rentrée Scolaire", "objectifFcfa": 100000, "dateEcheance": "2027-09-15"}`
- **Sortie GET :** `[{"id": 1, "type": "NOEUD", "nom": "Rentrée Scolaire", "objectifFcfa": 100000, "montantEpargne": 60000, "pourcentage": 60, "mention": "Suivi déclaratif : NOODO ne détient aucun argent réel."}]`

### `POST /api/noeuds/{id}/versements`
- **Entrée :** `{"montantFcfa": 10000}`
- **Sortie (200) :** Nœud mis à jour.
