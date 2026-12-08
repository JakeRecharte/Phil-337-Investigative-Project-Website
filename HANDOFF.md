# Handoff: Cal AI exposé website

## 1. What you are building

A one-page interactive site that reads like a digital magazine investigation. It is the final portfolio for PHIL337-01 (Ethics and Artificial Intelligence, Professor Whaley, SDSU) by Jake Recharte.

**The story:** Cal AI estimates calories from a photo. Jake's tests and published research suggest it does worse on Asian dishes. The site follows that from a wrong number on a screen, to the data behind it, to who is responsible, to what happens next.

**It is already past the deadline.** Ship a complete, simple version first, then polish.

**How it is graded (final checkpoint):**

| Rubric item | What earns top marks | Where the site does it |
|---|---|---|
| Future projection and verdict | A 5 to 10 year outlook grounded in the semester's evidence | Part Four, written by Jake |
| Creative resistance | A specific, practical strategy, not "spread awareness" | Part Four and the audit tool |
| Polish and revisions | One seamless, publishable package, not four assignments pasted together | Shared design, navigation and callbacks |

The rubric marks a chatbot-written conclusion as "Missing." It also requires all sources, including AI, to be cited.

## 2. Files in this folder

| Path | What it is |
|---|---|
| `content/portfolio.md` | Jake's full text, exported from his Google Doc. The source of truth for wording |
| `content/part-four.md` | Empty template. Only Jake fills it in |
| `data/site-data.json` | Test results, pipeline nodes and edges, citation keys, 22 sources |
| `images/boba-photo.jpg`, `images/smoothie-photo.jpg` | Drink photos with no calorie number showing. Use before the reveal |
| `images/boba-scan.jpg`, `images/smoothie-scan.jpg` | App screenshots with the estimate. Use after the reveal |
| `images/smoothie-label.png` | Nutrition label showing 360 calories |
| `images/review-itstyleru.jpg`, `images/review-mahn.jpg`, `images/review-techno3712.jpg` | App Store review screenshots |
| `images/pipeline-flowchart.png` | Jake's original flow chart. Reference for the interactive version |

In `portfolio.md`, `[IMAGE 1]` is boba-scan, 2 is smoothie-scan, 3 is smoothie-label, 4 to 6 are the reviews in the order listed above, and 7 is the flow chart.

## 3. Rules that do not bend

1. **Do not write Part Four.** No draft, filler or "improved" version. You may fix typos in what Jake wrote if he asks.
2. **Keep Jake's wording.** Render `portfolio.md` word for word. You may split paragraphs, turn existing sentences into pull quotes, and write short UI text (buttons, labels, alt text). Section 9 lists text fixes to ask about.
3. **Label the memo as fiction.** It invents internal statements about a real company. The note must appear above the cover note, and a "Fictional document" tag must stay visible while any part of the memo is on screen. Include it in print too.
4. **Do not imitate Cal AI or MyFitnessPal.** No logos, app icon, brand styling or letterhead. Their UI appears only inside Jake's screenshots.
5. **Invent nothing.** No extra statistics, quotes, dishes, reviews or sources. The dataset is two tests, so say so wherever results are shown.
6. **Be honest about AI use.** Show the Claude entry in the sources and Jake's Disclaimer. Ask Jake for a short credit that also covers this website. Do not write claims about who wrote what on his behalf.

## 4. Tech

- Plain HTML, CSS and JavaScript. No framework, build step, backend, login, analytics or API keys.
- Files: `index.html`, `styles.css`, `app.js`, plus the folders above.
- Put the essay text directly in `index.html`, so the piece is readable with JavaScript off.
- `app.js` may load `data/site-data.json` with `fetch`, using relative paths so it works from a GitHub Pages subfolder. Preview with `python3 -m http.server`, because `fetch` fails on `file://`.
- Add `<meta name="robots" content="noindex">`. It is coursework and contains a fictional memo.
- Two web fonts at most, with system fallbacks.

## 5. Design direction

**Idea: the nutrition label as evidence.** Nutrition labels are supposed to be the trustworthy part. Borrow their visual language (heavy black rules, tight tables, big bold numerals) and use it to present findings.

- **Color:** warm off-white page, near-black ink, and one accent, a brown-sugar amber such as `#B4530A`. Use a deep red only for errors and the fiction tag. Check contrast.
- **Type:** a heavy grotesque for headlines and numerals, a readable serif for body text at 18 to 20px, about 65 characters per line.
- **Layout:** a single reading column, with figures that break wider. Each part opens with a thick label-style rule, part number and title.
- **Memo:** plain typed-document look on a slightly different paper tone, with redaction bars.
- **Motion:** small and purposeful. Respect `prefers-reduced-motion`.
- **Avoid:** purple gradients, glassy cards, emoji icons, stock photos, fake "breaking news" styling and scroll hijacking.

## 6. Page structure

### Opening
Title: **Cal AI Food Calorie Recognition Software Inaccuracies Investigation**. Byline: Jake Recharte, PHIL337-01, Professor Whaley, 7 December 2026. Go straight into the first interaction.

### Interaction A: Guess the calories
1. Show `boba-photo.jpg` with a slider from 100 to 700 and a "Lock in my guess" button.
2. Reveal three values on one scale: the reader's guess, the app's estimate (300) and the shop's listed value (410). Show the app's error: **110 under, -26.8%**.
3. Repeat with the smoothie: app 375, reference 360, **15 over, +4.2%**.
4. End with both errors side by side and the line "Two drinks, one tester. A starting point, not proof."

The reveal must not depend on whether the reader guessed well. Include a "Skip to results" button. Without JavaScript, show the results table.

### Part One: the exposé
Text from "Part 1" of `portfolio.md`.
- **Interaction B, research comparison:** two label-style bars, 92.4% (Food-101, Western dishes) and 72.92% (ISIA Food-200, mixed dishes). Start the axis at 0. Caption: these are research models, not Cal AI itself.
- **Reviews:** three screenshots that open larger on tap. Put the review text in the alt text or a visible transcript.
- **Instagram posts:** plain links, no embeds.

### Part Two: the pipeline
Text from "Part Two."
- **Interaction C, follow your photo:** rebuild the flow chart as inline SVG from `pipeline` in `site-data.json`. Selecting a node highlights its connections and opens a panel with its `detail` and sources.
- Add a "Follow the photo" button that steps through: users, input photo, database, vision model, calorie estimate, back to users.
- Use the label **"User Data Can Be Sold to Partners."** The original image says "Sold," which Jake says overstates it. Do not display the original image as the main figure.
- On phones, show a vertical step list instead of a shrunken chart.

### Part Three: the memo
Text from "Part Three," with the fiction note first.
- **Interaction D, annotated memo:** highlight a few phrases that readers can open for a margin note. Build notes only from Jake's Investigator's Notes and the listed sources. Suggested phrases:
  - "Liability is capped at $100" (source: `calai-terms`)
  - "class actions are waived" (source: `calai-terms`)
  - "about 80% in the current FAQ" (source: `calai-faq`)
  - "OpenAI and Anthropic" (source: `bort-photo`)
- Mark each note as **Public record** or **Invented for this memo**. For example, "Do not run a per-cuisine accuracy audit" is invented. This makes the line between fact and fiction part of the experience.
- Place the Investigator's Notes outside the memo, in the normal article style, because they are Jake's real analysis.

### Part Four: the verdict
Render `content/part-four.md`. While a section is empty, show a plain "Not written yet" box in the draft so nobody submits it by accident. Never replace it with generated text.
- Once Jake has written the projection, offer a simple timeline from 2026 to 2036 that uses only his points.

### Interaction E: the audit (confirm with Jake first)
This is the suggested creative resistance strategy. The fictional memo refuses a per-cuisine audit, so readers run one.
- Start with Jake's two tests.
- Form fields: dish, cuisine, app estimate, reference calories, and where the reference came from.
- Error formula: `(app - reference) / reference * 100`. Reject blank, zero or negative reference values.
- Show a table plus the average absolute error and sample size for each cuisine.
- Save entries in `localStorage` inside `try/catch`. State clearly that entries stay in the reader's browser and are not shared.
- Include "Export CSV" and "Reset to Jake's two tests."
- Insert user input with `textContent`, never `innerHTML`. In the CSV, prefix cells that start with `=`, `+`, `-` or `@` so spreadsheets don't run them, except plain numbers.

### Sources and credits
All 22 entries from `sources`, in the given order, with hanging indents and working links. Then Jake's Disclaimer and the AI credit.

## 7. Citations

Every parenthetical citation in the text becomes a link to its entry. `citationKeys` maps citation text to a source id.
- `(Chowdhry; Ekpotu)` contains two separate links.
- `(Vaughn 93)` and `(Vaughn 135)` both go to `vaughn`.
- Each source needs an `id` such as `src-vaughn`, and a "Back to text" link.
- The entries contain Markdown italics (`*TechCrunch*`). Convert them to `<em>`.
- The leading `---.` means "same author as above." Keep it.

## 8. Quality bar

- Works at 360px wide with no sideways scrolling, and looks deliberate on a laptop.
- Fully usable by keyboard, with visible focus. Sliders and buttons are native elements.
- Interaction results are announced with `aria-live="polite"`.
- Color is never the only signal.
- Images have `alt`, `width` and `height`, and load lazily below the first screen.
- A print stylesheet expands everything, so "Save as PDF" gives a complete copy for Canvas.
- No console errors.

## 9. Ask Jake these before finishing

Ask them together, early. Keep building while you wait, and keep his current wording until he answers.

1. Is Part Four written? If not, remind him it is the only missing graded section.
2. Is the audit his resistance strategy?
3. What should the AI credit say, including help with this site?
4. Where did the smoothie label screenshot come from? It is cited to MyNetDiary, which lists 360 calories, but that may not be the original page.
5. Which edition and year of Vaughn's *Doing Ethics* did the class use?
6. Can these text fixes be made?

| Where | Now | Issue | Suggested |
|---|---|---|---|
| Part Three notes | "I wrote that Cal AI sells user data" | Part Two says it *can* be sold | "can sell user data" |
| Memo, What Is Already Known | "Panda Express and Korean meals as being logged far too low" | The Korean food review describes misidentification | "Panda Express meals logged far too low and a Korean dish misidentified" |
| Memo, What Is Already Known | "mixed Asian dish dataset" | The source says "mixed dish" | "mixed dish dataset" |
| Part One | "ISA Food-200" | Typo | "ISIA Food-200" |
| Part One | "Rebuttles", "article intelligence", "companies website" | Typos | "Rebuttals", "artificial intelligence", "company's website" |
| Part One | "as pointed out in the second video" | That video (20 May 2025) came before Cal AI's post (12 June 2025) | Reword so it does not read as a reply |
| Part One | "cooked by one member of the research team" | Not confirmed in the study | Confirm or cut |

Also note that the 2024 *Nutrients* study tested seven image-recognition apps, and Cal AI was not among them. Do not present its numbers as Cal AI results.

## 10. Build order

1. Static page with all text, images, sources and the base design. **This alone should be submittable once Part Four is written.**
2. Citation links and navigation.
3. Interaction A, then C.
4. Interaction D, then E if confirmed.
5. Interaction B, print styles, accessibility pass and phone check.
6. Deploy.

Commit after each step. If time runs short, stop after step 3 and ship.

## 11. Deploy

Ask Jake before publishing anything.
- **Fastest:** drag the folder onto Netlify Drop.
- **Alternative:** a GitHub repository with Pages serving the `main` branch root.

Publish only the site files: `index.html`, `styles.css`, `app.js`, `images/` and `data/`. Leave out `HANDOFF.md`, `CLAUDE.md` and `content/`. Open the live link in a private window to confirm it works without a login, then save a PDF as a backup.

## 12. Done means

- [ ] All of `portfolio.md` is on the page, with only approved text changes
- [ ] Part Four is Jake's own writing, and no "Not written yet" boxes remain
- [ ] The fiction label is always visible with the memo, on screen and in print
- [ ] Numbers match `site-data.json`: 300 and 410, 375 and 360, 92.4% and 72.92%
- [ ] Every citation link lands on the right source, and all 22 sources are listed
- [ ] The AI credit is present and approved by Jake
- [ ] Phone, keyboard, reduced-motion, no-JavaScript and print checks pass
- [ ] The live link opens in a private window

## 13. First prompt to paste into Claude Code

> Read HANDOFF.md, then content/portfolio.md, content/part-four.md and data/site-data.json, and look at every file in images/. Ask me the questions in section 9 in one message. Then start on build step 1 without waiting, keeping my current wording. Show me the page in a local preview when step 1 is done.
