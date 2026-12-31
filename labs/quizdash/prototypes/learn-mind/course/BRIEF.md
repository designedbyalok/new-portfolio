# How Your Mind Tricks You: the writing brief

A complete psychology course for Quizdash Learn. Players are mostly adults in India, on phones, with no background in psychology.
Six units, six lessons each, ten questions a lesson. Each writer owns one unit.

## The course (stay inside your unit; the others are being written by someone else)
1. `mind1` **Memory Rebuilds** (place: Dash's study): The Room You Remember · The Word That Wasn’t There · Who Told You That? · Sure Isn’t the Same as Right · The Detail That Slipped In · The Case of the Missing Laddoos
2. `mind2` **What You Miss** (place: a busy railway platform): Look for One Thing, Miss Another · What Changed? · Two Things at Once · What Jumps Out · You See What You Expect · The Case of the Lost Suitcase
3. `mind3` **Numbers That Pull** (place: a street market): The First Number You Hear · Same Facts, Different Words · Losing Hurts More · Already Paid For · The Easy Choice Already Made · The Case of the Costly Carpet
4. `mind4` **Proving Yourself Right** (place: a detective’s desk): The Test That Could Fail · You Find What You Look For · What Comes to Mind First · How Common Is It, Really? · “I Knew It All Along” · The Case of the Obvious Thief
5. `mind5` **The Crowd and You** (place: a cricket stand): Everyone Else Said So · Will Somebody Help? · Everyone Thinks Like Me · Rude, or Just Late? · Nobody Is Staring · The Case of the Silent Stand
6. `mind6` **Habits That Stick** (place: a kitchen in the morning): The Same Cue Every Day · How Long Does It Take? · If This, Then That · Move the Biscuits · Future You · Fix One Morning

The sixth lesson of each unit is a case: a small everyday mystery or problem that needs all five earlier ideas and teaches no new one. Its questions should mix the ideas so the player must work out WHICH one is at work.
Titles may be improved if the evidence demands it; say so in your notes.

## Evidence rules (the most important part)
- Find and OPEN real sources: the original paper or its abstract page (doi, PubMed/PMC, publisher, university repository), replication projects, systematic reviews, then good secondary sources (OpenStax Psychology 2e, APA, BPS, university pages). Search snippets are not enough for a number.
- For every famous study, look for replications. Say plainly what held up, what shrank and what failed. If a finding failed or is disputed, either leave it out or teach the dispute honestly in one question.
- Known problems, do not teach as fact: ego depletion, social priming, the "smashed cars" word experiment, power poses, the Stanford prison experiment as proof, marshmallow test as destiny, "21 days to a habit", learning styles, "we use 10% of the brain", the original telling of the Kitty Genovese story, Dunning-Kruger as "stupid people are confident".
- Never invent a number, a quote, a study or a link. If you cannot confirm it, don't use it. Every link must be one you opened successfully (or a doi whose abstract page you confirmed).
- Say who was studied when it matters ("85 students in California"). Avoid "studies show" and "we all". Most of this research used Western students; note it where it limits the claim. Look for Indian or non-Western evidence and use it where it is good.
- Nothing that sounds like diagnosis, therapy or medical advice.

## Writing rules
- Everyday English, short sentences, friendly, never talking down. Contractions fine. No jargon in a question unless the question teaches the word. No emoji. No em dashes (the character — is rejected). Curly quotes “ ” and ’ only. No < or >.
- Settings from ordinary Indian life, varied: trains, markets, family groups, offices, hostels, cricket, kitchens. Names varied across regions and religions. Use “they” for named people.
- Questions make the player USE an idea in a new situation, not recall a researcher's name. Never ask for dates or names of psychologists.
- The first two questions of a lesson are easy guesses that work before the idea is taught. Questions 3 to 5 use the idea in new places. Question 6 is a real-life decision.
- Four options, one clearly right, three tempting for a real reason. Options of similar length: the right one must be the longest in no more than a quarter of your questions. Don't repeat the prompt's key word only in the right option. No “all of the above”.
- Prompt at most 150 characters; option at most 48; why at most 190; idea at most 90; scene at most 170; title at most 34.
- Never contradict or repeat another lesson. Already taught in other courses, so avoid: attention and memory basics, how we learn, personality, sleep stages (Body); “more detail, less likely”, false choices, attacking the person, correlation is not cause, the bat-and-ball quick answer (Logic); working out discounts, averages, chance (Maths); saving, loans, scams (Money).

## Mix in each lesson (6 `play` + 4 `reserve`)
- Mostly `choice`. In each lesson: 1 or 2 `order` or `estimate`, about 1 `picture`, and a `truefalse` in about every other lesson. Never two of the same non-choice kind in a row.
- Levels: play about 3 easy, 2 medium, 1 hard; reserve 1 easy, 2 medium, 1 hard. Hard means a subtle situation, never obscure facts.
- `estimate` only for a real figure from a source. Tolerance about 5 to 10% of the range. The answer must sit on a step from min.
- `order` has 4 items with one defensible order.
- `picture` describes ONE clear drawing, in the unit's place where possible. It must do teaching work: the player has to look at it to answer. No people's faces: show things, hands, or Dash the bird only when the story needs them. Never emoji.

## File format: `unitN.json` in this folder
{"id":"mind2","number":2,"title":"What You Miss","promise":"one plain sentence: what you'll be able to do","place":"what the drawn place looks like, 2 sentences","steps":[STEP x6]}
STEP = {"id":"mind2.1","number":1,"title":"","idea":"one sentence to keep","scene":"the everyday situation that opens the lesson",
 "trick":{"kind":"one of: look-and-recall, spot-the-change, pick-one, guess-a-number, sort, tap-the-picture, choose-a-path, rate","setup":"exactly what the player sees and does, 2 to 4 sentences","reveal":"what the screen shows afterwards","caught":"line if the trick worked on them","notcaught":"line if it didn't, still teaching the idea"},
 "explain":{"text":"2 or 3 short sentences that explain the idea","picture":"the one drawing that explains it, and what the player can move in it"},
 "study":{"text":"one or two sentences on the best evidence, with who was studied","sources":[SOURCE]},
 "try":"one optional thing to do today, under 140 characters",
 "play":[Q x6],"reserve":[Q x4]}
Q ids run mind2.1.1 to mind2.1.10 (play 1 to 6, reserve 7 to 10). Every Q has id, kind, level, prompt, why, sources (array of {"name","url"}, https only; [] only when the answer is plain reasoning).
- choice: options (4 strings, RIGHT ONE FIRST), "answer":0, and "wrong": 3 short reasons, one for each wrong option in order, each at most 110 characters, kind and specific
- picture: as choice, plus "picture": the drawing, described fully
- truefalse: "answer": true or false
- estimate: "answer","min","max","step","tolerance", optional "unit"
- order: "items" (4, in the right order), "ends": ["first end label","last end label"]
The trick must be honest: it can catch people, but must never humiliate them or lie about results. It is never scored.

## Also write `evidenceN.md`
For each lesson: the main claim; each study used (who, how many, what was found, exact figure you use), link, whether you read the full text, the abstract or a summary; replications and doubts; what you left out and why. End with "Least sure about": the 3 to 5 items a checker should look at first.

## Before you finish
Run `bun check.ts N` from this folder and fix everything it reports. Read every question once as a player: is any other option also defensible? If so, rewrite it.
