# Storyboard Planaire v2

Références : règles numérotées de `docs/inspiration-analysis.md` (section 8, notées R1 à R10), valeurs visuelles dans `src/design/tokens.ts`.

## 1. Cadrage (réponses par défaut)

Tu m'as demandé d'enchaîner sans pause. J'ai donc répondu moi-même aux questions de cadrage avec ma recommandation. **Chaque ligne est modifiable** : dis-moi laquelle changer et j'adapte le storyboard avant que le code ne dépende de la voix.

| # | Question | Choix retenu | Pourquoi |
|---|---|---|---|
| 1 | Durée cible | **environ 41 s** (7 scènes) | Court, sous les 60 s de la référence ; 4 à 5 faits denses sont tenables à 3,8 mots/s |
| 2 | Voix | **Voix de synthèse locale Piper**, modèle français `fr_FR-siwis-medium`, pour le brouillon. Remplaçable par ta voix sans changer le pipeline (`npm run prep-voice` puis `npm run align`) | Piper (`piper-tts`) s'installe en pip, le modèle existe (vérifié sur Hugging Face, licence CC BY 4.0, donc mention d'attribution à prévoir). Autre option vérifiée : `fr_FR-upmc-medium` |
| 3 | Langue | **Français** | Ta langue de travail et celle de la référence |
| 4 | Public | **Grand public curieux de science**, sans prérequis | Vocabulaire simple, chaque terme technique expliqué en 3 mots |
| 5 | Plateforme prioritaire | **TikTok, puis Reels et Shorts** avec la même safe zone prudente (880 x 1280) | La safe zone actuelle couvre les 3 |
| 6 | Ton | **Sérieux avec une pointe d'humour** (pas de nouchi) | La référence est humoristique par collage ; sans personnages protégés, l'humour passe par le texte et le dessin |
| 7 | Appel à l'action | **« Abonne-toi pour plus de bêtes bizarres »** dans la dernière scène | Comme la référence (R2, R10), mais sans copier ses mots |
| 8 | Images réelles de planaires | **Non** : on garde le ver SVG procédural amélioré | Zéro risque de droits. Option : photos sous licence libre (Wikimedia Commons, CC0 ou CC BY), avec auteur et lien dans la description |

### Deux options structurantes (décision par défaut : A)

| Choix | Option A (retenue) | Option B |
|---|---|---|
| Ver à l'écran | SVG procédural amélioré (dégradé, ondulation, lueur) | Photos libres détourées |
| Avantages | Aucun droit ; rendu léger ; cohérent avec le style néon | Plus réaliste, plus « preuve » |
| Inconvénients | Moins réaliste | Attribution, détourage manuel, rendu plus lourd |
| Voix | Option A : Piper pour le brouillon | Option B : ta voix enregistrée (meilleure rétention, aucune attribution) |

## 2. Script de voix (brouillon, à relire)

Environ 150 mots, soit 3,8 mots/s (référence : 4,2 mots/s, R9).

1. « Coupe ce ver en deux. Tu n'obtiens pas deux moitiés mortes. Tu obtiens deux vers. »
2. « C'est une planaire : un ver plat d'eau douce, de quelques millimètres à quelques centimètres. »
3. « Coupe-la en trois : chaque morceau reforme un ver complet. En 1898, Morgan rapportait qu'un fragment d'environ un deux cent soixante-dix-neuvième suffisait. »
4. « Mais attends : comment est-ce possible ? »
5. « Son secret : les néoblastes, des cellules souches présentes chez l'adulte. »
6. « Un cerveau en deux lobes, deux yeux simples, une bouche au milieu du ventre. Pas d'anus, pas de cœur, pas de poumons. »
7. « Abonne-toi pour plus de bêtes bizarres. »

### Sources à vérifier avant publication

| Fait | Source à consulter |
|---|---|
| Généralités (vers plats d'eau douce, Tricladida, anatomie) | https://en.wikipedia.org/wiki/Planarian (page accessible, à recouper avec un article) |
| Régénération et néoblastes (cellules souches adultes) | Reddien et Sánchez Alvarado, « Fundamentals of planarian regeneration », Annual Review of Cell and Developmental Biology, 2004 (titre confirmé par Crossref, DOI `10.1146/annurev.cellbio.20.010403.095114`) |
| Morgan 1898, fragment minimal environ 1/279 | Article original de Morgan (1898) : **non vérifié**, la valeur « 1/279 » vient du dossier de départ. À confirmer, sinon remplacer par « un minuscule fragment » |
| Pas d'anus, ni cœur ni poumons | À recouper avec le même article de synthèse |

## 3. Storyboard

Durées cibles. Les durées finales suivent `subtitles.json` (voix alignée) via `calculateMetadata` ; les chiffres ci-dessous sont celles du brouillon. Les transitions de 9 images (whip) chevauchent les scènes : la durée totale réelle est la somme moins les chevauchements.

| # | Scène | Durée (s / images @30 fps) | À l'écran | Texte / voix | SFX | Musique / beat | Règles |
|---|---|---|---|---|---|---|---|
| 1 | Hook | 4,0 s / 120 | Ver entier au centre sur fond noir à grille ; trait de coupe rouge tracé à la main ; deux vers qui s'écartent | « Coupe ce ver en deux. » mot clé blanc, puis « Tu obtiens deux vers. » | pop à l'apparition, slice à la coupe | Intro : kick léger au 1er temps | R2, R4, R6, R7 |
| 2 | Portrait | 5,5 s / 165 | Planaire agrandie, annotations rouges avec traits (« tête », « queue », taille) ; plan fixe puis zoom lent | « planaire », « ver plat d'eau douce » (mots un à un) | pop par annotation | Beat continu | R4, R5, R6 |
| 3 | Régénération | 9,0 s / 270 | Ver coupé en 3 fragments ; chaque fragment reforme un ver (deux mouvements lisibles) ; cercle rouge autour de « 1/279 » | « Coupe-la en trois », « chaque morceau reforme un ver complet », « 1/279 » | slice x2, ding sur le chiffre | Beat ; montée sur le chiffre | R1, R5, R8 |
| 4 | Faux obstacle | 3,0 s / 90 | Fond noir, grand « Comment ? » en majuscules ; point d'interrogation rouge qui devient une cellule | « Mais attends : comment ? » | whoosh d'entrée, pop | Coupure puis reprise du beat | R3, R8 |
| 5 | Néoblastes | 7,0 s / 210 | Corps en coupe ; 6 points lumineux (néoblastes) qui arrivent sur la zone coupée ; annotation rouge | « néoblastes », « cellules souches de l'adulte » | sparkle x6 espacés | Beat | R4, R5, R6 |
| 6 | Anatomie | 8,0 s / 240 | Ver vu de dessus, 4 annotations successives (cerveau, yeux, bouche, « pas d'anus ») avec trait ; mouvement toutes les 1 à 2 s | « cerveau en deux lobes », « deux yeux », « bouche au ventre », « pas d'anus » | pop x4 | Beat | R4, R5, R6, R9 |
| 7 | Appel à l'action | 5,0 s / 150 | Ver au centre, texte final ; dernier plan tenu environ 2 s sans voix | « Abonne-toi pour plus de bêtes bizarres. » | ding | Fin de musique, fade out | R2, R10 |

Total brouillon : 41,5 s (1245 images avant chevauchement des transitions).
Cadence de mouvement : un changement lisible (mot, annotation, déplacement) toutes les 1 s au plus (valeur du BLOC 3 : **X = 1 s**, issue de R4 et de la section 8 de l'analyse). Plans : 2,5 s en moyenne, 5,5 s au maximum (R1) : les scènes 3 et 6 contiennent donc 2 à 3 beats chacune, pas un seul plan fixe.
Zones : tout le texte dans la safe zone (R10) ; aucune zone vide de plus de 25 % de la hauteur utile sans intention (les plans à annotation fortement centrés ont une marge volontaire).

## 4. Changements de design system (non appliqués)

| Fichier | Avant | Après | Règle / raison |
|---|---|---|---|
| `COLORS.bg` | `#0D1117` | `#05070A` | Fond plus noir (référence `#030305`) : R7 |
| `COLORS.accent` | absent | `#D32429` (rouge d'annotation) | Accent unique de la référence : R5, R7 |
| `COLORS.magenta`, `green`, `amber` | utilisés comme accents | gardés mais **réservés** aux couleurs de dessin (ver, cellules), pas au texte | R7 : un seul accent de texte |
| `COLORS.text` | `#E6EDF3` | inchangé (compatible avec `#eaeae9`) | Section 4 de l'analyse |
| `TYPE.keyword` | absent | 108 | Mot clé de 5 à 6 % de la hauteur : R4 |
| `TYPE.annotation` | absent | 64 | Annotation de 3,5 % de la hauteur : R5 |
| `TYPE.caption` | 68 | 68 (inchangé) | Déjà au-dessus du minimum |
| `FONT.display` | Space Grotesk 700 | Outfit 800 (à confirmer en rendu, secours Plus Jakarta Sans) | Section 5 de l'analyse. Nécessite `scripts/sync_fonts.sh` et `fonts.ts` |
| `EASE.whip` | absent | `Easing.bezier(0.7, 0, 0.2, 1)` (départ brusque, arrivée douce) | R8 (whip) |
| `DUR_MS.whip` | absent | 270 ms (environ 8 images) | Transition courte, comme la référence |
| `SPRING` | 4 presets | inchangé | Aucun besoin mesuré |
| `STAGE` (dans `script.ts`) | titre en haut, légendes en bas | texte cinétique centré (30 % à 65 % de la hauteur) | R4, R10 |
| `Background` | halos | grille discrète + vignette | Section 3 de l'analyse |

## 5. Risques et plans

| Risque | Plan |
|---|---|
| **Rendu lourd** | Mesure actuelle : 3 min 05 pour 34,5 s (Planaire v1). Pour v2 (41 s) : prévoir environ 4 min. Réduire les ombres portées et les filtres SVG coûteux, garder `REMOTION_CONCURRENCY=4`. Mesurer à chaque scène |
| **RAM 8 Go** | Mesure : 1,3 Go sur le plus gros processus. Éviter les images grandes, ne pas faire de rendus en parallèle, fermer les applications lourdes |
| **Disque (11 Go libres)** | Nettoyer `out/` entre les itérations, ne pas garder de rendus intermédiaires |
| **Droits** | Aucun asset tiers de la référence. Modèle de voix siwis sous CC BY 4.0 : attribution dans la description. `piper-tts` est sous licence GPL (dépôt `piper1-gpl`) : outil de génération uniquement, il n'est pas intégré à la vidéo ni commité. Photos : refusées par défaut |
| **Exactitude scientifique** | Valeurs et sources de la section 2 à vérifier. Le « 1/279 » de Morgan n'est pas confirmé : le script le dit comme « rapporté », avec repli sur « un minuscule fragment ». Relecture humaine avant publication |
| **Qualité de la voix de synthèse** | Elle n'a pas été écoutée. À valider à l'oreille ; remplaçable par ta voix |
| **Safe zone** | Les chiffres viennent de sources tierces : un brouillon privé par plateforme (checklist au BLOC 4) |
