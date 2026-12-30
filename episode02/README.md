# Épisode 02 · La montre à crédit

Une montre donne une minute de liberté à chaque pression. À 18 h, le héros doit rendre ces minutes au moment du premier spectacle de sa sœur.

## Fabrication

Le scénario français est dans `script.md`. Chaque ligne indique le cadrage, éventuellement un personnage ou un texte à l’écran, puis la narration après le séparateur vertical. Les 126 plans ont une durée calculée à partir des enregistrements. Le fichier `plan.json` contient les points d’entrée à 30 images par seconde.

La narration utilise Henri (fr-FR) à +35 % comme dans l’épisode 1. Les répliques sont transposées en conservant leur durée. Rivière utilise 0,84, Sam 1,15, le héros 1,07 et Lina reprend la voix de la petite sœur à 1,32. Le montage utilise le mixage stéréo `mix.m4a` et les sous-titres transparents `lettering.mkv`. Les crédits figurent dans [youtube/credits.txt](youtube/credits.txt).

## Rendu sur GitHub Actions

1. Sur la branche `production/episode-02`, les changements du plan, de la scène ou du moteur lancent [le rendu](../.github/workflows/episode02.yml). La ferme répartit 24 604 images sur 40 lots Linux. Chaque machine utilise Chrome, Three.js et FFmpeg pour générer une partie de la vidéo à 1920 × 1080.
2. Une fois tous les lots terminés, inscrire l’identifiant du rendu dans `render-id.txt` puis pousser cette modification pour lancer [le montage](../.github/workflows/episode02-master.yml). Les fichiers temporaires sont conservés sept jours. Le montage vérifie chaque lot, assemble les plans, conserve les images natives à 30 i/s et ajoute le mixage et les sous-titres français.
3. Télécharger l’archive `episode-02-native` depuis le second run dans les quatorze jours. Elle contient le MP4, sa somme SHA-256, les chapitres, les six pistes de sous-titres, les descriptions, deux miniatures et la planche de contrôle.

Pour vérifier les cadrages localement, exécuter `npm ci --ignore-scripts` puis `node render.mjs` avec Chrome installé. Le mode sans numéro de lot produit une image par plan. Les pistes DE, ES, PT et AR sont des traductions automatiques à relire avant publication.
