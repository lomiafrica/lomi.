/* @proprietary license */

/**
 * French guidance blocks for REST `.fr.mdx` pages (whenToUse, caveats, related).
 * Keeps EN/FR heading structure aligned for `pnpm docs:drift`.
 */
export type FrOperationGuidance = {
  summary?: string;
  body?: string;
  whenToUse?: string;
  caveats?: string;
  related?: string;
};

export const FR_OPERATION_COPY = {
  AccountsController_checkAvailableBalance: {
    whenToUse:
      'Appelez avant un retrait, un paiement bénéficiaire ou tout flux nécessitant un solde disponible garanti.',
    related:
      '[Soldes de compte](/api/balances/AccountsController_getBalance) · [Retraits](/api/payouts/PayoutsUnifiedController_create)',
  },
  ChargesController_incrementCardHold: {
    whenToUse:
      'Utilisez quand la caution doit couvrir un montant plus élevé avant le prélèvement, et que `can_increment` vaut vrai.',
    caveats:
      'Envoyez `Idempotency-Key`. `amount` est le nouveau total, pas l’augmentation. Il doit être supérieur au blocage actuel. Quand `can_increment` vaut faux, prélevez ou libérez.',
    related:
      '[Blocages carte](/build/accept/card-holds) · [Capturer un blocage carte](/api/charge/ChargesController_captureCardCharge)',
  },
  ChargesController_captureCardCharge: {
    whenToUse:
      'Utilisez après confirmation du blocage (`status` vaut `requires_capture`), quand vous connaissez le montant à conserver.',
    caveats:
      'Envoyez `Idempotency-Key`. Omettez `amount` pour prendre tout le blocage. Le montant prélevé doit respecter le minimum carte. Un seul prélèvement est possible.',
    related:
      '[Blocages carte](/build/accept/card-holds) · [Annuler un encaissement carte](/api/charge/ChargesController_cancelCardCharge)',
  },
  ChargesController_cancelCardCharge: {
    whenToUse: "Utilisez lorsque l'acheteur abandonne le paiement.",
    related:
      '[Créer un encaissement carte](/api/charge/ChargesController_createCardCharge)',
  },
  ChargesController_createCardCharge: {
    whenToUse:
      'Utilisez pour la saisie carte dans votre application lorsque vous gérez l’UI produit et la tokenisation.',
    caveats:
      'Ne journalisez ni n’exposez `client_secret` publiquement ; traitez-le comme une capacité courte durée pour le SDK client.',
    related:
      '[Créer une session checkout](/api/checkout-sessions/CheckoutSessionsController_create) si vous préférez l’encaissement hébergé.',
  },
  ChargesController_createSwitchCharge: {
    whenToUse:
      'Utilisez lorsque votre intégration est conforme PCI-DSS et soumet les informations de carte côté serveur, plutôt que de collecter les cartes via le checkout hébergé ou Payment Elements.',
    caveats:
      'La soumission des informations de carte brutes nécessite une intégration conforme PCI-DSS. Suivez `next_action` pour la 3DS et `retry_other_rail` en cas de refus du rail principal.',
    related:
      '[Créer un encaissement carte](/api/charge/ChargesController_createCardCharge) · [Encaissements directs](/build/accept/direct-charges)',
  },
  ChargesController_createWaveCharge: {
    whenToUse:
      'Utilisez pour un encaissement mobile money initié serveur lorsque vous n’utilisez **pas** une session checkout hébergée.',
    caveats:
      'Suivez les instructions du fournisseur dans la réponse ; l’UX dépend du rail (USSD, redirection app, etc.).',
    related:
      '[Mobile money](/build/mobile-money) · [Encaissements directs](/build/accept/direct-charges) · [Créer une session checkout](/api/checkout-sessions/CheckoutSessionsController_create) · [Transactions](/api/transactions/TransactionsController_findAll)',
  },
  ChargesController_getCardCharge: {
    whenToUse: 'Utilisez après confirmation client pour interroger le statut.',
    related:
      '[Créer un encaissement carte](/api/charge/ChargesController_createCardCharge)',
  },
  CheckoutSessionsController_create: {
    whenToUse:
      'Utilisez pour l’e-commerce, les factures ou tout flux où lomi. héberge l’encaissement et renvoie l’acheteur sur votre site.',
    caveats:
      'Préférez les sessions checkout aux encaissements ad hoc pour une expérience acheteur cohérente. Pour les produits pay_what_you_want, le montant doit respecter minimum_amount et maximum_amount du prix lié (unité × quantité).',
    related:
      '[Liens de paiement](/api/payment-links/PaymentLinksController_create) · [Récupérer une session checkout](/api/checkout-sessions/CheckoutSessionsController_findOne)',
  },
  CheckoutSessionsController_findAll: {
    whenToUse:
      'Utilisez pour la réconciliation, le support ou l’export des tentatives checkout récentes.',
    related:
      '[Récupérer une session checkout](/api/checkout-sessions/CheckoutSessionsController_findOne)',
  },
  CheckoutSessionsController_findOne: {
    whenToUse:
      'Interrogez ou affichez après redirection checkout, ou lors de notifications asynchrones indexées par ID de session.',
    related:
      '[Lister les transactions](/api/transactions/TransactionsController_findAll)',
  },
  CustomersController_create: {
    whenToUse:
      'Utilisez lorsque vous avez une identité client stable et souhaitez carte enregistrée, abonnements ou un historique de transactions propre.',
    related:
      '[Lister les clients](/api/customers/CustomersController_findAll) · [Mettre à jour un client](/api/customers/CustomersController_update)',
  },
  CustomersController_topBySpend: {
    whenToUse:
      'Utilisez pour savoir qui a le plus dépensé. Le volume est déjà converti dans la devise de l’organisation, y compris les paiements carte en EUR et USD.',
    related:
      '[Lister les transactions](/api/transactions/TransactionsController_findAll)',
  },
  CustomersController_findOne: {
    whenToUse:
      'Utilisez pour afficher un profil client ou valider un ID avant checkout ou abonnement.',
    related:
      '[Lister les clients](/api/customers/CustomersController_findAll) · [Transactions client](/api/customers/CustomersController_getTransactions)',
  },
  CustomersController_getTransactions: {
    whenToUse:
      'Utilisez pour l’historique d’achats d’un client dans le support ou le portail marchand.',
    related:
      '[Récupérer un client](/api/customers/CustomersController_findOne) · [Lister les transactions](/api/transactions/TransactionsController_findAll)',
  },
  CustomersController_remove: {
    whenToUse:
      'Utilisez pour retirer un client du répertoire lorsque la conformité ou le support l’exige.',
    caveats:
      'La suppression peut être soumise à des contraintes de données liées ; vérifiez les réponses d’erreur métier.',
    related:
      '[Récupérer un client](/api/customers/CustomersController_findOne) · [Lister les clients](/api/customers/CustomersController_findAll)',
  },
  CustomersController_block: {
    whenToUse:
      'Utilisez lorsque ce client ne doit plus payer. Inversez avec Débloquer. Tableau de bord : fiche client ou C’était de la fraude.',
    related:
      '[Débloquer un client](/api/customers/CustomersController_unblock) · [lomi. Radar](/build/money/radar)',
  },
  CustomersController_unblock: {
    whenToUse:
      'Utilisez après un blocage par erreur, ou lorsque vous acceptez à nouveau ce client.',
    related:
      '[Bloquer un client](/api/customers/CustomersController_block) · [lomi. Radar](/build/money/radar)',
  },
  DiscountCouponsController_create: {
    whenToUse:
      'Utilisez pour lancer des promotions ou des remises ciblées par segment.',
    related:
      '[Récupérer un coupon](/api/coupons/DiscountCouponsController_findOne)',
  },
  DiscountCouponsController_getPerformance: {
    whenToUse:
      'Utilisez dans les tableaux de bord marketing pour mesurer l’efficacité d’une campagne.',
    related:
      '[Récupérer un coupon](/api/coupons/DiscountCouponsController_findOne)',
  },
  PaymentLinksController_create: {
    whenToUse:
      'Utilisez pour factures, vente sociale ou pages de paiement légères sans checkout complet.',
    related:
      '[Lister les liens de paiement](/api/payment-links/PaymentLinksController_findAll) · [Sessions checkout](/api/checkout-sessions/CheckoutSessionsController_create)',
  },
  PaymentRequestsController_create: {
    whenToUse:
      'Utilisez pour des demandes « payez cette facture » ou POS où le payeur confirme sur son appareil.',
    related:
      '[Récupérer une demande de paiement](/api/payment-requests/PaymentRequestsController_findOne) · [Transactions](/api/transactions/TransactionsController_findAll)',
  },
  PayoutsUnifiedController_create: {
    whenToUse:
      'Utilisez pour les mouvements de trésorerie depuis votre solde lomi.',
    caveats:
      'Les retraits self exigent payout_method_id ; les bénéficiaires Wave exigent recipient.name et recipient.phone (pas payout_method_id). Les rails Wave renvoient 400 avec une clé test, clés live uniquement. MTN renvoie 400 tant que non pris en charge.',
    related:
      '[Lister les retraits](/api/payouts/PayoutsUnifiedController_findAll) · [Vérifier le solde disponible](/api/balances/AccountsController_checkAvailableBalance)',
  },
  PayoutsUnifiedController_findAll: {
    whenToUse: 'Utilisez pour la réconciliation et le support.',
    related:
      '[Récupérer un retrait](/api/payouts/PayoutsUnifiedController_findOne)',
  },
  PayoutsUnifiedController_findOne: {
    whenToUse: 'Utilisez après création ou depuis les webhooks.',
    related: '[Créer un retrait](/api/payouts/PayoutsUnifiedController_create)',
  },
  ProductsController_addPrice: {
    whenToUse:
      'Utilisez pour un nouveau marché ou une deuxième option de facturation sur le même produit.',
    related: '[Récupérer un produit](/api/products/ProductsController_findOne)',
  },
  ProductsController_create: {
    body: 'Crée un produit avec un ou plusieurs tarifs en une seule requête. Au moins un prix est requis. Le premier prix, ou celui avec `is_default`, est utilisé lorsque aucun prix n’est précisé au paiement. Pour un produit à l’usage, le montant du tarif est le prix du pack et `included_units` est le nombre d’unités que ce paiement achète.',
    whenToUse:
      'Utilisez lors de l’onboarding catalogue pour checkout, abonnements ou liens de paiement liés à des SKU.',
    related:
      '[Lister les produits](/api/products/ProductsController_findAll) · [Liens de paiement](/api/payment-links/PaymentLinksController_create)',
  },
  ProductsController_updatePricesBatch: {
    whenToUse:
      'Utilisez lors d’un import catalogue ou d’une revue de prix, sans créer de nouvelles lignes de prix.',
    related: '[Récupérer un produit](/api/products/ProductsController_findOne)',
  },
  ProductsController_setDefaultPrice: {
    whenToUse:
      'Utilisez après avoir ajouté plusieurs prix pour définir le repli checkout et liens.',
    related:
      '[Ajouter un prix produit](/api/products/ProductsController_addPrice)',
  },
  RefundsController_create: {
    whenToUse:
      'Pour annuler tout ou partie d’un paiement éligible déjà terminé (remboursement total ou partiel).',
    caveats:
      '**Carte :** le crédit client sur le réseau carte est finalisé séparément par nos équipes. **Wave partiel :** nécessite un numéro de téléphone client enregistré (paiement bénéficiaire). **MTN (live) :** le paiement d’origine doit avoir une référence prestataire (UUID RequestToPay, `provider_checkout_id`) ; lomi. appelle l’API Disbursement MTN et interroge le statut jusqu’à complétion. **MTN (test) :** uniquement comptable; pas d’appel API MTN. Les remboursements partiels MTN exigent aussi un téléphone client. Pour les paiements liés à un abonnement, utilisez `subscription_action` (optionnel) : `default`, `cancel`, `pause` ou `none`. Un remboursement partiel ne modifie l’abonnement que si le cumul atteint le montant total de la transaction.',
    related:
      '[Lister les remboursements](/api/refunds/RefundsController_findAll) · [Récupérer une transaction](/api/transactions/TransactionsController_findOne) · [Remboursements](/build/money/refunds)',
  },
  RefundsController_findAll: {
    whenToUse: 'Utilisez pour réconciliation, support et tableaux de bord.',
    related:
      '[Récupérer un remboursement](/api/refunds/RefundsController_findOne)',
  },
  RefundsController_findOne: {
    whenToUse:
      'Utilisez après création ou depuis des flux webhook pour confirmer les détails.',
    related: '[Créer un remboursement](/api/refunds/RefundsController_create)',
  },
  SettlementsController_createInstant: {
    whenToUse:
      'Utilisez après un retrait Wave ou SPI (rail) ou pour débloquer un solde carte retenu (avance) lorsque Nitro est activé pour l’organisation.',
    caveats:
      'Le rail exige `payout_id`. L’avance est live uniquement, exclut les transactions en litige et échoue si le plafond d’organisation est dépassé. Ce n’est ni un prêt ni une assurance.',
    related:
      '[Récupérer un règlement instantané](/api/settlements/SettlementsController_getInstant) · [Créer un retrait](/api/payouts/PayoutsUnifiedController_create)',
  },
  SettlementsController_getInstant: {
    whenToUse:
      'Utilisez après `POST /settlements/instant` ou depuis un webhook pour confirmer le statut, les frais et le montant net.',
    related:
      '[Demander un règlement instantané](/api/settlements/SettlementsController_createInstant) · [Lister les périodes de règlement](/api/settlements/SettlementsController_findAll)',
  },
  SubscriptionsController_cancel: {
    whenToUse:
      'Utilisez pour arrêter la facturation récurrente à la fin de période ou immédiatement selon votre flux.',
    related:
      '[Récupérer un abonnement](/api/subscriptions/SubscriptionsController_findOne) · [Abonnements](/build/billing/subscriptions)',
  },
  CustomersController_getSubscriptions: {
    whenToUse:
      'Utilisez pour afficher les abonnements actifs d’un client dans le support ou le portail.',
    related:
      '[Récupérer un client](/api/customers/CustomersController_findOne) · [Abonnements](/build/billing/subscriptions)',
  },
  TransactionsController_findAll: {
    whenToUse:
      'Utilisez pour réconciliation, exports et corrélation avec les webhooks de paiement.',
    related:
      '[Récupérer une transaction](/api/transactions/TransactionsController_findOne) · [Transactions](/build/money/transactions)',
  },
  WebhookDeliveryLogsController_findAll: {
    whenToUse:
      'Utilisez pour diagnostiquer les échecs de livraison webhook et les retries.',
    related:
      '[Lister les webhooks](/api/webhooks/WebhooksController_findAll) · [Webhooks](/build/reliability)',
  },
  WebhooksController_update: {
    whenToUse:
      'Utilisez pour changer l’URL de destination, les événements écoutés ou la rotation de secret.',
    caveats:
      'Après rotation du secret, mettez à jour la vérification de signature côté serveur avant de désactiver l’ancien secret.',
    related:
      '[Créer un webhook](/api/webhooks/WebhooksController_create) · [Webhooks](/build/reliability)',
  },
  TransfersController_create: {
    whenToUse:
      'Utilisez pour les paiements séparés de lomi. Network : encaissez d’abord sur votre propre compte, puis payez le membre plus tard (après livraison, en fin de journée ou par lot).',
    caveats:
      'Clé secrète Opérateur **sans** `Lomi-Account`. `Idempotency-Key` obligatoire. Le premier appel renvoie `requires_confirmation: true` et un `confirmation_token` ; renvoyez la même requête avec ce jeton pour exécuter. La destination doit être une adhésion active avec `transfer.receive` pour l’environnement de la clé. Les soldes bougent en XOF.',
    related:
      '[Lister les transferts](/api/transfers/TransfersController_findAll) · [Annuler un transfert](/api/transfers/TransfersController_reverse) · [Guide lomi. Network](/build/platform/network#transferts)',
  },
  TransfersController_findAll: {
    whenToUse:
      'Utilisez pour la réconciliation par `transfer_group` ou `destination`, ou pour construire un relevé par membre. Filtrez par `transfer_type` pour isoler les frais ou les annulations.',
    related:
      '[Récupérer un transfert](/api/transfers/TransfersController_findOne) · [Créer un transfert](/api/transfers/TransfersController_create)',
  },
  TransfersController_findOne: {
    whenToUse:
      'Utilisez après création ou depuis un webhook `NETWORK_TRANSFER_CREATED` pour confirmer que le transfert a bien crédité le solde du membre.',
    related:
      '[Lister les transferts](/api/transfers/TransfersController_findAll) · [Annuler un transfert](/api/transfers/TransfersController_reverse)',
  },
  TransfersController_reverse: {
    whenToUse:
      'Utilisez quand un transfert séparé était trop élevé ou qu’une commande a été annulée après avoir payé le membre. Les remboursements sur paiements destination ou séparés annulent les transferts automatiquement (`reverse_transfer`).',
    caveats:
      'Le membre doit avoir assez de solde disponible pour couvrir l’annulation. `Idempotency-Key` obligatoire. Même confirmation en deux étapes (`confirmation_token`) que la création. Émet `NETWORK_TRANSFER_REVERSED`.',
    related:
      '[Créer un transfert](/api/transfers/TransfersController_create) · [Créer un remboursement](/api/refunds/RefundsController_create) · [Guide lomi. Network](/build/platform/network#remboursements-et-responsabilité)',
  },
  NetworkAccountsController_createLoginLink: {
    whenToUse:
      'Utilisez quand un membre clique sur « Ouvrir le tableau de bord lomi. » dans votre produit et que vous voulez l’amener directement sur son solde, ses versements ou ses exigences en attente, sans connexion séparée.',
    caveats:
      'Clé secrète Opérateur **sans** `Lomi-Account`. Nécessite la capacité `account.login_link` pour l’environnement de la clé et une adhésion active. Le lien est à usage unique et expire après 5 minutes : créez-le côté serveur au moment du clic puis redirigez ; ne l’envoyez jamais par e-mail, ne le journalisez pas et ne l’intégrez pas dans une page publique.',
    related:
      '[Créer une session de compte](/api/network/NetworkAccountsController_createAccountSession) · [Guide lomi. Network](/build/platform/network#tableau-de-bord-membre-et-liens-de-connexion)',
  },
  NetworkAccountsController_createAccountSession: {
    whenToUse:
      'Utilisez pour afficher les surfaces membre dans vos propres pages plutôt que d’envoyer les membres sur le tableau de bord lomi. Créez une nouvelle session à chaque chargement de page.',
    caveats:
      'Clé secrète Opérateur **sans** `Lomi-Account`. Nécessite `account.read` pour l’environnement de la clé et `member_dashboard` réglé sur `full` ou `member_mode` sur votre profil opérateur. `components` est un objet indexé par composant (`payments`, `payouts`, `balance`, `onboarding`, `notification_banner`) avec un indicateur `enabled` ; les composants omis sont activés. Le `client_secret` (`nas_...`) expire après 60 minutes ; n’exposez jamais votre clé Opérateur au navigateur.',
    related:
      '[Créer un lien de connexion](/api/network/NetworkAccountsController_createLoginLink) · [Guide lomi. Network](/build/platform/network#composants-intégrés)',
  },
  MetersController_create: {
    summary: 'Créer un compteur',
    body: 'Créer un produit d’usage crée déjà un compteur. Les événements dépensent la somme de `quantity`. Utilisez cet endpoint quand ce produit a besoin d’un autre compteur. L’agrégation enregistrée ne change pas le solde.',
    whenToUse:
      'Après le produit d’usage, si vous avez besoin d’un second compteur. Un pack normal n’a pas besoin de cet appel.',
    related:
      '[Facturation à l’usage](/build/billing/usage-billing) · [Enregistrer un événement d’usage](/api/usage/UsageEventsController_ingest) · [Lister les compteurs](/api/meters/MetersController_findAll)',
  },
  MetersController_findOne: {
    summary: 'Lire un compteur',
    body: 'Renvoie un compteur par identifiant. Les événements dépensent la somme de `quantity`. L’agrégation enregistrée ne change pas le solde.',
    whenToUse:
      'Utilisez quand vous avez un identifiant de compteur et que vous voulez son nom, son produit ou son état actif.',
    related:
      '[Lister les compteurs](/api/meters/MetersController_findAll) · [Solde du compteur](/api/meters/MetersController_getBalance)',
  },
  MetersController_update: {
    summary: 'Mettre à jour un compteur',
    body: 'Active ou désactive un compteur. Le filtre et l’agrégation sont enregistrés et ne changent pas la dépense des unités.',
    whenToUse: 'Désactivez un compteur quand l’historique d’usage doit rester.',
    related: '[Lire un compteur](/api/meters/MetersController_findOne)',
  },
  MetersController_getBalance: {
    summary: 'Lire le solde d’un compteur',
    body: 'Renvoie les unités créditées, les unités consommées et les unités encore disponibles pour un client sur un compteur. balance est credited_units moins consumed_units.',
    whenToUse:
      'Utilisez pour afficher les unités restantes du pack, ou avant d’accepter plus d’usage.',
    related:
      '[Enregistrer un événement d’usage](/api/usage/UsageEventsController_ingest) · [Facturation à l’usage](/build/billing/usage-billing)',
  },
  UsageBillingController_listPeriods: {
    summary: 'Lister les périodes de facturation d’usage',
    body: 'Renvoie les périodes historiques d’un abonnement d’usage. Les packs sont encaissés au checkout et au rechargement.',
    whenToUse:
      'Utilisez pour lire un historique de périodes déjà enregistré. Les unités restantes et le pack suivant sont dans le guide de facturation à l’usage.',
    related:
      '[Solde du compteur](/api/meters/MetersController_getBalance) · [Facturation à l’usage](/build/billing/usage-billing)',
  },
  SubscriptionsController_getUsage: {
    summary: 'Lire l’usage d’un abonnement',
    body: 'Renvoie les unités créditées, les unités consommées et les unités encore disponibles sur un abonnement d’usage.',
    whenToUse:
      'Utilisez sur un écran d’usage client, ou pour voir ce qu’il reste du pack.',
    related:
      '[Solde du compteur](/api/meters/MetersController_getBalance) · [Enregistrer un événement d’usage](/api/usage/UsageEventsController_ingest) · [Facturation à l’usage](/build/billing/usage-billing)',
  },
  UsageBillingController_getRevenue: {
    summary: 'Métriques de revenu combinées',
    body: 'Renvoie le MRR, le revenu des packs d’usage et le revenu ponctuel sur une plage de dates.',
    whenToUse:
      'Utilisez pour un rapport financier qui combine le MRR des abonnements, le revenu des packs d’usage et les paiements ponctuels.',
    caveats: 'Exige les paramètres de requête `start_date` et `end_date`.',
    related:
      '[Métriques d’organisation](/api/organizations/OrganizationsController_getMetrics) · [Facturation à l’usage](/build/billing/usage-billing)',
  },
  NetworkOperatorController_getProfile: {
    summary: 'Lire le profil Network',
    whenToUse:
      'Utilisez au démarrage de votre agent ou backend pour savoir s’il faut configurer le Network, demander le live ou passer directement aux invitations.',
    caveats:
      'Clé secrète Opérateur **sans** `Lomi-Account`. `configured` vaut false tant que le Network n’est pas configuré.',
    related:
      '[Configurer le Network](/api/network/NetworkOperatorController_setupProfile) · [Demander le live](/api/network/NetworkOperatorController_requestLive)',
  },
  NetworkOperatorController_setupProfile: {
    summary: 'Configurer le Network',
    whenToUse:
      'Utilisez une fois, avant la première invitation, quand une plateforme se configure sans le tableau de bord.',
    caveats:
      '`acknowledge_responsibilities` doit valoir `true` : vous acceptez la responsabilité d’opérateur pour les membres, les frais et les pertes. Le Network démarre en test. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Modifier le profil Network](/api/network/NetworkOperatorController_updateProfile) · [Demander le live](/api/network/NetworkOperatorController_requestLive)',
  },
  NetworkOperatorController_updateProfile: {
    summary: 'Modifier le profil Network',
    whenToUse:
      'Utilisez quand la plateforme change ce que voient les membres ou qui paie les frais.',
    caveats:
      'Seuls les champs envoyés changent. 404 tant que le Network n’est pas configuré. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Lire le profil Network](/api/network/NetworkOperatorController_getProfile)',
  },
  NetworkOperatorController_requestLive: {
    summary: 'Demander le live',
    whenToUse:
      'Utilisez quand l’intégration de test fonctionne et que l’organisation est vérifiée.',
    caveats:
      'Exige un profil opérateur actif, les responsabilités acceptées et une organisation vérifiée ; sinon 400 avec `operator_not_active`, `responsibilities_not_acknowledged` ou `organization_not_verified`. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Lire le profil Network](/api/network/NetworkOperatorController_getProfile)',
  },
  NetworkOperatorController_listFeeRules: {
    summary: 'Lister les règles de frais',
    whenToUse:
      'Utilisez pour afficher ou vérifier ce que chaque membre paie à votre plateforme.',
    caveats:
      '`is_default` marque la règle appliquée aux membres sans règle propre. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Créer une règle de frais](/api/network/NetworkOperatorController_createFeeRule)',
  },
  NetworkOperatorController_createFeeRule: {
    summary: 'Créer une règle de frais',
    whenToUse:
      'Utilisez quand la plateforme fixe ou change sa commission. Envoyez `is_default: true` pour l’appliquer à tous les membres sans règle propre.',
    caveats:
      '`fixed` utilise `fixed_amount`, `percentage` utilise `percent_bps` (250 = 2,5 %), `blended` les deux. S’applique aux nouveaux paiements. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Règle de frais d’un membre](/api/network/NetworkOperatorController_setMemberFeeRule)',
  },
  NetworkOperatorController_updateFeeRule: {
    summary: 'Modifier une règle de frais',
    whenToUse:
      'Utilisez quand la plateforme change un prix sans créer de nouvelle règle.',
    caveats:
      'Seuls les champs envoyés changent. `status: archived` retire la règle. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Lister les règles de frais](/api/network/NetworkOperatorController_listFeeRules)',
  },
  NetworkOperatorController_setMemberFeeRule: {
    summary: 'Règle de frais d’un membre',
    whenToUse: 'Utilisez pour un tarif négocié avec un seul membre.',
    caveats:
      '`fee_rule_id: null` revient à la règle par défaut du Network. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Créer une règle de frais](/api/network/NetworkOperatorController_createFeeRule)',
  },
  NetworkAccountsController_createEnrollment: {
    summary: 'Créer une inscription',
    whenToUse:
      'Utilisez quand un vendeur ou créateur s’inscrit sur votre plateforme et doit pouvoir recevoir de l’argent.',
    caveats:
      'Avec seulement `email`, vous recevez une invitation hébergée. Avec `legal_name`, `country`, `terms_accepted_at` et `terms_version`, le compte membre est créé dans l’appel, avec un moyen de versement banque, SPI ou mobile money (Wave ou MTN MoMo). Un e-mail déjà client lomi. renvoie 409 `account_exists_requires_member_consent`. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Lister ou retrouver les inscriptions](/api/network/NetworkAccountsController_lookupEnrollment) · [Envoyer un document KYC](/api/network/NetworkAccountsController_uploadDocument)',
  },
  NetworkAccountsController_lookupEnrollment: {
    summary: 'Lister ou retrouver les inscriptions',
    whenToUse:
      'Utilisez pour suivre un membre de l’invitation jusqu’à l’activation, ou pour trouver les invitations ouvertes à annuler ou renvoyer.',
    caveats:
      'Avec `email` : dernière invitation pour cette adresse (404 si aucune). Sans `email` : liste paginée filtrable par `status`. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Annuler une inscription](/api/network/NetworkOperatorController_cancelEnrollment) · [Renvoyer une inscription](/api/network/NetworkOperatorController_sendEnrollment)',
  },
  NetworkOperatorController_cancelEnrollment: {
    summary: 'Annuler une inscription',
    whenToUse:
      'Utilisez quand une invitation est partie à la mauvaise personne ou que le vendeur a quitté votre plateforme.',
    caveats:
      'Seules les invitations `created` ou `opened` s’annulent ; sinon 400 `enrollment_not_cancellable`. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Lister ou retrouver les inscriptions](/api/network/NetworkAccountsController_lookupEnrollment)',
  },
  NetworkOperatorController_sendEnrollment: {
    summary: 'Renvoyer une inscription',
    whenToUse: 'Utilisez quand le membre n’a pas reçu l’e-mail.',
    caveats:
      'Invitations ouvertes et non expirées seulement. Limité à 5 par minute. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Créer une inscription](/api/network/NetworkAccountsController_createEnrollment)',
  },
  NetworkOperatorController_listAccounts: {
    summary: 'Lister les comptes membres',
    whenToUse:
      'Utilisez pour synchroniser vos vendeurs avec lomi. ou trouver ceux à qui il manque le KYC ou un moyen de versement.',
    caveats:
      'Filtrez par `status` ou `search`, paginez avec `next_cursor`. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Lire un compte membre](/api/network/NetworkOperatorController_retrieveAccount)',
  },
  NetworkOperatorController_retrieveAccount: {
    summary: 'Lire un compte membre',
    whenToUse:
      'Utilisez avant d’agir sur un membre, par exemple pour vérifier `membership_status` avant un transfert.',
    caveats:
      '404 si le compte n’est pas membre de votre Network. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Restreindre, suspendre ou résilier](/api/network/NetworkOperatorController_updateAccount)',
  },
  NetworkOperatorController_updateAccount: {
    summary: 'Restreindre, suspendre ou résilier',
    whenToUse:
      'Utilisez quand votre équipe risque ou support agit sur un vendeur.',
    caveats:
      '`restricted` bloque les nouveaux paiements, `suspended` bloque tout, `terminated` met fin à l’adhésion. Pour réactiver, appelez Activer le compte membre. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Activer le compte membre](/api/network/NetworkAccountsController_activate)',
  },
  NetworkAccountsController_activate: {
    summary: 'Activer le compte membre',
    whenToUse:
      'Utilisez quand le KYC est approuvé et que le membre peut recevoir de l’argent, ou pour réactiver un membre restreint.',
    caveats:
      'Refusé (400) tant que le KYC n’est pas `approved` ou `starter_business`, ou la vérification `verified` ou `starter`. Émet `NETWORK_MEMBERSHIP_ACTIVE`. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Lire le statut KYC](/api/network/NetworkAccountsController_getKyc)',
  },
  NetworkOperatorController_setCapability: {
    summary: 'Capacité d’un membre',
    whenToUse:
      'Utilisez quand un membre doit commencer ou arrêter une action via votre plateforme, par exemple encaisser en son nom.',
    caveats:
      'S’applique à l’environnement de la clé (test ou live). Clé inconnue : 400. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Lire un compte membre](/api/network/NetworkOperatorController_retrieveAccount)',
  },
  NetworkAccountsController_uploadDocument: {
    summary: 'Envoyer un document KYC',
    whenToUse:
      'Utilisez quand votre plateforme a déjà collecté les documents du vendeur et créé le compte avec Créer une inscription.',
    caveats:
      'Seuls les comptes créés par votre inscription acceptent les envois de l’opérateur ; sinon 403 `kyc_not_owned_by_operator`. Fichier en base64 (PDF, JPEG, PNG, HEIC, 10 Mo max). N’approuve pas le KYC. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Lire le statut KYC](/api/network/NetworkAccountsController_getKyc)',
  },
  NetworkAccountsController_getKyc: {
    summary: 'Lire le statut KYC',
    whenToUse:
      'Utilisez pour savoir ce que le membre doit encore fournir avant activation.',
    caveats:
      '`activation_block` donne la raison d’un refus d’activation. Abonnez-vous à `NETWORK_MEMBER_KYC_UPDATED` plutôt que d’interroger. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Envoyer un document KYC](/api/network/NetworkAccountsController_uploadDocument) · [Activer le compte membre](/api/network/NetworkAccountsController_activate)',
  },
  NetworkOperatorController_listMemberPayoutMethods: {
    summary: 'Moyens de versement d’un membre',
    whenToUse:
      'Utilisez pour vérifier où un membre sera payé avant un versement.',
    caveats:
      'Comptes créés par votre inscription seulement ; sinon 403 `kyc_not_owned_by_operator`. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Ajouter un moyen de versement membre](/api/network/NetworkOperatorController_createMemberPayoutMethod)',
  },
  NetworkOperatorController_createMemberPayoutMethod: {
    summary: 'Ajouter un moyen de versement membre',
    whenToUse:
      'Utilisez quand le membre donne à votre plateforme un nouveau compte où être payé.',
    caveats:
      'Mobile money : `mobile_provider` `wave` ou `mtn` (MTN MoMo en live seulement). Comptes créés par votre inscription seulement. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Moyens de versement d’un membre](/api/network/NetworkOperatorController_listMemberPayoutMethods)',
  },
  NetworkOperatorController_deleteMemberPayoutMethod: {
    summary: 'Supprimer un moyen de versement membre',
    whenToUse:
      'Utilisez quand le membre ferme le compte ou le portefeuille utilisé.',
    caveats:
      'Un moyen déjà utilisé par des versements renvoie 409. Clé secrète Opérateur **sans** `Lomi-Account`.',
    related:
      '[Ajouter un moyen de versement membre](/api/network/NetworkOperatorController_createMemberPayoutMethod)',
  },
  PayoutMethodsController_retrieve: {
    summary: 'Lire un moyen de versement',
    whenToUse: 'Utilisez pour afficher la destination avant un versement.',
    related:
      '[Lister les moyens de versement](/api/payout-methods/PayoutMethodsController_list)',
  },
  PayoutMethodsController_update: {
    summary: 'Modifier un moyen de versement',
    whenToUse:
      'Utilisez pour corriger le nom du titulaire ou changer la destination par défaut.',
    caveats:
      'Le numéro ne change pas : ajoutez un nouveau moyen puis supprimez l’ancien. Un compte bancaire en vérification ne peut pas être par défaut.',
    related:
      '[Moyen de versement par défaut](/api/payout-methods/PayoutMethodsController_setDefault)',
  },
  PayoutMethodsController_setDefault: {
    summary: 'Moyen de versement par défaut',
    whenToUse:
      'Utilisez quand le marchand passe de Wave à MTN MoMo ou à la banque.',
    caveats: 'Un compte bancaire en vérification ne peut pas être par défaut.',
    related:
      '[Lister les moyens de versement](/api/payout-methods/PayoutMethodsController_list)',
  },
  PayoutMethodsController_remove: {
    summary: 'Supprimer un moyen de versement',
    whenToUse: 'Utilisez quand le marchand ferme un compte ou un portefeuille.',
    caveats:
      'Un moyen déjà utilisé par des versements renvoie 409 ; supprimez-le depuis le tableau de bord.',
    related:
      '[Ajouter un moyen de versement](/api/payout-methods/PayoutMethodsController_create)',
  },
  SettingsController_getCustomerPortal: {
    whenToUse:
      'Utilisez avant de créer des sessions de portail, ou quand votre agent explique au client ce que le portail permet.',
    related:
      '[Mettre à jour le portail client](/api/settings/SettingsController_updateCustomerPortal)',
  },
  SettingsController_updateCustomerPortal: {
    whenToUse:
      'Utilisez quand le marchand choisit ce que les clients peuvent changer eux-mêmes, ou ajoute une URL de retour.',
    caveats:
      '`return_url_allowlist` accepte des URLs https ; une liste vide l’efface. `portal_session_ttl_seconds` va de 300 à 2592000 et `verification_max_attempts` de 1 à 25.',
    related:
      '[Lire le portail client](/api/settings/SettingsController_getCustomerPortal)',
  },
  getFounderCapitalDeposit: {
    summary: 'Obtenir les instructions de dépôt du capital social',
    body: 'Retourne les instructions de virement du capital social pour le dossier, avec le statut DNSV et le montant restant à verser.',
    whenToUse:
      'À utiliser quand le dossier arrive à l’étape du dépôt de capital et que le fondateur a besoin du compte bénéficiaire et du montant exact.',
    caveats:
      'Les instructions sont émises par l’équipe selon le pays du dossier. Tant qu’elles n’existent pas, le bloc de dépôt est absent plutôt que rempli de montants vides.',
    related:
      '[Déclarer le virement](/api/company-formations/submitFounderCapitalTransfer) · [Obtenir un dossier](/api/company-formations/getCompanyFormation)',
  },
  submitFounderCapitalTransfer: {
    summary: 'Déclarer le virement du capital social',
    body: 'Enregistre la preuve du virement du capital social (avis de virement) sur le dossier et marque le capital comme versé.',
    whenToUse:
      'À utiliser une fois le virement effectué et l’avis de la banque en main.',
    caveats:
      'Envoyez `document_id` après le téléversement de la preuve, ou `filename` avec `mime` et `sha256` pour un nouveau fichier. L’équipe confirme ensuite le crédit sur le relevé bancaire.',
    related:
      '[Instructions de dépôt](/api/company-formations/getFounderCapitalDeposit) · [Téléverser un document](/api/company-formations/uploadCompanyFormationDocument)',
  },
  listFounderCaseMessages: {
    summary: 'Lister les messages du dossier',
    body: 'Retourne la conversation du dossier : questions de l’équipe, réponses du fondateur et pièces jointes de chaque message.',
    whenToUse:
      'À utiliser pour afficher l’historique du dossier, ou pour vérifier ce que l’équipe a demandé avant de répondre.',
    related:
      '[Répondre dans le dossier](/api/company-formations/postFounderCaseMessage) · [Obtenir un dossier](/api/company-formations/getCompanyFormation)',
  },
  postFounderCaseMessage: {
    summary: 'Répondre dans le dossier',
    body: 'Publie un message dans la conversation du dossier, avec des pièces jointes si besoin.',
    whenToUse:
      'À utiliser pour répondre à une question de l’équipe, ou envoyer un document qui appartient à l’échange.',
    caveats:
      'Une réponse ne change pas le statut du dossier. Les documents qui doivent figurer sur le dossier passent par la route de téléversement.',
    related:
      '[Lister les messages](/api/company-formations/listFounderCaseMessages) · [Téléverser un document](/api/company-formations/uploadCompanyFormationDocument)',
  },
  listFounderStatutoryAdjustments: {
    summary: 'Lister les ajustements de frais statutaires',
    body: 'Liste les devis d’ajustement de frais statutaires ouverts sur le dossier, avec le montant et le motif de chacun.',
    whenToUse:
      'À utiliser pour montrer les frais statutaires supplémentaires d’un dossier avant que le fondateur en accepte un.',
    related:
      '[Accepter un ajustement](/api/company-formations/acceptFounderStatutoryAdjustment) · [Obtenir un devis](/api/company-formations/getCompanyFormationQuote)',
  },
  acceptFounderStatutoryAdjustment: {
    summary: 'Accepter un ajustement de frais statutaires',
    body: 'Accepte un devis d’ajustement de frais statutaires pour qu’il s’applique au dossier.',
    whenToUse:
      'À utiliser quand le fondateur accepte le montant proposé et que le dossier peut continuer.',
    caveats:
      'Passez l’`adjustmentId` reçu de la liste. Un devis non accepté ne change pas le solde du dossier.',
    related:
      '[Lister les ajustements](/api/company-formations/listFounderStatutoryAdjustments) · [Demander un devis](/api/company-formations/getCompanyFormationQuote)',
  },
};
