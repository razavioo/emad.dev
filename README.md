# emad.dev

Ten short stories from Emad's desk in Tehran. GitHub Pages builds the root of `main` with Jekyll. The custom domain is in `CNAME`.

## Edit a story

Change the English headings, copy, image descriptions and links in `_data/stories.yml`. Keep the section IDs stable for shared links. The dated list in `_data/recent.yml` is the fallback when the public GitHub API is unavailable.

## Run locally

Use Ruby 3.4 and Bundler.

```sh
bundle install
bundle exec jekyll serve --host 127.0.0.1 --port 4187
```

With a local Chrome installation, run the browser checks in a second terminal.

```sh
npm ci
npm test
```

## Edit the models

The ten miniature scenes are made of Three.js geometry in `studio/scene.js`. Run `npm run build` after edits and commit the updated browser bundle in `assets/js/scene.js`. GitHub Pages serves the prebuilt bundle, local fonts and static WebP renders directly. The page uses a single WebGL canvas and switches back to the renders on context loss.

Instrument Serif and DM Sans are distributed under their SIL Open Font Licenses in `assets/fonts`. The Three.js license is in `assets/js`.
