# TikTok10K — SaaS starter

Application Next.js responsive en français avec Supabase Auth, Stripe et génération IA.

## Offre Stripe implémentée
- Checkout encaisse 1 € immédiatement.
- Le PaymentIntent enregistre le moyen de paiement pour un usage ultérieur (`off_session`).
- Après confirmation du paiement via webhook, le serveur crée un abonnement Stripe avec 7 jours d'essai.
- À la fin de l'essai, Stripe facture le prix mensuel configuré dans `STRIPE_MONTHLY_PRICE_ID` (20 €/mois).
- La création d'abonnement est déclenchée uniquement après le webhook signé.

**Important :** cette configuration doit être testée intégralement avec les clés Stripe de test avant toute mise en production. Vérifier les moyens de paiement acceptés, l'authentification forte/3-D Secure, les échecs de paiement et les règles Stripe applicables. Le renouvellement et le prix doivent être présentés clairement avant le paiement.

## Installation
1. Installer Node.js 20+.
2. `npm install`
3. Copier `.env.example` vers `.env.local` et renseigner les clés.
4. Créer un projet Supabase. Dans SQL Editor, exécuter `supabase/schema.sql`.
5. Dans Supabase Auth, configurer les URL de redirection du site et activer la confirmation email selon tes besoins.
6. Dans Stripe, créer un produit récurrent à 20 EUR / mois. Copier son Price ID dans `STRIPE_MONTHLY_PRICE_ID`.
7. Configurer un webhook Stripe vers `https://TON-DOMAINE/api/webhooks/stripe` avec les événements `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`. Copier le secret dans `STRIPE_WEBHOOK_SECRET`.
8. Renseigner `OPENAI_API_KEY` pour activer le coach IA.
9. `npm run dev`

## Déploiement
Importer le dépôt dans Vercel, ajouter toutes les variables d'environnement, puis déployer. Configurer `NEXT_PUBLIC_APP_URL` avec le domaine HTTPS final et mettre à jour l'URL du webhook Stripe.

## Variables nécessaires
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (serveur uniquement, ne jamais exposer au navigateur)
- `STRIPE_SECRET_KEY` (serveur uniquement)
- `STRIPE_WEBHOOK_SECRET`
- `STRIPE_MONTHLY_PRICE_ID`
- `NEXT_PUBLIC_APP_URL`
- `OPENAI_API_KEY` (serveur uniquement)

## À terminer avant vente réelle
- Ajouter portail client Stripe pour gérer carte et résiliation en self-service.
- Ajouter pages Mentions légales, CGV, confidentialité, cookies et coordonnées de l'éditeur.
- Ajouter consentement cookies si traceurs non essentiels.
- Tester le parcours complet, les webhooks, les annulations et remboursements.
- Ajouter rate limiting, journalisation, protection anti-abus et sauvegardes.
- Compléter la sauvegarde du profil (niche, nombre d'abonnés, historique, tâches).
- Faire vérifier le tunnel de paiement et les documents contractuels au regard du droit applicable, notamment en France/UE.

TikTok10K est un service indépendant et n'est pas affilié à TikTok. Aucun nombre d'abonnés ou résultat n'est garanti.
