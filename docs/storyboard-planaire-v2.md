# Storyboard Planaire v2 (refonte)

Références :
- règles R1 à R10 et mesures image par image dans `docs/inspiration-analysis.md` (sections 8 et 10) ;
- valeurs visuelles dans `src/design/tokens.ts`.

La première version (7 scènes, ver dessiné en SVG) ne respectait pas le rythme de la référence. Elle avait 7 plans de 4,8 à 10,5 s au lieu de plans de 2 à 3 s, des transitions sans flou et aucune question d'accroche écrite. Cette refonte corrige ces points et passe à des photos libres de droits détourées.

## 1. Cadrage (réponses par défaut, modifiables)

| # | Question | Choix retenu | Pourquoi |
|---|---|---|---|
| 1 | Durée | **47,5 s**, en 24 plans | La voix fixe la durée. Elle reste sous les 61 s de la référence |
| 2 | Voix | **Piper `fr_FR-siwis-medium`** (CC BY 4.0), vitesse 0,9 | Brouillon remplaçable par ta voix (`npm run voice:planaire -- --skip-tts`) |
| 3 | Langue et public | Français, grand public | Inchangé |
| 4 | Plateformes | TikTok, puis Reels et Shorts, safe zone 880 x 1280 | Inchangé |
| 5 | Ton | Sérieux, avec des gags visuels (ciseaux, « PAS D'ANUS », bouton cliqué) | La référence fait rire par le collage. Ici, sans personnages protégés |
| 6 | Appel à l'action | « Abonne-toi pour plus de bêtes bizarres », bouton générique cliqué, plan tenu 2,8 s | R2, R10. Bouton sans logo ni marque |
| 7 | Images réelles | **Oui** : photos Wikimedia Commons sous CC0, domaine public ou CC BY | Demande explicite. Pas de CC BY-SA ni de licence non commerciale |

## 2. Script de voix (une ligne = un créneau de voix)

1. « Coupe ce ver en deux. Tu n'obtiens pas deux moitiés mortes, tu obtiens deux vers. »
2. « C'est une planaire, un ver plat d'eau douce, de quelques millimètres à quelques centimètres. »
3. « Et ce n'est pas tout. Coupe-la en trois, chaque morceau reforme un ver complet. »
4. « En 1898, le biologiste Thomas Hunt Morgan rapportait qu'un fragment d'un deux cent soixante-dix-neuvième du ver suffisait. »
5. « Alors comment un si petit morceau sait-il ce qui lui manque ? » (question d'accroche, R3 ; remplace le « Mais attends » qui reprenait la référence)
6. « Son secret, les néoblastes, des cellules souches présentes partout dans son corps, même chez l'adulte. »
7. « Après une coupure, elles migrent vers la plaie et reconstruisent tout, la tête, le cerveau, les yeux. »
8. « Et sa bouche est au milieu du ventre. Elle sert d'entrée et de sortie, car la planaire n'a pas d'anus. »
9. « Abonne-toi pour plus de bêtes bizarres. »

Le script compte 133 mots. Le débit est d'environ 3,2 mots/s, moins dense que la référence (4,2 mots/s, R9). Accélérer davantage Piper rend la voix moins intelligible.

### Sources à vérifier avant publication

| Fait | Source |
|---|---|
| Morgan 1898, fragment de 1/279 | NIGMS (NIH) : https://www.nigms.nih.gov/node/143901. Article original : Morgan, « Experimental studies of the regeneration of Planaria maculata », *Archiv für Entwickelungsmechanik* 7, 1898 (https://link.springer.com/doi/10.1007/BF02161491). **Nuance** : une synthèse (https://pmc.ncbi.nlm.nih.gov/articles/PMC6195476) cite « moins de 1/100 », et l'Exploratorium parle de 279 morceaux. D'où le mot « rapportait » |
| Néoblastes : cellules souches adultes, migration vers la plaie | Reddien et Sánchez Alvarado, *Annual Review of Cell and Developmental Biology*, 2004 (DOI `10.1146/annurev.cellbio.20.010403.095114`) |
| Bouche ventrale au milieu du corps (pharynx), pas d'anus | https://en.wikipedia.org/wiki/Planarian, à recouper avec la synthèse ci-dessus |

## 3. Images

Les images sont téléchargées et détourées par `npm run assets:planaire` (`scripts/fetch_planaire_assets.py`) dans `public/inputs/planaire_v2/img/`, qui n'est pas versionné. Les crédits à coller dans la description sont dans `docs/credits-planaire-v2.md`.

| Clé | Image | Licence | Traitement |
|---|---|---|---|
| `worm` | *Schmidtea mediterranea*, Stevenson et Beane | CC BY 2.5 | Détourée sur fond blanc |
| `morgan` | Portrait de Thomas Hunt Morgan | Domaine public | Fondu en ovale |
| `neoblasts` | Néoblastes marqués, Lin et Pearson | CC BY 3.0 | Recadrée sans l'étiquette anglaise ; flèche bleue effacée |
| `scissors` | Ciseaux (NIH BioArt) | Domaine public | Aucun |
| `stream` | Ruisseau d'eau douce | Domaine public | Aucun |
| `sem` | Planaire au microscope électronique | CC BY 4.0 | Recadrée sans le bandeau |

## 4. Plans

Entrée et sortie : `bottom`, `top`, `left` et `right` désignent un glissé avec flou directionnel. `far` désigne une arrivée de loin, `zoom` un zoom radial flou et `cut` une coupe sèche. Chaque plan commence sur un mot de la voix (`SHOT_STARTS` dans `src/compositions/planaire-v2/script.ts`).

| # | Plan | Début (s) | Entrée / sortie | À l'écran | Texte | Règles |
|---|---|---|---|---|---|---|
| 1 | hook | 0,0 | cut / left | Ver qui monte, ciseaux, trait de coupe rouge, deux moitiés qui s'écartent | « coupe ce ver en deux » tapé | R2, R5 |
| 2 | halves | 1,4 | right / top | Deux moitiés côte à côte | « deux moitiés mortes ? », « mortes » barré en rouge | R4, R5 |
| 3 | twins | 3,3 | bottom / zoom | Chaque moitié repousse en ver entier, cercles rouges | « deux vers » | R4, R5 |
| 4 | planaire | 4,6 | far / left | Ver plein cadre arrivé de loin | « planaire » tapé | R4, R8 |
| 5 | water | 6,0 | bottom / left | Photo de ruisseau, ver qui glisse | annotation « ver plat », « eau douce » | R5 |
| 6 | ruler | 7,3 | right / cut | Règle en mm, zoom arrière vers les cm, le ver grandit | « quelques mm », puis « à quelques cm » | R4 |
| 7 | notAll | 9,7 | cut / left | Photo au microscope électronique | « et ce n'est pas tout » | R8 (coupe sèche) |
| 8 | three | 11,0 | right / left | Deux coupes rouges, trois morceaux | « en trois » | R5 |
| 9 | regrow | 12,1 | right / top | Trois morceaux qui deviennent trois vers | « un ver complet », trois cercles | R5 |
| 10 | year | 14,1 | right / zoom | Portrait de Morgan qui entre par la droite | « 1898 » | Section 10 (portrait et nombre tapé) |
| 11 | morgan | 16,2 | zoom / top | Gros plan sur le visage | « biologiste », annotation « Thomas Hunt Morgan » | R5 |
| 12 | fragment | 17,8 | bottom / left | Un minuscule morceau se détache, entouré | « un fragment » | R5 |
| 13 | fraction | 19,2 | far / bottom | Formule seule sur fond noir, recadrage en cours de plan | « 1/279 » entouré, « du ver », « suffisait » | R5, section 10 |
| 14 | question | 21,4 | bottom / zoom | Ver flou en fond, « ? » rouge tracé puis transformé en cellule, recadrage | « COMMENT / SAIT-IL / CE QUI LUI / MANQUE ? » mot par mot | R3 |
| 15 | neoblasts | 24,8 | zoom / left | Photo des néoblastes | « son secret », « néoblastes » tapé | R4 |
| 16 | stem | 26,9 | right / bottom | Gros plan, cercles blancs un peu partout | « cellules souches » sur fond sombre | R5 |
| 17 | adult | 29,4 | top / left | Ver adulte, cellules qui scintillent | « même chez l'adulte » | R4 |
| 18 | wound | 30,6 | right / cut | Morceau avec une plaie en zigzag rouge, cellules qui migrent vers elle | « après une coupure », « elles migrent », annotation « plaie » | R5 |
| 19 | rebuild | 33,4 | cut / zoom | La queue repousse | « reconstruisent tout » | R4 |
| 20 | head | 34,4 | zoom / left | Loupe sur la tête : yeux entourés | annotations « tête », « cerveau », « les yeux » | R5 |
| 21 | mouth | 36,7 | right / top | Pharynx sur la photo marquée, entouré | « bouche », « au milieu du ventre » | R5 |
| 22 | inout | 39,2 | bottom / cut | Ver, une flèche qui entre et une qui sort | « entrée », « sortie » | R5 |
| 23 | anus | 40,8 | cut / left | Queue entourée puis barrée | « PAS D'ANUS » mot par mot | R8 (gag, coupe sèche) |
| 24 | outro | 42,6 | far / fin | Ver, bouton « s'abonner » cliqué par un curseur, plan tenu | « abonne-toi », « pour plus de bêtes bizarres » | R2, R10 |

En moyenne, un plan dure 2,0 s. Le plus long dure 3,4 s (question), sans compter le plan final. Les tests de `script.test.ts` imposent R1 : moyenne entre 1,5 et 2,7 s, chaque plan entre 0,8 et 4 s, plan final tenu au moins 2,5 s.

## 5. Changements du design system

| Fichier | Changement | Raison |
|---|---|---|
| `tokens.ts` | `MOTION` (entrée, sortie, tracé, caractères par seconde, zoom avant, flou par pixel) | Mesures image par image (section 10 de l'analyse) |
| `tokens.ts` | `COLORS.ink` = blanc cassé de la référence ; `TYPE.formula` = environ 7 % de la hauteur | R7, section 3 de l'analyse |
| `parts.tsx` | Halo cyan du fond retiré | La référence n'en a pas, et il causait le banding |
| `fx.tsx` (nouveau) | Plan qui bouge avec flou directionnel en SVG, texte tapé, mots qui claquent, annotation (trait puis texte), détourage avec halo, géométrie du ver | Primitives de la section 10 |

## 6. Écarts restants et risques

| Point | État |
|---|---|
| Mouvement à l'intérieur d'un plan | Moins riche que la référence : 37 % des images changent, contre 57 %. Photos fixes contre vidéos animées |
| Débit de voix | 3,2 mots/s contre 4,2 |
| Loupe sur la tête | La photo source fait 1480 px, donc le zoom ×4 est flou |
| Mots interpolés par l'alignement | 36, listés dans `needsReview` de `timing.json`. Les coupes calées sur ces mots peuvent être décalées de quelques images |
| Voix, musique et SFX | Jamais écoutés par un humain |
| Droits | Crédits obligatoires (CC BY) : `docs/credits-planaire-v2.md`. Aucun asset de la vidéo de référence |
