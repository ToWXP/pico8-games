# PICO-8 games

Four PICO-8 games in one page, styled as a media player: https://towxp.github.io/pico8-games/

The page is plain HTML, CSS and JavaScript, with no build step. GitHub Pages serves the `main` branch as it is.

## Adding a game

1. Export it from PICO-8 with `export name.html`. Keep the two file names, because the `.html` loads the `.js` by name.
2. Save a 128x128 screenshot as `img/name.png`.
3. Add it to `games` in `player.js` and to the playlist in `index.html`.
4. Give it a background in `style.css` (`[data-game='name']`).

Each game has its own background, made from the sprites and maps in its cartridge and set in `style.css`. Music in BBBattle is by Gruber. The Silkscreen font is under the licence in `fonts/`.
