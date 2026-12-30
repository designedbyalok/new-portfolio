# Learn build plan

Updated Dec 30, 2026, from the second Learn handover (`README.md`, `SCREENS.md`, five sketches) and the code at 36abebd.

Steps 1 to 7 of the first plan are done: content, rules, web screens, sync, the Name That Pose topic, iPhone screens and art. This plan carries on from there. Each step is built on web and iPhone together, with tests, and stops for review.

## Done on Dec 30: all eight courses are switched on

Alok reviewed Yoga Basics, Hatha Yoga, Texts and Philosophy, and the money course, and asked for them. Each has a picture for every unit on web and iPhone. Money Basics is now called Personal Finance, and sits second on the Learn home. The advice line from step 9 is done too.

## Step 8. Add the two new courses, hidden (done Dec 30)

Body, Mind and Food (`body`) and Health, Teaching and Research (`health`): 6 units and 360 questions each. The library becomes 10 courses and 3,840 questions. The other eight courses are identical to the branch.

- Replace `content/learn/library.json`, and add both entries to the Yoga courses in `subjects.json`.
- Leave `visible.json` alone. The Yoga page then shows six courses, the two new ones as Coming soon.
- Update the Yoga subject test, and run `scripts/ios-learn.ts`.
- The art test asks for every drawing, hidden courses included, so it fails until step 17. Let it list `body` and `health` as waiting for art, and remove that in step 17.

**Reviewed:** on Dec 31, 2026 Alok confirmed that both courses have been reviewed. This replaces the handover's rule to keep them out of `visible.json` until their facts were checked.

**Switched on Dec 31, at Alok's request.** Nothing says Coming soon now. Their 50 pictures are drawn too (step 17).

## Step 9. Two small fixes (done Dec 30)

1. **Next unit** after a passed check. `nextInPath` prefers a unit already begun, so this needs its own rule: the next unit in order whose check is not passed, then round to the first one. With nothing left, the button stays Done until step 12.
2. **No true or false in unit checks.** Confirmed by simulation: when every answer is missed, it starts on the third try, and in Name That Pose on the first try, in 4 of 6 units. Every step has at least 9 other questions, so there are always enough. Test: five checks in a row on every unit, none with true or false. Reviews keep them.

All the rules go in `public/learn.js`, which the iPhone app runs too.

## Step 10. Learn on Home (sketch 1, done Dec 30)

One suggestion after Daily Quiz and Your turn, and before Carry on for topics. Reviews due come first, otherwise the next step.

- Only for players who have started a course, and gone after 14 days without a lesson. Progress already stores the day each idea was last asked, so nothing new is saved.
- Home shows at most five suggestions, so Learn can push out Quick match or Something new. Keep Quick match, and drop the second Carry on topic instead.
- Home does not load the course list today. Load it only for players with Learn progress, so that Home stays quick for everyone else.

## Step 11. Learn on the topic page (sketch 2, done Dec 31)

One row under Solo and With friends, on the six topics listed in `SCREENS.md`, and only when the course is visible. Money and economics opens Personal Finance. Play stays the only main button. The topic-to-course list goes beside `subjects.json`.

## Step 12. Course finished, with an award (sketch 5) (done)

The key is `course-<id>.1`, because the account only keeps award keys that end in a number. The medals are drawn in `crayons/detailed/medals.js`. On Course finished the medal hangs in the centre at full size. Dash dances in front of it, steps aside with an arm held out to it, then claps.

- Shows when the last unit check in a course is passed. The main button is See other subjects.
- The numbers can look uneven, because a player can pass checks without doing the steps. Show steps done only when it is above zero.
- Work out the award from the passed checks, and also record it in `earned` as `course-<id>`, so that it follows the account and keeps its date.
- Art: one crayon medal design, with each course's own picture in the middle. Ten in all.

This comes before challenges because it is smaller and needs no server work.

## Step 13. Challenge a friend on a unit (sketches 4 and 5, done Dec 31)

Built on web and iPhone. A Learn challenge gives no XP and doesn't count towards daily goals; it does count as playing that day. Older apps show one as Mixed topics and can play it. No migration was needed. What it had to cover:

- **Questions:** the server builds the deck from the unit's published file, so only visible courses work.
- **What it must skip:** rankings, and also the question statistics, which hold match questions only. It still counts for friend streaks.
- **Older apps:** the challenge list looks up its title and picture by topic. A unit is not a topic, so check what an older iPhone app does with one before release.
- **Clock:** Learn has none, but challenges do. Keep the challenge clock, since it decides ties.
- **After a finished course** there is no single unit to send. Take seven questions from across the course.

Learn's answers are public files, which is another reason these can never be ranked.

## Step 14. Vote on Coming soon courses (skipped Dec 31, not essential)

- A new table, so a new migration (`0018`). One vote for each player and course, which can be taken back.
- No count is shown. The totals are only for us, until there are enough to mean something.

## Steps 15 and 16. Test Me, and XP and daily goals (skipped Dec 31, not essential)

Both stay as built: see the "Built now" column.

| | Built now | First plan | Recommended |
|---|---|---|---|
| **15. Test Me** | Each unit opens with its check | 10 questions across the course, then a unit to start from (sketch 3) | The first plan. One short test places the player in the whole course |
| **16. XP and daily goals** | A finished step counts only for days in a row | Counts for XP and daily goals | Daily goals only. XP sets match levels, and Learn has no clock and public answers |

If Test Me changes, players who already chose it must keep their progress.

## Step 17. Draw the 50 new pictures (done Dec 31)

28 for `body` and 22 for `health`, in the crayon style. The body pictures (heart, airways, kidney, brain, nerve cell, joints) need good references. The review came before these pictures, so someone who knows anatomy should look at the body ones.

Each picture also moves once the player has answered (`public/art/learn/form/`). The 194 older pictures are still.

## Checks by people

Nothing here can be done in code. Each open one holds something back.

| Who | What | Holds back |
|---|---|---|
| Done, Dec 31 | Body, Mind and Food, and Health, Teaching and Research are reviewed | Nothing |
| Someone who knows anatomy | The body pictures | Those pictures |
| Someone who knows yoga | The 60 poses and the yoga pictures | The next deploy |
| A fact check | Name That Pose, AI, Logic and Maths. The other six courses are reviewed | The next deploy |

## Before the next deploy

- The Learn table (`0017`) and all 114,970 match questions are already in the live database. The import does not need to run again: Learn questions are files, not database rows.

## Leave alone

Live matches, rankings, question ids, and any new hidden course until its facts are reviewed.
