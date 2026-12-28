# Grammar Studio — High School English Expression Working File

An interactive, GDPR-friendly high-school English grammar web app with **Lessons**, **Exercises**, **Feedback & Progress Reports**, and printable **Fiches Bristol** revision cards with editable personal notes.

## Grammar Modules Included
**Core Priority Modules:**
1. **Pronouns & `his / her / its`** (owner-agreement rule, `its` vs. `it's`, subject vs. object pronouns)
2. **`there is / there are` & `their / they / they're`** (singular/uncountable vs. plural, past `there was/were`, homophones)
3. **`woman / women`, `man / men` & Plural Nouns** (pronunciation, regular `-s/-es/-ies/-ves`, irregulars, uncountables, invariable adjectives)
4. **Present Simple, Present Continuous & Past Simple** (habits vs. right now/photos, 3rd person `-s`, `did/didn't + base verb`, irregular verbs)
5. **Present Perfect vs. Past Simple** (finished past dates vs. present link, `since/for`, `ever/never`, `already/yet`)

**Level-Up Expression Modules (A2 → B1/B2):**
6. **Modals** (`can / could / must / mustn't / don't have to / should / might`)
7. **Comparatives & Superlatives** (`-er/more`, `the -est/the most`, `better/best`, `worse/worst`, `as…as`, `than`)
8. **Future Forms** (`will`, `be going to`, Present Continuous, and no `will` after `when/if`)

## Running Locally
```bash
npm install
npm run dev
```
Then open the local URL printed in the terminal (e.g. `http://localhost:5173`).

## Building for Free Hosting (Vercel or Netlify)
```bash
npm run build
```
Upload or connect this folder to **Vercel** or **Netlify** — both automatically detect Vite and deploy the `dist/` folder to a free shareable link for your students.

## Customizing Content Later
- Edit lessons and Fiches Bristol content in `src/data/modules.ts`
- Edit or add Core exercises in `src/data/exercisesCore.ts`
- Edit or add Level-Up exercises in `src/data/exercisesLevelUp.ts`
