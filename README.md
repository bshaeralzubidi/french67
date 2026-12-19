# 🇫🇷 French 5000

**Learn the 5,000 most common French words at your own pace.** A free, single-page study app with 7 units, 154 short lessons, spaced-repetition flashcards, audio and a speaking lab. No account, no install, no tracking.

**▶ [Open the app](https://bshaeralzubidi.github.io/french6767/)**

![French 5000 home screen](screenshot.png)

## What you get

| | |
|---|---|
| 🧭 **Path** | 7 units and 154 lessons, free to jump around. Tick lessons off as you own them. |
| 🃏 **Flashcards** | Spaced repetition. You choose how many new cards and reviews per session. |
| 🔊 **Audio** | Every word and sentence, with a slow mode. |
| 🎤 **Speaking lab** | Say words, sentences and dialogues aloud and get a score. |
| 🔁 **Verbs** | Conjugation tables for ~850 verbs plus a typing trainer. |
| ✅ **Quizzes** | Meaning, listening, dictation and gender, per lesson or per unit. |
| 📖 **Reading & grammar** | 7 graded texts with tap-to-translate, a grammar reference and exercises. |
| 💬 **Phrasebook** | Survival phrases grouped by situation. |

## Quick start

**Online:** open the link above.
**Offline:** download this repo and open `index.html` in Chrome, Edge or Safari.
**Host your own:** Settings → Pages → deploy from `main`, root folder.

Your progress is saved in your browser. Use **Path → Export my progress** to back it up or move devices.

## Requirements

- A modern browser. Audio uses its built-in French voice.
- Speaking scores need a microphone and Chrome, Edge or Safari over HTTPS.

## Known limits

- Progress lives in one browser; export it to move it.
- Example sentences cover about 330 words, not all 5,000.
- Tips, texts, grammar and exercises were written for this project, not taken from a published textbook, and may contain mistakes. [Open an issue](../../issues) if you find one.
- Speech scoring depends on your browser's recognition and is a guide, not an exam.

## Develop

```
style.css, app1.js ... app4.js   the app (plain JavaScript, no dependencies)
data.json                        words, verbs, texts, exercises
build.py                         python3 build.py  ->  regenerates index.html
```
Contributions and corrections are welcome.

## Credits and licence

| Part | Source | Licence |
|---|---|---|
| Word list and frequencies | Lexique 3.83, via linguafolks.com | CC BY-SA 4.0 |
| Pronunciations | Wiktionary | CC BY-SA |
| Gender, parts of speech, verb forms | Lefff lexicon | see Lefff licence |
| Data (`data.json`) and built page | derived from the above | **CC BY-SA 4.0** |
| Code (`app1-4.js`, `style.css`, `build.py`) | this project | **MIT** |
