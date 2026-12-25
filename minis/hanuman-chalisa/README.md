# Hanuman Chalisa with Meaning

The reader is a static Mini. Open `index.html` to begin. Add `#page-3` to start at the first chaupai, or `#page-43` for the closing doha.

Each entry in `verses.js` contains a pair of lines in Awadhi, a pronunciation guide, Hindi and English meanings, and a reflection. The vertical bar separates the two lines. Notes credit Eshan Mahesh where they paraphrase his podcast explanations. Other reflections are editorial.

`reader.js` controls navigation and local bookmarks. `garden.js` draws the petals and light. The play button between the two arrows controls automatic page turns. Music is independent. Choose a score with the chevron beside the waveform and use the waveform to pause or resume. The track choice and volume are stored locally.

## Deployment

Publish the complete Mini directory, including both `art/` and `audio/`. No build step is required. Run a local web server for previews so the browser can play local recordings through Web Audio.

- Each page number corresponds to a file from `art/01.webp` through `art/43.webp`. Pages 1 and 2 are the opening dohas, pages 3 to 42 are the chaupais and page 43 is the closing doha.
- The 3840 × 2160 paintings are upscaled from AI-generated illustrations. Each has a 1600 × 900 version under `art/standard/`. If one size fails, only the other size of that same scene can appear.
- Run `node check-art.cjs` in this directory to verify the 43 verse assignments, file sizes, dimensions and duplicates. Before committing, stage the entire Mini including the new folders and run `node check-art.cjs --staged` to verify the Git index.
- `music.js` plays the original score and Tanpura Meditation with Web Audio. Five instrumental loops load on demand from `audio/`. They are Dawn (bansuri), Twilight (veena), Moonlight (sarod), Offering (harmonium) and Lotus (Carnatic violin).
