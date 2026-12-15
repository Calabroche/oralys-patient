# Oralys Patient (prototype)

App web mobile pour les patients d'un cabinet sous Oralys : voir, comprendre et agir sur ses soins dentaires.
Construite à partir du board Miro « Oralys Patient » (story map, découpe V1/V2/V3, maquettes 1 à 11) et du design system d'Oralys Soins (`libs/ui` : bleu profond, vert citron, Inter + Circular Air).

Données fictives uniquement. L'état de la démo est gardé dans le navigateur (localStorage), bouton « Remettre la démo à zéro » sur l'écran d'accueil.

## Parcours

| Parcours | Version | Écrans |
|---|---|---|
| Devis reçu par mail | V1 | mail → code SMS → activation → options 100 % Santé → reste à charge et mutuelle → signature eIDAS + code → acompte → planifier la pose → suivi |
| Signé au fauteuil | V1 | devis, acompte et RDV faits au cabinet → espace déjà à jour |
| J'hésite / je refuse | V1 | motifs, mot au dentiste, être rappelé |
| Lien envoyé par le cabinet | V1 | SMS → code → activation → accueil |
| Écrire au cabinet (4e voie) | V2 | motif → questions du dentiste → envoyé (garde, 15, message fixe si gonflement) → échanges avec RDV proposé |
| Nouveau patient (Google) | V2 | page publique du cabinet → créneaux ou demande (agenda fermé) → compte créé |
| Relier un cabinet | V3 | consentement multi-cabinets (INS) |

## Calé sur les maquettes de Paul (appel du 14/12)

- Page praticien : odontogramme ou radio, onglets Rendez-vous, Paiement, Chat, Documents, bouton « Demander un rendez-vous ».
- Accueil : recherche et « Mes praticiens ».
- Devis : on signe, on choisit son créneau, puis on verse l'acompte pour le confirmer. Le montant se règle côté Gérant (0, 50, 100 ou 200 €).
- Reste à charge : Assurance maladie exacte (carte Vitale), mutuelle en fourchette tant qu'elle n'a pas répondu.
- Questions sur le devis : elles vont dans le suivi du devis, pas dans le chat. Le cabinet y répond depuis Administratif.

## Odontogramme

Copié depuis Oralys V8 (`apps/oralys-front/.../patient/components/odontogram`) dans `src/components/odontogramme-oralys/` : même SVG (`public/images/odontogram/oralys_odontogram.svg`), même pipeline de transformations, mêmes couleurs (prévu rose, fait bleu, radio jaune), même mise en avant d'un RDV (le reste passe à 40 %). Seuls les imports ont changé : types GraphQL recopiés dans `data-types.ts`, `teeth-utils.ts` et `tooth-face-labels.ts` recopiés. `OdontogrammePatient.tsx` le fait tourner en lecture seule, avec les données fictives de `src/lib/odontogramme-demo.ts`.

## Côté cabinet

| Écran | Planète | Ce qu'il montre |
|---|---|---|
| `/soins/administratif` | Soins | Les demandes de l'app arrivent avec les vocaux et les mails. Le cabinet envoie un créneau, il apparaît dans les Échanges du patient. |
| `/manage/pilotage` | Gérant | Indicateurs de succès (données fictives du Miro), qui bougent avec ce qu'on fait dans la démo. |

L'état de la démo est partagé (localStorage) : une demande envoyée côté patient apparaît côté cabinet, et l'inverse.

## Dev

```bash
npm install
npm run dev
```

Déployé sur Vercel (projet `oralys-patient`), chaque push sur `main` redéploie.
