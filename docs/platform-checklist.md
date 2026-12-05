# Checklist de test par plateforme (brouillon privé)

Fichier à publier : `out/planaire_v2_master.mp4`. Publier **un brouillon privé par plateforme** (TikTok, Instagram Reels, YouTube Shorts) depuis un vrai téléphone, jamais depuis un navigateur.

Les marges de la safe zone viennent de sources tierces (voir `SAFE_ZONE` dans `src/design/tokens.ts`). Ce test sert à les confirmer ou les corriger.

## Pour chaque plateforme
1. Importer la vidéo, ajouter une légende de 2 lignes et un son (pour que les barres de l'interface soient à leur taille maximale).
2. Mettre en pause sur ces moments et faire une capture d'écran :

| Moment (s) | Scène | À vérifier à l'écran |
|---|---|---|
| 0,3 | Hook | « Coupe ce ver » entièrement visible, non masqué par la barre du haut |
| 3,4 | Hook | Annotation rouge « faux » visible, ver entier à l'écran |
| 6,5 | Portrait | « eau douce » et « ver plat » lisibles ; échelle « mm / cm » visible, non masquée par la légende |
| 14,5 | Régénération | Les 3 vers et le titre « 3 vers complets » visibles |
| 20,5 | Régénération | « 1/279 » encerclé, non recouvert par la légende du bas |
| 23,0 | Obstacle | « COMMENT ? » en bas, non masqué par la barre de son |
| 28,0 | Néoblastes | Les 2 annotations rouges lisibles, pas sous les boutons à droite |
| 29,8 | Anatomie | Annotation « 2 lobes » lisible |
| 31,5 | Anatomie | Annotation « ocelles » lisible, sous le bouton de droite ? |
| 32,8 | Anatomie | Annotation « pharynx » lisible |
| 36,5 | Anatomie | « Ni cœur ni poumons » non coupé à droite |
| 40,3 | Appel à l'action | Bouton « S'ABONNER » non recouvert par la légende ou par le bouton de partage |

3. Pour chaque capture, noter : élément masqué ou coupé (oui / non), quelle marge (haut, bas, droite) est en cause, et sa taille estimée en pixels de la vidéo 1080 x 1920.
4. Écouter la vidéo en entier avec le son du téléphone : voix de synthèse compréhensible, musique qui baisse sous la voix, aucun claquement de SFX trop fort.

## Résultat à me renvoyer
Les 12 captures par plateforme, plus les cas « masqué ». Je corrigerai `SAFE_ZONE` dans `src/design/tokens.ts` si une marge est insuffisante.
