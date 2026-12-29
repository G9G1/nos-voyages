# Nos voyages

Planificateur de voyages : dates, voyageurs et budget → destinations, vols, hôtels 4-5★, Airbnb, voiture, activités (TikTok, YouTube, réservation), restos, et un espace « Mes voyages » partagé (Firebase).

Site : https://onpartailleurs.fr/

## Règles de prix (à respecter pour toute fiche nouvelle ou corrigée)

- `fl` [bas, haut] : aller-retour par personne en économique **au départ de Paris**. Bas = hors vacances ; haut = été ou Noël. L'écart des autres aéroports est ajouté par `AIRX` (app.js).
- `hn` [bas, haut] : une chambre double 4 étoiles par nuit, basse et haute saison **sur place**.
- `pk` : mois chers **sur place** (hôtels). Les vacances scolaires françaises sont ajoutées automatiquement, ne pas les mettre dans `pk`.
- `dly` : par personne et par jour, repas simples et activités (ski : forfait compris). `car` : location par jour. `xt` (facultatif) : [nom, prix par personne, précision] pour un transfert obligatoire.
- Chaque nuit est comptée à son tarif : ne jamais revenir à un prix fixé par le seul jour de départ.
- Une valeur ne change que si une source récente montre plus de 15 % d'écart.

## Alertes de sécurité (risk.js)

- `RISK` dans `risk.js` : un pays par ligne, d'après France Diplomatie seulement (pages « dernières minutes et alertes » et « sécurité » du pays).
- `n` : 3 = formellement déconseillé (tout ou presque tout le pays), 2 = déconseillé sauf raison impérative (tout ou grande partie), 1 = certaines zones ou contexte régional tendu (`k` remplace alors le titre).
- `t` : résumé court avec nos mots, `s` : nom du pays dans l'adresse de sa fiche officielle, `v` : date de vérification si elle diffère de `V`.
- Un niveau ne change que si la page officielle le confirme. Retirer une alerte dès qu'elle est levée. Lancer `python3 build.py` après chaque modification.

## Vie privée du partage (share.js)

- `shares/{uid}` est lisible par toutes les personnes invitées : n'y écrire aucun email (passer par `pub()`).
- Les emails des proches (`contacts`) et les invitations en attente (`pending`) sont dans `users/{uid}`, lisible par son seul propriétaire.
