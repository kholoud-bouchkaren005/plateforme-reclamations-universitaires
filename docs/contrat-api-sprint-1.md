Contrat d’API REST Backend / Frontend — Sprint 1
 
Plateforme de gestion des réclamations universitaires · Django REST Framework ↔ React + TypeScript
 
| **Statut du document** | **PROPOSITION — À VALIDER. Ce contrat n’est pas adopté.** |
| --- | --- |
| **Version** | 0.1 du 23/12/2026 |
| **Ticket** | SCRUM-74 (S1-T06 · Figer le contrat d’API du Sprint 1), responsable : Kholoud |
| **Validation attendue** | Aimad (Backend) et Souad (Frontend) |
| **Sprint** | Sprint 1 – Dev socle étudiant, du 23/12/2026 au 01/01/2027 (US-01, US-02, US-06, US-07) |
 
# 1. À lire en premier
 
Les points suivants changent le code des deux côtés. Ils sont à trancher avant de développer ; le détail est en section 9.
 
| **Réf.** | **Sujet** | **Proposition retenue dans ce document** |
| --- | --- | --- |
| V-01 | La route d’inscription n’existe pas dans l’architecture. | Proposé : POST /api/v1/auth/register/ |
| V-02 | Le paramètre du filtre par statut (US-07) n’est pas défini. | Proposé : ?statut= |
| V-03 | Catégories et lieux : liste paginée ou tableau simple ? L’architecture se contredit. | Proposé : tableau simple, sans pagination |
| V-04 | Le format des lieux (réponses et libellé) n’est pas défini. | Proposé : {id, batiment, salle} et libellé texte |
| V-05 | Plusieurs images dans un même envoi : DRF n’en garde qu’une sans erreur. | Proposé : contrôle explicite et 400 |
 
## 1.1 Légende des statuts
 
| **Statut** | **Signification** |
| --- | --- |
| Confirmé (A §x) | Écrit dans l’Architecture technique, section x. |
| Confirmé (Jira) | Écrit dans un ticket Jira (User Story ou sous-tâche). |
| Proposé | Non défini par les documents. Proposition à accepter ou corriger. |
 
**« Confirmé » veut dire documenté, pas implémenté.** Aucune route n’a été testée. Dans Jira, l’initialisation du Backend (SCRUM-70) est « À faire » : toutes les routes sont à implémenter ou à vérifier.
 
# 2. Sources et périmètre
 
| **Source** | **Utilisation** |
| --- | --- |
| Architecture technique, version finale 2.0 du 22/12/2026 (« A ») | Conventions, authentification, routes, code de référence. |
| Jira, projet SCRUM (consulté le 23/12/2026) | Textes de US-06 et US-07 (US-01 et US-02 : titres seuls), sous-tâches S1-T06 à S1-T22 et leurs validations. |
| Cahier des charges v5.2 | **Non fourni.** Connu seulement par les références de l’Architecture (BF, RG). Les critères d’acceptation (CA) officiels n’ont pas été lus : ils sont reconstitués à partir des validations des sous-tâches. |
 
## 2.1 Inclus
 
Inscription, connexion, déconnexion, utilisateur connecté, catégories et lieux, dépôt avec image facultative, image protégée, liste avec filtre par statut, détail minimal (S1-T17, rattaché à US-06).
 
## 2.2 Exclu
 
- US-08 complète (historique, motif de rejet et commentaire à l’écran) : reste au backlog.
 
- Modification et suppression (US-09), profil (US-05), notifications (US-10 à US-12), traitement par le Responsable, détection et regroupement (US-21 et suivantes), statistiques, administration (US-30).
 
- L’affectation au service par défaut de la catégorie est faite côté serveur au dépôt (S1-T14), mais US-13 reste au backlog.
 
- GET /api/v1/health/ existe (A §6.2) mais sert à Docker : hors contrat Frontend.
 
# 3. Conventions générales
 
| **Sujet** | **Règle** | **Statut** |
| --- | --- | --- |
| Préfixe | /api/v1/, barre oblique finale obligatoire. Appels en chemin relatif via le proxy Vite (http://localhost:5173). | Confirmé (A §6.2, 6.3) |
| Format | JSON UTF-8. multipart/form-data uniquement pour le dépôt avec image. | Confirmé (A §6.2) |
| Noms | Champs en français, sans accents (prenom, categorie, cree_le). password pour le mot de passe. | Confirmé (A §4) |
| Dates | ISO 8601 avec fuseau (Africa/Casablanca), ex. 2026-12-23T23:11:00+00:00. Le Frontend ne suppose pas un décalage fixe. | Confirmé (réglage A §6.3) ; rendu à vérifier |
| Statuts | nouvelle, en_cours, resolue, rejetee | Confirmé (A §4.10) |
| Priorités | basse, normale, haute (défaut : normale) | Confirmé (A §4.10) |
| Rôles | etudiant, responsable, administrateur | Confirmé (A §4.6) |
| Pagination | {count, next, previous, results}, 20 éléments, ?page= | Confirmé (A §6.2) |
 
# 4. Session, cookies et CSRF
 
| **Cookie** | **Lisible en JS** | **Rôle et réglages (A §6.3)** |
| --- | --- | --- |
| reclamations_sessionid | Non | Session Django. HttpOnly, SameSite=Lax, durée 8 h, Secure=False en local. |
| reclamations_csrftoken | Oui | À recopier dans l’en-tête X-CSRFToken. SameSite=Lax, Secure=False en local. |
 
## 4.1 Règles pour le Frontend
 
- Au démarrage : GET /api/v1/auth/me/.
 
- Avant une écriture sans cookie CSRF : GET /api/v1/auth/csrf/.
 
- Envoyer X-CSRFToken sur toute écriture (inscription, connexion, déconnexion, dépôt) et credentials: "same-origin".
 
- La connexion change la session **et** le jeton : relire le cookie avant chaque écriture, ne jamais le mémoriser.
 
- Sur 403 dont detail commence par CSRF : redemander le cookie et rejouer **une seule fois**.
 
- Aucun JWT ni jeton dans localStorage. Aucun CORS.
 
- Utiliser api() de src/api/client.ts (A §5.5). Avec FormData, ne pas fixer Content-Type.
 
- Session expirée : les routes protégées répondent 403 (pas 401). Rappeler /auth/me/ ; si utilisateur vaut null, rediriger vers la connexion.
 
## 4.2 Permissions
 
Côté serveur, à trois niveaux (A §4.6) : rôle, périmètre visibles_pour(user), service. Une réclamation d’un autre étudiant répond 404, jamais 403. L’auteur vient toujours de request.user, jamais du corps de la requête (RG01). Les gardes React sont un confort, pas une protection.
 
# 5. Format des erreurs
 
// Erreur générale
 
{ "detail": "Identifiants invalides." }
 
// Erreurs de validation, champ par champ
 
{ "titre": ["Ce champ est obligatoire."],
 
  "description": ["Assurez-vous que ce champ comporte au moins 20 caractères."] }
 
// Erreur non liée à un champ (format DRF standard)
 
{ "non_field_errors": ["..."] }
 
| **Code** | **Sens** |
| --- | --- |
| 200 | Succès. |
| 201 | Ressource créée. |
| 204 | Succès sans contenu. |
| 400 | Données invalides ou identifiants refusés. |
| 403 | Non connecté, rôle interdit ou CSRF refusé. |
| 404 | Ressource absente ou hors périmètre ; numéro de page invalide. |
| 429 | Plus de 10 tentatives de connexion par minute. |
| 500 | Erreur inattendue. Le corps n’est pas garanti en JSON : afficher un message générique. |
 
**Messages.** Sont écrits dans l’Architecture : « Identifiants invalides. », « CSRF Failed: … », « Informations d’authentification non fournies. » et les trois messages d’image (§8.6). Les autres messages de ce document sont **indicatifs** (messages standards Django/DRF en fr-fr, à vérifier au premier lancement). Le Frontend affiche le message reçu et ne teste jamais son texte, sauf le préfixe CSRF.
 
# 6. Vue d’ensemble
 
| **N°** | **Méthode et chemin (****/api/v1****)** | **US** | **Accès** | **Statut de la route** |
| --- | --- | --- | --- | --- |
| 1 | GET /auth/csrf/ | 01, 02 | Public | Confirmé (A §6.2) |
| 2 | POST /auth/register/ | 01 | Public | Proposé (besoin : Jira S1-T07) |
| 3 | POST /auth/login/ | 02 | Public | Confirmé (A §6.2) |
| 4 | POST /auth/logout/ | 02 | Connecté | Confirmé (A §6.2) |
| 5 | GET /auth/me/ | 02 | Public | Confirmé (A §6.2) |
| 6 | GET /categories/ | 06 | Connecté | Confirmé (A §6.2) |
| 7 | GET /lieux/ | 06 | Connecté | Confirmé (A §6.2) |
| 8 | POST /reclamations/ | 06 | Étudiant | Confirmé (A §6.2, 4.11) |
| 9 | GET /reclamations/{id}/image/ | 06 | Étudiant auteur | Confirmé (A §4.8) |
| 10 | GET /reclamations/ | 07 | Étudiant | Confirmé (A §6.2) ; filtre proposé |
| 11 | GET /reclamations/{id}/ | 06 (CA1) | Étudiant auteur | Confirmé (A §6.2 ; S1-T17) |
 
Sur les routes 8 à 11, l’Architecture autorise aussi le Responsable en lecture (8 exclu). Ce parcours est hors Sprint et n’est pas décrit ici (V-11).
 
# 7. Objet Utilisateur et authentification
 
Forme commune aux routes 2, 3 et 5 (déduite des mocks MSW, A §5.9 ; sérialiseur à vérifier). Le mot de passe n’est jamais renvoyé.
 
{ "utilisateur": {
 
    "id": 1, "email": "etudiant@exemple.ma",
 
    "nom": "Test", "prenom": "Salma",
 
    "role": "etudiant", "service": null } }
 
## 7.1 Obtenir le jeton CSRF
 
| **Requête** | GET /api/v1/auth/csrf/ — aucun paramètre |
| --- | --- |
| **US** | US-01, US-02 (sécurité des écritures) |
| **Authentification** | Aucune. Pas de CSRF. |
| **Effet** | Dépose le cookie reclamations_csrftoken. |
 
| **Code** | **Cas** | **Corps de réponse** |
| --- | --- | --- |
| 204 | Succès | Vide |
 
## 7.2 Inscription étudiant
 
| **Requête** | POST /api/v1/auth/register/ (**Proposé**, V-01) |
| --- | --- |
| **US / tâches** | US-01 ; S1-T07, T08, T09 |
| **Authentification** | Publique |
| **CSRF** | Obligatoire. La vue doit porter csrf_protect, car DRF ne vérifie pas le CSRF d’un anonyme (même règle que la connexion, A §6.3). |
| **Session** | **Aucune session ouverte** : redirection vers la connexion (S1-T08). |
 
| **Champ** | **Type** | **Requis** | **Règles / messages** |
| --- | --- | --- | --- |
| nom | string | Oui | 100 caractères max. |
| prenom | string | Oui | 100 caractères max. |
| email | string | Oui | Adresse valide, unique, tous domaines acceptés. Doublon (Proposé) : « Un compte existe déjà avec cette adresse e-mail. » |
| password | string | Oui | validate_password : 8 caractères min. (défaut Django), pas trop commun, pas entièrement numérique, pas trop proche des données du compte. Haché côté serveur. |
 
Le rôle est imposé à etudiant par le serveur. Un champ role ou service envoyé est ignoré. Django n’applique pas les validateurs de mot de passe automatiquement : le sérialiseur doit appeler validate_password.
 
POST /api/v1/auth/register/
 
{ "nom": "Test", "prenom": "Salma",
 
  "email": "salma@exemple.ma", "password": "Motdepasse!2026" }
 
| **Code** | **Cas** | **Corps de réponse** |
| --- | --- | --- |
| 201 | Compte créé | Objet { "utilisateur": {...} } (Proposé, V-06) |
| 400 | Champ absent ou invalide, e-mail utilisé, mot de passe refusé | { "email": ["..."], "password": ["..."] } ; aucun compte créé |
| 403 | CSRF absent ou invalide | { "detail": "CSRF Failed: ..." } |
 
## 7.3 Connexion
 
| **Requête** | POST /api/v1/auth/login/ |
| --- | --- |
| **US / tâches** | US-02 ; S1-T10, T11, T12 |
| **Authentification** | Publique, limitée à 10 tentatives par minute |
| **CSRF** | Obligatoire |
| **Session** | Crée le cookie de session ; régénère la clé de session et le jeton CSRF. |
 
| **Champ** | **Type** | **Requis** | **Règles / messages** |
| --- | --- | --- | --- |
| email | string | Oui | Adresse e-mail. |
| password | string | Oui | — |
 
| **Code** | **Cas** | **Corps de réponse** |
| --- | --- | --- |
| 200 | Connecté | { "utilisateur": {...} } |
| 400 | Compte inconnu, mot de passe erroné ou compte désactivé (même réponse) | { "detail": "Identifiants invalides." } |
| 400 | Champ absent ou mal formé | { "email": ["..."] } |
| 403 | CSRF absent ou invalide | { "detail": "CSRF Failed: ..." } |
| 429 | Limite dépassée | { "detail": "..." } |
 
Redirection selon utilisateur.role (S1-T11). Les espaces Responsable et Administrateur sont des pages d’accueil minimales, sans fonctionnalité.
 
## 7.4 Déconnexion
 
| **Requête** | POST /api/v1/auth/logout/ — corps vide |
| --- | --- |
| **US** | US-02 |
| **Authentification** | Session requise, tous rôles |
| **CSRF** | Obligatoire |
| **Session** | Détruite. Toute page protégée renvoie ensuite à la connexion. |
 
| **Code** | **Cas** | **Corps de réponse** |
| --- | --- | --- |
| 204 | Déconnecté | Vide |
| 403 | Non connecté | { "detail": "Informations d’authentification non fournies." } |
| 403 | CSRF invalide | { "detail": "CSRF Failed: ..." } |
 
## 7.5 Utilisateur connecté
 
| **Requête** | GET /api/v1/auth/me/ |
| --- | --- |
| **US** | US-02 |
| **Authentification** | Publique. Pas de CSRF. |
 
| **Code** | **Cas** | **Corps de réponse** |
| --- | --- | --- |
| 200 | Connecté | { "utilisateur": {...} } |
| 200 | Anonyme ou session expirée | { "utilisateur": null } |
 
# 8. Référentiels et réclamations
 
## 8.1 Catégories et lieux
 
| **Requêtes** | GET /api/v1/categories/ et GET /api/v1/lieux/ |
| --- | --- |
| **US / tâches** | US-06 ; S1-T13, T16 |
| **Authentification** | Session requise (tout utilisateur connecté). Pas de CSRF. |
| **Règle** | Éléments **actifs uniquement** (RG02). Aucun paramètre. |
 
**Proposé (V-03, V-04)** : tableau simple. L’Architecture prévoit une pagination globale de 20 (§6.2), mais son scénario de bout en bout lit categories[0].id comme un tableau (§12.10). Pour une liste déroulante, le tableau évite de perdre des choix. Côté Django : pagination_class = None.
 
// GET /api/v1/categories/
 
[ { "id": 1, "nom": "Wi-Fi" } ]
 
// GET /api/v1/lieux/
 
[ { "id": 3, "batiment": "Bâtiment A", "salle": "A12" } ]
 
| **Code** | **Cas** | **Corps de réponse** |
| --- | --- | --- |
| 200 | Succès (tableau vide possible) | Tableau ci-dessus |
| 403 | Non connecté | { "detail": "..." } |
 
S1-T13 prévoit un « lieu générique » : la valeur de salle pour ce lieu reste à définir (V-04).
 
## 8.2 Déposer une réclamation
 
| **Requête** | POST /api/v1/reclamations/ |
| --- | --- |
| **US / tâches** | US-06 (CA1 à CA4) ; S1-T14, T15, T16, T18 |
| **Authentification** | Session, rôle etudiant uniquement |
| **CSRF** | Obligatoire |
| **Content-Type** | multipart/form-data (avec ou sans image). application/json accepté sans image. |
 
| **Champ** | **Type** | **Requis** | **Règles / messages** |
| --- | --- | --- | --- |
| titre | string | Oui | 1 à 100 caractères. |
| description | string | Oui | 20 caractères minimum (espaces de début et de fin retirés). Pas de maximum défini (V-09). |
| categorie | integer (id) | Oui | Catégorie existante et active. |
| lieu | integer (id) | Oui | Lieu existant et actif. |
| image | fichier | Non | Un seul, .jpg, .jpeg ou .png, 2 Mo (2 097 152 octets) max., contenu réel JPEG ou PNG. Ne pas envoyer le champ s’il n’y a pas d’image. |
 
Fixés par le serveur, ignorés s’ils sont envoyés : reference (REC-AAAA-NNNN), statut = nouvelle, priorite = normale, etudiant, service (service par défaut de la catégorie), cree_le.
 
const corps = new FormData();
 
corps.append('titre', titre);
 
corps.append('description', description);
 
corps.append('categorie', String(categorieId));
 
corps.append('lieu', String(lieuId));
 
if (image) corps.append('image', image);
 
const reclamation = await api<ReclamationDetail>('/api/v1/reclamations/', {
 
  method: 'POST', body: corps,
 
});
 
Réponse 201 : objet **ReclamationDetail** (§8.5). Le Frontend redirige vers le détail avec id (US-06 CA1) et bloque le double envoi (S1-T16) : l’API ne déduplique pas.
 
| **Code** | **Cas** | **Corps de réponse** |
| --- | --- | --- |
| 201 | Créée | ReclamationDetail |
| 400 | Validation refusée ; **rien n’est créé** | Erreurs par champ |
| 403 | Non connecté, rôle non Étudiant ou CSRF invalide | { "detail": "..." } |
| 500 | Référence unique impossible après 3 essais (très rare) | Non garanti |
 
Messages indicatifs : « Ce champ est obligatoire. » ; « Assurez-vous que ce champ comporte au plus 100 caractères. » ; « Assurez-vous que ce champ comporte au moins 20 caractères. » ; « Clé primaire « 99 » non valide - l’objet n’existe pas. » (id inconnu ou inactif).
 
**Note Backend (sans effet sur le contrat)** : le service de référence (A §4.10) appelle aussi les notifications et la détection, qui sont hors Sprint selon S1-T14. Ne pas les activer.
 
## 8.3 Consulter la liste de mes réclamations
 
| **Requête** | GET /api/v1/reclamations/ |
| --- | --- |
| **US / tâches** | US-07 (CA1 à CA3) ; S1-T19, T20, T21 |
| **Authentification** | Session, rôle etudiant. Pas de CSRF. |
| **Périmètre** | Ses réclamations non supprimées uniquement (RG16). Tri : plus récentes d’abord. |
 
| **Paramètre** | **Description** | **Statut** |
| --- | --- | --- |
| page | Entier, défaut 1 | Confirmé (A §6.2) |
| statut | Une valeur : nouvelle, en_cours, resolue, rejetee. Absent : toutes. | Proposé (nom) ; filtre exigé par US-07 |
| search | Référence ou titre. Non requis par US-07 : pas d’interface. | Confirmé (A §4.11) |
| ordering | cree_le, statut, préfixe -. Non requis : pas d’interface. | Confirmé (A §4.11) |
 
GET /api/v1/reclamations/?statut=nouvelle&page=1
 
{ "count": 1, "next": null, "previous": null,
 
  "results": [ {
 
    "id": 12, "reference": "REC-2026-0012",
 
    "titre": "Wi-Fi coupé", "statut": "nouvelle", "priorite": "normale",
 
    "categorie": "Wi-Fi", "lieu": "Bâtiment A - A12",
 
    "cree_le": "2026-12-23T23:11:00+00:00" } ] }
 
categorie et lieu sont des **libellés texte** en lecture (A §4.11), et des identifiants en écriture. next et previous sont des URL ou null. L’écran affiche référence, titre, statut et un lien vers le détail, ou un message si results est vide (CA3).
 
| **Code** | **Cas** | **Corps de réponse** |
| --- | --- | --- |
| 200 | Succès, liste vide comprise | Objet paginé |
| 400 | statut inconnu (Proposé, V-02) | { "statut": ["..."] } |
| 403 | Non connecté ou rôle interdit | { "detail": "..." } |
| 404 | Page inexistante | { "detail": "..." } |
 
**À implémenter** : le code de référence ne filtre pas par statut. L’ajouter dans get_queryset() après visibles_pour(user) et le documenter avec extend_schema.
 
## 8.4 Consulter le détail
 
| **Requête** | GET /api/v1/reclamations/{id}/ — id : entier (pas la référence) |
| --- | --- |
| **US / tâches** | US-06 CA1 ; S1-T17 (détail minimal). US-08 reste hors Sprint. |
| **Authentification** | Session, Étudiant auteur. Pas de CSRF. |
 
| **Code** | **Cas** | **Corps de réponse** |
| --- | --- | --- |
| 200 | Succès | ReclamationDetail |
| 403 | Non connecté ou rôle interdit | { "detail": "..." } |
| 404 | Inexistante, supprimée ou d’un autre étudiant | { "detail": "..." } |
 
## 8.5 Objet ReclamationDetail
 
{ "id": 12, "reference": "REC-2026-0012", "titre": "Wi-Fi coupé",
 
  "statut": "nouvelle", "priorite": "normale",
 
  "categorie": "Wi-Fi", "lieu": "Bâtiment A - A12",
 
  "cree_le": "2026-12-23T23:11:00+00:00",
 
  "description": "Le Wi-Fi est coupé dans la salle A12 depuis ce matin.",
 
  "motif_rejet": "", "commentaire_resolution": "", "resolue_le": null,
 
  "image_url": "/api/v1/reclamations/12/image/" }
 
image_url vaut null sans image. Les champs motif_rejet, commentaire_resolution et resolue_le existent dans le sérialiseur (A §4.11) mais aucun écran du Sprint 1 ne les exige. Aucun historique n’est renvoyé.
 
## 8.6 Image jointe
 
| **Envoi** | Uniquement au dépôt (§8.2). Aucune route d’ajout, de remplacement ou de suppression. |
| --- | --- |
| **Lecture** | GET /api/v1/reclamations/{id}/image/ |
| **Accès** | Session, Étudiant auteur. Pas de CSRF. <img src={image_url}> suffit. |
| **Stockage** | Volume local, nom aléatoire reclamations/AAAA/MM/<uuid>.<ext>. Jamais de route /media/. |
 
| **Code** | **Cas** | **Corps de réponse** |
| --- | --- | --- |
| 200 | Succès | Binaire image/jpeg ou image/png |
| 403 | Non connecté | { "detail": "..." } |
| 404 | Pas d’image ou hors périmètre | { "detail": "..." } |
 
| **Refus au dépôt (400, clé ****image****)** | **Message** |
| --- | --- |
| Plus de 2 Mo | « L’image ne doit pas dépasser 2 Mo. » |
| Contenu illisible | « Le fichier n’est pas une image valide. » (le champ DRF peut répondre avant avec son propre message) |
| Autre format (ex. GIF) | « Seuls les formats JPG et PNG sont acceptés. » ou le message Django d’extension interdite |
| Plusieurs fichiers | Proposé : « Une seule image est autorisée. » Contrôler request.FILES.getlist("image") (V-05). |
 
## 8.7 Types TypeScript provisoires
 
Pour les mocks MSW en attendant schema.d.ts. Ils sont ensuite remplacés par les types générés (A §5.5).
 
export type Statut = 'nouvelle' | 'en_cours' | 'resolue' | 'rejetee';
 
export type Priorite = 'basse' | 'normale' | 'haute';
 
export type Role = 'etudiant' | 'responsable' | 'administrateur';
 
export interface Utilisateur {
 
  id: number; email: string; nom: string; prenom: string;
 
  role: Role; service: number | null;
 
}
 
export interface Inscription { nom: string; prenom: string; email: string; password: string; }
 
export interface Connexion { email: string; password: string; }
 
export interface Categorie { id: number; nom: string; }
 
export interface Lieu { id: number; batiment: string; salle: string; }
 
export interface ReclamationResume {
 
  id: number; reference: string; titre: string; statut: Statut;
 
  priorite: Priorite; categorie: string; lieu: string; cree_le: string;
 
}
 
export interface ReclamationDetail extends ReclamationResume {
 
  description: string; motif_rejet: string; commentaire_resolution: string;
 
  resolue_le: string | null; image_url: string | null;
 
}
 
export interface Page<T> {
 
  count: number; next: string | null; previous: string | null; results: T[];
 
}
 
# 9. Points à valider avec l’équipe
 
Chaque ligne est ouverte. Noter la décision dans la dernière colonne.
 
| **Réf.** | **Question** | **Proposition** | **Qui** | **Décision** |
| --- | --- | --- | --- | --- |
| V-01 | URL de l’inscription ? | /auth/register/, cohérent avec login et logout. | A + S |  |
| V-02 | Nom du filtre par statut et valeur inconnue ? | ?statut= ; valeur inconnue : 400. | A + S |  |
| V-03 | Référentiels paginés (A §6.2) ou tableau (A §12.10) ? | Tableau. | A + S |  |
| V-04 | Champs de lieu, libellé texte exact et lieu générique ? | {id, batiment, salle} ; libellé « Bâtiment A - A12 ». | A + S |  |
| V-05 | Plusieurs images envoyées (S1-T15 exige un refus) ? | Contrôle explicite, 400. | A |  |
| V-06 | Réponse 201 de l’inscription ? | {utilisateur}, sans connexion automatique. | A + S |  |
| V-07 | E-mail : sensible à la casse ? Django ne met en minuscules que le domaine. | E-mail entier en minuscules à l’inscription et à la connexion. | A |  |
| V-08 | Champ « confirmation du mot de passe » sur la maquette ? | Vérifié côté Frontend seulement, non envoyé. | S |  |
| V-09 | Longueur maximale de la description ? | Aucune tant que le Cahier des charges n’en fixe pas. | Équipe |  |
| V-10 | Limitation de débit sur l’inscription ? | Aucune (non documentée). | Équipe |  |
| V-11 | Le Responsable garde-t-il la lecture (routes 9 à 11) comme dans le code de référence ? | Parcours non livré ni testé au Sprint 1 ; à confirmer. | A |  |
| V-12 | La barre de navigation de référence appelle /notifications/non-lues/. | Désactiver l’appel et son mock au Sprint 1. | S |  |
| V-13 | Textes officiels des CA de US-01, 02, 06, 07 ? | Comparer la section 10 au Cahier des charges v5.2. | Kholoud |  |
| V-14 | Interface passée des templates Django à React (A §1.9, ADR-11). | Vérifier que le Cahier des charges v5.2 et l’encadrant sont alignés. | Kholoud |  |
 
A = Aimad, S = Souad.
 
# 10. Traçabilité avec les critères d’acceptation
 
Intitulés reconstitués à partir des validations Jira (voir V-13). La répartition exacte entre CA1, CA2, etc. n’est pas toujours explicite.
 
| **US** | **Critères (validations Jira)** | **Couverture** |
| --- | --- | --- |
| US-01 (S1-T07) | Compte Étudiant créé, mot de passe haché ; e-mail déjà utilisé refusé avec message ; erreurs par champ ; tout domaine accepté et rôle non imposable. | §7.2 (route à valider) |
| US-02 (S1-T10) | Connexion renvoie le rôle ; identifiants erronés ou compte désactivé refusés ; déconnexion ferme la session ; route d’un autre rôle refusée. | §7.3 à 7.5, §4.2 |
| US-06 (S1-T14, T15, T16) | Dépôt valide avec champs automatiques et redirection ; dépôt invalide sans création ; image conforme enregistrée ; mauvais format, > 2 Mo ou plusieurs fichiers refusés ; image protégée. | §8.1, 8.2, 8.4 à 8.6 |
| US-07 (S1-T19, T20) | Uniquement ses réclamations (référence, titre, statut) ; filtre par statut ; message si aucun résultat. | §8.3 |
 
# 11. Vérifications et limites
 
- Cohérence vérifiée par relecture avec l’Architecture (chapitres 3 à 6, extraits des chapitres 12 et 17) et avec les tickets Jira du Sprint 1.
 
- La spécification OpenAPI jointe décrit les mêmes 11 opérations.
 
- Aucun code n’a été exécuté contre une API : codes, messages et formes restent à prouver par pytest et par schema.yml généré.
 
- Après implémentation, backend/openapi/schema.yml généré par drf-spectacular devient la référence (A §6.1). Le YAML joint ne le remplace pas et ne doit pas être copié à sa place.
 
# 12. Validation
 
| **Responsable** | **Décision** | **Date** | **Signature / remarques** |
| --- | --- | --- | --- |
| Aimad (Backend) |  |  |  |
| Souad (Frontend) |  |  |  |
 
Contrat d’API Sprint 1 — VERSION À VALIDER — page  /
 