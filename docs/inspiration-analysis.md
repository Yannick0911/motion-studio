# Analyse de la vidéo d'inspiration

Source : `inspirations/WhatsApp Video 2026-12-05 at 15.02.10.mp4` (copie de travail : `out/inspiration/ref.mp4`).
Sujet de la référence : « comment fonctionne le GPS » (explainer vertical, voix-off française).
Planches de contrôle (1 image / 0,5 s, horodatées) : `out/inspiration/sheet_01.png` à `sheet_07.png`. Images pleine taille : `out/inspiration/f/`.

On reprend un **style, un rythme et des règles**. Aucun asset (voix, musique, visuels, personnages, texte exact) n'est repris : voir section 9.

## 1. Technique

| Mesure | Valeur |
|---|---|
| Résolution | 576 x 1024 (9:16), très inférieure à notre 1080 x 1920 |
| Fréquence | 25 fps constant (1526 images) |
| Durée | 61,06 s |
| Vidéo | H.264 Baseline, yuv420p, tv range, bt709, 775 kb/s |
| Audio | AAC LC, 44,1 kHz stéréo, 61 kb/s |
| Fichier | 6,4 Mo, 838 kb/s au total |

Conséquence : c'est une copie WhatsApp recompressée. Les mesures de netteté, de grain et de banding ne sont pas fiables. Les mesures de rythme, de composition et de proportions le sont.

## 2. Montage

### Détection automatique de coupes

| Seuil `scene` | Coupes détectées | Timestamps (s) |
|---|---|---|
| 0,2 | 14 (dont 3 doublons) | 7,32 7,52 9,36 17,28 17,32 18,6 41,08 42,12 50,48 50,52 50,56 50,6 50,88 52,36 |
| 0,3 | 5 | 9,36 18,6 42,12 50,48 50,52 |
| 0,4 | 4 | 9,36 18,6 42,12 50,52 |

Aucun seuil ne colle à ce qu'on voit sur les planches. La vidéo enchaîne surtout des **transitions à flou de mouvement et zoom** (whip), que la détection de différence de scène ne voit pas (5 coupes détectées contre 21 plans visibles).
Seuil retenu : aucun. La liste ci-dessous vient de la lecture des planches, avec les 4 coupes dures détectées (9,36 ; 18,6 ; 42,12 ; 50,5) comme points de contrôle, tous confirmés visuellement.

### Plans (lecture des planches)

| # | Début (s) | Durée (s) | Contenu |
|---|---|---|---|
| 1 | 0,0 | 2,0 | Main + téléphone, appli cartes |
| 2 | 2,0 | 2,0 | Satellite + icônes de signal barré, téléphone |
| 3 | 4,0 | 3,5 | Visage + satellite, icônes floues (flou croissant) |
| 4 | 7,5 | 2,0 | Gros plan visage, « COMMENT TU PEUX SAVOIR » + point d'interrogation rouge devenant épingle |
| 5 | 9,5 | 3,0 | Satellite en 3D, étiquettes « position », « heure » |
| 6 | 12,5 | 2,5 | Horloge atomique, mot « horloge atomique » |
| 7 | 15,0 | 2,5 | Personnage de manga, bulle « I AM HERE ! » |
| 8 | 17,5 | 1,0 | Main qui salue, bulle « 9H37 ! » |
| 9 | 18,5 | 2,0 | Téléphone, notification 9:37 |
| 10 | 20,5 | 2,0 | Personnage qui regarde sa montre |
| 11 | 22,5 | 1,5 | Équation de texte (réception - donnée = trajet) |
| 12 | 24,0 | 1,5 | Portrait historique + « 299 792 km/s » + ampoule |
| 13 | 25,5 | 3,0 | Formule v = d / t, étiquettes rouges |
| 14 | 28,5 | 5,5 | Formule d = v x t, étiquettes rouges, cercle rouge « = x km » |
| 15 | 34,0 | 5,5 | Carte, cercles qui se croisent, loupe, panneau « LILLE » |
| 16 | 39,5 | 2,5 | Enfant à lunettes (« mais attends ») |
| 17 | 42,0 | 1,5 | Ardoise « Problème » |
| 18 | 43,5 | 3,0 | Deux têtes 3D bleues, horloges 9:37:00,000000 / 000001 |
| 19 | 46,5 | 4,0 | « Δt » cerclé de rouge, 4 doigts |
| 20 | 50,5 | 2,0 | Main qui essuie (balayage rose), écran noir |
| 21 | 52,5 | 8,6 | Téléphone final : « Vous êtes exactement ici », curseur, appel à s'abonner |

Statistiques sur les 21 plans :

| Mesure | Valeur |
|---|---|
| Durée moyenne | 2,91 s |
| Médiane | 2,50 s |
| Minimum / maximum | 1,0 s / 8,56 s (le plan final fixe) |
| Moyenne hors plan final | 2,62 s |
| Plans de 3 s ou moins | 16 sur 21 |

Incertitude : les frontières sont à environ plus ou moins 0,25 s (lecture à 2 images/s, transitions floues). Pour la lever : rééchantillonner à 10 images/s autour de chaque frontière.

## 3. Langage visuel

- **Fond** : noir quasi pur avec une grille très discrète (lignes verticales et horizontales à très faible contraste), visible sur les plans de texte (11 à 14, 19 à 20).
- **Cadrage** : un seul sujet par plan, centré, rempli en grand (visage, téléphone, satellite). Le sujet touche souvent les bords (découpes coupées par le cadre).
- **Éléments par plan** : 1 sujet + 1 à 3 éléments de texte ou d'annotation. Jamais plus de 4.
- **Type de contenu** : découpes détourées (personnages, objets, mains) posées sur fond noir ou sur carte. Une métaphore visuelle par idée (manga « I AM HERE », Mr Bean qui regarde sa montre, enfant « mais attends »). Registre humoristique par collage.
- **Texte** :
  - Mot clé en blanc gras, centré, qui apparaît mot à mot en synchro avec la voix (« horlo », « horloge atomiq », « horloge atomique ») : plan 6, y entre 40 % et 52 % de la hauteur.
  - Hauteur des lettres : environ 5 à 6 % de la hauteur de l'image pour les mots clés (soit environ 100 à 115 px sur 1920), environ 7 % pour les formules, environ 3,5 % pour les annotations rouges (environ 65 px sur 1920).
  - Annotations : petit texte rouge avec un trait fin vers l'élément annoté (« vitesse du signal », « temps du trajet », « distance »).
  - Mise en valeur : cercle rouge dessiné à la main autour du résultat (« = x km », « Δt »), tracé animé.
- **Transitions** : whip avec flou directionnel et zoom (plans 3 à 4, 5 à 6, 6 à 7, 9 à 10, 11 à 12, 14 à 15), coupe sèche pour les gags (17 à 18, 20 à 21), balayage de main (50,5 s).
- **Effets** : lueur douce (glow) blanche sur les formules, lueur rouge sur les annotations, flou d'entrée sur le texte, découpes avec léger halo blanc, aucun grain visible (la compression l'aurait de toute façon masqué).
- **Zones vides** : plans de formules : environ 40 % de la hauteur (haut et bas) volontairement vides autour d'un bloc central. Sur les plans de personnage, le cadre est plein. Il n'y a pas de grande zone vide « sans raison ».

## 4. Couleur

Quantification Pillow (8 couleurs, pixels de luminance supérieure à 30, 1 image toutes les 2 s) :

| Couleur | Part | Rôle |
|---|---|---|
| `#eaeae9` | 18,2 % | Blanc cassé : texte et formules |
| `#20283e` | 15,2 % | Bleu nuit : ombres de l'écran, 3D bleue |
| `#cacfc5` | 14,5 % | Gris clair : carte, métal |
| `#b68a7a` | 11,9 % | Tons chair : mains, visages |
| `#96c0d3` | 11,3 % | Bleu glacier : carte, horloge, lueurs |
| `#5d3136` | 11,1 % | Brun rouge : décors, ombres chaudes |
| `#666c81` | 9,6 % | Gris bleu |
| `#e3d2c0` | 8,1 % | Beige : peau, papier |

- **Fond** : 52 % des pixels sont plus sombres que luminance 30, médiane `#030305` (noir quasi pur).
- **Accent** : rouge `#d32429` (moyenne des pixels rouges saturés), utilisé uniquement pour annotations, cercles et épingle.
- **Texte** : blanc `#eaeae9` avec lueur.

Comparaison avec `COLORS` de `src/design/tokens.ts` :

| Token | Valeur | Verdict |
|---|---|---|
| `bg` | `#0D1117` | Diverge légèrement : la référence est plus noire (`#030305`). Compatible si on assombrit |
| `text` / `textStrong` | `#E6EDF3` / `#F0F6FC` | Compatible avec le blanc `#eaeae9` |
| `cyan` | `#00F0FF` | Compatible avec le bleu glacier des lueurs (la référence est plus désaturée) |
| `magenta` | `#FF2E97` | Diverge : la référence n'a pas de magenta |
| Rouge | absent | **Manque** : l'accent principal de la référence est un rouge `#d32429` |
| `green`, `amber`, `surface`, `border` | divers | Non observés dans la référence |

## 5. Typographie

- **Style observé** : sans empattement, géométrique, graisse très forte (bold à extra bold), bas de casse dominant pour les mots clés (« horloge atomique », « distance », « vitesse du signal »), majuscules pour la question d'accroche (« COMMENT TU PEUX SAVOIR »). Les `a` et `g` ont un dessin simple, proche des polices géométriques modernes. Le `x` de « = x km » est en empattement (serif), un choix délibéré pour l'inconnue.
- **Écriture manuscrite** : l'ardoise « Problème » utilise une police de type craie manuscrite.
- **Sous-titres** : pas de sous-titres karaoké classiques. Le texte à l'écran est du **texte cinétique** : un mot clé à la fois, aligné sur la voix, au centre vertical, jamais dans le tiers bas.
- **Mot actif** : il n'y a pas de surlignage de mot actif. Le mot apparaît (flou, puis net) au moment où il est dit. Les annotations rouges apparaissent avec un trait.
- **Position par rapport au bas de l'écran** : le texte reste entre environ 30 % et 65 % de la hauteur, soit à plus de 35 % du bas. C'est compatible avec la safe zone de `tokens.ts` (bas 420 px, soit 22 %).

Polices libres proches (SIL OFL, disponibles via `@fontsource`) :

| Candidate | Pourquoi | Paquet |
|---|---|---|
| Outfit | Géométrique, graisses 700 à 900, `a` et `g` simples | `@fontsource/outfit` |
| Plus Jakarta Sans | Géométrique, très lisible en petit, 700 à 800 | `@fontsource/plus-jakarta-sans` |
| Sora | Plus large et technique, convient aux formules | `@fontsource/sora` |

Je ne prétends pas qu'une de ces polices soit celle de la vidéo : aucune preuve. Pour l'`x` en serif des formules, une serif OFL (par exemple `@fontsource/dm-serif-display`) servirait. À valider visuellement en rendu avant de choisir.

## 6. Audio

| Mesure | Valeur |
|---|---|
| Loudness intégré | -21,3 LUFS (LRA 3,2 LU) |
| Crête vraie | -5,0 dBFS |
| Tempo estimé (`librosa.beat.beat_track`) | 129,2 BPM (125 temps), **peu fiable** : la voix domine le signal |
| Voix | Présente en continu de 0 à 57,8 s |
| Musique | Non démontrée (voir incertitude) |
| SFX | Non mesurables (voir incertitude) |

Le loudness de -21,3 LUFS est plus bas que notre cible de -14 LUFS : c'est un artefact de la copie WhatsApp. On garde notre cible.

**Alignement SFX / coupes : pas de résultat.** Pour 20 coupes, la position du plus fort pic dans la bande 5 à 10 kHz est répartie de -346 ms à +282 ms (médiane -64 ms), et l'énergie moyenne du pic autour des coupes (0,44) est identique à celle de fenêtres tirées au hasard (0,44). Dans la bande grave (moins de 150 Hz), 0,29 contre 0,24 au hasard : écart trop faible pour conclure. On ne peut donc **pas** affirmer que les SFX sont calés « X ms avant la coupe ».
Pour lever l'incertitude : séparer la voix du reste (par exemple Demucs, non installé), ou écouter la vidéo à l'oreille sur 3 coupes avec un éditeur à la frame près.

Tempo : 129 BPM est probablement une valeur de parole, pas de musique. Pour la lever : même séparation voix/reste.

## 7. Rythme narratif

Transcription (`faster-whisper small`, français) : 244 mots sur 57,8 s de parole.

| Mesure | Valeur |
|---|---|
| Densité de parole | 244 mots / 57,8 s = 4,2 mots/s |
| Accroche | Le 1er « fait » arrive à 0 s : « quand tu utilises le GPS, ton téléphone ne communique pas avec un satellite » (affirmation à contre-courant), puis « c'est un monologue » à 4,4 s |
| Question d'accroche | « Comment tu peux savoir où t'es » à environ 9,1 s, écrite à l'écran à 7,5 s |
| Développement | 9,4 s à 52,6 s : horloge, temps du trajet, v = d/t, distance, 4 satellites |
| Rebond | « Mais attends, pourquoi pas 3 satellites ? » à 39,4 s (coupure du rythme avec un gag visuel) |
| Chute | 52,7 s à 54,4 s : « là il n'y a plus aucun doute sur notre position » |
| Appel à l'action | 54,9 s à 57,8 s : « n'hésite pas à t'abonner » |
| Fin | 57,8 s à 61,06 s : plan final tenu sans voix |

Structure : accroche contrariante (0 à 9 s), 5 étapes courtes de 3 à 6 s chacune, un faux obstacle au milieu (« mais attends »), résolution, appel à l'action. Chaque phrase de voix correspond à 1 à 2 plans.

## 8. Règles transférables

| # | Règle mesurable | Preuve |
|---|---|---|
| 1 | Un plan dure en moyenne 2,6 s (médiane 2,5 s). 16 plans sur 21 durent 3 s ou moins. Le plus long (hors plan final) dure 5,5 s. | Tableau section 2 |
| 2 | La toute première seconde contient déjà l'affirmation d'accroche. Pas d'intro ni de logo avant le premier fait. | 0 s à 4,4 s |
| 3 | La question d'accroche est écrite à l'écran en majuscules, grosse, à environ 7,5 s, juste avant d'être dite. | `sheet_01.png`, 7,5 à 9 s |
| 4 | Un mot clé blanc gras, centré, entre 40 % et 52 % de la hauteur, hauteur de lettres de 5 à 6 % de la hauteur de l'image, apparaît mot à mot au moment où il est dit. | `sheet_02.png`, 12,5 à 14,5 s |
| 5 | Une annotation (petit texte rouge d'environ 3,5 % de hauteur + trait fin) désigne chaque terme d'une formule ; le résultat final est entouré d'un cercle rouge tracé à la main. | `sheet_03.png` 26 à 29 s, `sheet_04.png` 32 à 33,5 s |
| 6 | Un seul sujet par plan, 1 à 3 éléments de texte au maximum, jamais plus de 4 éléments. | Toutes les planches |
| 7 | Palette : fond quasi noir (`#030305`), texte blanc cassé (`#eaeae9`) avec lueur, un seul accent rouge (`#d32429`), le reste vient des images. Pas de seconde couleur d'accent. | Section 4 |
| 8 | Transitions : whip avec flou directionnel et zoom entre idées liées ; coupe sèche pour les gags. Environ 6 whips pour 3 coupes sèches. | 3,9 s ; 12,5 s ; 15 s ; 18,5 s ; 22,5 s ; 34 s |
| 9 | Densité de voix : environ 4,2 mots/s. Chaque phrase de voix (3 à 5 s) déclenche 1 à 2 plans. | Section 7 |
| 10 | Le texte reste hors du tiers bas (plus de 35 % de marge) ; le dernier plan est tenu environ 8 s (téléphone + appel à l'action, 3 s de silence en fin). | `sheet_05.png` à `sheet_07.png` |

Incertitudes de ces règles : les règles 1 et 8 dépendent de la lecture visuelle des frontières (plus ou moins 0,25 s). Le mouvement lisible « toutes les X s » que demande le BLOC 3 est estimé à **0,5 à 1 s** (un mot, une annotation ou un mouvement de caméra apparaît à presque chaque demi-seconde sur les planches). Aucune règle sur le calage des SFX n'est retenue faute de mesure (voir section 6).

## 9. Ce qu'il ne faut PAS reprendre

- La voix-off, la musique et tout son de la vidéo.
- Tous les visuels : personnages de manga et de fiction, acteur de comédie, portraits, photos, panneau, ardoise, enfant, modèles 3D (satellite, têtes, horloge), captures d'écran d'interface mobile. Ils sont probablement protégés.
- Le texte exact et la structure de phrases du script (GPS, 4 satellites, etc.).
- Le thème lui-même : notre vidéo parle de la planaire, pas de GPS.
- Toute marque ou interface d'application visible.

On reprend : le rythme de montage (plans de 2 à 3 s), le principe du texte cinétique mot à mot, l'annotation rouge avec cercle manuscrit, la palette noir, blanc, un accent rouge, la structure accroche / étapes / faux obstacle / chute / appel à l'action, et la densité de voix.

## 10. Lecture image par image (ajout de la refonte)

Les 1526 images (25 i/s) ont été extraites (`out/inspiration/all/`) et lues sur 16 planches de 100 images numérotées (`out/inspiration/ff/ff_*.png`). Pour chaque image, j'ai aussi mesuré la différence moyenne avec l'image précédente (`out/inspiration/ff/metrics.json`).

### Cadence

| Mesure | Valeur |
|---|---|
| Grands mouvements (différence d'image supérieure ou égale à 4 sur plusieurs images) | 50 en 61 s, soit **un toutes les 1,2 s** |
| Images où quelque chose change (différence supérieure ou égale à 0,8) | 57 % |
| Plus long passage immobile | 63 images (2,5 s), sur les plans de formule ; ailleurs moins de 1 s |
| Moments sans mouvement du tout | aucun hors du plan final : un mot, une lettre, une annotation ou un léger zoom bouge en permanence |

### Gestes mesurés

| Geste | Durée mesurée | Exemples (temps de la référence) |
|---|---|---|
| Entrée d'un sujet détouré, avec flou de mouvement et forte décélération | 5 à 10 images (0,2 à 0,4 s) | main et téléphone par le bas 0,04 à 0,44 s ; personnage par le bas 20,84 à 21,08 s ; téléphone par le bas 18,96 à 19,16 s ; formule par le haut 25,72 à 25,92 s |
| Sortie (whip) avec flou directionnel | 3 à 5 images (0,12 à 0,2 s) | satellite vers la gauche 7,68 à 7,80 s ; texte vers le haut 23,72 à 23,84 s |
| Arrivée « de loin » (zoom de très petit à plein cadre) | 6 images | satellite 9,40 à 9,60 s |
| Transition en zoom radial flou | 3 à 4 images | vers l'horloge 12,64 à 12,76 s |
| Texte tapé lettre par lettre, calé sur la voix | 18 à 33 caractères par seconde (médiane environ 25) | « position » 11,12 à 11,44 s ; « horloge atomique » 12,96 à 13,84 s ; « 299 792 km/s » 24,24 à 24,60 s |
| Annotation rouge | le trait se dessine d'abord (environ 3 images), puis le texte se tape | « vitesse du signal » 25,9 s ; « distance du téléphone » 28,9 s |
| Cercle rouge tracé à la main | 5 à 7 images | « = x km » 32,28 à 32,44 s ; « Δt » 47,00 à 47,24 s |
| Question en majuscules | un mot qui apparaît d'un coup toutes les 4 à 6 images, point d'interrogation rouge tracé puis transformé en épingle (pop de 3 images) | 7,88 à 8,84 s |
| Zoom avant continu pendant un plan | environ 4 % par seconde | formule 28,8 à 31,9 s ; satellite 9,6 à 11 s |
| Recadrage en cours de plan | rotation ou zoom de 10 à 15 % en environ 8 images | satellite 11,6 s ; carte 36 s |
| Halo | lueur blanche douce autour des détourages, lueur rouge autour des annotations | tous les plans |

Ces valeurs sont devenues `MOTION` dans `src/design/tokens.ts` (entrée 300 ms, sortie 170 ms, tracé 240 ms, 24 caractères par seconde, zoom avant 4 % par seconde). Les tests de `src/design/tokens.test.ts` et `src/compositions/planaire-v2/script.test.ts` les vérifient.

### Comparaison avec la v2 refaite (même mesure, sur `out/planaire_v2_master.mp4`)

| Mesure | Référence | Planaire v2 |
|---|---|---|
| Durée | 61,0 s | 47,5 s |
| Plans | 21, 2,6 s en moyenne | 24, 2,0 s en moyenne |
| Grands mouvements | un toutes les 1,22 s | un toutes les 1,44 s |
| Images où quelque chose change | 57 % | 37 % |
| Plus long passage immobile (hors plan final) | 2,5 s | 2,0 s |

Écart restant : la v2 coupe plus souvent, mais bouge moins à l'intérieur d'un plan. Ses sujets sont des photos fixes, alors que la référence utilise des vidéos et des personnages animés. Piste : animer davantage les photos (léger déplacement, ondulation du ver) ou ajouter des recadrages en cours de plan (aujourd'hui sur 2 plans).
