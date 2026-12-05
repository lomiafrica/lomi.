/**
 * OpenAPI schema types
 * AUTO-GENERATED — do not edit manually
 * Source: apps/docs/openapi.json
 */

export interface paths {
    "/accounts/balance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Solde du compte
         * @description Récupère le solde courant pour toutes les devises ou pour une devise précise. With a Lomi-Account header, returns the Member Account balance for the request environment (lomi. Network, balance.read).
         */
        get: operations["AccountsController_getBalance"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/accounts/balance/breakdown": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Détail du solde
         * @description Récupère le détail des soldes (disponible, en attente, total). Conversion optionnelle vers une devise cible.
         */
        get: operations["AccountsController_getBalanceBreakdown"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/accounts/balance/{currency}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Vérifier le solde disponible
         * @description Vérifie si le marchand dispose d’un solde disponible suffisant dans la devise indiquée
         */
        get: operations["AccountsController_checkAvailableBalance"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/top-ups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List balance top-ups
         * @description List balance top-up requests (bank and card channels) for the request organization.
         */
        get: operations["TopUpsController_list"];
        put?: never;
        /**
         * Create a bank top-up
         * @description Create a bank-transfer top-up and return the wire instructions and reference code. The balance is credited when the wire is confirmed.
         */
        post: operations["TopUpsController_createBank"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/top-ups/card": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create a card top-up
         * @description Create a card top-up and return a client secret and publishable key for embedded card collection (lomi. Elements — never a hosted page). The credited amount is the requested amount; the real card cost is charged on top, never less. The card payment webhook credits the balance on payment success.
         */
        post: operations["TopUpsController_createCard"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/top-ups/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Cancel a pending top-up */
        delete: operations["TopUpsController_cancel"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/organizations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Détails de l'organisation
         * @description Renvoie les informations de l'organisation du marchand authentifié
         */
        get: operations["OrganizationsController_findAll"];
        put?: never;
        /**
         * Créer une organisation
         * @description Ouvre un nouvel espace (comme Paramètres → Nouvelle organisation) et renvoie une clé secrète une fois.
         */
        post: operations["OrganizationsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/organizations/metrics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Indicateurs de l'organisation
         * @description Renvoie le MRR, l'ARR, la LTV, le chiffre d'affaires et le nombre de clients pour votre organisation.
         */
        get: operations["OrganizationsController_getMetrics"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/organizations/radar-settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Radar settings for the organization */
        get: operations["OrganizationsController_getRadarSettings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update Radar settings */
        patch: operations["OrganizationsController_updateRadarSettings"];
        trace?: never;
    };
    "/organizations/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Organisation par ID
         * @description Renvoie les détails d'une organisation par son identifiant (doit correspondre à l'organisation authentifiée)
         */
        get: operations["OrganizationsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Définir l'email de support
         * @description Enregistre immédiatement l'email de support affiché sur les factures et les reçus. Ne change pas l'email de connexion et n'envoie pas de lien de confirmation.
         */
        patch: operations["OrganizationsController_update"];
        trace?: never;
    };
    "/organizations/{id}/keys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Créer une clé secrète pour une organisation
         * @description Mint une clé secrète pour un espace auquel le marchand appartient déjà. L’agent MCP peut l’adopter (action=use).
         */
        post: operations["OrganizationsController_createKey"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/risk-assessments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List payment risk assessments */
        get: operations["RadarController_listAssessments"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/risk-assessments/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a risk assessment */
        get: operations["RadarController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/merchants/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get merchant details
         * @description Returns merchant profile and metrics (MRR, ARR, predicted per-customer LTV) for the organization linked to the API key. Metrics are refreshed daily and on subscription changes.
         */
        get: operations["MerchantsController_getDetails"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/merchants/{id}/mrr": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get merchant MRR
         * @description Monthly Recurring Revenue for the organization linked to the API key (org default currency). Scoped to that org even if the merchant belongs to multiple organizations.
         */
        get: operations["MerchantsController_getMrr"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/merchants/{id}/arr": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get merchant ARR
         * @description Annual Recurring Revenue (MRR × 12) for the organization linked to the API key (org default currency). Scoped to that org even if the merchant belongs to multiple organizations.
         */
        get: operations["MerchantsController_getArr"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/merchants/{id}/balance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get merchant account balance for a currency */
        get: operations["MerchantsController_getBalance"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/providers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List payment providers
         * @description Returns connection status for payment providers configured for your organization.
         */
        get: operations["ProvidersController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/transactions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lister les transactions
         * @description Renvoie les transactions de l'organisation du marchand authentifié avec filtres avancés. Les transactions sont créées par le système lors du traitement des paiements.
         */
        get: operations["TransactionsController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/transactions/{id}/receipt.pdf": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Download receipt PDF
         * @description Returns hosted_url and download_url for the transaction receipt PDF.
         */
        get: operations["TransactionsController_receiptPdf"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/transactions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtenir une transaction par ID
         * @description Renvoie une transaction. Accepte l'UUID interne ou l'identifiant public txn_…. Réponse 404 si elle n'existe pas ou n'est pas accessible avec cette clé API.
         */
        get: operations["TransactionsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/customers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lister les clients
         * @description Renvoie tous les clients de l'organisation du marchand authentifié. Filtres possibles : recherche, type de client et statut d'activité.
         */
        get: operations["CustomersController_findAll"];
        put?: never;
        /**
         * Créer un client
         * @description Crée un client dans votre organisation. Il est automatiquement rattaché à votre organisation.
         */
        post: operations["CustomersController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/customers/top": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Clients par volume
         * @description Classe les clients par volume de paiements terminés, converti dans la devise de l'organisation. Les encaissements carte en EUR et USD sont inclus.
         */
        get: operations["CustomersController_topBySpend"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/customers/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtenir un client par ID
         * @description Renvoie un client. Réponse 404 si le client n'existe pas ou n'est pas accessible avec cette clé API.
         */
        get: operations["CustomersController_findOne"];
        put?: never;
        post?: never;
        /**
         * Supprimer un client
         * @description Retire un client de l'usage actif : il n'apparaît plus dans les listes ni les réponses de détail. Réponse 404 si le client n'existe pas ou n'est pas accessible avec cette clé API.
         */
        delete: operations["CustomersController_remove"];
        options?: never;
        head?: never;
        /**
         * Mettre à jour un client
         * @description Met à jour un client. N'envoyez que les champs à modifier. Réponse 404 si le client n'existe pas ou n'est pas accessible avec cette clé API.
         */
        patch: operations["CustomersController_update"];
        trace?: never;
    };
    "/customers/{id}/portal-audit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Hosted customer portal audit
         * @description Liste les évènements portal (sessions, OTP, souscriptions self-service) pour ce client.
         */
        get: operations["CustomersController_getPortalAudit"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/customers/{id}/transactions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Transactions du client
         * @description Renvoie les transactions d'un client. Réponse 404 si le client n'existe pas ou n'est pas accessible avec cette clé API.
         */
        get: operations["CustomersController_getTransactions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/customers/{id}/subscriptions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Abonnements d’un client
         * @description Renvoie les abonnements d'un client. Réponse 404 si le client n'existe pas ou n'est pas accessible avec cette clé API.
         */
        get: operations["CustomersController_getSubscriptions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/customers/{id}/block": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Block a customer
         * @description Adds this customer's phone, email, and saved card fingerprints to the organization Radar blocklist. Later charges that match are refused while Radar is on.
         */
        post: operations["CustomersController_block"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/customers/{id}/unblock": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Unblock a customer
         * @description Removes this customer's phone, email, and saved card fingerprints from the organization Radar blocklist.
         */
        post: operations["CustomersController_unblock"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/customers/{id}/portal": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Créer une session de lancement du portail client
         * @description Génère un lien hébergé à usage unique vers le portail client pour un client de votre organisation. Destiné aux applications marchandes (backend) via clé API.
         */
        post: operations["CustomersController_createPortalSession"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payment-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lister les demandes de paiement
         * @description Renvoie toutes les demandes de l'organisation avec pagination et filtres optionnels (statut, client).
         */
        get: operations["PaymentRequestsController_findAll"];
        put?: never;
        /**
         * Créer une demande de paiement
         * @description Crée une demande de paiement pour un client. Elle a une date d’expiration et peut être suivie jusqu’à réussite ou expiration.
         */
        post: operations["PaymentRequestsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payment-requests/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtenir une demande de paiement par ID
         * @description Renvoie le détail d’une demande (statut actuel, informations de paiement).
         */
        get: operations["PaymentRequestsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/refunds": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Lister les remboursements */
        get: operations["RefundsController_findAll"];
        put?: never;
        /**
         * Créer un remboursement
         * @description Refunds a completed transaction (card, Wave, or MTN). Merchant balance updates immediately. Supports full and partial refunds. In test mode, MTN refunds are ledger-only (no MTN API call). In live mode, MTN requires a RequestToPay reference on the original transaction. First call without confirmation_token returns a preview. Second call with that token executes.
         */
        post: operations["RefundsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/refunds/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtenir un remboursement */
        get: operations["RefundsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/transfers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List transfers
         * @description Transfers created by your Network in the request environment, newest first. Includes destination transfers settled at payment completion, POST /transfers payouts, operator fees, and reversals.
         */
        get: operations["TransfersController_findAll"];
        put?: never;
        /**
         * Create a transfer to a Member Account
         * @description lomi. Network: move funds from your Operator balance to a Member Account (separate charges and transfers, or an ad-hoc payout). Uses your Operator API key without a Lomi-Account header. The destination must be an active membership with the transfer.receive capability for this environment. Live transfers require an approved live Network.
         */
        post: operations["TransfersController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/transfers/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Retrieve a transfer */
        get: operations["TransfersController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/transfers/{id}/reversals": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reverse a transfer
         * @description Pull funds back from the Member Account to your Operator balance, fully or partially. Refunds on destination charges reverse transfers automatically; use this for manual corrections.
         */
        post: operations["TransfersController_reverse"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/network/accounts/{account}/login_links": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create a login link for a Member Account
         * @description lomi. Network: mint a single-use link that signs the Member Account owner into their lomi. dashboard. Uses your Operator API key without a Lomi-Account header and requires the account.login_link capability for this environment. The link expires after 5 minutes and must be handed directly to the member (never embedded in public pages or logged).
         */
        post: operations["NetworkAccountsController_createLoginLink"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/network/account-sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create an account session for embedded components
         * @description lomi. Network: mint a short-lived client secret (nas_...) your front end passes to the embedded member components (balance, payments, payouts, onboarding). Uses your Operator API key without a Lomi-Account header. Sessions expire after 60 minutes. Requires member_dashboard to be full or member_mode on your operator profile.
         */
        post: operations["NetworkAccountsController_createAccountSession"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/products": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lister les produits
         * @description Renvoie tous les produits de l'organisation du marchand authentifié, avec prix et frais intégrés. Utile pour afficher le catalogue ou intégrer des systèmes externes.
         */
        get: operations["ProductsController_findAll"];
        put?: never;
        /**
         * Créer un produit
         * @description Crée un produit avec un ou plusieurs tarifs en une seule requête. Au moins un prix est requis. Le premier prix, ou celui avec `is_default`, est utilisé lorsque aucun prix n'est précisé au paiement.
         */
        post: operations["ProductsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/products/prices/batch": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Update several product prices
         * @description Set amounts on existing prices in one request. Use price_id or product_id (default active price). Prices with checkout history stay locked.
         */
        post: operations["ProductsController_updatePricesBatch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/products/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtenir un produit par ID
         * @description Renvoie un produit avec ses prix et frais. Réponse 404 s'il n'existe pas ou n'est pas accessible avec cette clé API.
         */
        get: operations["ProductsController_findOne"];
        put?: never;
        post?: never;
        /**
         * Archiver un produit
         * @description Archive le produit (delete_product, soft).
         */
        delete: operations["ProductsController_archive"];
        options?: never;
        head?: never;
        /**
         * Mettre à jour un produit
         * @description Met à jour nom, description, visibilité, images, SKU et stock. Le type de produit ne change pas.
         */
        patch: operations["ProductsController_update"];
        trace?: never;
    };
    "/products/{id}/prices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Ajouter un prix à un produit
         * @description Ajoute une nouvelle option tarifaire à un produit (palier, devise ou période). Un produit ne peut avoir au plus 3 prix actifs. Les prix existants ne se modifient pas : créez-en un nouveau.
         */
        post: operations["ProductsController_addPrice"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/products/{id}/prices/{priceId}/default": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Définir le prix par défaut
         * @description Indique le prix utilisé par défaut pour ce produit (par exemple si le paiement ne fournit pas d'ID de prix). Un seul défaut à la fois ; un nouveau défaut remplace l'ancien.
         */
        post: operations["ProductsController_setDefaultPrice"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/subscriptions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lister les abonnements
         * @description Renvoie tous les abonnements de l'organisation du marchand authentifié. Les abonnements sont créés automatiquement lorsque les clients effectuent des paiements récurrents.
         */
        get: operations["SubscriptionsController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/subscriptions/{id}/usage": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get meter usage for a subscription
         * @description Returns units credited, units consumed, and units still available on a usage subscription.
         */
        get: operations["SubscriptionsController_getUsage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/subscriptions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtenir un abonnement par ID
         * @description Renvoie un abonnement. Réponse 404 s'il n'existe pas ou n'est pas accessible avec cette clé API.
         */
        get: operations["SubscriptionsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Mettre à jour un abonnement
         * @description Met à jour le statut ou les métadonnées (ex. pause). Les champs tarifaires restent gérés par le système.
         */
        patch: operations["SubscriptionsController_update"];
        trace?: never;
    };
    "/subscriptions/{id}/resume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Annuler une résiliation planifiée
         * @description Retire une résiliation planifiée en fin de période (`cancel_at_period_end`).
         */
        post: operations["SubscriptionsController_resume"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/subscriptions/{id}/change-plan": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Changer le plan tarifaire
         * @description Met à jour le price_id d’un abonnement actif.
         */
        post: operations["SubscriptionsController_changePlan"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/subscriptions/{id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Résilier un abonnement
         * @description Résilie un abonnement actif immédiatement ou en fin de période (`cancel_at_period_end`).
         */
        post: operations["SubscriptionsController_cancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/coupons": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lister les coupons
         * @description Renvoie tous les coupons de réduction de l'organisation du marchand authentifié.
         */
        get: operations["DiscountCouponsController_findAll"];
        put?: never;
        /**
         * Créer un coupon
         * @description Crée un coupon dans votre organisation. Le code sera automatiquement mis en majuscules.
         */
        post: operations["DiscountCouponsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/coupons/{id}/performance": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Indicateurs de performance du coupon
         * @description Renvoie les statistiques d'utilisation et l'impact sur le chiffre d'affaires pour un coupon donné.
         */
        get: operations["DiscountCouponsController_getPerformance"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/coupons/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtenir un coupon par ID
         * @description Renvoie un coupon. Réponse 404 s'il n'existe pas ou n'est pas accessible avec cette clé API.
         */
        get: operations["DiscountCouponsController_findOne"];
        put?: never;
        post?: never;
        /**
         * Supprimer un coupon
         * @description Supprime le coupon de l’organisation (delete_discount_coupon).
         */
        delete: operations["DiscountCouponsController_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/checkout-sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lister les sessions de paiement
         * @description Renvoie les sessions de l'organisation avec pagination et filtre de statut optionnel.
         */
        get: operations["CheckoutSessionsController_findAll"];
        put?: never;
        /**
         * Créer une session de paiement
         * @description Crée une page de paiement hébergée pour que le client finalise son achat. La session expire après 60 minutes par défaut. Renvoie un identifiant de session et une URL de redirection.
         */
        post: operations["CheckoutSessionsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/checkout-sessions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtenir une session de paiement par ID
         * @description Renvoie le détail d’une session (statut, client et produits associés).
         */
        get: operations["CheckoutSessionsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List events
         * @description Each row is an event desk: sold, remaining, scanned, and recent buyers.
         */
        get: operations["EventsApiController_list"];
        put?: never;
        /**
         * Create an event
         * @description Publishes a booking and returns the desk. A start time and one seat is an appointment. More seats is a ticket. Requires Booking. Send Idempotency-Key.
         */
        post: operations["EventsApiController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/door-pin": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Set the door PIN
         * @description Sets the PIN that admits tickets on the verify page. It is not the payout PIN and it does not move money. Requires Booking. The door phone saves this PIN in the browser.
         */
        post: operations["EventsApiController_doorPin"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get an event desk
         * @description Sold, remaining, scanned, and the last buyers for one event.
         */
        get: operations["EventsApiController_get"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{id}/types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Add a ticket type
         * @description Adds a named ticket or pack. seats is how many QR codes one sale issues. capacity is how many of that type can be sold. Requires Booking.
         */
        post: operations["EventsApiController_addType"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{id}/invites": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Invite a guest
         * @description Emails tickets with no charge. The guest is saved as a customer. Requires Booking. count is 1 to 20.
         */
        post: operations["EventsApiController_invite"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{id}/publish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Publish or unpublish an event
         * @description Requires Booking. Omit published or send true to publish. Send published false to take the page down.
         */
        post: operations["EventsApiController_publish"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/events/{id}/scan": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Scan a ticket
         * @description Requires Booking. The first scan admits the code. A second scan is already used.
         */
        post: operations["EventsApiController_scan"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payment-links": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lister les liens de paiement
         * @description Renvoie tous les liens de l'organisation avec pagination et filtres optionnels (type, actif).
         */
        get: operations["PaymentLinksController_findAll"];
        put?: never;
        /**
         * Créer un lien de paiement
         * @description Crée un lien de paiement partageable : produit (lien produit) ou montant fixe (lien instantané). Les liens produit référencent un produit et un prix optionnel ; les liens instantanés ont un montant fixe.
         */
        post: operations["PaymentLinksController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payment-links/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtenir un lien de paiement par ID
         * @description Renvoie le détail d’un lien (URL, configuration et statut).
         */
        get: operations["PaymentLinksController_findOne"];
        put?: never;
        post?: never;
        /**
         * Archiver un lien de paiement
         * @description Désactive le lien (safe_delete_payment_link).
         */
        delete: operations["PaymentLinksController_archive"];
        options?: never;
        head?: never;
        /**
         * Mettre à jour un lien de paiement
         * @description Titre, URLs, champs checkout, expiration, ou montant (lien instantané).
         */
        patch: operations["PaymentLinksController_update"];
        trace?: never;
    };
    "/whatsapp": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get WhatsApp connection
         * @description Whether this organization has a connected WhatsApp number, and when inbound texts receive a payment link.
         */
        get: operations["WhatsAppMerchantController_getStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update WhatsApp replies
         * @description Choose when a customer message on the connected number gets a lomi. payment link back in the same chat.
         */
        patch: operations["WhatsAppMerchantController_updateSettings"];
        trace?: never;
    };
    "/whatsapp/setup-links": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create WhatsApp setup link
         * @description Returns a link the merchant opens on their phone to connect WhatsApp. Default is coexistence, so the WhatsApp Business app stays on the phone. Open the url, then call GET /whatsapp until connected is true.
         */
        post: operations["WhatsAppMerchantController_createSetupLink"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/whatsapp/payment-messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send a WhatsApp payment link
         * @description Sends a payment link to a customer on the connected WhatsApp number. Uses an approved template, so the customer does not need to have written first. Pass the amount the customer pays (10000 is 10000 in XOF, USD, EUR, GBP, CAD, XAF, GHS, KES, MAD, or ZAR), or checkout_session_id for a checkout you already created. The pay button in an open chat is sent by lomi. when the customer messages the number.
         */
        post: operations["WhatsAppMerchantController_sendPaymentMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payouts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Lister les virements */
        get: operations["PayoutsUnifiedController_findAll"];
        put?: never;
        /**
         * Créer un virement
         * @description Virement vers votre compte enregistré (self) ou vers un tiers sur mobile money / SPI (beneficiary). Avec l'en-tête Lomi-Account et la capacité payout.request, un virement self sort du solde du compte membre vers son compte bancaire ou mobile money enregistré. Le premier appel sans confirmation_token renvoie un aperçu ; pour un virement bancaire, le montant demandé est celui qui quitte le solde et la banque reçoit ce montant moins les frais. L'aperçu inclut transfer_amount (ce que la banque reçoit), transfer_cost_amount (change et frais réseau), lomi_fee_amount (part lomi., à 0), leur somme fee_amount et total_deduction. total_deduction est ce débit, jamais le montant plus les frais. Le second appel avec ce jeton exécute le virement.
         */
        post: operations["PayoutsUnifiedController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payouts/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtenir un virement */
        get: operations["PayoutsUnifiedController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/disputes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Lister les litiges */
        get: operations["DisputesController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/disputes/{id}/evidence": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Submit dispute evidence
         * @description Submit written evidence to the card network before the due date.
         */
        post: operations["DisputesController_submitEvidence"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/disputes/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtenir un litige */
        get: operations["DisputesController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/support-requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Lister les demandes d'assistance */
        get: operations["SupportRequestsController_findAll"];
        put?: never;
        /**
         * Créer une demande d'assistance
         * @description Ouvre un ticket dans Paramètres → Assistance. L’équipe lomi. le voit dans la console admin.
         */
        post: operations["SupportRequestsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/support-requests/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtenir une demande d'assistance */
        get: operations["SupportRequestsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/support-requests/{id}/close": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Fermer une demande d'assistance */
        post: operations["SupportRequestsController_close"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/settlements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List settlement periods
         * @description Returns completed payment totals grouped by availability date and currency. Each settlement_id is {currency}:{YYYY-MM-DD} (UTC date of available_at).
         */
        get: operations["SettlementsController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/settlements/instant": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Request an instant settlement (Nitro)
         * @description Rail mode records a Nitro fee on an existing payout. Advance mode unlocks held card funds up to the org cap. Requires Idempotency-Key. First call without confirmation_token returns a preview. Second call with that token executes.
         */
        post: operations["SettlementsController_createInstant"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/settlements/instant/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get an instant settlement (Nitro request) */
        get: operations["SettlementsController_getInstant"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/settlements/{id}/transactions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List transactions in a settlement period
         * @description Returns completed transactions whose available_at falls on the settlement date for the given currency.
         */
        get: operations["SettlementsController_findTransactions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/deliveries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lister les journaux de livraison
         * @description Renvoie les journaux de livraison pour un webhook donné. Ils sont créés automatiquement lors des tentatives d'envoi. Filtrez avec le paramètre de requête webhookId.
         */
        get: operations["WebhookDeliveryLogsController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/deliveries/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Obtenir un journal de livraison par ID
         * @description Renvoie un journal. Réponse 404 s'il n'existe pas ou n'est pas accessible avec cette clé API.
         */
        get: operations["WebhookDeliveryLogsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/logs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List logs
         * @description Returns paginated logs for the organization. The `type` query parameter selects which log stream to read:
         *
         *     - **api_request**: every authenticated API call (any HTTP status), including request/response payloads
         *     - **api_error**: server-side failures with diagnostic detail (unhandled 500s; optional 503/429 when `LOG_HTTP_EXCEPTIONS` is enabled on the API host)
         *     - **webhook_delivery**: outbound webhook delivery attempts and retries
         *     - **activity**: organization audit events (configuration changes, security events)
         */
        get: operations["LogsController_findAll"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/logs/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get a log entry
         * @description Returns a single log entry by ID. Pass `type` to select the log stream. Responds with 404 when the entry does not exist or is outside the API key organization scope.
         */
        get: operations["LogsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Lister les webhooks */
        get: operations["WebhooksController_findAll"];
        put?: never;
        /** Créer un webhook */
        post: operations["WebhooksController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/{id}/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Envoyer un événement test au webhook */
        post: operations["WebhooksController_test"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/{id}/deliveries/{deliveryId}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Relancer une livraison webhook */
        post: operations["WebhooksController_retryDelivery"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/webhooks/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtenir un webhook par ID */
        get: operations["WebhooksController_findOne"];
        put?: never;
        post?: never;
        /** Supprimer un webhook */
        delete: operations["WebhooksController_remove"];
        options?: never;
        head?: never;
        /** Mettre à jour un webhook */
        patch: operations["WebhooksController_update"];
        trace?: never;
    };
    "/charge/wave": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create direct Wave charge
         * @description Starts a payer-facing Wave mobile-money charge. Redirect the customer to `wave_launch_url` or `checkout_url` in the response. Use a checkout session unless your app must lock this rail.
         */
        post: operations["ChargesController_createWaveCharge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/charge/mtn": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create MTN charge
         * @description Initiates an MTN RequestToPay. With a test API key the transaction completes in the ledger without calling the MTN sandbox. Use a checkout session unless your app must lock this rail.
         */
        post: operations["ChargesController_createMtnCharge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/charge/switch": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create Switch charge (server-side card authorization)
         * @description Authorizes a card from server-supplied credentials and routes it across acquiring rails. May return a redirect URL for 3DS authentication or signal `retry_other_rail` to fall back to another rail. Requires a PCI-DSS-compliant integration. Use a checkout session unless your app must lock this rail.
         */
        post: operations["ChargesController_createSwitchCharge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/charge/card": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create card charge (client_secret)
         * @description Creates an uncaptured card PaymentIntent and returns client_secret for lomi. Elements. Card numbers never hit this API. Use a checkout session unless your app must lock this rail.
         */
        post: operations["ChargesController_createCardCharge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/charge/card/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Retrieve card charge */
        get: operations["ChargesController_getCardCharge"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/charge/card/{id}/capture": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Capture card hold
         * @description Takes some or all of a confirmed card hold. A lower amount releases the rest. The sale completes when the capture is recorded.
         */
        post: operations["ChargesController_captureCardCharge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/charge/card/{id}/increment": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Raise card hold
         * @description Blocks a higher total on a confirmed card hold. One capture still settles it. A decline leaves the current block.
         */
        post: operations["ChargesController_incrementCardHold"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/charge/card/{id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Cancel card charge */
        post: operations["ChargesController_cancelCardCharge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/invoices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Lister les factures */
        get: operations["InvoicesController_findAll"];
        put?: never;
        /** Créer une facture */
        post: operations["InvoicesController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/invoices/{id}/pdf": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Invoice PDF
         * @description Returns a hosted invoice URL and a download_url for the PDF. Send download_url to the human, or save the file locally from stdio MCP / the CLI.
         */
        get: operations["InvoicesController_pdf"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/invoices/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Obtenir une facture */
        get: operations["InvoicesController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Modifier une facture */
        patch: operations["InvoicesController_update"];
        trace?: never;
    };
    "/invoices/{id}/checkout-session": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Créer ou récupérer une session de paiement de facture */
        post: operations["InvoicesController_createCheckoutSession"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/invoices/{id}/finalize": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Finalize a draft invoice
         * @description Marks the invoice as sent and creates a hosted checkout session. Does not email the customer.
         */
        post: operations["InvoicesController_finalize"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/invoices/{id}/send": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send an invoice
         * @description Finalize the invoice, create a hosted pay link, and queue the invoice email when a customer email exists.
         */
        post: operations["InvoicesController_send"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/invoices/{id}/remind": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Send an invoice reminder
         * @description Queue a reminder email for a sent or overdue invoice.
         */
        post: operations["InvoicesController_remind"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/invoices/{id}/void": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Void an invoice
         * @description Cancel a draft, sent, or overdue invoice.
         */
        post: operations["InvoicesController_voidInvoice"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/exports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List export jobs
         * @description Recent export jobs for the current organization.
         */
        get: operations["MerchantExportsController_findAll"];
        put?: never;
        /**
         * Create an export job
         * @description Start a CSV or PDF export (transactions, customers, customers_pdf, statement, journal, logs_csv, webhook_deliveries_csv, or account_export). Poll GET /exports or GET /exports/:id for download_url.
         */
        post: operations["MerchantExportsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/exports/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get export job status and download URL */
        get: operations["MerchantExportsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/account/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Exporter les données du compte
         * @description Démarre un export GDPR (clients, transactions, factures, webhooks, équipe, réglages) pour l’organisation courante. Pas de confirmation.
         */
        post: operations["AccountController_export"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/account/delete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Supprimer le compte marchand
         * @description Renvoie un confirmation_token au premier appel, puis soft_delete_merchant.
         */
        post: operations["AccountController_deleteAccount"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/finance/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Finance summary
         * @description Cash position, receivables outstanding, overdue invoices, upcoming payouts, refund rate, and dispute exposure.
         */
        get: operations["FinanceController_summary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/finance/cashflow": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Daily cash in and out over a date range */
        get: operations["FinanceController_cashflow"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/finance/aging": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Receivables aging buckets */
        get: operations["FinanceController_aging"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/finance/reconcile": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Reconcile settlements vs transactions vs payouts */
        get: operations["FinanceController_reconcile"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/payout-methods": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List payout methods */
        get: operations["PayoutMethodsController_list"];
        put?: never;
        /** Add a payout method */
        post: operations["PayoutMethodsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/meters": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List meters */
        get: operations["MetersController_findAll"];
        put?: never;
        /**
         * Create a meter
         * @description Defines a billable metric for usage-based products. Events with matching code update meter balances.
         */
        post: operations["MetersController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/meters/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a meter */
        get: operations["MetersController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update a meter */
        patch: operations["MetersController_update"];
        trace?: never;
    };
    "/meters/{id}/balances/{customerId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Get meter balance for a customer
         * @description Returns units credited, units consumed, and units still available for a customer on a meter. balance is credited_units minus consumed_units.
         */
        get: operations["MetersController_getBalance"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/usage/events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List usage events */
        get: operations["UsageEventsController_findAll"];
        put?: never;
        /**
         * Record a usage event
         * @description Idempotent usage ingest. Events are processed asynchronously and update meter balances. Poll GET /usage/events/{id} using the Location header or event_id until processing_status is processed or failed.
         */
        post: operations["UsageEventsController_ingest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/usage/events/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a usage event */
        get: operations["UsageEventsController_findOne"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/usage/subscriptions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Create a usage subscription
         * @description Enrolls a customer on a usage pack. The balance starts at zero until they pay, and events are refused until then.
         */
        post: operations["UsageEventsController_createUsageSubscription"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/usage/periods": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List usage billing periods
         * @description Returns historical billing-period rows for a usage subscription. Pack charges come from checkout and top-ups.
         */
        get: operations["UsageBillingController_listPeriods"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/usage/revenue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Combined MRR + usage + one-time revenue metrics */
        get: operations["UsageBillingController_getRevenue"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/usage/entitlements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Check if a customer has an active entitlement */
        get: operations["UsageBillingController_checkEntitlement"];
        put?: never;
        /** Create or update a plan entitlement feature */
        post: operations["UsageBillingController_createEntitlement"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api-keys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List API keys
         * @description Returns key name, type, prefix/last4, and status. Secret values are never returned.
         */
        get: operations["ApiKeysController_list"];
        put?: never;
        /**
         * Créer une clé API
         * @description Renvoie le secret une seule fois. Ne change pas la clé de session MCP (utiliser POST /organizations/:id/keys pour cela).
         */
        post: operations["ApiKeysController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api-keys/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Révoquer une clé API
         * @description Désactive la clé (delete_api_key). Passer la valeur de clé ou le préfixe masqué.
         */
        delete: operations["ApiKeysController_remove"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/team": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lister l’équipe
         * @description Membres et invitations de l’organisation de la clé.
         */
        get: operations["TeamController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/team/roles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lister les rôles
         * @description Rôles Admin/Member (et rôles custom déjà créés).
         */
        get: operations["TeamController_listRoles"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/team/invitations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Inviter un membre
         * @description Invite by email or phone. Use role_key (staff, cashier, manager) or role_id. Legacy role Admin/Member still works.
         */
        post: operations["TeamController_invite"];
        /**
         * Révoquer une invitation
         * @description Cancels a pending invitation by email or phone.
         */
        delete: operations["TeamController_revokeInvite"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/team/members/{memberId}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Retirer un membre
         * @description Retire le membre de l’organisation. Pas de self-remove.
         */
        delete: operations["TeamController_remove"];
        options?: never;
        head?: never;
        /**
         * Changer le rôle d’un membre
         * @description Admin/Member via role, or a named role via role_id / role_key.
         */
        patch: operations["TeamController_updateRole"];
        trace?: never;
    };
    "/settings/checkout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lire les réglages checkout
         * @description Langue, URLs, bouton payer, frais, analytics et champs custom (Paramètres → Checkout).
         */
        get: operations["SettingsController_getCheckout"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Mettre à jour les réglages checkout
         * @description Passe un objet settings (même forme que le dashboard).
         */
        patch: operations["SettingsController_updateCheckout"];
        trace?: never;
    };
    "/settings/storefront": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Lire la vitrine
         * @description Activation, slug, annonce, livraison et taxes.
         */
        get: operations["SettingsController_getStorefront"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Mettre à jour la vitrine
         * @description Active/désactive, change le slug, l’annonce, ou shipping/tax.
         */
        patch: operations["SettingsController_updateStorefront"];
        trace?: never;
    };
    "/company-formations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * List company files
         * @description Company files for the organization on this API key. Cursor pagination: object list, data, has_more, next_cursor, limit. Pass next_cursor as cursor. limit is 1 to 100 and defaults to 20. Invalid cursors return code invalid_cursor.
         */
        get: operations["listCompanyFormations"];
        put?: never;
        /**
         * Create a company file
         * @description Starts a company file. Idempotency-Key is required. Replaying the same key and body returns the original file and sets Idempotency-Cache-Hit: true. A different body with the same key returns 409 code idempotency_key_reused. Missing the header returns 400 code idempotency_key_required. Example body: {"country":"BJ","legal_form":"SARL","prefill":{"given_names":"Awa","family_name":"Dossou","email":"awa@example.com","phone":"+22961000000","nationality":"BJ"}}.
         */
        post: operations["createCompanyFormation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/company-formations/requirements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Company formation requirements
         * @description Documents and the one price for a country and legal form. Benin SARL and SUARL are 22000 F CFA official plus 48000 F CFA service fee, 70000 F CFA together, checkout open. Côte d'Ivoire returns checkout blocked and block_reason variable_official_fee. Togo and Nigeria stay blocked with route_not_open. Query parameters: country (BJ, TG, CI, NG) and legal_form (SARL, SUARL, SARLU, BUSINESS_NAME, LTD).
         */
        get: operations["getCompanyFormationRequirements"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/company-formations/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Retrieve a company file
         * @description One company file. Identity document bytes are not included. Unknown id returns 404 code not_found.
         */
        get: operations["getCompanyFormation"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Update a company file draft
         * @description Updates draft fields while the file is draft or documents_ready. A later status returns 400 code locked. Unknown fields are rejected.
         */
        patch: operations["updateCompanyFormation"];
        trace?: never;
    };
    "/company-formations/{id}/checkout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Pay the company file
         * @description Creates one hosted checkout for quote.total. Idempotency-Key is required. A second call returns the same checkout_url and does not create another charge. Benin pays 70000 XOF. A blocked country returns 400 code variable_official_fee or checkout_blocked. payout_account_name, when sent, must be the founder, a shareholder, or the person who files, or the response is 400 code payout_name_mismatch. Example body: {"payout_account_name":"Awa Dossou"}. The response checkout.checkout_url is the page to open.
         */
        post: operations["createCompanyFormationCheckout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/company-formations/{id}/documents": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Upload a company document
         * @description Stores a document on the file. Passport, national ID, photo, residence, and criminal record text is encrypted before insert and is not returned. The response document list has encrypted true and no file bytes. Example body: {"kind":"passport","filename":"passport.txt","mime":"text/plain","text":"PASSPORT-BJ-998877"}.
         */
        post: operations["uploadCompanyFormationDocument"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/company-formations/{id}/quote": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Company file quote
         * @description One price in the local currency. Benin example: official_amount 22000, service_amount 48000, total 70000, currency XOF, checkout open. A blocked route returns total null and a block_reason.
         */
        get: operations["getCompanyFormationQuote"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/company-formations/{id}/submit": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Submit a company file
         * @description Prepares the articles and the power of attorney. Idempotency-Key is required, same replay rules as create. signer_name records the signer and a hash, then moves the file to awaiting_payment. It is not a qualified signature. An incomplete file returns 400 code incomplete. Example body: {"signer_name":"Awa Dossou"}.
         */
        post: operations["submitCompanyFormation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        AccountBalanceResponseDto: {
            /**
             * @description Currency code
             * @example XOF
             */
            currency_code: string;
            /**
             * @description Account balance
             * @example 100000
             */
            balance: number;
            /**
             * @description Last updated timestamp
             * @example 2024-01-01T00:00:00Z
             */
            last_updated: string;
        };
        BalanceBreakdownResponseDto: {
            /**
             * @description Currency code
             * @example XOF
             */
            currency_code: string;
            /**
             * @description Available balance
             * @example 100000
             */
            available_balance: number;
            /**
             * @description Pending balance
             * @example 5000
             */
            pending_balance: number;
            /**
             * @description Total balance (available + pending)
             * @example 105000
             */
            total_balance: number;
            /**
             * @description Converted available balance
             * @example 165
             */
            converted_available_balance?: number;
            /**
             * @description Converted pending balance
             * @example 8.25
             */
            converted_pending_balance?: number;
            /**
             * @description Converted total balance
             * @example 173.25
             */
            converted_total_balance?: number;
            /**
             * @description Target currency for conversion
             * @example USD
             */
            target_currency: string;
        };
        OrganizationResponseDto: {
            /**
             * @description Unique organization identifier
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            organization_id: string;
            /**
             * @description Organization name
             * @example Acme Inc
             */
            name: string;
            /**
             * @description Organization email
             * @example contact@acme.com
             */
            email: string;
            /**
             * @description Organization phone number
             * @example +221771234567
             */
            phone_number: string;
            /**
             * @description KYC verification status
             * @example verified
             * @enum {string}
             */
            verification_status: "unverified" | "starter" | "verified";
            /**
             * @description Organization website
             * @example https://acme.com
             */
            website_url?: string;
            /**
             * @description Organization logo URL
             * @example https://cdn.lomi.africa/logos/acme.png
             */
            logo_url?: string;
            /**
             * @description Organization status
             * @example active
             * @enum {string}
             */
            status: "active" | "inactive" | "suspended";
            /**
             * @description Default currency
             * @example XOF
             * @enum {string}
             */
            default_currency: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
            /**
             * @description URL-friendly slug
             * @example acme-inc
             */
            slug?: string;
            /**
             * @description Whether storefront is enabled
             * @example true
             */
            storefront_enabled: boolean;
            /**
             * @description Total revenue generated
             * @example 250000
             */
            total_revenue: number;
            /**
             * @description Total transaction count
             * @example 1234
             */
            total_transactions: number;
            /**
             * @description Total merchant count
             * @example 5
             */
            total_merchants: number;
            /**
             * @description Total customer count
             * @example 567
             */
            total_customers: number;
            /**
             * @description Monthly Recurring Revenue
             * @example 50000
             */
            mrr: number;
            /**
             * @description Annual Recurring Revenue
             * @example 600000
             */
            arr: number;
            /**
             * @description Predicted per-customer lifetime value (Customer Value x Avg Lifespan), org default currency
             * @example 14250
             */
            merchant_lifetime_value: number;
            /**
             * @description Number of employees
             * @example 10-50
             */
            employee_number?: string;
            /**
             * @description Industry sector
             * @example Technology
             */
            industry?: string;
            /**
             * @description Whether a payout PIN is configured (not the PIN value)
             * @example true
             */
            has_payout_pin?: boolean;
            /**
             * @description Whether this is a starter business
             * @example false
             */
            is_starter_business: boolean;
            /**
             * @description Additional metadata
             * @example {
             *       "custom_field": "value"
             *     }
             */
            metadata?: Record<string, never>;
            /**
             * @description Organization creation timestamp
             * @example 2024-01-01T00:00:00Z
             */
            created_at: string;
            /**
             * @description Last update timestamp
             * @example 2024-01-01T00:00:00Z
             */
            updated_at: string;
            /**
             * @description Whether organization is soft-deleted
             * @example false
             */
            is_deleted: boolean;
            /**
             * @description Deletion timestamp if deleted
             * @example null
             */
            deleted_at?: string;
        };
        CreateOrganizationDto: {
            name: string;
        };
        OrganizationMetricsResponseDto: {
            /**
             * @description Monthly Recurring Revenue in default currency
             * @example 50000
             */
            mrr: number;
            /**
             * @description Annual Recurring Revenue in default currency
             * @example 600000
             */
            arr: number;
            /**
             * @description Total revenue generated
             * @example 250000
             */
            total_revenue: number;
            /**
             * @description Total number of transactions
             * @example 1234
             */
            total_transactions: number;
            /**
             * @description Total number of customers
             * @example 567
             */
            total_customers: number;
            /**
             * @description Currency code for all monetary values
             * @example XOF
             */
            currency_code: string;
            /**
             * @description When these metrics were calculated
             * @example 2024-01-01T00:00:00Z
             */
            calculated_at: string;
        };
        UpdateRadarSettingsDto: {
            enabled?: boolean;
            /** @enum {string} */
            mode?: "monitor" | "review" | "block";
            stripe_radar_passthrough?: boolean;
            /** @description Per-rule enabled overrides keyed by rule_name (merchant rules only) */
            rule_overrides?: {
                [key: string]: boolean;
            };
        };
        UpdateOrganizationDto: {
            /**
             * @description Customer-facing support email on invoices and receipts. Writes immediately. Does not change the login email.
             * @example support@example.com
             */
            email: string;
        };
        CreateOrganizationKeyDto: {
            name?: string;
        };
        MerchantResponseDto: {
            /** @example 904d003c-3736-41d4-90a5-9de74d404fd7 */
            merchant_id: string;
            /** @example Test Merchant */
            name: string;
            /** @example merchant@example.com */
            email: string;
            /** @example +123456789 */
            phone_number?: string;
            /** @example SN */
            country?: string;
            /**
             * @description Monthly Recurring Revenue for the organization linked to the API key, in org default currency
             * @example 50000
             */
            mrr: number;
            /**
             * @description Annual Recurring Revenue (MRR × 12) for the organization linked to the API key, in org default currency
             * @example 600000
             */
            arr: number;
            /**
             * @description Predicted per-customer lifetime value (Customer Value x Avg Lifespan) for the linked organization, in org default currency
             * @example 14250
             */
            merchant_lifetime_value: number;
            /** @example 3 */
            retry_payment_every?: number;
            /** @example 5 */
            total_retries?: number;
            metadata?: Record<string, never>;
            created_at: string;
            updated_at: string;
        };
        MerchantMrrResponseDto: {
            merchant_id: string;
            /**
             * @description Monthly Recurring Revenue for the organization linked to the API key, in org default currency
             * @example 50000
             */
            mrr: number;
            /** @example XOF */
            currency_code: string;
            as_of_date: string;
        };
        MerchantArrResponseDto: {
            merchant_id: string;
            /**
             * @description Annual Recurring Revenue (MRR × 12) for the organization linked to the API key, in org default currency
             * @example 600000
             */
            arr: number;
            /** @example XOF */
            currency_code: string;
            as_of_date: string;
        };
        MerchantBalanceResponseDto: {
            merchant_id: string;
            /** @example XOF */
            currency_code: string;
            balance: number;
            as_of_date: string;
        };
        TransactionResponseDto: {
            /**
             * @description Unique transaction identifier (internal UUID)
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            transaction_id: string;
            /**
             * @description Merchant-facing public id (txn_…)
             * @example txn_23456789ABCDEF
             */
            public_id: string;
            /**
             * @description Organization ID
             * @example 789e0123-e89b-12d3-a456-426614174000
             */
            organization_id: string;
            /**
             * @description Customer ID
             * @example 456e7890-e89b-12d3-a456-426614174000
             */
            customer_id: string;
            /**
             * @description Product ID (if applicable)
             * @example 321e4567-e89b-12d3-a456-426614174000
             */
            product_id: string | null;
            /**
             * @description Subscription ID (if applicable)
             * @example 654e7890-e89b-12d3-a456-426614174000
             */
            subscription_id: string | null;
            /**
             * @description Price ID used for this transaction
             * @example 987e6543-e89b-12d3-a456-426614174000
             */
            price_id: string | null;
            /**
             * @description Transaction type
             * @example payment
             * @enum {string}
             */
            transaction_type: "payment" | "refund" | "payout";
            /**
             * @description Transaction status
             * @example completed
             * @enum {string}
             */
            status: "pending" | "completed" | "failed" | "refunded" | "expired" | "cancelled";
            /**
             * @description Transaction description
             * @example Payment for Premium Subscription
             */
            description: string | null;
            /**
             * @description Quantity of items
             * @example 1
             */
            quantity: number;
            /**
             * @description Additional metadata as JSON
             * @example {
             *       "order_number": "ORD-12345"
             *     }
             */
            metadata: Record<string, never> | null;
            /**
             * @description Gross amount (total including fees)
             * @example 10000
             */
            gross_amount: number;
            /**
             * @description Total discount amount applied
             * @example 500
             */
            discount_amount: number;
            /**
             * @description Fee amount charged
             * @example 200
             */
            fee_amount: number;
            /**
             * @description Net amount (received after fees)
             * @example 9300
             */
            net_amount: number;
            /**
             * @description Cumulative amount refunded to the customer across completed refunds on this transaction
             * @example 2500
             */
            refunded_amount: number;
            /**
             * @description Currency of gross_amount
             * @example XOF
             */
            currency_code: string;
            /**
             * @description gross_amount converted to XOF, including EUR and USD card checkouts. Sum this field for volume. Do not add gross_amount across currencies.
             * @example 655957
             */
            gross_amount_xof: number;
            /**
             * @description Payment provider code
             * @example WAVE
             */
            provider_code: string;
            /**
             * @description Payment method code
             * @example MOBILE_MONEY
             */
            payment_method_code: string;
            /**
             * @description SPI transaction ID (if applicable)
             * @example SPI-TX-123456
             */
            spi_tx_id: string | null;
            /**
             * @description SPI account number used (if applicable)
             * @example 221771234567
             */
            spi_account_number: string | null;
            /**
             * @description SPI payment category (if applicable)
             * @example 000
             */
            spi_payment_category: string | null;
            /**
             * @description SPI payment status (if applicable)
             * @example IRREVOCABLE
             */
            spi_payment_status: string | null;
            /**
             * @description Whether this is a Buy Now Pay Later transaction
             * @example false
             */
            is_bnpl: boolean;
            /**
             * @description Whether this is a POS (Point of Sale) transaction
             * @example false
             */
            is_pos: boolean;
            /**
             * @description SPI payment sent date (if applicable)
             * @example 2024-01-15T10:30:00Z
             */
            spi_date_envoi: string | null;
            /**
             * @description SPI payment irreversible date (if applicable)
             * @example 2024-01-15T10:35:00Z
             */
            spi_date_irrevocabilite: string | null;
            /**
             * @description Environment (test or live)
             * @example live
             * @enum {string}
             */
            environment: "test" | "live";
            /**
             * @description When the transaction was created
             * @example 2024-01-15T10:30:00Z
             */
            created_at: string;
            /**
             * @description When the transaction was last updated
             * @example 2024-01-15T10:30:00Z
             */
            updated_at: string;
        };
        InvoicePdfResponseDto: {
            hosted_url: string | null;
            download_url: string | null;
            filename: string;
            /** @example application/pdf */
            mime_type: string;
            expires_at: string | null;
        };
        CustomerResponseDto: {
            /**
             * @description Unique customer identifier
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            customer_id: string;
            /**
             * @description Organization ID the customer belongs to
             * @example 789e0123-e89b-12d3-a456-426614174000
             */
            organization_id: string;
            /**
             * @description Customer full name
             * @example John Doe
             */
            name: string;
            /**
             * @description Customer email address
             * @example john.doe@example.com
             */
            email: string | null;
            /**
             * @description Customer phone number
             * @example +221771234567
             */
            phone_number: string | null;
            /**
             * @description Customer WhatsApp number
             * @example +221771234567
             */
            whatsapp_number: string | null;
            /**
             * @description Customer country
             * @example Senegal
             */
            country: string | null;
            /**
             * @description Customer city
             * @example Dakar
             */
            city: string | null;
            /**
             * @description Customer street address
             * @example 123 Main Street
             */
            address: string | null;
            /**
             * @description Customer postal code
             * @example 12345
             */
            postal_code: string | null;
            /**
             * @description Whether the customer is a business
             * @example false
             */
            is_business: boolean;
            /**
             * @description Additional metadata as JSON
             * @example {
             *       "custom_field": "value"
             *     }
             */
            metadata: Record<string, never> | null;
            /**
             * @description Environment (test or live)
             * @example live
             * @enum {string}
             */
            environment: "test" | "live";
            /**
             * @description When the customer was created
             * @example 2024-01-15T10:30:00Z
             */
            created_at: string;
            /**
             * @description When the customer was last updated
             * @example 2024-01-15T10:30:00Z
             */
            updated_at: string;
        };
        TopCustomerSpendDto: {
            /** @example cus_23456789ABCDEF */
            public_id: string | null;
            /** @example Baptiste Gueguen */
            name: string;
            /** @example baptiste@afyadistribution.com */
            email: string | null;
            /** @example +33643647913 */
            phone_number: string | null;
            /**
             * @description Completed payment volume in currency_code. Foreign checkouts (EUR, USD) are already converted.
             * @example 655957
             */
            total_spend: number;
            /** @example 1 */
            transaction_count: number;
            /** @example XOF */
            currency_code: string;
        };
        PortalLaunchSessionResponseDto: {
            /**
             * @description Customer UUID
             * @example 2d8f4f8b-1ea8-4de9-9fd8-f52f743bb265
             */
            customer_id: string;
            /**
             * @description Organization UUID
             * @example f8b15d6f-901f-4e7c-a0ab-1ce9e8d2a1ba
             */
            organization_id: string;
            /**
             * @description One-time launch token (returned once)
             * @example 7d3d5f0f0f124d18b96d3f013dea5e408f86e7b0f66a7e09c7f29bcf9244cc4e
             */
            launch_token: string;
            /**
             * @description Hosted customer portal launch URL
             * @example https://customers.lomi.africa/launch?token=7d3d5f0f0f124d18b96d3f013dea5e408f86e7b0f66a7e09c7f29bcf9244cc4e
             */
            launch_url: string;
            /**
             * @description Launch session TTL in seconds
             * @example 900
             */
            expires_in_seconds: number;
            /**
             * @description Requested customer-portal flow type
             * @example portal_home
             * @enum {string}
             */
            flow_type: "portal_home" | "subscription_cancel" | "subscription_manage";
            /**
             * @description Target subscription ID when flow_type=subscription_cancel
             * @example null
             */
            flow_subscription_id: string | null;
            /**
             * @description Merchant return URL shown in the portal header/footer
             * @example https://merchant.example.com/account
             */
            return_url: string | null;
            /**
             * @description Redirect destination after successful completion of deep-link flow
             * @example https://merchant.example.com/account/subscription-cancelled
             */
            flow_after_completion_url: string | null;
        };
        SubscriptionResponseDto: {
            /**
             * @description Unique subscription identifier
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            subscription_id: string;
            /**
             * @description Organization ID
             * @example 789e0123-e89b-12d3-a456-426614174000
             */
            organization_id: string;
            /**
             * @description Product ID (recurring product)
             * @example 456e7890-e89b-12d3-a456-426614174000
             */
            product_id: string;
            /**
             * @description Price ID used for this subscription
             * @example 321e4567-e89b-12d3-a456-426614174000
             */
            price_id: string | null;
            /**
             * @description Customer ID
             * @example 654e7890-e89b-12d3-a456-426614174000
             */
            customer_id: string;
            /**
             * @description Subscription status
             * @example active
             * @enum {string}
             */
            status: "pending" | "active" | "past_due" | "cancelled" | "trial" | "paused" | "expired";
            /**
             * @description Subscription start date
             * @example 2024-01-15
             */
            start_date: string;
            /**
             * @description Subscription end date (set when cancelled)
             * @example 2024-12-31
             */
            end_date: string | null;
            /**
             * @description Next billing date (system-managed)
             * @example 2024-02-15
             */
            next_billing_date: string | null;
            /**
             * @description Additional metadata as JSON
             * @example {
             *       "notes": "Premium plan"
             *     }
             */
            metadata: Record<string, never> | null;
            /**
             * @description Environment (test or live)
             * @example live
             * @enum {string}
             */
            environment: "test" | "live";
            /**
             * @description When the subscription was created
             * @example 2024-01-15T10:30:00Z
             */
            created_at: string;
            /**
             * @description When the subscription was last updated
             * @example 2024-01-15T10:30:00Z
             */
            updated_at: string;
        };
        CustomerRadarBlockEntryDto: {
            /**
             * @example email
             * @enum {string}
             */
            kind: "phone" | "email" | "fingerprint";
            /** @example ada@example.com */
            value: string;
        };
        CustomerRadarBlockResponseDto: {
            /** @example 123e4567-e89b-12d3-a456-426614174000 */
            customer_id: string;
            /** @example true */
            blocked: boolean;
            entries: components["schemas"]["CustomerRadarBlockEntryDto"][];
        };
        PaymentRequestResponseDto: {
            /** @example 123 */
            amount: number;
            /** @example string */
            created_at: string;
            /** @example string */
            created_by: string;
            /** @example string */
            currency_code: string;
            /** @example string */
            customer_id: string;
            /** @example string */
            description: string;
            /** @example string */
            environment: string;
            /** @example string */
            expiry_date: string;
            /** @example string */
            organization_id: string;
            /** @example string */
            payment_link: string;
            /** @example string */
            payment_reference: string;
            /** @example string */
            request_id: string;
            /** @example string */
            spi_account_number: string;
            /** @example string */
            spi_bulk_instruction_id: string;
            /** @example true */
            spi_confirmation: boolean;
            /** @example string */
            spi_date_envoi: string;
            /** @example string */
            spi_date_irrevocabilite: string;
            /** @example string */
            spi_date_limite_paiement: string;
            /** @example string */
            spi_date_limite_reponse: string;
            /** @example string */
            spi_date_rejet: string;
            /** @example true */
            spi_debit_differe: boolean;
            /** @example string */
            spi_end2end_id: string;
            /** @example string */
            spi_payeur_alias: string;
            /** @example string */
            spi_payeur_nom: string;
            /** @example string */
            spi_payeur_pays: string;
            /** @example string */
            spi_ref_doc_numero: string;
            /** @example 123 */
            spi_remise_amount: number;
            /** @example 123 */
            spi_remise_rate: number;
            /** @example string */
            spi_tx_id: string;
            /**
             * @description EMV QR payload when channel is spi
             * @example 000201010212...
             */
            qr_payload?: string;
            /**
             * @description Merchant SHID encoded in the QR
             * @example 6cbfafbf-57b6-44bb-bde7-024e46603a3d
             */
            spi_alias?: string;
            /** @example string */
            status: string;
            /** @example string */
            updated_at: string;
        };
        CreateRefundDto: {
            /**
             * Format: uuid
             * @description UUID of a completed transaction (card, Wave, or MTN)
             */
            transaction_id: string;
            /** @description Amount to refund (same currency as the transaction) */
            amount: number;
            /** @description Reason for the refund */
            reason?: string;
            /**
             * @description Full or partial refund. If omitted, full when amount equals transaction gross amount.
             * @enum {string}
             */
            refund_type?: "full" | "partial";
            /**
             * @description Subscription side-effect after a full refund: default (cancel initial payment, pause renewal), cancel, pause, or none.
             * @enum {string}
             */
            subscription_action?: "default" | "cancel" | "pause" | "none";
            /** @description Token from the preview response. Omit on the first call to receive a confirmation preview; send it on the second call to execute. */
            confirmation_token?: string;
            /**
             * @description lomi. Network: on destination or separate charges, pull the proportional amount back from the Member Account transfer. Defaults to true.
             * @default true
             */
            reverse_transfer: boolean;
            /**
             * @description lomi. Network: reverse the operator fee proportionally to the refund. Defaults to true. Set false to keep the operator fee on a refund.
             * @default true
             */
            refund_application_fee: boolean;
        };
        RefundSubscriptionActionDto: {
            applied?: boolean;
            action?: string;
            subscription_id?: string | null;
            previous_status?: string;
            reason?: string;
        };
        CreateRefundResponseDto: {
            /** @example true */
            success: boolean;
            /** @example refund-uuid */
            refund_id: string;
            /** @example transaction-uuid */
            transaction_id: string;
            /** @example 5000 */
            refunded_amount: number;
            /** @example completed */
            status: string;
            /** @example Refund recorded. Customer credit is processed by our team. */
            message?: string;
            /**
             * @description Subscription side-effect applied after refund (if transaction was linked to a subscription).
             * @example {
             *       "applied": true,
             *       "action": "cancel",
             *       "subscription_id": "sub-uuid"
             *     }
             */
            subscription_action?: components["schemas"]["RefundSubscriptionActionDto"];
        };
        RefundListItemDto: {
            /** @example refund-uuid */
            refund_id: string;
            /** @example transaction-uuid */
            transaction_id: string;
            /**
             * @description Amount refunded to the customer, in the transaction currency.
             * @example 2000
             */
            amount: number;
            /**
             * @description Same figure as amount. The stored transaction total is not this field.
             * @example 2000
             */
            refunded_amount: number;
            /** @example 100 */
            fee_amount: number;
            reason?: string;
            /** @example completed */
            status: string;
            /** @example 2025-01-01T00:00:00.000Z */
            created_at: string;
            /** @example 2025-01-01T00:00:00.000Z */
            updated_at: string;
        };
        CreateTransferDto: {
            /**
             * @description Amount to transfer, in `currency_code` (integer units).
             * @example 9000
             */
            amount: number;
            /**
             * @description Currency of the transfer (XOF, USD, EUR, GBP, CAD, XAF, GHS, KES, MAD, ZAR).
             * @example XOF
             */
            currency_code: string;
            /**
             * @description Member Account that receives the funds. Must be an active membership with the transfer.receive capability for this environment.
             * @example acct_1a2b3c4d5e6f7g8h
             */
            destination: string;
            /**
             * @description Transfer group linking this transfer to the payment(s) it settles (separate charges and transfers).
             * @example ORDER_95
             */
            transfer_group?: string;
            /**
             * Format: uuid
             * @description Transaction this transfer settles (optional, for reporting and refunds).
             */
            source_transaction_id?: string;
            /** @example Payout for order 95 */
            description?: string;
            /**
             * @example {
             *       "order_id": "95"
             *     }
             */
            metadata?: Record<string, never>;
            /** @description Token from the preview response. Omit on the first call to receive a confirmation preview; send it on the second call to execute. */
            confirmation_token?: string;
        };
        CreateTransferReversalDto: {
            /**
             * @description Amount to reverse, in the transfer currency. Defaults to the remaining unreversed amount.
             * @example 4500
             */
            amount?: number;
            /** @example Order 95 refunded */
            description?: string;
            metadata?: Record<string, never>;
            /** @description Token from the preview response. Omit on the first call to receive a confirmation preview; send it on the second call to execute. */
            confirmation_token?: string;
        };
        AccountSessionComponentDto: {
            /** @example true */
            enabled: boolean;
        };
        AccountSessionComponentsDto: {
            onboarding?: components["schemas"]["AccountSessionComponentDto"];
            payments?: components["schemas"]["AccountSessionComponentDto"];
            payouts?: components["schemas"]["AccountSessionComponentDto"];
            balance?: components["schemas"]["AccountSessionComponentDto"];
            notification_banner?: components["schemas"]["AccountSessionComponentDto"];
        };
        CreateAccountSessionDto: {
            /**
             * @description Member Account the embedded components are rendered for. Must be an active membership of your Network.
             * @example acct_1a2b3c4d5e6f7g8h
             */
            account: string;
            /** @description Components the session may render. Omitted components default to enabled. */
            components?: components["schemas"]["AccountSessionComponentsDto"];
        };
        PriceResponseDto: {
            /**
             * @description Unique price identifier
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            price_id: string;
            /**
             * @description What the customer pays. For a usage product this is the pack price. For pay_what_you_want: suggested price pre-filled at checkout.
             * @example 10000
             */
            amount: number;
            /**
             * @description Currency code
             * @example XOF
             * @enum {string}
             */
            currency_code: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
            /**
             * @description Billing interval for recurring products
             * @example month
             * @enum {string|null}
             */
            billing_interval: "day" | "week" | "month" | "year" | null;
            /**
             * @description Units credited when this price is paid. Set on usage products.
             * @example 1000
             */
            included_units: number | null;
            /**
             * @description Pricing model
             * @example standard
             * @enum {string}
             */
            pricing_model: "standard" | "pay_what_you_want" | "tiered";
            /**
             * @description Lowest unit price the customer may pay (pay_what_you_want only).
             * @example 5000
             */
            minimum_amount: number | null;
            /**
             * @description Optional upper bound on unit price (pay_what_you_want only).
             * @example 50000
             */
            maximum_amount: number | null;
            /**
             * @description Whether this price is active
             * @example true
             */
            is_active: boolean;
            /**
             * @description Whether this is the default price
             * @example true
             */
            is_default: boolean;
            /**
             * @description Additional metadata
             * @example {
             *       "notes": "Early bird pricing"
             *     }
             */
            metadata: Record<string, never> | null;
            /**
             * @description When the price was created
             * @example 2024-01-15T10:30:00Z
             */
            created_at: string;
            /**
             * @description When the price was last updated
             * @example 2024-01-15T10:30:00Z
             */
            updated_at: string;
        };
        ProductResponseDto: {
            /**
             * @description Unique product identifier
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            product_id: string;
            /**
             * @description Organization ID
             * @example 789e0123-e89b-12d3-a456-426614174000
             */
            organization_id: string;
            /**
             * @description Product name
             * @example Premium Subscription
             */
            name: string;
            /**
             * @description Product description
             * @example Access to all premium features
             */
            description: string | null;
            /**
             * @description Product type
             * @example recurring
             * @enum {string}
             */
            product_type: "one_time" | "recurring" | "usage_based";
            /**
             * @description Product images URLs
             * @example [
             *       "https://example.com/image.png"
             *     ]
             */
            images: string[] | null;
            /**
             * @description Whether the product is active
             * @example true
             */
            is_active: boolean;
            /**
             * @description Whether to display on storefront
             * @example true
             */
            display_on_storefront: boolean;
            /**
             * @description Additional metadata
             * @example {
             *       "category": "subscription"
             *     }
             */
            metadata: Record<string, never> | null;
            /**
             * @description Action to take on failed payment
             * @example pause
             * @enum {string|null}
             */
            failed_payment_action: "pause" | "cancel" | "continue" | null;
            /**
             * @description Day of month to charge (1-31)
             * @example 1
             */
            charge_day: number | null;
            /**
             * @description When to charge first payment
             * @example initial
             * @enum {string|null}
             */
            first_payment_type: "initial" | "non_initial" | "prorated" | null;
            /**
             * @description Whether trial is enabled
             * @example false
             */
            trial_enabled: boolean;
            /**
             * @description Trial period in days
             * @example 14
             */
            trial_period_days: number | null;
            /**
             * @description Usage aggregation method
             * @example sum
             * @enum {string|null}
             */
            usage_aggregation: "sum" | "max" | "last_during_period" | "last_ever" | null;
            /**
             * @description Unit of usage measurement
             * @example api_calls
             */
            usage_unit: string | null;
            /**
             * @description Environment
             * @example live
             * @enum {string}
             */
            environment: "test" | "live";
            /** @description Product prices */
            prices: components["schemas"]["PriceResponseDto"][];
            /**
             * @description Associated fees
             * @example []
             */
            fees: Record<string, never>[];
            /**
             * @description When the product was created
             * @example 2024-01-15T10:30:00Z
             */
            created_at: string;
            /**
             * @description When the product was last updated
             * @example 2024-01-15T10:30:00Z
             */
            updated_at: string;
        };
        BatchPriceUpdateItemDto: {
            /** @description Price UUID or public id (price_...) */
            price_id?: string;
            /** @description Product UUID or public id; updates the default active price */
            product_id?: string;
            /**
             * @description What the customer pays. 10000 is 10000 in XOF, USD, EUR, GBP, CAD, XAF, GHS, KES, MAD, or ZAR. USD, EUR, GBP, CAD, GHS, KES, MAD, and ZAR may use two decimal places. Do not convert to cents.
             * @example 7500
             */
            amount: number;
            /**
             * @example XOF
             * @enum {string}
             */
            currency_code?: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
        };
        BatchUpdatePricesDto: {
            /** @description Prices to update in one request */
            updates: components["schemas"]["BatchPriceUpdateItemDto"][];
            /** @description Idempotency key for safe retries of the same batch */
            idempotency_key?: string;
        };
        UpdateProductDto: {
            name?: string;
            description?: string;
            is_active?: boolean;
            display_on_storefront?: boolean;
            images?: string[];
            sku?: string;
            inventory_quantity?: number;
            track_inventory?: boolean;
            continue_selling_when_out_of_stock?: boolean;
            metadata?: Record<string, never>;
            fee_type_ids?: string[];
        };
        CreatePriceDto: {
            /**
             * @description What the customer pays. 10000 is 10000 in XOF, USD, EUR, GBP, CAD, XAF, GHS, KES, MAD, or ZAR. USD, EUR, GBP, CAD, GHS, KES, MAD, and ZAR may use two decimal places, such as 9.99. Do not convert to cents. For a usage product this is the pack price. For pay_what_you_want: suggested price pre-filled at checkout (defaults to minimum_amount if omitted).
             * @example 10000
             */
            amount: number;
            /**
             * @description Currency code
             * @example XOF
             * @enum {string}
             */
            currency_code: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
            /**
             * @description Billing interval (required for recurring products)
             * @example month
             * @enum {string}
             */
            billing_interval?: "day" | "week" | "month" | "year";
            /**
             * @description Units credited when this price is paid. Required for usage products.
             * @example 1000
             */
            included_units?: number;
            /**
             * @description Pricing model
             * @default standard
             * @example standard
             * @enum {string}
             */
            pricing_model: "standard" | "pay_what_you_want" | "tiered";
            /**
             * @description Lowest unit price the customer may pay. Required when pricing_model is pay_what_you_want.
             * @example 5000
             */
            minimum_amount?: number;
            /**
             * @description Optional upper bound on unit price when pricing_model is pay_what_you_want.
             * @example 50000
             */
            maximum_amount?: number;
            /**
             * @description Whether this is the default price
             * @default false
             * @example true
             */
            is_default: boolean;
            /**
             * @description Additional metadata
             * @example {
             *       "notes": "Early bird pricing"
             *     }
             */
            metadata?: Record<string, never>;
        };
        CreateProductDto: {
            /**
             * @description Product name
             * @example Premium Subscription
             */
            name: string;
            /**
             * @description Product description
             * @example Access to all premium features
             */
            description?: string;
            /**
             * @description Product type
             * @default one_time
             * @example recurring
             * @enum {string}
             */
            product_type: "one_time" | "recurring" | "usage_based";
            /**
             * @description Product images URLs
             * @example [
             *       "https://example.com/image.png"
             *     ]
             */
            images?: string[];
            /**
             * @description Whether the product is active
             * @default true
             * @example true
             */
            is_active: boolean;
            /**
             * @description Whether to display on storefront
             * @default true
             * @example true
             */
            display_on_storefront: boolean;
            /** @description Product prices (at least one required) */
            prices: components["schemas"]["CreatePriceDto"][];
            /**
             * @description Additional metadata
             * @example {
             *       "category": "subscription"
             *     }
             */
            metadata?: Record<string, never>;
            /**
             * @description Fee type IDs to apply
             * @example [
             *       "123e4567-e89b-12d3-a456-426614174000"
             *     ]
             */
            fee_type_ids?: string[];
            /**
             * @description Action to take on failed payment (recurring products only)
             * @example pause
             * @enum {string}
             */
            failed_payment_action?: "pause" | "cancel" | "continue";
            /**
             * @description Day of month to charge (1-31, recurring products only)
             * @example 1
             */
            charge_day?: number;
            /**
             * @description When to charge first payment (recurring products only)
             * @default initial
             * @example initial
             * @enum {string}
             */
            first_payment_type: "initial" | "non_initial" | "prorated";
            /**
             * @description Whether to enable trial period
             * @default false
             * @example false
             */
            trial_enabled: boolean;
            /**
             * @description Trial period in days (required if trial_enabled is true)
             * @example 14
             */
            trial_period_days?: number;
            /**
             * @description Stored on the meter. Events spend the sum of quantity. Leave this as sum.
             * @example sum
             * @enum {string}
             */
            usage_aggregation?: "sum" | "max" | "last_during_period" | "last_ever";
            /**
             * @description Unit of usage measurement (usage_based products only)
             * @example api_calls
             */
            usage_unit?: string;
            /**
             * @description Billable metric code for usage events (usage_based products only). Defaults to slugified product name.
             * @example api_calls
             */
            meter_code?: string;
        };
        AddPriceDto: {
            /**
             * @description What the customer pays. 10000 is 10000 in XOF, USD, EUR, GBP, CAD, XAF, GHS, KES, MAD, or ZAR. USD, EUR, GBP, CAD, GHS, KES, MAD, and ZAR may use two decimal places, such as 9.99. Do not convert to cents. For a usage product this is the pack price. For pay_what_you_want: suggested price pre-filled at checkout (defaults to minimum_amount if omitted).
             * @example 10000
             */
            amount: number;
            /**
             * @description Currency code
             * @example XOF
             * @enum {string}
             */
            currency_code: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
            /**
             * @description Billing interval (must match product type)
             * @example month
             * @enum {string}
             */
            billing_interval?: "day" | "week" | "month" | "year";
            /**
             * @description Pricing model
             * @default standard
             * @example standard
             * @enum {string}
             */
            pricing_model: "standard" | "pay_what_you_want" | "tiered";
            /**
             * @description Lowest unit price the customer may pay. Required when pricing_model is pay_what_you_want.
             * @example 5000
             */
            minimum_amount?: number;
            /**
             * @description Optional upper bound on unit price when pricing_model is pay_what_you_want.
             * @example 50000
             */
            maximum_amount?: number;
            /**
             * @description Whether to set as default price
             * @default false
             * @example false
             */
            is_default: boolean;
            /**
             * @description Additional metadata
             * @example {
             *       "notes": "Holiday special pricing"
             *     }
             */
            metadata?: Record<string, never>;
        };
        UpdateSubscriptionDto: {
            /**
             * @example paused
             * @enum {string}
             */
            status?: "pending" | "active" | "paused" | "cancelled" | "expired" | "past_due" | "trial";
            start_date?: string;
            end_date?: string;
            next_billing_date?: string;
            metadata?: Record<string, never>;
        };
        DiscountCouponResponseDto: {
            /**
             * @description Unique coupon identifier
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            coupon_id: string;
            /**
             * @description Organization ID the coupon belongs to
             * @example 789e0123-e89b-12d3-a456-426614174000
             */
            organization_id: string;
            /**
             * @description Unique coupon code
             * @example SAVE20
             */
            code: string;
            /**
             * @description Type of discount
             * @example percentage
             * @enum {string}
             */
            discount_type: "percentage" | "fixed";
            /**
             * @description Discount percentage (if discount_type is percentage)
             * @example 20
             */
            discount_percentage: number | null;
            /**
             * @description Fixed discount amount (if discount_type is fixed)
             * @example 1000
             */
            discount_fixed_amount: number | null;
            /**
             * @description Customer type this coupon applies to
             * @example all
             * @enum {string}
             */
            customer_type: "all" | "new" | "existing";
            /**
             * @description Whether the coupon is currently active
             * @example true
             */
            is_active: boolean;
            /**
             * @description Maximum number of times this coupon can be used
             * @example 100
             */
            max_uses: number | null;
            /**
             * @description Maximum quantity allowed per use
             * @example 5
             */
            max_quantity_per_use: number | null;
            /**
             * @description Current number of times this coupon has been used
             * @example 25
             */
            current_uses: number;
            /**
             * @description Usage frequency limit type
             * @example total
             * @enum {string}
             */
            usage_frequency_limit: "total" | "per_customer" | "per_customer_per_product";
            /**
             * @description Usage limit value (for per_customer limits)
             * @example 1
             */
            usage_limit_value: number | null;
            /**
             * @description When the coupon expires
             * @example 2024-12-31T23:59:59Z
             */
            expires_at: string | null;
            /**
             * @description When the coupon becomes valid
             * @example 2024-01-01T00:00:00Z
             */
            valid_from: string | null;
            /**
             * @description Coupon description
             * @example 20% off all products
             */
            description: string | null;
            /**
             * @description Scope of the coupon
             * @example organization_wide
             * @enum {string}
             */
            scope_type: "organization_wide" | "specific_products" | "specific_prices";
            /**
             * @description Product types this coupon applies to
             * @example [
             *       "one_time",
             *       "recurring"
             *     ]
             */
            applies_to_product_types: string[] | null;
            /**
             * @description Environment (test or live)
             * @example live
             * @enum {string}
             */
            environment: "test" | "live";
            /**
             * @description When the coupon was created
             * @example 2024-01-15T10:30:00Z
             */
            created_at: string;
            /**
             * @description When the coupon was last updated
             * @example 2024-01-15T10:30:00Z
             */
            updated_at: string;
        };
        CreateDiscountCouponDto: {
            /**
             * @description Unique coupon code (will be uppercased)
             * @example SAVE20
             */
            code: string;
            /**
             * @description Type of discount
             * @default percentage
             * @example percentage
             * @enum {string}
             */
            discount_type: "percentage" | "fixed";
            /**
             * @description Discount percentage (required if discount_type is percentage, must be between 0 and 100)
             * @example 20
             */
            discount_percentage?: number;
            /**
             * @description Fixed discount amount (required if discount_type is fixed, must be positive)
             * @example 1000
             */
            discount_fixed_amount?: number;
            /**
             * @description Customer type this coupon applies to
             * @default all
             * @example all
             * @enum {string}
             */
            customer_type: "all" | "new" | "existing";
            /**
             * @description Usage frequency limit type
             * @default total
             * @example total
             * @enum {string}
             */
            usage_frequency_limit: "total" | "per_customer" | "per_customer_per_product";
            /**
             * @description Usage limit value (required if usage_frequency_limit is not "total")
             * @example 1
             */
            usage_limit_value?: number;
            /**
             * @description Coupon description
             * @example 20% off all products
             */
            description?: string;
            /**
             * @description Whether the coupon is active
             * @default true
             * @example true
             */
            is_active: boolean;
            /**
             * @description Maximum number of times this coupon can be used
             * @example 100
             */
            max_uses?: number;
            /**
             * @description Maximum quantity allowed per use
             * @example 5
             */
            max_quantity_per_use?: number;
            /**
             * @description When the coupon becomes valid
             * @example 2024-01-01T00:00:00Z
             */
            valid_from?: string;
            /**
             * @description When the coupon expires
             * @example 2024-12-31T23:59:59Z
             */
            expires_at?: string;
            /**
             * @description Scope of the coupon
             * @default organization_wide
             * @example organization_wide
             * @enum {string}
             */
            scope_type: "organization_wide" | "specific_products" | "specific_prices";
            /**
             * @description Product IDs this coupon applies to (only used if scope_type is specific_products or specific_prices)
             * @example [
             *       "123e4567-e89b-12d3-a456-426614174000"
             *     ]
             */
            product_ids?: string[];
        };
        CheckoutSessionResponseDto: {
            /** @example true */
            allow_coupon_code: boolean;
            /** @example true */
            allow_quantity: boolean;
            /** @example 123 */
            amount: number;
            /**
             * @description amount converted to XOF. A 1000 EUR checkout is included here. Do not add amount across currencies.
             * @example 655957
             */
            amount_xof: number;
            /** @example string */
            cancel_url: string;
            /** @example string */
            checkout_session_id: string;
            /** @example https://pay.lomi.africa/cs_TSASLZNKD7TE5F */
            checkout_url: string;
            /** @example string */
            created_at: string;
            /** @example string */
            created_by: string;
            /** @example string */
            currency_code: string;
            /** @example string */
            customer_email: string;
            /** @example string */
            customer_id: string;
            /** @example string */
            customer_name: string;
            /** @example string */
            customer_phone: string;
            /** @example string */
            description: string;
            /** @example string */
            environment: string;
            /** @example string */
            expires_at: string;
            /** @example string */
            installment_plan_id: string;
            /** @example true */
            is_pos: boolean;
            /** @example true */
            is_spi: boolean;
            /** @example {} */
            metadata: Record<string, never>;
            /** @example string */
            organization_id: string;
            /** @example string */
            payment_link_id: string;
            /** @example string */
            payment_request_id: string;
            /** @example string */
            price_id: string;
            /** @example string */
            product_id: string;
            /** @example {} */
            qr_code_data: Record<string, never>;
            /** @example string */
            qr_code_type: string;
            /** @example 123 */
            quantity: number;
            /** @example true */
            require_billing_address: boolean;
            /** @example true */
            require_email: boolean;
            /** @example false */
            require_phone: boolean;
            /** @example true */
            require_name: boolean;
            /** @example string */
            spi_account_number: string;
            /** @example string */
            spi_qr_code_id: string;
            /** @example string */
            status: string;
            /** @example string */
            subscription_id: string;
            /** @example string */
            success_url: string;
            /** @example string */
            title: string;
            /** @example string */
            updated_at: string;
            /** @description How the client should proceed when the session is still open */
            next_action?: Record<string, never>;
        };
        CreateEventDto: {
            /** @example Launch night */
            title: string;
            /**
             * Format: date-time
             * @description Start time. A start time with capacity 1 is an appointment. More seats is a ticketed event.
             */
            starts_at?: string;
            /** @example Abidjan */
            venue?: string;
            /** @example General */
            ticket_name?: string;
            /**
             * @description Price per sale in the smallest currency unit. 0 is free.
             * @example 5000
             */
            price_amount: number;
            /** @example XOF */
            currency?: string;
            /**
             * @description How many tickets can be sold.
             * @example 100
             */
            capacity: number;
        };
        DoorPinDto: {
            /** @description 4 to 6 digits for the verify page. Not the payout PIN. */
            pin: string;
        };
        AddTicketTypeDto: {
            /** @example VIP */
            name: string;
            /**
             * @description Price per sale in the smallest currency unit. 0 is free.
             * @example 15000
             */
            price_amount: number;
            /** @example XOF */
            currency?: string;
            /**
             * @description How many of this type can be sold.
             * @example 20
             */
            capacity: number;
            /**
             * @description QR codes issued per sale. Use more than 1 for a pack.
             * @default 1
             */
            seats: number;
        };
        InviteGuestDto: {
            /** @example Jane Doe */
            name: string;
            /** @example jane@example.com */
            email: string;
            /**
             * @description Free tickets to email.
             * @default 1
             */
            count: number;
        };
        PublishEventDto: {
            /** @description Omit or send true to publish. Send false to unpublish. */
            published?: boolean;
        };
        ScanEventDto: {
            /** @description Admission code from the ticket QR. */
            code: string;
        };
        PaymentLinkResponseDto: {
            /** @example true */
            allow_coupon_code: boolean;
            /** @example true */
            allow_quantity: boolean;
            /** @example 123 */
            amount: number;
            /** @example string */
            cancel_url: string;
            /** @example string */
            created_at: string;
            /** @example string */
            created_by: string;
            /** @example string */
            currency_code: string;
            /** @example string */
            description: string;
            /** @example string */
            environment: string;
            /** @example string */
            expires_at: string;
            /** @example true */
            is_active: boolean;
            /** @example false */
            single_use: boolean;
            /** @example string */
            link_id: string;
            /** @example string */
            link_type: string;
            /** @example {} */
            metadata: Record<string, never>;
            /** @example string */
            organization_id: string;
            /** @example string */
            price_id: string;
            /** @example string */
            product_id: string;
            /** @example 123 */
            quantity: number;
            /** @example true */
            require_billing_address: boolean;
            /** @example true */
            require_email: boolean;
            /** @example false */
            require_phone: boolean;
            /** @example true */
            require_name: boolean;
            /** @example string */
            success_url: string;
            /** @example string */
            title: string;
            /** @example string */
            updated_at: string;
            /** @example string */
            url: string;
        };
        UpdatePaymentLinkDto: {
            title?: string;
            description?: string;
            /** @description What the customer pays. 10000 is 10000 in XOF, USD, EUR, GBP, CAD, XAF, GHS, KES, MAD, or ZAR. USD, EUR, GBP, and CAD may use two decimal places. Do not convert to cents. */
            amount?: number;
            is_active?: boolean;
            expires_at?: string;
            success_url?: string;
            cancel_url?: string;
            /** @description When true, the link turns off after the first completed payment. */
            single_use?: boolean;
            allow_coupon_code?: boolean;
            allow_quantity?: boolean;
            require_billing_address?: boolean;
            require_email?: boolean;
            require_phone?: boolean;
            require_name?: boolean;
            metadata?: Record<string, never>;
        };
        UpdateWhatsAppSettingsDto: {
            /**
             * @description When a customer messages the connected number. keyword replies to pay words or a message that is only an amount. any replies to every text. off never replies.
             * @enum {string}
             */
            inbound_payment_link: "off" | "keyword" | "any";
        };
        CreateWhatsAppSetupLinkDto: {
            /**
             * @description coexistence keeps the WhatsApp Business app on the merchant phone. dedicated is API-only.
             * @default coexistence
             * @enum {string}
             */
            connection_type: "coexistence" | "dedicated";
            /** @example fr */
            language?: string;
        };
        SendWhatsAppPaymentMessageDto: {
            /**
             * @description Customer WhatsApp number in E.164.
             * @example +2250700000000
             */
            to: string;
            /** @description What the customer pays when creating a new checkout. 5000 XOF is 5000. 10.00 USD is 10. Do not convert to cents. Omit when checkout_session_id is set. */
            amount?: number;
            /** @enum {string} */
            currency_code?: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
            /** @example Invoice */
            title?: string;
            /**
             * Format: uuid
             * @description Existing checkout session UUID from POST /checkout-sessions. Sends that hosted URL instead of creating one.
             */
            checkout_session_id?: string;
        };
        PayoutRecipientDto: {
            /** @example Ada Lovelace */
            name: string;
            /** @example +221771234567 */
            phone: string;
        };
        CreatePayoutDto: {
            /** @enum {string} */
            destination: "self" | "beneficiary";
            /** @enum {string} */
            rail: "wave" | "spi" | "bank" | "mtn" | "stellar";
            /** @example 5000 */
            amount: number;
            /**
             * @example XOF
             * @enum {string}
             */
            currency_code: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
            /** @description Required for self payouts and beneficiary SPI */
            payout_method_id?: string;
            recipient?: components["schemas"]["PayoutRecipientDto"];
            /** @description Purpose of this payout. Required, trimmed, and at most 140 characters. The confirmation preview shows it, and the execute call must send the same text. */
            reason: string;
            metadata?: Record<string, never>;
            /** @description Token from the preview response. Omit on the first call to receive a confirmation preview; send it on the second call to execute. */
            confirmation_token?: string;
        };
        CreatePayoutResponseDto: {
            /** @example true */
            success: boolean;
            /** @example payout-uuid */
            payout_id?: string;
            /**
             * @example withdrawal
             * @enum {string}
             */
            kind?: "withdrawal" | "beneficiary";
            /** @example processing */
            status?: string;
            message?: string;
        };
        DisputeEvidenceAttachmentDto: {
            filename?: string;
            content_type?: string;
            base64?: string;
        };
        SubmitDisputeEvidenceDto: {
            customer_name?: string;
            uncategorized_text?: string;
            /** @description When false, stages/appends evidence on the card network without locking final submission. Defaults to true. */
            submit?: boolean;
            attachment?: components["schemas"]["DisputeEvidenceAttachmentDto"];
            files?: Record<string, never>;
        };
        CreateSupportRequestDto: {
            /** @enum {string} */
            category: "account" | "billing" | "technical" | "feature" | "other";
            message: string;
            subject?: string;
            transaction_id?: string;
            customer_id?: string;
            product_id?: string;
            plan_id?: string;
            payment_link_id?: string;
            webhook_id?: string;
            payout_id?: string;
            meter_id?: string;
        };
        CreateInstantSettlementDto: {
            /** @enum {string} */
            mode: "advance" | "rail";
            /** @example 50000 */
            amount: number;
            /** @example XOF */
            currency_code: string;
            /** @description Required for rail mode after a payout is created */
            payout_id?: string;
            /** @description Token from the preview response. Omit on the first call to receive a confirmation preview; send it on the second call to execute. */
            confirmation_token?: string;
        };
        WebhookDeliveryLogResponseDto: {
            /**
             * @description Unique log identifier
             * @example 123e4567-e89b-12d3-a456-426614174000
             */
            log_id: string;
            /**
             * @description Webhook ID
             * @example 789e0123-e89b-12d3-a456-426614174000
             */
            webhook_id: string;
            /**
             * @description Organization ID
             * @example 456e7890-e89b-12d3-a456-426614174000
             */
            organization_id: string;
            /**
             * @description Event type that triggered the webhook
             * @example transaction.completed
             */
            event_type: string;
            /**
             * @description Webhook payload sent
             * @example {
             *       "transaction_id": "123e4567-e89b-12d3-a456-426614174000",
             *       "amount": 10000
             *     }
             */
            payload: Record<string, never>;
            /**
             * @description HTTP response status code
             * @example 200
             */
            response_status: number | null;
            /**
             * @description Response body from the webhook endpoint
             * @example {"status":"success"}
             */
            response_body: string | null;
            /**
             * @description Attempt number (for retries)
             * @example 1
             */
            attempt_number: number;
            /**
             * @description Whether the webhook delivery was successful
             * @example true
             */
            success: boolean;
            /**
             * @description IP address of the webhook endpoint
             * @example 192.168.1.1
             */
            ip_address: string | null;
            /**
             * @description User agent from the webhook response
             * @example Mozilla/5.0
             */
            user_agent: string | null;
            /**
             * @description Request headers sent with the webhook
             * @example {
             *       "content-type": "application/json"
             *     }
             */
            headers: Record<string, never> | null;
            /**
             * @description Request duration in milliseconds
             * @example 150
             */
            request_duration_ms: number | null;
            /**
             * @description SPI transaction ID (for SPI webhooks)
             * @example SPI-TX-123456
             */
            spi_tx_id: string | null;
            /**
             * @description Payer account number (for SPI webhooks)
             * @example 221771234567
             */
            compte_payeur: string | null;
            /**
             * @description Payee account number (for SPI webhooks)
             * @example 221779876543
             */
            compte_paye: string | null;
            /**
             * @description Transaction amount in centimes (for SPI webhooks)
             * @example 1000000
             */
            amount: number | null;
            /**
             * @description SPI webhook event code (for SPI webhooks)
             * @example PAIEMENT_RECU
             */
            spi_event_code: string | null;
            /**
             * @description When the webhook was delivered
             * @example 2024-01-15T10:30:00Z
             */
            created_at: string;
        };
        LogEntryResponseDto: {
            /** @example 123e4567-e89b-12d3-a456-426614174000 */
            id: string;
            /**
             * @example api_request
             * @enum {string}
             */
            type: "api_request" | "api_error" | "webhook_delivery" | "activity";
            /** @example 2024-01-15T10:30:00Z */
            timestamp: string;
            /**
             * @example info
             * @enum {string}
             */
            severity: "info" | "warning" | "error" | "critical";
            /** @example 200 */
            status_code: number | null;
            /** @example GET */
            method: string | null;
            /** @example /transactions */
            endpoint: string | null;
            /** @example Payment not found */
            message: string | null;
            /** @example true */
            success: boolean | null;
            /** @example req_abc123 */
            request_id: string | null;
            /** @description Type-specific payload */
            data: Record<string, never>;
        };
        LogListResponseDto: {
            /** @example list */
            object: string;
            /**
             * @example api_request
             * @enum {string}
             */
            type: "api_request" | "api_error" | "webhook_delivery" | "activity";
            data: components["schemas"]["LogEntryResponseDto"][];
            /** @example 42 */
            total_count: number;
            /** @example 25 */
            limit: number;
            /** @example true */
            has_more: boolean;
            /** @example eyJvZmZzZXQiOjI1fQ */
            next_cursor: string | null;
        };
        CreateWebhookBodyDto: {
            /** @example https://example.com/webhooks/lomi */
            url: string;
            /**
             * @example [
             *       "PAYMENT_SUCCEEDED",
             *       "PAYMENT_FAILED",
             *       "DISPUTE_CREATED",
             *       "PAYMENT_RISK_FLAGGED"
             *     ]
             */
            events: string[];
            /**
             * @deprecated
             * @description Alias of `events`. Prefer `events`.
             * @example [
             *       "PAYMENT_SUCCEEDED"
             *     ]
             */
            authorized_events?: string[];
            /** @example Webhook for payment events */
            description?: string;
            metadata?: Record<string, never>;
        };
        WebhookResponseDto: {
            /** @example string */
            authorized_events: string;
            /** @example string */
            created_at: string;
            /** @example string */
            created_by: string;
            /** @example string */
            deleted_at: string;
            /** @example string */
            environment: string;
            /** @example true */
            is_active: boolean;
            /** @example {} */
            last_payload: Record<string, never>;
            /** @example string */
            last_response_body: string;
            /** @example 123 */
            last_response_status: number;
            /** @example string */
            last_triggered_at: string;
            /** @example {} */
            metadata: Record<string, never>;
            /** @example string */
            organization_id: string;
            /** @example 123 */
            retry_count: number;
            /** @example string */
            spi_event_types: string;
            /** @example true */
            supports_spi: boolean;
            /** @example string */
            updated_at: string;
            /** @example string */
            url: string;
            /** @example string */
            verification_token: string;
            /** @example string */
            webhook_id: string;
        };
        NetworkTransferDataDto: {
            /**
             * @description Member Account that receives the funds (public account id). Must be an active membership of your Network with the transfer.receive capability granted for this environment.
             * @example acct_1a2b3c4d5e6f7g8h
             */
            destination?: string;
            /**
             * @description Amount to transfer to the destination, in the payment currency. Defaults to the payment amount minus application_fee_amount (and minus the lomi. processing fee when the member is the fees collector).
             * @example 9000
             */
            amount?: number;
        };
        CustomerDto: {
            /** @example Jane Doe */
            name: string;
            /** @example jane@example.com */
            email?: string;
            /**
             * @description E.164 phone number required for mobile-money rails
             * @example +2250707070707
             */
            phoneNumber: string;
        };
        CreateWaveChargeDto: {
            /**
             * @description lomi. Network operator fee for this payment, in the payment currency. Overrides the membership fee rule. Requires a `Lomi-Account` header (direct charge) or `transfer_data` (destination charge).
             * @example 500
             */
            application_fee_amount?: number;
            /** @description lomi. Network destination charge. Only valid on an Operator API key without a `Lomi-Account` header. */
            transfer_data?: components["schemas"]["NetworkTransferDataDto"];
            /**
             * @description lomi. Network transfer group. Links this payment to later transfers (`POST /transfers` with the same transfer_group) for separate charges and transfers.
             * @example ORDER_95
             */
            transfer_group?: string;
            /**
             * @description Amount in XOF, from 100 up to 5,000,000 inclusive.
             * @example 1000
             */
            amount: number;
            /**
             * @description Must be XOF for Wave
             * @example XOF
             */
            currency: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            merchantId?: string;
            customer: components["schemas"]["CustomerDto"];
            /** @example Payment for Service */
            description?: string;
            /** @example https://your-site.com/success */
            successUrl?: string;
            /** @example https://your-site.com/error */
            errorUrl?: string;
            /** @enum {string} */
            environment?: "live" | "test";
        };
        ChargeNextActionDto: {
            /**
             * @description How the client should proceed: open a URL, wait for webhook/status, or confirm with client_secret.
             * @enum {string}
             */
            type: "redirect" | "await_webhook" | "client_secret";
            /** @description Present when type is redirect. */
            url?: string;
            /** @description Present when type is await_webhook (e.g. PENDING, completed). */
            status?: string;
            /** @description Present when type is client_secret. */
            client_secret?: string;
        };
        WaveChargeResponseDto: {
            /** @example a1b2c3d4-e5f6-7890-abcd-ef1234567890 */
            transactionId?: string;
            /** @example a1b2c3d4-e5f6-7890-abcd-ef1234567890 */
            transaction_id?: string;
            /**
             * @description URL to open Wave so the customer can approve the payment.
             * @example https://pay.wave.com/c/abc123
             */
            wave_launch_url?: string;
            /** @example https://checkout.lomi.africa/checkout/wave/abc123 */
            checkout_url?: string;
            /** @example pending */
            status?: string;
            /** @description Nested session data when returned by the edge function. */
            data?: {
                [key: string]: unknown;
            };
            next_action?: components["schemas"]["ChargeNextActionDto"];
        };
        CreateMtnChargeDto: {
            /**
             * @description lomi. Network operator fee for this payment, in the payment currency. Overrides the membership fee rule. Requires a `Lomi-Account` header (direct charge) or `transfer_data` (destination charge).
             * @example 500
             */
            application_fee_amount?: number;
            /** @description lomi. Network destination charge. Only valid on an Operator API key without a `Lomi-Account` header. */
            transfer_data?: components["schemas"]["NetworkTransferDataDto"];
            /**
             * @description lomi. Network transfer group. Links this payment to later transfers (`POST /transfers` with the same transfer_group) for separate charges and transfers.
             * @example ORDER_95
             */
            transfer_group?: string;
            /** @example 1000 */
            amount: number;
            /** @example XOF */
            currency: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            merchantId?: string;
            customer: components["schemas"]["CustomerDto"];
            /** @example Payment for Service */
            description?: string;
            /** @example CI */
            countryCode?: string;
            /** Format: uuid */
            productId?: string;
            /** Format: uuid */
            subscriptionId?: string;
            /**
             * @default 1
             * @example 1
             */
            quantity: number;
        };
        MtnChargeDataDto: {
            /** @example a1b2c3d4-e5f6-7890-abcd-ef1234567890 */
            transaction_id: string;
            /** @example ext_abc123 */
            external_id: string;
            /** @example 7c9e6679-7425-40de-944b-e07fc1f90ae7 */
            reference_id?: string | null;
            /**
             * @description Test keys return `completed` immediately; live returns `PENDING` until the customer approves.
             * @example PENDING
             */
            status: string;
        };
        MtnChargeResponseDto: {
            /** @example true */
            success: boolean;
            data: components["schemas"]["MtnChargeDataDto"];
            next_action?: components["schemas"]["ChargeNextActionDto"];
        };
        CreateSwitchChargeDto: {
            /**
             * @description Amount in XOF francs. 5000 is 5000 francs.
             * @example 10000
             */
            amount: number;
            /**
             * @example XOF
             * @enum {string}
             */
            currency_code?: "XOF";
            /** @example 4221941234569109 */
            pan: string;
            /**
             * @description MM/YY or YYMM
             * @example 06/25
             */
            expiry: string;
            /** @example 123 */
            cvv: string;
            /** @example 550e8400-e29b-41d4-a716-446655440000 */
            customer_id?: string;
            /** @example john@example.com */
            customer_email?: string;
            /** @example John Doe */
            customer_name?: string;
            /** @example +221771234567 */
            customer_phone?: string;
            description?: string;
            payment_reference?: string;
            product_id?: string;
            subscription_id?: string;
            checkout_session_id?: string;
            /** @default 1 */
            quantity: number;
            metadata?: {
                [key: string]: unknown;
            };
            /** @description Customer IP for EComIp */
            ecom_ip?: string;
            /** Format: uuid */
            organizationId?: string;
            /** Format: uuid */
            merchantId?: string;
        };
        SwitchChargeResponseDto: {
            success: boolean;
            /** @enum {string} */
            status?: "approved" | "declined" | "redirect_3ds" | "retry_other_rail";
            system_reference?: number;
            merchant_reference?: string;
            action_code?: string;
            message?: string;
            auth_code?: string;
            transaction_id?: string;
            next_action?: components["schemas"]["ChargeNextActionDto"];
        };
        CreateCardChargeDto: {
            /**
             * @description lomi. Network operator fee for this payment, in the payment currency. Overrides the membership fee rule. Requires a `Lomi-Account` header (direct charge) or `transfer_data` (destination charge).
             * @example 500
             */
            application_fee_amount?: number;
            /** @description lomi. Network destination charge. Only valid on an Operator API key without a `Lomi-Account` header. */
            transfer_data?: components["schemas"]["NetworkTransferDataDto"];
            /**
             * @description lomi. Network transfer group. Links this payment to later transfers (`POST /transfers` with the same transfer_group) for separate charges and transfers.
             * @example ORDER_95
             */
            transfer_group?: string;
            /**
             * @description Block the amount on the card without taking it. Capture or cancel later. Cards only.
             * @example true
             */
            hold?: boolean;
            /**
             * @description What the customer pays. 10000 is 10000 in XOF, USD, EUR, GBP, CAD, XAF, GHS, KES, MAD, or ZAR. Do not convert to cents.
             * @example 10000
             */
            amount: number;
            /**
             * @description Currency code
             * @example XOF
             * @enum {string}
             */
            currency_code?: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
            /**
             * @description Backward-compatible alias for currency_code. Use currency_code in new integrations.
             * @example XOF
             * @enum {string}
             */
            currency?: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
            /**
             * @description Internal customer UUID (v4). Alternative: send customer_email + customer_name to create/find a customer.
             * @example 550e8400-e29b-41d4-a716-446655440000
             */
            customer_id?: string;
            /**
             * @description Customer email, required together with customer_name when customer_id is omitted.
             * @example john@example.com
             */
            customer_email?: string;
            /**
             * @description Customer display name, required together with customer_email when customer_id is omitted.
             * @example John Doe
             */
            customer_name?: string;
            /**
             * @description Customer phone number
             * @example +221771234567
             */
            customer_phone?: string;
            /**
             * @description Description shown in payment providers and logs
             * @example Invoice #INV-2026-001
             */
            description?: string;
            /**
             * @description Reference included in metadata for reconciliation
             * @example INV-2026-001
             */
            payment_reference?: string;
            /**
             * @description Optional product UUID for metadata and reconciliation
             * @example 550e8400-e29b-41d4-a716-446655440002
             */
            product_id?: string;
            /**
             * @description Optional subscription UUID for metadata and reconciliation
             * @example 550e8400-e29b-41d4-a716-446655440003
             */
            subscription_id?: string;
            /**
             * @description Optional quantity for internal reconciliation
             * @default 1
             * @example 1
             */
            quantity: number;
            /**
             * @description Custom metadata merged into provider metadata
             * @example {
             *       "order_id": "ORD-12345"
             *     }
             */
            metadata?: {
                [key: string]: unknown;
            };
            /**
             * @description Optional Payment Element theme for client-side card UI: `light`, `dark`, or `flat`.
             * @example light
             * @enum {string}
             */
            appearance_theme?: "light" | "dark" | "flat";
            /**
             * @description Optional Payment Element border radius (px) returned for client-side rendering.
             * @example 6
             */
            appearance_border_radius?: number;
            /**
             * @description Optional Payment Element billing address collection mode. Use `never` to hide country/address selector in Payment Element UI.
             * @example never
             * @enum {string}
             */
            appearance_billing_address?: "auto" | "never";
        };
        CardChargeAppearanceDto: {
            /** @example light */
            theme?: string;
            /** @example 6 */
            border_radius?: number;
            /** @example never */
            billing_address?: string;
        };
        CardChargeDataDto: {
            /** @example pi_3QxYk6... */
            id: string;
            /** @example pi_3QxYk6..._secret_... */
            client_secret: string;
            /** @example 152 */
            amount: number;
            /** @example eur */
            currency: string;
            /** @example 10000 */
            original_amount: number;
            /** @example XOF */
            original_currency: string;
            /** @example requires_payment_method */
            status: string;
            /**
             * @description True when this charge blocks the card instead of taking the money now.
             * @example true
             */
            hold?: boolean;
            /**
             * @description True when this hold can be raised before capture. False when the card cannot, or before the customer confirms it.
             * @example true
             */
            can_increment?: boolean;
            /**
             * @description Deadline to capture a hold. Null until the customer confirms the card.
             * @example 2026-10-05T16:00:00.000Z
             */
            capture_before?: string;
            /**
             * @description Amount still blocked, in the original currency. Zero until the hold is confirmed.
             * @example 100000
             */
            amount_capturable?: number;
            appearance?: components["schemas"]["CardChargeAppearanceDto"];
        };
        CardChargeResponseDto: {
            /** @example true */
            success: boolean;
            data: components["schemas"]["CardChargeDataDto"];
            next_action?: components["schemas"]["ChargeNextActionDto"];
        };
        CaptureCardChargeDto: {
            /**
             * @description Amount to take, in the same currency as the hold. 10 USD is 10. Omit to capture the full hold. The rest is released.
             * @example 25000
             */
            amount?: number;
        };
        IncrementCardHoldDto: {
            /**
             * @description New total to block, in the same currency as the hold. 10 USD is 10. Must be higher than the current block.
             * @example 150000
             */
            amount: number;
        };
        InvoiceLineItemDto: {
            /** @example Monthly service */
            name?: string;
            /** @example Monthly service */
            description?: string;
            /**
             * @default 1
             * @example 1
             */
            quantity: number;
            /** @example 5000 */
            price?: number;
            /** @example 5000 */
            unit_price?: number;
            /** @example 5000 */
            amount?: number;
            /** @example 123e4567-e89b-12d3-a456-426614174000 */
            product_id?: string;
            /** @example 321e4567-e89b-12d3-a456-426614174000 */
            price_id?: string;
            metadata?: {
                [key: string]: unknown;
            };
        };
        CreateInvoiceDto: {
            /** @example 123e4567-e89b-12d3-a456-426614174000 */
            customer_id: string;
            /** @example 10000 */
            amount: number;
            /**
             * @default XOF
             * @example XOF
             * @enum {string}
             */
            currency_code: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
            /** @example 2026-06-30 */
            due_date?: string;
            /**
             * @example manual
             * @enum {string}
             */
            origin?: "manual" | "one_time_product" | "recurring_subscription" | "usage_billing" | "failed_renewal";
            /** @example INV-2026-0001 */
            invoice_number?: string;
            /** @example Consulting services */
            description?: string;
            /** @example 123e4567-e89b-12d3-a456-426614174000 */
            product_id?: string;
            /** @example 321e4567-e89b-12d3-a456-426614174000 */
            price_id?: string;
            /** @example 654e7890-e89b-12d3-a456-426614174000 */
            subscription_id?: string;
            line_items?: components["schemas"]["InvoiceLineItemDto"][];
            customer_details?: {
                [key: string]: unknown;
            };
            payment_details?: {
                [key: string]: unknown;
            };
            template?: {
                [key: string]: unknown;
            };
            metadata?: {
                [key: string]: unknown;
            };
        };
        InvoiceResponseDto: {
            customer_invoice_id: string;
            organization_id: string;
            customer_id: string | null;
            invoice_number: string | null;
            amount: number;
            amount_due: number;
            amount_remaining: number;
            currency_code: string;
            status: string;
            origin: string;
            due_date: string | null;
            hosted_url: string | null;
            pdf_url: string | null;
            payment_url: string | null;
            customer: Record<string, never> | null;
            line_items: string[] | null;
        };
        UpdateInvoiceDto: {
            /** @example 2026-06-30 */
            due_date?: string;
            /**
             * @example sent
             * @enum {string}
             */
            status?: "draft" | "sent" | "paid" | "overdue" | "cancelled";
            /** @example Updated invoice note */
            description?: string;
            /** @example 10000 */
            amount?: number;
            /** @example 10000 */
            amount_due?: number;
            line_items?: components["schemas"]["InvoiceLineItemDto"][];
            /** @example 123e4567-e89b-12d3-a456-426614174000 */
            customer_id?: string;
            /** @example 123e4567-e89b-12d3-a456-426614174000 */
            product_id?: string;
            /** @example 321e4567-e89b-12d3-a456-426614174000 */
            price_id?: string;
            /** @example 654e7890-e89b-12d3-a456-426614174000 */
            subscription_id?: string;
            metadata?: {
                [key: string]: unknown;
            };
        };
        CreateExportDto: {
            /** @enum {string} */
            type: "transactions_csv" | "transactions_pdf" | "customers_csv" | "customers_pdf" | "statement_pdf" | "journal_csv" | "logs_csv" | "webhook_deliveries_csv" | "account_export";
            filters?: Record<string, never>;
        };
        ExportResponseDto: {
            export_id: string;
            status: string;
            download_url?: string | null;
            filename?: string | null;
            mime_type?: string | null;
        };
        DeleteAccountDto: {
            confirmation_token?: string;
        };
        CreatePayoutMethodDto: {
            /** @example Wave */
            account_name: string;
            /** @example +221771234567 */
            account_number: string;
            /** @example wave */
            bank_name?: string;
            /** @example SN */
            country?: string;
            /** @example BNPAFRPP */
            bank_code?: string;
            /** @example 021000021 */
            branch_code?: string;
            /** @enum {string} */
            payout_method_type?: "spi" | "bank" | "mobile_money";
            is_default?: boolean;
        };
        CreateMeterDto: {
            /**
             * @description Unique meter code (slug) per organization
             * @example api_calls
             */
            name: string;
            /** @description Optional usage_based product this meter bills against */
            product_id?: string;
            /**
             * @description Event matching filter
             * @example {
             *       "code": "api_calls"
             *     }
             */
            filter?: {
                [key: string]: unknown;
            };
            /**
             * @description Stored on the meter. Events spend the sum of quantity.
             * @example {
             *       "type": "sum",
             *       "property": "quantity"
             *     }
             */
            aggregation?: {
                [key: string]: unknown;
            };
        };
        MeterResponseDto: {
            meter_id: string;
            organization_id: string;
            product_id?: string | null;
            name: string;
            filter: {
                [key: string]: unknown;
            };
            aggregation: {
                [key: string]: unknown;
            };
            is_active: boolean;
            created_at: string;
            updated_at: string;
        };
        UpdateMeterDto: {
            filter?: {
                [key: string]: unknown;
            };
            /** @description Stored on the meter. Events spend the sum of quantity. */
            aggregation?: {
                [key: string]: unknown;
            };
            is_active?: boolean;
        };
        MeterBalanceResponseDto: {
            balance_id: string;
            meter_id: string;
            customer_id: string;
            consumed_units: number;
            credited_units: number;
            balance: number;
            last_event_id?: string | null;
            updated_at: string;
        };
        UsageEventListItemDto: {
            event_id: string;
            transaction_id: string;
            code: string;
            customer_id: string;
            subscription_id?: string | null;
            meter_id?: string | null;
            quantity: number;
            /** @enum {string} */
            processing_status: "pending" | "processed" | "failed";
            error_message?: string | null;
            occurred_at: string;
            created_at: string;
            total_count?: number;
        };
        UsageEventResponseDto: {
            event_id: string;
            /** @enum {string} */
            status: "pending" | "processed" | "failed";
            meter_id?: string;
            subscription_id?: string;
            quantity_applied?: number;
        };
        CreateUsageSubscriptionDto: {
            /** @description Customer to enroll */
            customer_id: string;
            /** @description usage_based product id */
            product_id: string;
            /** @description Price id (defaults to product default price) */
            price_id?: string;
            metadata?: {
                [key: string]: unknown;
            };
        };
        UsageSubscriptionResponseDto: {
            subscription_id: string;
        };
        CreateApiKeyDto: {
            name: string;
            /** @enum {string} */
            key_type?: "secret" | "publishable";
            /** @enum {string} */
            environment?: "live" | "test";
        };
        InviteTeamMemberDto: {
            email?: string;
            /** @description E.164 phone when inviting staff without email */
            phone?: string;
            /** @enum {string} */
            role?: "Admin" | "Member";
            /** @description RBAC role key such as staff, cashier, or manager */
            role_key?: string;
            role_id?: string;
            position?: string;
        };
        RevokeTeamInviteDto: {
            email?: string;
            phone?: string;
        };
        UpdateTeamMemberRoleDto: {
            /** @enum {string} */
            role?: "Admin" | "Member";
            role_id?: string;
            role_key?: string;
        };
        UpdateCheckoutSettingsDto: {
            settings?: Record<string, never>;
        };
        UpdateStorefrontSettingsDto: {
            storefront_enabled?: boolean;
            slug?: string;
            name?: string;
            description?: string;
            announcement_text?: string;
            announcement_active?: boolean;
            shipping_config?: Record<string, never>;
            tax_config?: Record<string, never>;
        };
        ErrorResponse: {
            error: {
                /** @example validation_failed */
                code: string;
                message: string;
                details?: unknown;
            };
            /** Format: uuid */
            request_id: string;
        };
        CheckoutCompanyFormationDto: {
            /** @description Account name that would receive a fee. It must be the founder, a shareholder, or the person who files. No fee is sent by this request. */
            payout_account_name?: string;
        };
        CompanyFormationCheckoutDto: {
            /** @example cs_123 */
            id: string;
            /** @example 70000 */
            amount: number;
            /** @example XOF */
            currency: string;
            /**
             * @example open
             * @enum {string}
             */
            status: "open" | "paid";
            /**
             * @description Hosted checkout URL. Open this for the customer.
             * @example https://checkout.lomi.africa/checkout/cs_123
             */
            checkout_url: string | null;
        };
        CompanyFormationDocumentDto: {
            /** @example doc_PASSPORT01 */
            id: string;
            /** @example passport */
            kind: string;
            /** @example passport.txt */
            filename: string;
            /** @example text/plain */
            mime: string;
            /** @enum {string} */
            source: "uploaded" | "generated" | "registry";
            /**
             * @description True for passport, national ID, photo, residence, and criminal record. The file bytes are not returned.
             * @example true
             */
            encrypted: boolean;
            /** @example a1b2c3 */
            sha256: string;
            /** @example null */
            signed_at: string | null;
        };
        CompanyFormationEventDto: {
            /** @example evt_1 */
            id: string;
            /** @example signed */
            from_status: string | null;
            /** @example awaiting_payment */
            to_status: string;
            /**
             * @example system
             * @enum {string}
             */
            actor: "system" | "staff" | "agent";
            /** @example null */
            note: string | null;
            /** @example 2026-12-05T10:00:00.000Z */
            at: string;
        };
        CompanyFormationListResponseDto: {
            /**
             * @description Always list.
             * @example list
             */
            object: string;
            data: components["schemas"]["CompanyFormationResponseDto"][];
            /** @example false */
            has_more: boolean;
            /**
             * @description Pass this value as cursor on the next request. Null when has_more is false.
             * @example null
             */
            next_cursor: string | null;
            /**
             * @description Page size, maximum 100.
             * @example 20
             */
            limit: number;
        };
        CompanyFormationMilestoneDto: {
            /** @example rccm */
            key: string;
            /**
             * @example pending
             * @enum {string}
             */
            state: "pending" | "issued";
            /** @example null */
            note: string | null;
            /** @example null */
            documentId: string | null;
            /** @example null */
            at: string | null;
        };
        CompanyFormationPersonDto: {
            id: string;
            /**
             * @example founder
             * @enum {string}
             */
            role: "founder" | "shareholder" | "manager";
            /** @example Awa */
            given_names: string;
            /** @example Dossou */
            family_name: string;
            /** @example BJ */
            nationality: string;
            /** @example awa@example.com */
            email: string;
            /** @example +22961000000 */
            phone: string;
            /** @example 1991-04-04 */
            date_of_birth: string;
            /** @example Carre 12 */
            address_line: string;
            /** @example Cotonou */
            city: string;
            /** @example BJ */
            residence_country: string;
            /**
             * @example passport
             * @enum {string|null}
             */
            id_doc_type: "passport" | "national_id" | null;
            /** @example 8877 */
            id_doc_last4: string | null;
            /** @example 60 */
            shares: number | null;
            /** @example 600000 */
            contribution_amount: number | null;
        };
        CompanyFormationQuoteDto: {
            /**
             * @description Registry fee for this route, in currency.
             * @example 22000
             */
            official_amount: number | null;
            /**
             * @description Service fee for this route, in the same currency.
             * @example 48000
             */
            service_amount: number | null;
            /**
             * @description What the customer pays in one checkout. Null when checkout is blocked.
             * @example 70000
             */
            total: number | null;
            /** @example XOF */
            currency: string;
            /**
             * @example open
             * @enum {string}
             */
            checkout: "open" | "blocked";
            /**
             * @description variable_official_fee when the official fee still depends on rent. route_not_open when payment is not offered for that country.
             * @example null
             */
            block_reason: string | null;
        };
        CompanyFormationRequirementsDto: {
            /**
             * @description Always company_formation_requirements.
             * @example company_formation_requirements
             */
            object: string;
            /** @example BJ */
            country: string;
            /** @example SARL */
            legal_form: string;
            /** @example APIEx */
            registry_name: string;
            /**
             * @example [
             *       "passport",
             *       "photo",
             *       "statuts",
             *       "poa",
             *       "lease",
             *       "honour_declaration"
             *     ]
             */
            required_documents: string[];
            /** @example 2 */
            min_shareholders: number;
            /** @example null */
            max_shareholders: number | null;
            /** @example 3 */
            names_required: number;
            quote: components["schemas"]["CompanyFormationQuoteDto"];
        };
        CompanyFormationResponseDto: {
            /**
             * @description Always company_formation.
             * @example company_formation
             */
            object: string;
            /**
             * @description Public reference. Use this id on later calls.
             * @example frm_BENINFILE
             */
            id: string;
            /** @example BJ */
            country: string;
            /** @example SARL */
            legal_form: string;
            /**
             * @example draft
             * @enum {string}
             */
            status: "draft" | "documents_ready" | "awaiting_signature" | "signed" | "awaiting_payment" | "paid" | "ready_for_filing" | "in_progress" | "needs_founder" | "completed" | "rejected";
            /** @example country */
            draft_step: string;
            /**
             * @example [
             *       "Atelier Dossou",
             *       "Atelier Dossou Services",
             *       "Dossou et Fils"
             *     ]
             */
            names: string[];
            /** @example Conseil aux petites entreprises */
            activity: string;
            /** @example Carre 12 */
            seat_line: string;
            /** @example Cotonou */
            seat_city: string;
            /** @example lease */
            seat_proof: string | null;
            /** @example 1000000 */
            capital_amount: number | null;
            /** @example 10000 */
            nominal_value: number | null;
            /** @example 99 */
            duration_years: number;
            people: components["schemas"]["CompanyFormationPersonDto"][];
            /** @description Metadata only. Identity file bytes are never returned. */
            documents: components["schemas"]["CompanyFormationDocumentDto"][];
            milestones: components["schemas"]["CompanyFormationMilestoneDto"][];
            events: components["schemas"]["CompanyFormationEventDto"][];
            quote: components["schemas"]["CompanyFormationQuoteDto"] | null;
            /** @example false */
            fees_paid: boolean;
            checkout: components["schemas"]["CompanyFormationCheckoutDto"] | null;
            /** @example Nadia Agossa */
            attorney_name: string | null;
            /** @example false */
            honour_declared: boolean;
            /** @example 2026-12-05T10:00:00.000Z */
            created_at: string;
            /** @example 2026-12-05T10:00:00.000Z */
            updated_at: string;
        };
        CreateCompanyFormationDto: {
            /** @example BJ */
            country: string;
            /** @example SARL */
            legal_form: string;
            prefill?: components["schemas"]["PublicPrefillDto"] | null;
        };
        PublicPersonDto: {
            id?: string;
            /** @enum {string} */
            role: "founder" | "shareholder" | "manager";
            given_names: string;
            family_name: string;
            nationality: string;
            email?: string;
            phone?: string;
            date_of_birth?: string;
            address_line?: string;
            city?: string;
            residence_country?: string;
            /** @enum {string|null} */
            id_doc_type?: "passport" | "national_id" | null;
            id_doc_last4?: string | null;
            shares?: number | null;
            contribution_amount?: number | null;
        };
        PublicPrefillDto: {
            given_names?: string;
            family_name?: string;
            email?: string;
            phone?: string;
            /** @example BJ */
            nationality?: string;
        };
        SubmitCompanyFormationDto: {
            signer_name?: string;
        };
        UpdateCompanyFormationDto: {
            /** @enum {string} */
            draft_step?: "country" | "company" | "people" | "uploads";
            names?: string[];
            activity?: string;
            seat_line?: string;
            seat_city?: string;
            /** @enum {string|null} */
            seat_proof?: "lease" | "domiciliation" | null;
            capital_amount?: number | null;
            nominal_value?: number | null;
            people?: components["schemas"]["PublicPersonDto"][];
            attorney_name?: string | null;
            honour_declared?: boolean;
            country?: string;
            legal_form?: string;
        };
        UploadCompanyDocumentDto: {
            /** @example passport */
            kind: string;
            /** @example passport.txt */
            filename: string;
            /** @example text/plain */
            mime: string;
            text: string;
        };
    };
    responses: never;
    parameters: {
        /** @description Required unique key for money-moving writes. Replays return the original response. */
        IdempotencyKey: string;
    };
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    AccountsController_getBalance: {
        parameters: {
            query?: {
                /** @description Filtrer par code devise (XOF, USD, EUR, GBP, CAD, XAF, GHS, KES, MAD, ZAR) */
                currency?: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
            };
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Informations de solde */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccountBalanceResponseDto"][];
                };
            };
        };
    };
    AccountsController_getBalanceBreakdown: {
        parameters: {
            query?: {
                /** @description Devise cible pour la conversion (XOF, USD, EUR, GBP, CAD, XAF, GHS, KES, MAD, ZAR) */
                target_currency?: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détail des soldes avec conversion */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BalanceBreakdownResponseDto"][];
                };
            };
        };
    };
    AccountsController_checkAvailableBalance: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Résultat de la vérification de solde */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @description Indique si des fonds sont disponibles */
                        has_sufficient_balance?: boolean;
                        /** @description Solde disponible actuel */
                        available_balance?: number;
                    };
                };
            };
        };
    };
    TopUpsController_list: {
        parameters: {
            query?: {
                offset?: number;
                limit?: number;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Top-up rows, newest first. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TopUpsController_createBank: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Top-up created. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TopUpsController_createCard: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Card top-up created. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TopUpsController_cancel: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Top-up cancelled. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    OrganizationsController_findAll: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détails de l'organisation */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrganizationResponseDto"][];
                };
            };
        };
    };
    OrganizationsController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOrganizationDto"];
            };
        };
        responses: {
            /** @description Organisation créée */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    OrganizationsController_getMetrics: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Indicateurs de l'organisation */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrganizationMetricsResponseDto"];
                };
            };
        };
    };
    OrganizationsController_getRadarSettings: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    OrganizationsController_updateRadarSettings: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateRadarSettingsDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    OrganizationsController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description L'organisation */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OrganizationResponseDto"];
                };
            };
            /** @description Organisation introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    OrganizationsController_update: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateOrganizationDto"];
            };
        };
        responses: {
            /** @description Email de support enregistré */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Email invalide */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Accès refusé pour cette organisation */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Organisation introuvable */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    OrganizationsController_createKey: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOrganizationKeyDto"];
            };
        };
        responses: {
            /** @description Clé créée */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RadarController_listAssessments: {
        parameters: {
            query?: {
                limit?: number;
                cursor?: string;
                endDate?: string;
                startDate?: string;
                rail?: "card" | "mtn" | "wave";
                decision?: "allow" | "flag" | "block";
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Risk assessments */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RadarController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Risk assessment ID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    MerchantsController_getDetails: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Merchant UUID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MerchantResponseDto"];
                };
            };
            /** @description Merchant ID mismatch */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Merchant not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    MerchantsController_getMrr: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Merchant UUID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MerchantMrrResponseDto"];
                };
            };
        };
    };
    MerchantsController_getArr: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Merchant UUID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MerchantArrResponseDto"];
                };
            };
        };
    };
    MerchantsController_getBalance: {
        parameters: {
            query: {
                currency_code: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Merchant UUID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MerchantBalanceResponseDto"];
                };
            };
            /** @description Missing currency_code */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProvidersController_findAll: {
        parameters: {
            query?: {
                /** @description Filter by provider. Use CARD for card payments (Visa, Mastercard, Apple Pay, Google Pay). */
                provider_code?: "CARD" | "WAVE" | "MTN" | "SPI";
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Provider settings */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TransactionsController_findAll: {
        parameters: {
            query?: {
                /** @description Uniquement les transactions points de vente (TPV) */
                isPos?: boolean;
                /** @description Jusqu'à cette date (format ISO 8601) */
                endDate?: string;
                /** @description À partir de cette date (format ISO 8601) */
                startDate?: string;
                /** @description Page size (max 100) */
                limit?: number;
                /** @description Opaque cursor from the previous list response */
                cursor?: string;
                /** @description Filtrer par code de moyen de paiement (séparés par des virgules pour plusieurs valeurs) */
                paymentMethod?: string;
                /** @description Filtrer par code devise (séparés par des virgules pour plusieurs valeurs) */
                currency?: string;
                /** @description Filtrer par type de transaction (séparés par des virgules pour plusieurs valeurs) */
                type?: string;
                /** @description Filtrer par statut de transaction (séparés par des virgules pour plusieurs valeurs) */
                status?: string;
                /** @description Filtrer par code de fournisseur de paiement */
                provider?: string;
            };
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des transactions */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TransactionResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TransactionsController_receiptPdf: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Transaction UUID or txn_ public id */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InvoicePdfResponseDto"];
                };
            };
        };
    };
    TransactionsController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Transaction UUID or txn_ public id */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détails de la transaction */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TransactionResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Transaction introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CustomersController_findAll: {
        parameters: {
            query?: {
                /** @description Page size (max 100) */
                limit?: number;
                /** @description Opaque cursor from the previous list response */
                cursor?: string;
                /** @description Filtrer par activité (active = au moins une transaction, inactive = aucune transaction) */
                status?: "active" | "inactive" | "all";
                /** @description Filtrer par type de client */
                type?: "business" | "individual" | "all";
                /** @description Recherche par nom ou e-mail */
                search?: string;
            };
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste paginée de clients */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example list */
                        object?: string;
                        data?: components["schemas"]["CustomerResponseDto"][];
                        has_more?: boolean;
                        next_cursor?: string | null;
                        /** @example 20 */
                        limit?: number;
                        /** @example 100 */
                        total_count?: number;
                    };
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CustomersController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @example Jane Doe */
                    name: string;
                    /** Format: email */
                    email?: string;
                    phone_number?: string;
                    whatsapp_number?: string;
                    country?: string;
                    city?: string;
                    address?: string;
                    postal_code?: string;
                    is_business?: boolean;
                    metadata?: {
                        [key: string]: unknown;
                    };
                };
            };
        };
        responses: {
            /** @description Client créé avec succès */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CustomerResponseDto"];
                };
            };
            /** @description Données d'entrée invalides */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CustomersController_topBySpend: {
        parameters: {
            query?: {
                /** @description Nombre de clients à renvoyer (maximum 50) */
                limit?: number;
            };
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Clients ordonnés par volume converti. currency_code est la devise de l'organisation pour chaque total_spend. */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example list */
                        object?: string;
                        /** @example XOF */
                        currency_code?: string;
                        data?: components["schemas"]["TopCustomerSpendDto"][];
                    };
                };
            };
        };
    };
    CustomersController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du client */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détails du client */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CustomerResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Client introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CustomersController_remove: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du client */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Client supprimé avec succès */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example Client supprimé avec succès */
                        message?: string;
                    };
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Client introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CustomersController_update: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du client */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    name?: string;
                    /** Format: email */
                    email?: string;
                    phone_number?: string;
                    whatsapp_number?: string;
                    country?: string;
                    city?: string;
                    address?: string;
                    postal_code?: string;
                    is_business?: boolean;
                    metadata?: {
                        [key: string]: unknown;
                    };
                };
            };
        };
        responses: {
            /** @description Client mis à jour avec succès */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CustomerResponseDto"];
                };
            };
            /** @description Données d'entrée invalides */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Client introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CustomersController_getPortalAudit: {
        parameters: {
            query?: {
                /** @description Filtre sur customer_portal_audit_events.event_type */
                eventType?: string;
                pageSize?: number;
                page?: number;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du client */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Chronologie paginée des évènements portal */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CustomersController_getTransactions: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du client */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des transactions du client */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TransactionResponseDto"][];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Client introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CustomersController_getSubscriptions: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du client */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des abonnements du client */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubscriptionResponseDto"][];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Client introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CustomersController_block: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du client */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Client ajouté à la liste de blocage Radar */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CustomerRadarBlockResponseDto"];
                };
            };
            /** @description Aucun téléphone, e-mail ou carte à bloquer */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Client introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CustomersController_unblock: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du client */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Client retiré de la liste de blocage Radar */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CustomerRadarBlockResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Client introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CustomersController_createPortalSession: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du client */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    /** Format: uri */
                    return_url?: string;
                    /** @enum {string} */
                    flow_type?: "portal_home" | "subscription_cancel" | "subscription_manage";
                    /** Format: uuid */
                    flow_subscription_id?: string;
                    /** Format: uri */
                    flow_after_completion_url?: string;
                };
            };
        };
        responses: {
            /** @description Session de lancement créée */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PortalLaunchSessionResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Client introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentRequestsController_findAll: {
        parameters: {
            query?: {
                /** @description Page size (max 100) */
                limit?: number;
                /** @description Opaque cursor from the previous list response */
                cursor?: string;
                /** @description Filtrer par ID client */
                customerId?: string;
                /** @description Filtrer par statut */
                status?: "pending" | "completed" | "failed" | "expired";
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste paginée de demandes */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: components["schemas"]["PaymentRequestResponseDto"][];
                        total?: number;
                        limit?: number;
                        offset?: number;
                    };
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentRequestsController_create: {
        parameters: {
            query?: never;
            header: {
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    amount: number;
                    /** @enum {string} */
                    currency_code: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
                    description?: string;
                    /** Format: uuid */
                    customer_id?: string;
                    /** Format: date-time */
                    expiry_date: string;
                    payment_reference?: string;
                    metadata?: {
                        [key: string]: unknown;
                    };
                    /** @enum {string} */
                    channel?: "spi";
                };
            };
        };
        responses: {
            /** @description Demande de paiement créée avec succès */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentRequestResponseDto"];
                };
            };
            /** @description Entrée invalide ou erreur de validation */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentRequestsController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID de la demande */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détails de la demande */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentRequestResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Demande introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RefundsController_findAll: {
        parameters: {
            query?: {
                limit?: number;
                cursor?: string;
                endDate?: string;
                startDate?: string;
                status?: string;
            };
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des remboursements */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RefundsController_create: {
        parameters: {
            query?: never;
            header: {
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateRefundDto"];
            };
        };
        responses: {
            /** @description Remboursement enregistré */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreateRefundResponseDto"];
                };
            };
            /** @description Entrée invalide ou type non pris en charge */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    RefundsController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Refund ID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détail du remboursement */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RefundListItemDto"];
                };
            };
        };
    };
    TransfersController_findAll: {
        parameters: {
            query?: {
                limit?: number;
                cursor?: string;
                /** @description Comma-separated: destination, separate, operator_fee, processing_fee_cover, fee_reversal, transfer_reversal, loss_cover */
                transfer_type?: string;
                source_transaction_id?: string;
                transfer_group?: string;
                destination?: string;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated list of transfers */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TransfersController_create: {
        parameters: {
            query?: never;
            header: {
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateTransferDto"];
            };
        };
        responses: {
            /** @description Transfer created (object: transfer). First call without confirmation_token returns a preview; second call with that token executes. */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid destination, capability, or insufficient balance */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TransfersController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Transfer id (tr_...) */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Transfer object */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Transfer not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TransfersController_reverse: {
        parameters: {
            query?: never;
            header: {
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Transfer id (tr_...) */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateTransferReversalDto"];
            };
        };
        responses: {
            /** @description Reversal transfer created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    NetworkAccountsController_createLoginLink: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Member Account id (acct_...) */
                account: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Login link created (object: login_link): { account, url, created_at, expires_at } */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Capability missing, membership inactive, or Lomi-Account header sent */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Member Account not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    NetworkAccountsController_createAccountSession: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateAccountSessionDto"];
            };
        };
        responses: {
            /** @description Account session created (object: account_session): { account, client_secret, expires_at, components, embed_base_url } */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Membership inactive, member dashboard disabled, or Lomi-Account header sent */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Member Account not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProductsController_findAll: {
        parameters: {
            query?: {
                /** @description Page size (max 100) */
                limit?: number;
                /** @description Opaque cursor from the previous list response */
                cursor?: string;
                /** @description Filtrer par statut actif */
                isActive?: boolean;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des produits avec prix embarqués */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductResponseDto"][];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProductsController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateProductDto"];
            };
        };
        responses: {
            /** @description Produit créé avec succès */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductResponseDto"];
                };
            };
            /** @description Entrée invalide ou erreur de validation */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProductsController_updatePricesBatch: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BatchUpdatePricesDto"];
            };
        };
        responses: {
            /** @description Updated prices */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProductsController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du produit */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détails du produit avec prix embarqués */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Produit introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProductsController_archive: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du produit */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProductsController_update: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du produit */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateProductDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductResponseDto"];
                };
            };
        };
    };
    ProductsController_addPrice: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du produit */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddPriceDto"];
            };
        };
        responses: {
            /** @description Prix ajouté avec succès */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PriceResponseDto"];
                };
            };
            /** @description Entrée invalide ou nombre maximal de prix dépassé */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Produit introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ProductsController_setDefaultPrice: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du prix */
                priceId: string;
                /** @description UUID du produit */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Prix par défaut mis à jour */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProductResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Produit ou prix introuvable */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SubscriptionsController_findAll: {
        parameters: {
            query?: {
                /** @description Filtrer par statut (active, cancelled, past_due, etc.) */
                status?: string;
                /** @description Filtrer par UUID client */
                customer_id?: string;
                /** @description Page size (max 100) */
                limit?: number;
                /** @description Opaque cursor from the previous list response */
                cursor?: string;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des abonnements */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubscriptionResponseDto"][];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SubscriptionsController_getUsage: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID de l’abonnement */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SubscriptionsController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID de l’abonnement */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détails de l’abonnement */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubscriptionResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Abonnement introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SubscriptionsController_update: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID de l’abonnement */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateSubscriptionDto"];
            };
        };
        responses: {
            /** @description Abonnement mis à jour */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubscriptionResponseDto"];
                };
            };
        };
    };
    SubscriptionsController_resume: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID de l’abonnement */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubscriptionResponseDto"];
                };
            };
        };
    };
    SubscriptionsController_changePlan: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID de l’abonnement */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: uuid */
                    price_id: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubscriptionResponseDto"];
                };
            };
        };
    };
    SubscriptionsController_cancel: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID de l’abonnement */
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    cancel_at_period_end?: boolean;
                    cancellation_reason?: string;
                };
            };
        };
        responses: {
            /** @description Abonnement résilié avec succès */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SubscriptionResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Abonnement introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    DiscountCouponsController_findAll: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des coupons */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DiscountCouponResponseDto"][];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    DiscountCouponsController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateDiscountCouponDto"];
            };
        };
        responses: {
            /** @description Coupon créé avec succès */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DiscountCouponResponseDto"];
                };
            };
            /** @description Données invalides ou code déjà utilisé */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    DiscountCouponsController_getPerformance: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du coupon */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Indicateurs de performance */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        /** @example 45 */
                        total_uses?: number;
                        /** @example 25000 */
                        total_discount_amount?: number;
                        /** @example 150000 */
                        total_revenue?: number;
                        /** @example 3333.33 */
                        average_order_value?: number;
                    };
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Coupon introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    DiscountCouponsController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du coupon */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détails du coupon */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DiscountCouponResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Coupon introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    DiscountCouponsController_remove: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du coupon */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CheckoutSessionsController_findAll: {
        parameters: {
            query?: {
                /** @description Page size (max 100) */
                limit?: number;
                /** @description Opaque cursor from the previous list response */
                cursor?: string;
                /** @description Filtrer par statut de session (valeur checkout_session_status) */
                status?: "open" | "completed" | "expired";
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des sessions de paiement */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CheckoutSessionResponseDto"][];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CheckoutSessionsController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional unique key. Replays return the original response. */
                "Idempotency-Key"?: string;
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        /** @description Charge utile de session : indiquez `amount` (et champs produit optionnels) ou `line_items` pour un panier multi-produits. */
        requestBody: {
            content: {
                "application/json": {
                    /** @example 10000 */
                    amount: number;
                    /**
                     * @description Optional. Falls back to organization default_currency when omitted.
                     * @example XOF
                     * @enum {string}
                     */
                    currency_code?: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
                    title?: string;
                    description?: string;
                    /** Format: uuid */
                    customer_id?: string;
                    /** Format: email */
                    customer_email?: string;
                    customer_name?: string;
                    customer_phone?: string;
                    customer_city?: string;
                    customer_country?: string;
                    customer_address?: string;
                    customer_postal_code?: string;
                    /** @example prod_2ABCDEFGHJKLMN */
                    product_id?: string;
                    /** @example price_UPH2H4E2VUZZER */
                    price_id?: string;
                    /** Format: uuid */
                    subscription_id?: string;
                    allow_quantity?: boolean;
                    quantity?: number;
                    /** Format: uri */
                    success_url?: string;
                    /** Format: uri */
                    cancel_url?: string;
                    allow_coupon_code?: boolean;
                    /**
                     * @description When true, show and require billing address on checkout. Default false when unset.
                     * @default false
                     */
                    require_billing_address?: boolean;
                    /**
                     * @description When true, show and require customer email. Default true when unset.
                     * @default true
                     */
                    require_email?: boolean;
                    /**
                     * @description When true, show and require customer phone. Default true when unset.
                     * @default true
                     */
                    require_phone?: boolean;
                    /**
                     * @description When true, show and require customer name. Default true when unset.
                     * @default true
                     */
                    require_name?: boolean;
                    /** @description Optional ordered checkout field schema. When provided, overrides require_* booleans. */
                    fields?: {
                        [key: string]: unknown;
                    }[];
                    /** Format: uuid */
                    payment_link_id?: string;
                    metadata?: {
                        [key: string]: unknown;
                    };
                    /**
                     * @description lomi. Network: operator fee kept from this payment (payment currency). Overrides the fee rule.
                     * @example 500
                     */
                    application_fee_amount?: number;
                    /** @description lomi. Network destination charge: funds (minus the operator fee) are transferred to the Member Account at completion. Operator key without Lomi-Account only. */
                    transfer_data?: {
                        /** @example acct_1a2b3c4d5e6f7g8h */
                        destination: string;
                        /** @example 9000 */
                        amount?: number;
                    };
                    /**
                     * @description lomi. Network separate charges and transfers: group key shared with later POST /transfers calls.
                     * @example ORDER_95
                     */
                    transfer_group?: string;
                    line_items?: {
                        /** @example price_UPH2H4E2VUZZER */
                        price_id: string;
                        quantity?: number;
                        metadata?: {
                            [key: string]: unknown;
                        };
                    }[];
                };
            };
        };
        responses: {
            /** @description Session de paiement créée avec succès */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CheckoutSessionResponseDto"];
                };
            };
            /** @description Entrée invalide ou erreur de validation */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    CheckoutSessionsController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID de la session */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détails de la session */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CheckoutSessionResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Session introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    EventsApiController_list: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    EventsApiController_create: {
        parameters: {
            query?: never;
            header: {
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateEventDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    EventsApiController_doorPin: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DoorPinDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    EventsApiController_get: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    EventsApiController_addType: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AddTicketTypeDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    EventsApiController_invite: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InviteGuestDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    EventsApiController_publish: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PublishEventDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    EventsApiController_scan: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ScanEventDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentLinksController_findAll: {
        parameters: {
            query?: {
                /** @description Page size (max 100) */
                limit?: number;
                /** @description Opaque cursor from the previous list response */
                cursor?: string;
                /** @description Filtrer par statut actif */
                isActive?: boolean;
                /** @description Filtrer par type de lien */
                linkType?: "product" | "instant";
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste paginée de liens de paiement */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: components["schemas"]["PaymentLinkResponseDto"][];
                        total?: number;
                        limit?: number;
                        offset?: number;
                    };
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentLinksController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    link_type: "product" | "instant";
                    title: string;
                    /** @enum {string} */
                    currency_code: "XOF" | "USD" | "EUR" | "XAF" | "GHS" | "KES" | "MAD" | "ZAR" | "GBP" | "CAD" | "NGN" | "BWP" | "GMD" | "LSL" | "MGA" | "MWK" | "NAD" | "RWF" | "ZMW";
                    description?: string;
                    amount?: number;
                    /** Format: uuid */
                    product_id?: string;
                    /** Format: uuid */
                    price_id?: string;
                    allow_coupon_code?: boolean;
                    allow_quantity?: boolean;
                    /**
                     * @description When true, show and require billing address on checkout. Default false when unset.
                     * @default false
                     */
                    require_billing_address?: boolean;
                    /**
                     * @description When true, show and require customer email. Default true when unset.
                     * @default true
                     */
                    require_email?: boolean;
                    /**
                     * @description When true, show and require customer phone. Default true when unset.
                     * @default true
                     */
                    require_phone?: boolean;
                    /**
                     * @description When true, show and require customer name. Default true when unset.
                     * @default true
                     */
                    require_name?: boolean;
                    /** @description Optional ordered checkout field schema. When provided, overrides require_* booleans. */
                    fields?: {
                        [key: string]: unknown;
                    }[];
                    /** Format: date-time */
                    expires_at?: string;
                    /** Format: uri */
                    success_url?: string;
                    /** Format: uri */
                    cancel_url?: string;
                    metadata?: {
                        [key: string]: unknown;
                    };
                };
            };
        };
        responses: {
            /** @description Lien de paiement créé avec succès */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentLinkResponseDto"];
                };
            };
            /** @description Entrée invalide ou erreur de validation */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentLinksController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du lien de paiement */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détails du lien */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentLinkResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Lien introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentLinksController_archive: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PaymentLinksController_update: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdatePaymentLinkDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PaymentLinkResponseDto"];
                };
            };
        };
    };
    WhatsAppMerchantController_getStatus: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    WhatsAppMerchantController_updateSettings: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateWhatsAppSettingsDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    WhatsAppMerchantController_createSetupLink: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateWhatsAppSetupLinkDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    WhatsAppMerchantController_sendPaymentMessage: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional unique key. Replays return the original response. */
                "Idempotency-Key"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendWhatsAppPaymentMessageDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PayoutsUnifiedController_findAll: {
        parameters: {
            query?: {
                limit?: number;
                cursor?: string;
                endDate?: string;
                startDate?: string;
                status?: string;
            };
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des virements */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PayoutsUnifiedController_create: {
        parameters: {
            query?: never;
            header: {
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePayoutDto"];
            };
        };
        responses: {
            /** @description Virement initié */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreatePayoutResponseDto"];
                };
            };
            /** @description Entrée invalide ou rail non pris en charge */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PayoutsUnifiedController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Payout ID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détail du virement */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    DisputesController_findAll: {
        parameters: {
            query?: {
                limit?: number;
                cursor?: string;
                endDate?: string;
                startDate?: string;
                status?: string;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des litiges */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    DisputesController_submitEvidence: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Dispute ID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SubmitDisputeEvidenceDto"];
            };
        };
        responses: {
            /** @description Evidence submitted */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    DisputesController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Dispute ID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détail du litige */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SupportRequestsController_findAll: {
        parameters: {
            query?: {
                limit?: number;
                cursor?: string;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des demandes */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SupportRequestsController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSupportRequestDto"];
            };
        };
        responses: {
            /** @description Demande créée */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SupportRequestsController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Identifiant de la demande */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détail de la demande */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SupportRequestsController_close: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Identifiant de la demande */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Demande fermée */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SettlementsController_findAll: {
        parameters: {
            query?: {
                limit?: number;
                cursor?: string;
                currency?: string;
                end_date?: string;
                start_date?: string;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Settlement periods */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SettlementsController_createInstant: {
        parameters: {
            query?: never;
            header: {
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateInstantSettlementDto"];
            };
        };
        responses: {
            /** @description Instant settlement recorded */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Ineligible or invalid request */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SettlementsController_getInstant: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Nitro request UUID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Nitro request */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Not found */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SettlementsController_findTransactions: {
        parameters: {
            query?: {
                limit?: number;
                cursor?: string;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Settlement id, format {currency}:{YYYY-MM-DD} */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Transactions in settlement */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    WebhookDeliveryLogsController_findAll: {
        parameters: {
            query: {
                /** @description Nombre de journaux à ignorer (pagination) */
                offset?: number;
                /** @description Nombre maximal de journaux */
                limit?: number;
                /** @description Uniquement les livraisons en échec */
                failedOnly?: boolean;
                /** @description Uniquement les livraisons réussies */
                successOnly?: boolean;
                /** @description Filtrer par identifiant de webhook */
                webhookId: string;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des journaux de livraison */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookDeliveryLogResponseDto"][];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    WebhookDeliveryLogsController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description UUID du journal */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Détails du journal de livraison */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookDeliveryLogResponseDto"];
                };
            };
            /** @description Clé API invalide ou manquante */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Journal introuvable ou accès refusé */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    LogsController_findAll: {
        parameters: {
            query: {
                /** @description Filter activity logs by event type */
                event?: string;
                /** @description Only failed webhook deliveries */
                failed?: boolean;
                /** @description Only successful webhook deliveries */
                success?: boolean;
                /** @description Filter webhook_delivery logs by webhook ID */
                webhook_id?: string;
                severity?: "info" | "warning" | "error" | "critical";
                /** @description Comma-separated HTTP status codes (api_request, api_error). Example: 400,500 */
                status?: string;
                /** @description ISO 8601 end timestamp (inclusive) */
                end_date?: string;
                /** @description ISO 8601 start timestamp (inclusive) */
                start_date?: string;
                /** @description Opaque cursor from the previous list response */
                cursor?: string;
                limit?: number;
                /** @description Log stream to query */
                type: "api_request" | "api_error" | "webhook_delivery" | "activity";
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Paginated log list */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LogListResponseDto"];
                };
            };
            /** @description Invalid query parameters */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Invalid or missing API key */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    LogsController_findOne: {
        parameters: {
            query: {
                /** @description Log stream to query */
                type: "api_request" | "api_error" | "webhook_delivery" | "activity";
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Log entry UUID */
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Log entry details */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LogEntryResponseDto"];
                };
            };
            /** @description Invalid or missing API key */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Log not found or access denied */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    WebhooksController_findAll: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Liste des webhooks */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookResponseDto"][];
                };
            };
        };
    };
    WebhooksController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateWebhookBodyDto"];
            };
        };
        responses: {
            /** @description Webhook créé */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    WebhooksController_test: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Webhook UUID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    WebhooksController_retryDelivery: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Delivery log UUID */
                deliveryId: unknown;
                /** @description Webhook UUID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    WebhooksController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Le webhook */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookResponseDto"];
                };
            };
        };
    };
    WebhooksController_remove: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Webhook UUID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    WebhooksController_update: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: uri */
                    url?: string;
                    is_active?: boolean;
                    authorized_events?: string[];
                    metadata?: {
                        [key: string]: unknown;
                    };
                };
            };
        };
        responses: {
            /** @description Webhook mis à jour avec succès */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookResponseDto"];
                };
            };
        };
    };
    ChargesController_createWaveCharge: {
        parameters: {
            query?: never;
            header: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateWaveChargeDto"];
            };
        };
        responses: {
            /** @description Wave charge initiated */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WaveChargeResponseDto"];
                };
            };
            /** @description Invalid input or Wave API error */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ChargesController_createMtnCharge: {
        parameters: {
            query?: never;
            header: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateMtnChargeDto"];
            };
        };
        responses: {
            /** @description MTN charge initiated */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MtnChargeResponseDto"];
                };
            };
        };
    };
    ChargesController_createSwitchCharge: {
        parameters: {
            query?: never;
            header: {
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSwitchChargeDto"];
            };
        };
        responses: {
            /** @description Switch charge created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SwitchChargeResponseDto"];
                };
            };
        };
    };
    ChargesController_createCardCharge: {
        parameters: {
            query?: never;
            header: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateCardChargeDto"];
            };
        };
        responses: {
            /** @description Card charge created */
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CardChargeResponseDto"];
                };
            };
        };
    };
    ChargesController_getCardCharge: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Card payment id (pi_...) */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Card charge */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CardChargeResponseDto"];
                };
            };
        };
    };
    ChargesController_captureCardCharge: {
        parameters: {
            query?: never;
            header: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Card payment id (pi_...) */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": components["schemas"]["CaptureCardChargeDto"];
            };
        };
        responses: {
            /** @description Card hold captured */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ChargesController_incrementCardHold: {
        parameters: {
            query?: never;
            header: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Card payment id (pi_...) */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IncrementCardHoldDto"];
            };
        };
        responses: {
            /** @description Card hold raised */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ChargesController_cancelCardCharge: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional lomi. Network account id (`acct_...`). When present, the API key acts as the Operator and the request targets the connected Member Account. */
                "Lomi-Account"?: string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Card payment id (pi_...) */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description Card charge cancelled */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    InvoicesController_findAll: {
        parameters: {
            query?: {
                limit?: number;
                cursor?: string;
                search?: unknown;
                customerId?: unknown;
                status?: unknown;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InvoiceResponseDto"][];
                };
            };
        };
    };
    InvoicesController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateInvoiceDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InvoiceResponseDto"];
                };
            };
        };
    };
    InvoicesController_pdf: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InvoicePdfResponseDto"];
                };
            };
        };
    };
    InvoicesController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InvoiceResponseDto"];
                };
            };
        };
    };
    InvoicesController_update: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateInvoiceDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["InvoiceResponseDto"];
                };
            };
        };
    };
    InvoicesController_createCheckoutSession: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    InvoicesController_finalize: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    InvoicesController_send: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    InvoicesController_remind: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    InvoicesController_voidInvoice: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    MerchantExportsController_findAll: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExportResponseDto"][];
                };
            };
        };
    };
    MerchantExportsController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateExportDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExportResponseDto"];
                };
            };
        };
    };
    MerchantExportsController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExportResponseDto"];
                };
            };
        };
    };
    AccountController_export: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AccountController_deleteAccount: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DeleteAccountDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    FinanceController_summary: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    FinanceController_cashflow: {
        parameters: {
            query?: {
                end_date?: string;
                start_date?: string;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    FinanceController_aging: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    FinanceController_reconcile: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PayoutMethodsController_list: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    PayoutMethodsController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreatePayoutMethodDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    MetersController_findAll: {
        parameters: {
            query?: {
                isActive?: boolean;
                productId?: unknown;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MeterResponseDto"][];
                };
            };
        };
    };
    MetersController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateMeterDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MeterResponseDto"];
                };
            };
        };
    };
    MetersController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Meter ID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MeterResponseDto"];
                };
            };
        };
    };
    MetersController_update: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Meter ID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMeterDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MeterResponseDto"];
                };
            };
        };
    };
    MetersController_getBalance: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MeterBalanceResponseDto"];
                };
            };
        };
    };
    UsageEventsController_findAll: {
        parameters: {
            query?: {
                status?: "pending" | "processed" | "failed";
                code?: unknown;
                customer_id?: unknown;
                limit?: number;
                cursor?: string;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UsageEventListItemDto"][];
                };
            };
        };
    };
    UsageEventsController_ingest: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    /** @description Poll this URL for processing_status */
                    Location?: string;
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UsageEventResponseDto"];
                };
            };
        };
    };
    UsageEventsController_findOne: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Event ID */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UsageEventListItemDto"];
                };
            };
        };
    };
    UsageEventsController_createUsageSubscription: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateUsageSubscriptionDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["UsageSubscriptionResponseDto"];
                };
            };
        };
    };
    UsageBillingController_listPeriods: {
        parameters: {
            query?: {
                limit?: number;
                cursor?: string;
                subscription_id?: unknown;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UsageBillingController_getRevenue: {
        parameters: {
            query: {
                end_date: unknown;
                start_date: unknown;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UsageBillingController_checkEntitlement: {
        parameters: {
            query: {
                feature_key: unknown;
                customer_id: unknown;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UsageBillingController_createEntitlement: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    feature_key: string;
                    name: string;
                    description?: string;
                };
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ApiKeysController_list: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ApiKeysController_create: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateApiKeyDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    ApiKeysController_remove: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TeamController_list: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TeamController_listRoles: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TeamController_invite: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["InviteTeamMemberDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TeamController_revokeInvite: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RevokeTeamInviteDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TeamController_remove: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                memberId: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    TeamController_updateRole: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                memberId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateTeamMemberRoleDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SettingsController_getCheckout: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SettingsController_updateCheckout: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateCheckoutSettingsDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SettingsController_getStorefront: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    SettingsController_updateStorefront: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateStorefrontSettingsDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    listCompanyFormations: {
        parameters: {
            query?: {
                /** @description Page size from 1 to 100. Defaults to 20. */
                limit?: unknown;
                /** @description Opaque cursor from the previous list response next_cursor. */
                cursor?: unknown;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompanyFormationListResponseDto"];
                };
            };
            /** @description Validation failed, idempotency_key_required, idempotency_key_reused, invalid_transition, incomplete, checkout_blocked, variable_official_fee, payout_name_mismatch, or unknown_route. Body is { error: { code, message }, request_id }. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing or invalid API key. Body is { error: { code, message }, request_id }. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Create a company is not enabled for this organization and environment. code is forbidden. Body is { error: { code, message }, request_id }. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    createCompanyFormation: {
        parameters: {
            query?: never;
            header: {
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateCompanyFormationDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompanyFormationResponseDto"];
                };
            };
            /** @description Validation failed, idempotency_key_required, idempotency_key_reused, invalid_transition, incomplete, checkout_blocked, variable_official_fee, payout_name_mismatch, or unknown_route. Body is { error: { code, message }, request_id }. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing or invalid API key. Body is { error: { code, message }, request_id }. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Create a company is not enabled for this organization and environment. code is forbidden. Body is { error: { code, message }, request_id }. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    getCompanyFormationRequirements: {
        parameters: {
            query: {
                /** @description Legal form for that country, such as SARL or SUARL. */
                legal_form: unknown;
                /** @description ISO country code. BJ, TG, CI, or NG. */
                country: unknown;
            };
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompanyFormationRequirementsDto"];
                };
            };
            /** @description Validation failed, idempotency_key_required, idempotency_key_reused, invalid_transition, incomplete, checkout_blocked, variable_official_fee, payout_name_mismatch, or unknown_route. Body is { error: { code, message }, request_id }. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing or invalid API key. Body is { error: { code, message }, request_id }. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Create a company is not enabled for this organization and environment. code is forbidden. Body is { error: { code, message }, request_id }. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    getCompanyFormation: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompanyFormationResponseDto"];
                };
            };
            /** @description Validation failed, idempotency_key_required, idempotency_key_reused, invalid_transition, incomplete, checkout_blocked, variable_official_fee, payout_name_mismatch, or unknown_route. Body is { error: { code, message }, request_id }. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing or invalid API key. Body is { error: { code, message }, request_id }. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Create a company is not enabled for this organization and environment. code is forbidden. Body is { error: { code, message }, request_id }. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Company file not found. code is not_found. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    updateCompanyFormation: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: unknown;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateCompanyFormationDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompanyFormationResponseDto"];
                };
            };
            /** @description Validation failed, idempotency_key_required, idempotency_key_reused, invalid_transition, incomplete, checkout_blocked, variable_official_fee, payout_name_mismatch, or unknown_route. Body is { error: { code, message }, request_id }. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing or invalid API key. Body is { error: { code, message }, request_id }. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Create a company is not enabled for this organization and environment. code is forbidden. Body is { error: { code, message }, request_id }. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    createCompanyFormationCheckout: {
        parameters: {
            query?: never;
            header: {
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: unknown;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CheckoutCompanyFormationDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompanyFormationResponseDto"];
                };
            };
            /** @description Validation failed, idempotency_key_required, idempotency_key_reused, invalid_transition, incomplete, checkout_blocked, variable_official_fee, payout_name_mismatch, or unknown_route. Body is { error: { code, message }, request_id }. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing or invalid API key. Body is { error: { code, message }, request_id }. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Create a company is not enabled for this organization and environment. code is forbidden. Body is { error: { code, message }, request_id }. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    uploadCompanyFormationDocument: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: unknown;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UploadCompanyDocumentDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompanyFormationResponseDto"];
                };
            };
            /** @description Validation failed, idempotency_key_required, idempotency_key_reused, invalid_transition, incomplete, checkout_blocked, variable_official_fee, payout_name_mismatch, or unknown_route. Body is { error: { code, message }, request_id }. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing or invalid API key. Body is { error: { code, message }, request_id }. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Create a company is not enabled for this organization and environment. code is forbidden. Body is { error: { code, message }, request_id }. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    getCompanyFormationQuote: {
        parameters: {
            query?: never;
            header?: {
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                /** @description Company file reference (frm_…) or id. */
                id: unknown;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompanyFormationQuoteDto"];
                };
            };
            /** @description Validation failed, idempotency_key_required, idempotency_key_reused, invalid_transition, incomplete, checkout_blocked, variable_official_fee, payout_name_mismatch, or unknown_route. Body is { error: { code, message }, request_id }. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing or invalid API key. Body is { error: { code, message }, request_id }. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Create a company is not enabled for this organization and environment. code is forbidden. Body is { error: { code, message }, request_id }. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Company file not found. code is not_found. */
            404: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    submitCompanyFormation: {
        parameters: {
            query?: never;
            header: {
                /** @description Required unique key for this write. Replays return the original response. */
                "Idempotency-Key": string;
                /** @description Optional schema version pin. Echoes OpenAPI info.version (currently 1.2.0). Routes stay unversioned. */
                "Lomi-Version"?: string;
            };
            path: {
                id: unknown;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SubmitCompanyFormationDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CompanyFormationResponseDto"];
                };
            };
            /** @description Validation failed, idempotency_key_required, idempotency_key_reused, invalid_transition, incomplete, checkout_blocked, variable_official_fee, payout_name_mismatch, or unknown_route. Body is { error: { code, message }, request_id }. */
            400: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Missing or invalid API key. Body is { error: { code, message }, request_id }. */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            /** @description Create a company is not enabled for this organization and environment. code is forbidden. Body is { error: { code, message }, request_id }. */
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
}
