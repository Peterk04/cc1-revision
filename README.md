# Cloud Computing 1 revision

Flashcards and multiple-choice practice for the Cloud Computing 1 end-of-semester assessment (SETU Waterford, 2 December 2026).

There are 184 cards across 14 topics. Each card is either a definition or a short exam-style question. Every answer is taken from the Moodle lecture slides or the lecturer's speaker notes, and the card shows which deck and slide it came from. The five questions from the Moodle sample sheet are tagged so you can drill them on their own.

## Using it

Open it online at **https://peterk04.github.io/cc1-revision/**. It works on a phone.

To use it offline, download the repo (Code → Download ZIP, or `git clone`) and open `index.html` in a browser. There is no build step and nothing to install. Everything runs offline apart from the web fonts.

From the home page:

- **Flashcards**: read the prompt, answer from memory, tap to see the answer, then mark it *Got it* or *Missed*.
- **MCQ practice**: the same cards as four-option questions. The options are shuffled each time, and after you pick, the full answer from the card is shown.

Both pages let you filter by topic, by card type (definitions or exam questions), or to the sample questions only. You can also shuffle, and go back over the cards you missed. Each page keeps its missed pile in the browser's local storage, separately from the other page.

Keyboard shortcuts:

| Page | Keys |
|---|---|
| Flashcards | Space shows the answer, `1` missed, `2` got it, `←` back |
| MCQ | `1` to `4` or `A` to `D` pick, Enter next, `←` back or undo |

## Layout

```
index.html          home page, links to both decks
flashcards.html     flashcard page
mcq.html            multiple-choice page
assets/styles.css   shared styles (light and dark themes)
data/cards.js       all 184 cards: the single source of truth
data/mcq.js         the four options for each card, in the same order as cards.js
js/flashcards.js    flashcard logic
js/mcq.js           multiple-choice logic
```

## Editing cards

Cards live in `data/cards.js`. A definition is added with `d(...)` and an exam question with `q(...)`:

```js
d(5, "SQS visibility timeout", "Prevents **multiple components** processing the same message.\n- Consumer deletes it when done", "HA Fault Tolerance, slide 77");
q(5, "What is the purpose of the SQS dead-letter queue?", "...", "HA Fault Tolerance, 81", true); // true = Moodle sample question
```

The first argument is the topic number, which indexes the `CH` list at the top of the file. In the answer text, a line that starts with `- ` becomes a bullet and `**text**` is bold.

`data/mcq.js` must have one entry per card, in the same order as `cards.js`. Each entry is `[question, correct answer, wrong, wrong, wrong]`, and the page shuffles the options itself. If you add or remove a card, add or remove its MCQ entry in the same place.

## Sources and caveats

- The wording is shortened from the module slides but not reworded where it matters. Two topics also use the "AWS Containers" slides and the CloudWatch tutorial from the Labs section.
- The CloudFormation "template and stack" card comes from the labs, since there is no CloudFormation slide deck.
- Moodle gives no answer for the sample storage MCQ. S3 is our reading of the options.
- The wrong options in the MCQs were written to be plausible and are not taken from the slides. If one of them disagrees with the slides, the slides are right.
