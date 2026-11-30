# Notifications de décision (email + WhatsApp)

Lorsque l’administrateur accepte ou refuse une demande (`AdminDemandes.js`), le site appelle
`POST /api/notifier-decision`. Le handler vérifie que l’appelant est admin, lit le profil et
envoie :

1. un **email** via Resend ;
2. un **message WhatsApp** via le Cloud API Meta, au numéro fourni à l’inscription,
   uniquement si la case de consentement a été cochée.

Si WhatsApp échoue (template non approuvé, numéro invalide, identifiants absents), l’email part
quand même et l’administrateur voit le motif de l’échec dans le message de confirmation.
Le refus ou l’acceptation est **jamais** bloqué par un problème de notification.

La vérification de l’entreprise **SYNAPSE DYNAMICS** a été obtenue le 29/11/2026. Elle ne
nécessite aucun changement de code : elle permet surtout d’utiliser un token permanent et les
templates en production.

## 1. Variables à renseigner

Dans `.env.local` en local, et dans les variables d’environnement Vercel en production
(voir `.env.example`) :

| Variable | Rôle |
| --- | --- |
| `SUPABASE_SERVICE_ROLE_KEY` | relire `telephone` et `whatsapp_consent` dans `auth.users` |
| `RESEND_API_KEY` | envoi des emails |
| `EMAIL_FROM` | expéditeur vérifié dans Resend |
| `WHATSAPP_TOKEN` | token permanent d’un **System User** Meta |
| `WHATSAPP_PHONE_NUMBER_ID` | identifiant du numéro Business dans Meta |
| `WHATSAPP_API_VERSION` | `v27.0` (version courante, à renseigner explicitement dans Vercel) |

`NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` sont déjà présents.

Le token temporaire de la page *API Setup* expire : ne l’utilisez pas en production. Le token
du System User doit avoir les permissions `business_management`,
`whatsapp_business_management` et `whatsapp_business_messaging`, avec accès au compte
WhatsApp et au compte de messagerie.

## 2. Mise en place WhatsApp Cloud API

1. Dans [Meta Business Suite](https://business.facebook.com), l’entreprise est vérifiée.
   Dans **Paramètres d’entreprise → Utilisateurs système**, créer un System User et générer
   son token permanent avec les trois permissions ci-dessus.
2. Dans **WhatsApp → Configuration du numéro**, vérifier le numéro Business et relever son
   **Phone number ID**. Un numéro utilisé dans l’application WhatsApp Business doit être
   migré vers l’API : il ne peut pas servir dans les deux en même temps.
3. Poser `WHATSAPP_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` et `WHATSAPP_API_VERSION=v27.0` dans
   Vercel, puis redéployer.
4. Créer deux modèles en français, catégorie **Utility**, format de paramètres **Named**
   (`parameter_format: named` à la création via l’API), langue `fr` (pas `fr_FR`), et attendre
   le statut **APPROVED** :

### `demande_acceptee`

> Bonjour {{prenom}}, votre demande de journaliste sur lechroniqueur a été acceptée.
> Complétez votre profil pour commencer à publier.

Bouton URL : `https://lechroniqueur.com/profil`

### `demande_refusee`

> Bonjour {{prenom}}, votre demande de journaliste sur lechroniqueur n’a pas été acceptée.
> Motif : {{motif}}. Vous pouvez envoyer une nouvelle carte de presse.

Bouton URL : `https://lechroniqueur.com/suivi`

Variables : `{{prenom}}` = prénom, `{{motif}}` = motif du refus, en minuscules ; fournir des
valeurs d’exemple à la création. Le code envoie `language.code = "fr"` et chaque valeur avec
son `parameter_name`. Si les templates ont été créés en mode *positional*, l’envoi échouera :
il faut les recréer en mode *named*.

Dans WhatsApp Manager, un template approuvé s’affiche **« Actif - Qualité en attente »**
(statut API `APPROVED`, score `UNKNOWN`) tant qu’aucun message n’a été envoyé : c’est normal
et l’envoi est autorisé. Le libellé passe en « Haute / Moyenne / Faible qualité » après les
premiers retours utilisateurs. `0 message envoyé` est donc attendu au départ.

Le destinataire est envoyé en E.164 avec le signe `+` (ex. `+237676978878`). Sans le `+`,
Meta prépend l’indicatif du numéro Business et le message peut partir au mauvais numéro.
Le code utilise toujours des templates : une inscription sur le site n’ouvre pas la fenêtre
de service de 24 h, et la vérification de l’entreprise ne l’ouvre pas non plus.

Une réponse 200 de Meta signifie que la requête est **acceptée**, pas que le message est
livré. L’interface affiche donc « WhatsApp accepté ». Le statut de livraison n’est
consultable que via un webhook de statut (non encore implémenté).

## 3. Mise en place Resend

1. Créer un compte sur [resend.com](https://resend.com) et vérifier un domaine d’envoi.
2. Mettre `RESEND_API_KEY` et `EMAIL_FROM` (par exemple
   `lechroniqueur <notification@lechroniqueur.com>`).
3. Sans clé Resend, le handler répond `email non envoyé` sans bloquer la décision.

## 4. Vérification en production

- Confirmer dans WhatsApp Manager que les deux templates sont `APPROVED` et que le numéro
  Business est actif.
- Faire une inscription avec un numéro `+237...` valide et cocher le consentement.
- Vérifier dans Supabase → Authentication → Users → *User metadata* que `telephone`
  (au format `+237...`) et `whatsapp_consent: true` sont présents.
- Accepter puis refuser une demande depuis `/admin` : la confirmation doit indiquer
  « email envoyé » et « WhatsApp accepté ». En cas d’échec, le détail Meta s’affiche et
  les logs Vercel contiennent le code d’erreur et le `fbtrace_id`.
- Si l’erreur « La création du profil a échoué côté base de données » apparaît à
  l’inscription, exécuter `supabase/fix-inscription.sql` dans le SQL Editor.
