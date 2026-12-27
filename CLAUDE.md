# Contexte Projet NOODO (Sprint Commando 48h)
Plateforme web PWA de gestion financière simple et purement déclarative pour femmes commerçantes, entrepreneures (modèle QUALISER) et au foyer au Burkina Faso.

## Architecture Monorepo
- `noodo-backend/` : API REST Java / Spring Boot (Spring Security + JWT + JPA + PostgreSQL + OpenAPI/Swagger).
- `noodo-frontend/` : Application Web PWA Angular (TypeScript, mobile-first, stockage local hors-ligne).
- `infra/` : Docker & scripts SQL.
- `docs/` : Contrat d'API et documentation.

## Règles Métier Strictes (À RESPECTER IMPÉRATIVEMENT)
1. **Montants :** Toujours en nombres entiers positifs en FCFA (`Long`), JAMAIS de décimales (`Double`/`Float`).
2. **Vocabulaire :** Utiliser « J'ai reçu » (`RECU`) et « J'ai payé » (`PAYE`) partout (jamais recette/dépense).
3. **Exclusions V1 :** Zéro IA, zéro note vocale, zéro paiement réel en ligne (tout est déclaratif).
4. **Intégrité :** Aucune suppression physique d'une opération confirmée (`CONFIRME`). La correction passe obligatoirement par une **contrepassation** (création d'une écriture inverse + nouvelle écriture).
5. **Tiers & Factures :** Calcul automatique du reste à payer (`montant_total - somme_reglements`) et du statut (`PAYE`, `A_ENCAISSER`, `EN_RETARD`).
6. **Budgets & Épargne :** Alertes automatiques à 80 % (orange) et 100 % (rouge). Limites Gratuit : 5 clients actifs, 2 Nœuds actifs, 1 tontine active (vérifié côté serveur).
7. **Identité & Temps :** Téléphone unique format `+226XXXXXXXX`. Fuseau horaire : GMT (`Africa/Ouagadougou`).
8. **Charte graphique :** Fond `#FFF4E6`, Texte `#1F2937`, Bleu nuit `#14305C`, Bleu royal `#1D4E9E`, Orange `#FF7900`.
