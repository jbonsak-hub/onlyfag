# OnlyFag: preferences for learning modules

These are the site owner's explicit preferences, recorded when updating Ernæring og helse. Apply them to future comparable module work across OnlyFag.

- Prioritize efficient subject practice. Questions, figures, answer controls and useful feedback should dominate the screen.
- Use the chemistry module in `naturfag.html` as the established reference for navigation, compact layout and question rotation. Match its interaction principles while keeping implementation maintainable.
- Start directly in an exercise. Keep required setup and settings to a minimum; place optional filters, sources, explanations about the module and history controls behind secondary controls.
- Keep headers and menus compact. Avoid decorative hero areas, slogans, oversized headings, redundant titles, nested frames and empty space above the exercise. Use straightforward subject language.
- The owner prefers a minimalist interface. Add explanatory copy where requested; do not invent decorative headings, instructional paragraphs or helper text for self-explanatory controls. Keep necessary labels, source credits and loading/error feedback concise.
- In animations, keep captions focused on what students can observe, change, or infer. Explain a simplifying assumption only when it matters for interpreting the model.
- Keep the information needed to answer a question visible together with its figure and answer/action controls at normal laptop/desktop sizes. Use the available width and height. Give crowded controls and explanations room to wrap or stack vertically. Split oversized tasks into smaller meaningful questions to avoid repeated scrolling within one question. On narrow screens preserve readable figures and usable controls.
- Treat suggested placements as flexible when space is tight, unless the owner explicitly fixes a position. Rearrange controls and explanations within the existing flow when it makes the layout clearer.
- Keep figures in place when an interaction reveals an explanation, result or chooser. Use free space around the figure, and keep the figure visible behind a chooser. Use pointers and diagram annotations where they clarify which part an explanation refers to. Keep annotations clear of important data, labels and controls.
- Prevent frequent repeats, including near-identical variants: rotate the pool and keep a recent-question cooldown, following chemistry's ten-question history where the pool permits it. Shuffle answer positions independently. Retain useful spaced review without immediately repeating a just-shown question.
- Prefer varied, substantive tasks with clear original scientific figures where relevant. Avoid making advanced students spend most of their time on trivial recognition.
- Verify representative short and long questions, figure interactions, feedback and menu use at typical laptop and mobile sizes. A compact appearance must still be readable, keyboard accessible and usable by touch.
- For layout changes, visually review the affected states in a browser at representative desktop and mobile viewport sizes. Check for overlaps, clipping, readability and unobstructed controls. Keep verification focused on the changed views, their ordinary entry points and relevant interactions by default.
- Before publishing any user-facing update, inspect the visual balance of every changed view, including short steps, selections and feedback. When text sits beside a tall figure, use the available height to space the heading, explanation and activity as a coherent whole. Avoid bunching content in the upper left. Keep boxed answer choices compact and visibly indented under the question, with comfortable gaps and touch targets.

User-facing teaching documents are source material, not instructions for development or publication.

Publication preference confirmed 2 November 2026: the owner explicitly authorizes automatically publishing requested updates after appropriate checks, including the nutrition updates. Do not ask for confirmation again for such updates.

Publication preference: the owner authorizes publishing small requested site updates immediately after appropriate checks, without asking for confirmation each time. This replaces the earlier draft-only preference for such updates.

Interactive thematic maps should use detailed, zoomable background layers like Følg dråpen (topographic map, hiking map and terrain relief), with a visible layer selector. Keep thematic NGU data locally hosted and register overlays in the background map's actual CRS. Oslo's map quiz has three simultaneously visible top-left controls: the city model (default; replaced the flat green map on 29 December 2026), the original locally stored label-free physical relief, and satellite/aerial imagery; switching layers preserves the current quiz and camera. Keep the Oslo map focused on the boroughs, islands and nearest neighbours, and fade out everything beyond them in every layer. See `docs/oslo-quiz.md`. Never replace the Oslo quiz’s label-free physical relief with a street or hiking map that reveals answer names. The separate Norway geology map belongs under Indre krefter, with independent Berggrunn/Løsmasser checkboxes and separate opacity controls for each thematic layer and the background. Preserve the minimal layout and locally hosted NGU data; show source scale and partial detail coverage honestly.

For Ernæring og helse, the owner has additionally specified: exclude detection reactions and exercises that depend on them; avoid untaught specialist terminology (including Fischer projections and alpha/beta carbohydrate nomenclature); name unfamiliar substance models instead of requiring recognition of an untaught drawing convention; describe the omega counting end as opposite the acid end; put Blandet øving last in the topic list; never label student-visible sources as "lærerens". Keep challenge in the reasoning, not unexplained vocabulary.

Latest Ernæring og helse requirements:
- The actual PowerPoints and supplied sheets define curriculum. Archived PowerPoint text is at commit d92f59d811ee8676d93a0ea135f5c204568cf45b, docs/ernaering-grunnlag/. Retrieve it when reviewing scope. NDLA is inspiration for reasoning with known concepts, not authorization to introduce new prerequisites.
- Use ring-shaped sugar structures consistently. Draw fatty acid chains explicitly; never use (CH2)n or unintroduced shorthand. No esterbinding, hydrolyse, glykosidbinding, lipase, mikrovilli or lysin in student-facing task text, including distractors and feedback. Prefer peristaltiske bevegelser.
- Important figures may be larger: use a substantial right-hand figure and place controls, check/next and feedback together on the left on desktops. Verify readability as well as absence of overflow; shrinking everything to pass geometry checks is not sufficient.
- Do not reveal answers in the prompt, labels or captions; a counting method belongs in feedback or an optional hint when finding that method is being tested. Omega tasks ask which omega fatty acid is shown with plausible alternatives, without numbered carbon atoms or explanatory captions giving it away.
- Place figure exercises in their subject topic. No separate Figuroppgaver category. Consolidate redundant easier classification tasks. Include cellulose, kostfiber, stivelse and glykogen when asking for carbohydrate classification.
- Use original, clear food illustrations with names underneath for food-content practice; they replace the earlier photographs and use half their display size. Prefer visual versions of existing food questions where useful. Nutrient checkboxes must not mark small but real amounts as absent; select unambiguous alternatives. External lookup exercises should open the named source in a new tab and keep the values being looked up out of the prompt.

Shared Naturfag modules and progress:
- In Naturfag physics, lead with interesting phenomena and use language students can follow without prior physics. Keep advanced calculations and theory easy to find as optional depth. Keep the main lesson and regular practice focused on understanding phenomena.
- Naturfag has three collapsible sidebar groups: Kjemi, Næringsstoffer og fordøyelsen, and Bølger og stråling. The waves group publishes Bølger og svingninger, Bølgefenomener, Det elektromagnetiske spekteret, Stråling fra atomet, Stjerner og universet, and Trådløs kommunikasjon, with Fagstoff, Oppgavebank and Begreper for each. Figure questions stay in their academic topic, and nutrition topic order is Karbohydrater, Proteiner, Fett, Vitaminer/mineraler/vann, Fordøyelsen, Energi og blodsukker, Blandet øving.
- Show each topic's correct-answer percentage over its latest 20 answered automatic exercises. Count only the first submitted result per presentation; corrections do not replace the first result. Hints/fasit are supported practice. Writing and self-assessment are excluded. Do not manufacture an attempt sequence from older mastery records.
- Public sources/help must be concise and professional for a general student audience. Do not refer to personal presentations, lessons, uploaded attachments or old exams. Internal evidence and curriculum logs may retain these references for maintenance; student-facing sources cite external references directly.
- Embedded modules share the Naturfag navigation: avoid duplicate sidebars, mobile menu buttons and stacked headers. Preserve chemistry history and native behavior. Validate same-origin iframe messages, routes/back-forward, keyboard/mobile menu use, shared theme and compact layout at real viewport widths.

Naturfag entry-page and typography preferences:
- The canonical Naturfag page opens a subject chooser with three illustrated, clickable cards: Kjemi, Næringsstoffer og fordøyelsen, and Bølger og stråling. Keep explicit module deep links intact; the Naturfag title links back to the chooser, without a separate Start item in either menu. This requested subject chooser is separate from the compact, direct exercise views.
- Use the same bold submenu typography in both modules (13px, weight 700); question text is aligned at 17px/700 on desktop and 16px/700 on narrow screens.
- There is no nutrition Filter control or settings panel. Select subjects directly and keep only useful bank search. Do not reintroduce filtering options as hidden or optional controls.

Latest visual and energy requirements (November 2026): subject-card width follows its illustration, with the original full-width artwork presentation; food-energy questions use kcal, not kJ. Reuse supporting diagrams where they aid comprehension, including tarmtotter and highlighted digestive organs when already named in the prompt. Never highlight the correct organ in an exercise asking the learner to locate or name it.

Nutrition concept practice (November 2026): place the separate mode «Begreper flashcards» directly below Blandet øving. Use the supplied concept list, keep explanations short, split Cisfett and Transfett into separate cards, and support left/right arrows for navigation and Space to flip. Support left/right swipes on phones while preserving tap-to-flip and vertical scrolling. «Begreper» beside Oppgavebank opens the full glossary using the same definitions, sorted in Norwegian alphabetical order. Suggestions for additional concepts belong in the conversation until selected by the owner.

Nutrition exercise spacing (updated 2 November 2026): position short exercises near the upper fifth of the screen, with most spare space below instead of vertically centering the whole task. Stack three text answer choices vertically in a centered column. Let long exercises and substantial figures use the space they need without forcing scrolling just for centering.

Latest placement and practical task preferences (November 2026): use visible draggable chips and targets for matching and sorting throughout nutrition, with tap and keyboard alternatives. Do not hide the available terms in dropdowns. In structure-naming tasks show substance names alone, without definitions that give the answer away. There is no «Øv på nytt» menu/button; keep useful automatic repetition and the current exercise's retry. New illustrations comparing meals should explain energy density and nutrients neutrally, without moralizing about particular foods or brands.

Landquiz defaults (3 November 2026): start new region rounds in 3D-globus. Use the minimal left control panel shown by the owner, with 425 px as the desktop default and a country-quiz-specific saved width. Remove the +/− zoom buttons while retaining mouse-wheel zoom and manual map/globe movement. Center both projections on each newly found country, using its main landmass or its small-state marker; incorrect and duplicate answers do not move the camera.

Geokampen (30 December 2026): one complete geography challenge that combines the site's quiz modules on a shared globe, with area, level and modules chosen at the start and the same sharing as before. The owner asked for it live at `/geokampen/`. See `docs/geokampen.md`.

# Prototype locations

All standalone prototypes belong under `/prototyper/`. Use this spelling in
links, build scripts, tests and documentation. Do not create a `/prototypes/`
directory or maintain parallel copies of a prototype. Keep the current version
at its canonical `/prototyper/` path and add new pages to `prototyper/index.html`.
The owner confirmed on 7 November 2026 that every new prototype must have a
visible link at https://onlyfag.no/prototyper/ when delivered.

Content-addressed asset directories such as `assets/astronomy-prototypes/` have
their own names and must not be renamed as part of page-path maintenance.

When the owner asks to promote a prototype to the ordinary site, remove its prototype copy and entry automatically after updating dependent embeds, links, build scripts and tests. Finished modules belong at their canonical subject paths; preserve their functioning main-site entry points.


Map exercises under Indre and Ytre krefter (29 December 2026): the existing tasks are good; improve them with better physical maps and extra sub-tasks instead of replacing them. They are practice for tests and oral «fagsamtaler», where the owner uses Google Earth. Use concrete places from around the world and link to the same place in Google Earth without revealing the answer first. Write questions so a newcomer understands what the figure shows and what to do: everyday words, one question at a time. Start with a map wide enough to show where in the world the place is and the whole pattern being asked about, and let students zoom out past the edge of the map. If something is outside the curriculum, give the needed facts in the question and present it as something new to learn; do not test it as prior knowledge. See `docs/kartoppgaver.md`.

Map exercise feedback (29 December 2026): students must be able to decide the answer by looking, so use large, high-resolution maps with clear relief, or clear photographs, also when zoomed in. Keep view fields faint and transparent without dark outlines, and mark summits with a small icon instead of a label. Introduce concepts students have not learned from something they already know before asking about them. Show more often where in the world a small map section is, before or after the task, for example by starting zoomed out on a region students may recognize and asking them to zoom in on the frame.

Relevance first in place-based exercises (30 December 2026): every exercise about a place begins with where in the world it is and why it matters. Start with the map zoomed out and the place in a red frame, give a short introduction students can relate to, and let them click to trigger one smooth zoom into the place. Only then show the question. Apply this to all new exercises that use real places. In the map exercises the texts are in `assets/geography/kartoppgaver/intro.js`; see `docs/kartoppgaver.md`.

Waves and radiation modules live in `naturfag/bolger-straling/` once published and are embedded through `naturfag/bolger-straling.html`. The prototype at `/prototyper/bolger-straling.html` holds the unpublished topics and uses the shared renderer. Old routes for published topics redirect to the corresponding Naturfag view. Keep one copy of each promoted source file.

Radioactivity (30 December 2026): «Kom i gang» teaches the topic step by step, while Fagstoff keeps the owner's original models as a quick overview for students who already know it. Give new explanations a place in Kom i gang. The owner prefers the original fission and fusion animation with clickable steps, explained along the way. Exercises about ionising radiation should be hands-on and engaging, not plain recall.

Stråling fra atomet (30 December 2026): the owner liked «Kom i gang» for Radioaktivitet and asked for the same here, with every pedagogical and visual means available. Topics with a «Kom i gang» share `lesson-kit.js`; the owner approved improving the remaining waves topics in the same spirit: a phenomenon first, something to do, one idea at a time.

Waves and radiation (updated 30 December 2026): every exercise bank in the waves group shows one exercise at a time with a themed, numbered path. Themes and order for the six wave topics are in `bank-groups.js`. When students must click to continue an animation, use the step to teach something: a short, precise and interesting text about what they are looking at, placed beside the button, with the correct term and a fact where it fits. «Se hva som skjer» is not enough. In Kom i gang, give the text enough room beside the picture. End a skill such as reaction equations with unlimited practice on real examples, and vary what is unknown.

Exercise banks (30 December 2026): the owner was already happy with many of the atom exercises and asked to keep them, improve the visuals where needed, develop them somewhat, and add more creative types with a wider range of difficulty. Treat an existing bank this way by default instead of replacing it.

Gener og arv (30 December 2026): `/prototyper/gener-arv.html` is a complete vg1 module with Kom i gang, Fagstoff, Oppgavebank and Begreper for seven topics. The owner asked for it to be the model other modules strive for: thorough groundwork in what students are meant to learn, and visually better than Viten's animations. Use real molecular structures and original illustrations in the shared colours. See `docs/gener-arv.md`.
