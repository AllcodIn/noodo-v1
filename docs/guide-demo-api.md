# Guide de Démonstration Live API — NOODO V1 (Swagger)

**URL Swagger :** `http://localhost:8080/swagger-ui/index.html`  
**Préparation avant le passage devant le jury (si la base a été modifiée) :**
```bash
docker compose down -v && docker compose up -d
# Puis relancer : cd noodo-backend && mvn spring-boot:run
```

---

## Étape 1 : Connexion & Authentification JWT (`POST /api/auth/login`)
**Ce qu'on explique au jury :** *« Connexion sécurisée avec numéro burkinabè (+226) sur le compte de Mme Ouattara Chaïda (entrepreneure QUALISER). »*

**JSON à copier-coller :**
```json
{
  "telephone": "+22670000001",
  "motDePasse": "Qualiser2026"
}
```
👉 **Action :** Copier le `token` reçu -> Cliquer sur le bouton vert **Authorize** en haut de Swagger -> Coller le token -> **Authorize** -> **Close**.

---

## Étape 2 : Tableau de Bord & Alerte Budget 80 % (`GET /api/dashboard`)
**Ce qu'on explique au jury :** *« Calcul automatique du résultat net de trésorerie en FCFA (sans jargon comptable) et déclenchement d'une alerte orange dès que 80 % d'un budget est atteint. »*

**Paramètre :** `periode` = `MOIS`  
**Résultat attendu (`200 OK`) :**
- `totalRecu` : `120000` | `totalPaye` : `82000` | `resultatNetTresorerie` : `38000`
- Alerte `ORANGE` automatique à `82 %` sur *Courses & Ingrédients*.

---

## Étape 3 : Saisie d'une Opération & Idempotence Hors-Ligne (`POST /api/operations`)
**Ce qu'on explique au jury :** *« Saisie simple "J'ai reçu" en entiers FCFA, avec un UUID client qui garantit zéro doublon lors de la synchronisation hors-ligne. »*

**JSON à copier-coller :**
```json
{
  "uuidClient": "demo-sync-offline-001",
  "libelle": "Vente 5 bols de riz gras + jus bissap",
  "sens": "RECU",
  "montantFcfa": 15000,
  "categorie": "Ventes sur place",
  "moyenPaiement": "ESPECES",
  "statut": "CONFIRME"
}
```
👉 **Astuce démo :** Cliquer une 2ᵉ fois sur **Execute** avec exactement le même JSON : l'API renvoie `200 OK` avec le **même ID** sans créer de doublon ! *(Noter cet `id`, ex. `4`, pour l'étape suivante).*

---

## Étape 4 : Correction par Contrepassation (`POST /api/operations/{id}/contrepasser`)
**Ce qu'on explique au jury :** *« Conformément aux règles de gestion (RG-03), aucune opération confirmée n'est supprimée physiquement : l'erreur est corrigée par contrepassation (écriture inverse + nouvelle écriture). »*

**Paramètre :** `id` = `4` (l'ID créé à l'étape 3)  
**JSON à copier-coller :**
```json
{
  "nouveauMontantFcfa": 18000,
  "nouveauLibelle": "Correction : Vente 6 bols de riz gras + jus",
  "categorie": "Ventes sur place",
  "moyenPaiement": "ESPECES"
}
```
👉 **Vérification optionnelle :** Lancer `GET /api/operations` pour montrer que l'opération `#4` est passée au statut `ANNULE` et reste visible dans l'historique.

---

## Étape 5 : Suivi Clients & Règlement Partiel (`POST /api/factures/{id}/reglements`)
**Ce qu'on explique au jury :** *« Suivi des créances clients avec calcul automatique du reste à payer et passage automatique du statut EN_RETARD à PAYE. »*

1. Lancer **`GET /api/factures`** pour montrer la facture `FAC-2026-012` (SONABEL) : `resteAPayer = 50000`, `statut = "EN_RETARD"`.
2. Ouvrir **`POST /api/factures/{id}/reglements`**, mettre `id` = `1` et coller :
```json
{
  "montantFcfa": 50000
}
```
👉 **Résultat attendu (`200 OK`) :** `resteAPayer` passe à `0` et `statut` passe automatiquement à `"PAYE"`.

---

## Étape 6 : Nœuds d'Épargne & Modèle Freemium (`POST /api/noeuds`)
**Ce qu'on explique au jury :** *« Suivi purement déclaratif (NOODO ne détient aucun fonds) et application stricte des limites de l'offre Gratuite côté serveur (2 Nœuds maximum). »*

**JSON à copier-coller :**
```json
{
  "type": "NOEUD",
  "nom": "Nœud : Épargne Tabaski",
  "objectifFcfa": 80000
}
```
👉 **Résultat attendu (`403 Forbidden`) :** `"erreur": "Limite atteinte en offre Gratuite (2). Passez en Premium."`
