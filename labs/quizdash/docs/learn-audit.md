# Learn: audit, ideas and new courses

31 December 2026. Nothing here is in the app yet. One trial lesson exists (section 6).

How this was done: I read our Learn code and measured every question that lessons use, looked at 60 single screens and four onboarding flows on Mobbin, and searched for research on learning and on what people in India need to know. I read the research as search summaries, not full papers. Nobody has tested Learn with real players yet, so the priorities are my judgement.

## 1. Where Learn stands

| What | Now |
|---|---|
| Size | 10 courses, 384 lessons, 2,304 questions in lessons, plus spares for checks and reviews |
| Subjects | 6 of the 10 courses, and 59% of lessons, are yoga |
| Question types | 80% multiple choice, 9% put in order, 7% true or false, 4% slider |
| Pictures | 208 of 216 questions in Name That Pose; about 8% in the other nine courses |
| Difficulty | 56% easy, 7% hard |

### Already good, keep it
- **Every question explains its answer** and names a source. Many of the apps I looked at show only the right answer.
- **Ideas come back.** Missed ideas return after 1, 3, 7 and 21 days, and right ones after 7 and 21. Practice testing and spaced practice have the strongest evidence of the ten study techniques in the best-known review [1, 2].
- **Guess first, then learn why.** Guessing before being taught can help, as long as the right answer follows [3]. Ours always does.
- **No timer in lessons**, and a missed question gets one more try.
- **Answers don't give themselves away.** The right answer is the longest option 9 to 24% of the time, depending on the course. Chance would be about 25%.

### What holds it back
1. **It tests more than it teaches.** A lesson is a line of text, six questions and a score. The idea it is about appears only on the last screen.
2. **Every lesson feels the same.** All 384 open with Dash waving above a sentence, then mostly four options. This is probably the "monotonous" feeling.
3. **A wrong answer gets a general reason.** It explains the right answer, but not why the one you picked is wrong.
4. **You can't look back.** Learned ideas become a star and a number. There is nowhere to reread them.
5. **A course doesn't sell itself.** It opens straight onto the path. It never says what you will be able to do, or how long a lesson takes.
6. **Little stretch.** "Know the Basics" skips the opening scene, but asks the same questions.

## 2. What other apps do well

| App | What it does | What we could take |
|---|---|---|
| Brilliant | You [solve by moving things](https://mobbin.com/screens/f332bf9f-b059-4b2d-89aa-c9226ace3557), then [see your answer play out](https://mobbin.com/screens/e022666a-34f8-4241-8d48-9613e578b033) | Let the picture react to the answer |
| Nibble | [Match pairs](https://mobbin.com/screens/f3c4524f-0b62-47b0-8932-8ad22c18f09b), [build a dish piece by piece](https://mobbin.com/screens/f36293f7-2279-42f1-aaef-ecc65e91f036), [finish the sentence](https://mobbin.com/screens/dd1493c3-ea52-435a-80f6-b7d4dd15e72e) | New exercise types that suit our crayon art |
| Wealthsimple | [One idea shown as two pictures side by side](https://mobbin.com/screens/79b178cc-cb32-4d16-9b94-e43a9bf420cf) | An idea card with one clear drawing |
| Duolingo | [Explain my mistake](https://mobbin.com/screens/81b520ac-e864-4e64-bc18-f16caca3b124) and [a list of recent mistakes](https://mobbin.com/screens/8cde9130-c7ea-42f9-ae63-ea16351abc45) | A reason for the option you chose, and a place for mistakes |
| Quizlet | [Kind words when you miss](https://mobbin.com/screens/4f303c97-3a12-49ee-83ab-97254c04e17b) | A softer tone than "Not quite" |
| Blinkist | [What you'll cover](https://mobbin.com/screens/2b06579d-46d2-451d-bb87-8e46b1223d2e), in three lines | A short course opening |
| Babbel | [What you'll learn, on each lesson](https://mobbin.com/screens/5fb8e9e7-c029-46c0-a1ab-76a5251bc290) | A plain promise for each unit |
| Finimize | [Each subject asked as a question](https://mobbin.com/screens/2306c931-4af9-46dc-a075-702324d08c8c) | "Can you trust a headline?" instead of "6 units" |
| GoHenry | [A scene for each subject, grouped by level](https://mobbin.com/screens/9bcd500f-f446-492e-8af1-1a50702b6db5) | Course cards that are scenes, not objects |
| Headway | [Saved cards to repeat](https://mobbin.com/screens/be1d02b1-0cae-4045-bb28-2fb90803e138) | A collection of what you've learned |

**Leave out:** speed scores on the end screen, warnings that you will lose XP if you quit, long sign-up questionnaires, and claims such as "remember 3x more". They push people without helping them understand.

## 3. A better lesson

Now: scene, six questions, score.

Proposed, still about six taps of answering:
1. **Scene with a picture.** One drawing of the situation, with Dash in it.
2. **Two guesses.** Everyday questions, before anything is taught.
3. **The idea.** One sentence and one drawing. We already have the sentence for all 384 lessons.
4. **Three to use it.** At least one is not multiple choice.
5. **One in real life.** A situation where it matters.
6. **Keep it.** The idea joins your collection, with one thing to try today.

### What to build, in order

| | Change | Why this place | Size |
|---|---|---|---|
| 1 | Show the idea in the middle of the lesson | Fixes the biggest problem, and the words exist | Small |
| 2 | Match pairs, sort into two groups, tap the picture | Breaks up the multiple choice | Medium |
| 3 | A reason for each wrong option, starting with the most-missed questions | Most useful at the moment of a mistake | Medium, mostly writing |
| 4 | "What you've learned": idea cards by course, plus mistakes to go over | Makes progress something you own | Medium |
| 5 | Course opening: three things you'll be able to do, and the time for a lesson | Helps people choose | Small |
| 6 | Pictures for scenes, one course at a time | Biggest visual gain, but 384 is a lot. One per unit is 64 | Large |
| 7 | Harder questions for "Know the Basics" | Gives that choice a meaning | Medium, mostly writing |

### Something only that course can do
- **Yoga:** a breathing guide that Dash breathes along with; tap the joint that bends.
- **Personal Finance:** split a salary between jars, and watch savings grow as you drag the years.
- **Artificial Intelligence:** sort examples to train a tiny model, then see what it gets wrong.
- **Logic:** fill the grid yourself instead of choosing the finished one.
- **Everyday Maths:** drag a price tag as discounts stack up.

### Design direction
- **Give each course its own place**, such as a market for Finance or a workshop for AI. The path, scenes and medal then belong together.
- **One drawing does the teaching.** Use before and after, or two things side by side, in the crayon style. A big scene uses the rich version, with clear lines and strong colour.
- **Let Dash act, when it is part of the story.** Dash carries the shopping or falls for the scam, instead of waving each time.
- **Write course cards as questions**, such as "Why does your EMI barely shrink?"

## 4. What to teach next

I chose topics that people can use this month, that suit short lessons, and that our quiz topics already lead to.

| | Course | Why | Quiz topics that lead to it |
|---|---|---|---|
| 1 | **Can You Trust It?** Fake news, edited pictures, misleading charts | A Cambridge team found people rated fake news 21% less reliable after a short game on its tricks [4] | True or false myths, Social media |
| 2 | **Staying Safe Online** | Indians reported losing about ₹22,495 crore to cyber fraud in 2025 [5] | Cybersecurity, Smartphones |
| 3 | **First Aid** | Studies put bystander CPR in India at about 1 to 10%, against about 40% in Japan and the US [6] | Medicine, Biology |
| 4 | **How India Works** Constitution, rights, courts, your vote | The only figures I found are old: under 40% constitutional literacy in 2015 [7] | Indian Parliament, India GK |
| 5 | **How Your Mind Tricks You** Habits, memory, bias | Useful daily; Nibble and Imprint both teach psychology | Psychology |
| 6 | **Why Things Work** Fridges, planes, rain, electricity | Suits drawings that move | Physics, Weather, Inventions |
| 7 | **Chess from Zero** | You learn by moving pieces; Duolingo lists a chess course too | Chess |
| 8 | **Look at Indian Art** Styles, temples, textiles | Fits our art, and few apps teach it | Indian arts, Architecture, Monuments |
| 9 | **Kitchen Science** Why dosa ferments, why onions sting | Familiar and fun | Indian food, Fruits and spices |
| 10 | **Speak and Write Clearly** | Useful for work, but hard to teach with fixed answers | English words |

**Overlap to manage:** Personal Finance already has a unit on scams. Staying Safe Online should cover accounts, privacy, links and devices, and point to that unit for money scams.

**Leave for later:** languages and coding, which need far more than short quizzes, and stock picking, which is risky to teach as a game.

### Three courses in outline
**Can You Trust It?** Who Said It · Headlines That Hook · Pictures Out of Place · Charts That Mislead · Made by AI · Check It in a Minute

**Staying Safe Online** Passwords and Passkeys · Links and Fake Sites · Your Phone's Permissions · What You Share · Shared and Family Devices · When Something Goes Wrong

**First Aid** Is It Safe to Help? · Calling for Help · Not Breathing · Bleeding and Burns · Choking and Fainting · Everyday Injuries

First Aid needs a qualified trainer to approve every question, should say that it doesn't replace hands-on training, and should come after the first two for that reason.

## 5. What the checks changed

I tested this plan against our own code and the research. The lesson shape holds up, but ten things needed fixing.

| | Problem | Fix |
|---|---|---|
| 1 | Two wrong first tries mark an idea as missed, so the opening guesses would count against people | Never score the opening guesses, and say so on screen |
| 2 | The iPhone app only knows today's four question types. A new type could stop an older app from opening the whole unit (read from the code, not tested) | Publish new-style courses as a separate content version, and release the app first |
| 3 | Checks, reviews and friend challenges reuse lesson questions | Keep enough ordinary questions in every unit for those |
| 4 | Showing the idea just before "use it" makes those questions an echo | Always use a new place or situation |
| 5 | Charming but unrelated details lower test scores, in a review of 58 studies [8] | Every drawing must do some teaching. Dash appears when part of the story, not beside every question |
| 6 | Five people can't prove that one version wins | Use them to find confusion. Later, measure finishing, coming back, and answers right a week later |
| 7 | Leaving halfway loses the lesson | Save the place in longer lessons |
| 8 | Dragging shuts some people out | Everything can be done by tapping or by keyboard |
| 9 | A drawing for every lesson is too much work | One place for each unit, built in layers so that things can appear, vanish and move |
| 10 | "One thing to try today" can nag | Optional, with no reminder and no streak |

**Still open:** sound, Hindi, and seeing which screen people leave on.

## 6. The first new course: How Your Mind Tricks You

The ten courses we have stay as they are. This is a new psychology course, built only in the new way.

**Why psychology:** the lesson can play the trick on you before it explains it. That is hard to do in a book, it suits drawings, and the facts age slowly.

**Why not the others first:** philosophy rarely has one right answer, so fixed answers would flatten it. (Solved since: see [the Philosophy plan](philosophy-plan.md).) Chess would be a great course, but needs a working board first.

| Unit | You find out | Its place |
|---|---|---|
| 1. Memory Rebuilds | Why you remember things that weren't there | Dash's study |
| 2. What You Miss | How much you don't see while looking for something else | A busy railway platform |
| 3. Numbers That Pull | How the first price you see moves your guess | A market |
| 4. Proving Yourself Right | Why we look for proof and skip the test that could fail | A detective's desk |
| 5. The Crowd and You | When other people change your answer | A cricket stand |
| 6. Habits That Stick | What makes a habit easier to keep | A kitchen in the morning |

**Keep away from:** the Body course's lessons on attention, memory and learning, and the Logic lessons on quick answers and "more detail, less likely".

**Evidence:** some famous findings have not held up, so every study needs checking before its lesson is written.
- **Used in lesson 1:** the 1981 office study, where 9 of 30 people remembered books that weren't there [9]. I read a summary, not the original paper.
- **Looks solid:** the pull of a first number, which held up across 36 groups.
- **Left out:** willpower "running out", being "primed" by words, and the "smashed" cars experiment, which has been hard to repeat.

### Where it stands
The whole course is written, to the same size as the yoga courses: 6 units, 36 lessons and 360 questions (six in each lesson and four in reserve). It lives in `prototypes/learn-mind/`.

- **The words:** `course/unit1.json` to `unit6.json`, in the same shape as the app's own library. Every wrong answer has its own short reason.
- **The evidence:** `course/evidence1.md` to `evidence6.md` say what each study found, how it was read, whether it held up, and what the writer was least sure of. Someone other than the writer then checked every unit; their changes are at the end of each file.
- **The rules:** `course/BRIEF.md` has the writing and evidence rules. `bun course/check.ts 3` checks unit 3 against them.
- **In the app:** the course is in Learn on the web, as the Psychology card. Its text is `content/learn/mind.json`, now the only copy to edit. The screens of the tricks are in `web/tricks`, loaded only when one is played, with `public/tricks.css` and `public/art/mind`. `web/tricks.jsx` connects them to the app. The opening, questions, reasons, checks, reviews, challenges, saving and medal are the app's own.
- **Every lesson has its own trick.** One without a trick would open with two unscored guesses and the idea instead (`plain` in `web/tricks/index.js`).
- **The iPhone app** plays all 36 tricks too, in the web's own screens, with the app's questions and end screen around them. It works offline once a unit has been opened. Tried in the simulator, not on a real iPhone.
- **Testing:** `prototypes/learn-mind/drive.js` plays lessons in the real app. The page in `prototypes/learn-mind` is the old trial and is no longer updated.
- **The drawings:** big scenes, and anything shown large, use the rich crayon style: strong colour, an ink line, and trees and bushes made of real leaves and flowers. Small things on cards stay softer. `rich.js` lists the rich ones with each scene's colours, `render.sh` draws them, and `export.ts` writes them to `public/art/mind`. What stands inside a scene is in its `in` folder.
- **The page:** `bun prototypes/learn-mind/server.ts` opens it on port 3246. `bun course.ts` puts the units into the page. `play.html` plays every lesson at three screen sizes and lists anything that breaks.

**Unit 1 is fully drawn and playable.** Each lesson plays its trick first:

| Lesson | Its opening |
|---|---|
| The Room You Remember | Look round a study, then say what was in it |
| The Word That Wasn't There | Ten words, and one you'll swear you read |
| Who Told You That? | Six bits of news, a short break, then where each came from |
| Sure Isn't the Same as Right | Pick Dash's clock and say how sure you are |
| The Detail That Slipped In | See an accident, read Dash's note, recall the ball |
| The Case of the Missing Laddoos | Five statements, one feather and one photo |

**Unit 2 is fully drawn and playable too**, on the railway platform:

| Lesson | Its opening |
|---|---|
| Look for One Thing, Miss Another | Count yellow bags for 15 seconds, while a goat strolls through |
| What Changed? | A goods train hides the chai stall, and the awning changes colour |
| Two Things at Once | Tap 1 to 8, then 1, A, 2, B, with both rounds timed |
| What Jumps Out | Find an orange suitcase, then a red one with green straps |
| You See What You Expect | A sign with a doubled word slides past in three seconds |
| The Case of the Lost Suitcase | A suitcase slides across in full view while tea is poured, then four honest witnesses |

It differs from the written plan in three small ways: the awning goes from red to blue, the sacks are brown, and question 2.6.2 now says the matching case at lost property isn't Farida's, so it doesn't solve the case early.

**Unit 3 is fully drawn and playable too**, at the market:

| Lesson | Its opening |
|---|---|
| The First Number You Hear | Guess the marbles in two jars after two different cards, then find out it was one jar |
| Same Facts, Different Words | Rate four snack stalls by their signs. Two are the same kitchen |
| When Losing Hurts More | Rate finding and losing ₹5, then ₹500, and compare your own bars |
| Already Paid For | Two tickets for the same evening, and one cost three times as much |
| The Easy Choice Already Made | Fill in an order slip that came with two boxes ticked |
| The Case of the Costly Carpet | Find the five things in a carpet shop that pushed the bill up |

The numbers in its explanations (offers, bags, the carpet bill) are made up, and each screen says so.

**Unit 4 is fully drawn and playable too**, at the detective's desk:

| Lesson | What you do |
|---|---|
| The Test That Could Fail | Test number cards against a puzzle box's secret rule, then name the rule |
| You Find What You Look For | Book one of two hotels, open four of its eight reviews, and see which pile they came from |
| What Comes to Mind First | Watch 13 travel cards, then say if there were more beach or hill places |
| How Common Is It, Really? | Guess how many of a shop gate's beeps are real, then see 1,000 shoppers as dots |
| “I Knew It All Along” | Rate how likely an ending seemed, then learn a coin toss picked it |
| The Case of the Obvious Thief | Weigh six clues about Dev, then cut the five strings that hold the blame up |

Its drawings are in `prototypes/learn-mind/case-things.js`.

**Unit 5 is fully drawn and playable too**, at the cricket stand:

| Lesson | What you do |
|---|---|
| Everyone Else Said So | Match a line after four others in the row have all given the wrong answer |
| Will Somebody Help? | Guess how many of ten filmed quarrels had someone step in |
| Everyone Thinks Like Me | Pick a seat, then guess how many fans in 100 would sit there too |
| Rude, or Just Late? | Judge a spilled chai from a close-up, then see the wider view |
| Fewer Eyes Than You Think | Guess how many of 100 students noticed a loud T-shirt |
| The Case of the Silent Stand | Match five notes to the thought behind each, then help each fan speak up |

Its drawings are in `prototypes/learn-mind/stand-things.js`. People are only seen from behind, from above or as hands.

**Unit 6 is fully drawn and playable, which completes the course**, in the kitchen:

| Lesson | What you do |
|---|---|
| The Same Cue Every Day | Make seven quick cups of tea; before the last, the sugar and salt swap places |
| How Long Does It Take? | Guess how strong a habit is after one missed day, then see the line hardly move |
| If This, Then That | Sort spoons and forks while remembering to water the tulsi, then try again with a plan |
| Move the Biscuits | Take three biscuits from a near tin or a far one, then see the tins swapped |
| Future You | Pick a film for tonight and one for ten days' time, then compare the two |
| Fix One Morning | Choose what to change in Meher's kitchen, then mend the morning step by step |

Its drawings are in `prototypes/learn-mind/kitchen-things.js`. No question in the course is waiting for a picture any more.

### Limits to be honest about
- Many papers could only be read as abstracts, because their publishers refuse automated reading. The evidence files say which.
- Most of the studies were done with students in North America and Europe. Lesson 1.6 tells players so.
- Some openings are new versions of real experiments. Nobody has tested how many players they catch on a phone.

## 7. What to do next
1. **Play units 1 to 4** and change what feels wrong.
2. **Watch five people play them**, and fix what confuses them.
3. ~~Build and draw the openings for unit 6, with its 6 pictures.~~ Done on 31 December 2026.
4. **Put it in the app** on web and iPhone, with the fixes above. The updated iPhone app has to come out first.

## Sources
1. [Dunlosky and others, ten learning techniques](https://scholars.duke.edu/publication/954654)
2. [A meta-analysis of the same ten techniques](https://www.doi.org/10.3389/feduc.2021.581216)
3. [The pretesting effect and feedback, 2025](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12292081/)
4. [Cambridge on the Bad News game](https://www.cam.ac.uk/research/news/fake-news-vaccine-works-pre-bunk-game-reduces-susceptibility-to-disinformation). The study is by the game's own team. A [later paper](https://fis.uni-bamberg.de/bitstreams/8c207b55-f027-4509-a417-ee0ad79ea76b/download) found it works better with feedback after playing.
5. [ThePrint on the 2025 figures given to Parliament](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930). Another official count is lower, at about ₹19,813 crore.
6. [ORF on first aid and CPR in India](https://orfonline.org/expert-speak/prioritising-first-aid-cpr-and-bls-training-for-a-healthier-india)
7. [Deccan Herald on constitutional literacy](https://www.deccanherald.com/india/know-your-rights-study-constitution-3291585)
8. [Washington State University on irrelevant details in lessons](https://news.wsu.edu/press-release/2020/03/19/seductive-details-inhibit-learning)
9. [A summary of the office study](https://www.themantic-education.com/ibpsych/2021/10/15/key-study-the-office-schema-study-brewer-and-treyens-1981/), and the [original paper](https://doi.org/10.1016/0010-0285(81)90008-6)

Also used: [Nibble's topics](https://nibble-app.com/learn), [Imprint's subjects](https://apps.apple.com/app/id1482780647), [Duolingo's courses](https://mobbin.com/screens/23ddabe7-0134-4445-a322-b546a1e5447e).
