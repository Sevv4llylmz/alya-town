# Alya's Town

Fourth game for Alya: a town map with four places.

| # | Place | What she does |
|---|---|---|
| 1 | Word Library | flash cards for her tricky words (name, years, favourite, lilac, number, numbers, table, under, whose), then hears each word and **writes it with a finger / mouse** in letter boxes; Check colours every letter: green right, red wrong, orange gap = missing letter |
| 2 | Feelings Theatre | happy, sad, angry, tired, hungry, thirsty, scared, hot, cold: I'm… / Are you…? Yes, I am. No, I'm not. / She's… |
| 3 | Friends Playground | I, you, he, she, it, we, you, they + am / is / are (colours: am pink, is teal, are purple) |
| 4 | Pet Park | animals, shapes ("My book is a rectangle"), the book's 10 in / on / under sentences in order, then the same pictures as a test |

The fifth place (striped tent) is empty, kept for a final game later.

```bash
npm install
npm run dev        # http://localhost:5210
npm run voices     # after changing src/content.ts (needs internet + pip install edge-tts)
npm run build
npx tsx scripts/test-letters.ts   # how well the letter reader works
```

- **Handwriting:** read on the device with the $P point-cloud recognizer against letter shapes taken from 12 Windows fonts (`npm run letters` → `src/write/letters.json`). Nothing is sent anywhere. The reader knows the expected word and is generous; if it still marks a right letter red, tap the red box. Not tested with a real child's handwriting yet.
- **Pictures:** `../yeni_oyun_gorselleri` → `python tools/prepare_assets.py` → `public/assets`.
- **Sound:** all clips load before the start (Web Audio, silence trimmed), so there is no waiting between questions; Next is active as soon as the answer is right.
