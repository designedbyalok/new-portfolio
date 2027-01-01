---
company: Quizdash
kind: project
role: Game Design & Engineering
period: "Dec 2026"
summary: "A live trivia game: everyone gets the same questions at once, and quicker right answers score more. 274 topics, parties, a Daily Quiz and short courses."
website: https://quizdash.designedbyalok.com
order: 9
hero: /ideas/quizdash/og.jpg
projects:
  - title: Core interaction
    description: "Both players answer the same question at the same time. Every right answer scores, and quick ones score more."
  - title: Ways to play
    description: "A live opponent, friends by link or room code, parties of up to eight, challenges for later, solo, or a practice bot."
  - title: Topics and courses
    description: "274 topics, more than 118,000 questions and 12 short courses, with XP and levels for each topic."
---

## Make trivia a race

Trivia on your own is a small yes or no. With someone else looking at the same question, knowing the answer is only half of it: you also have to be quick. Quizdash is built around that race. Everyone sees the same question at the same moment, and gets one answer.

<figure>
  <a href="/ideas/quizdash/question.jpg" aria-label="Open this screenshot at full size"><img src="/ideas/quizdash/question.jpg" alt="A Quizdash World Flags question with a flag, four answers, a countdown and both players' scores" width="508" height="1100" /></a>
  <figcaption>Both players see the same question, with the clock and both scores at the top.</figcaption>
</figure>

## Reward knowing it, and knowing it fast

In the first version, only the first correct answer won the point. Knowing the answer and being half a second late felt the same as not knowing it. Now every right answer scores between 11 and 20 points, depending on speed, and the last question counts double. The clock also fits the question, so a longer one gives you more time to read.

## Give every player someone to play

Play finds a live opponent on the same topic. When nobody is waiting, a player can start against a practice bot, which is always labelled as a bot, or play their side now and be matched later. Friends can join by link or room code, answer a challenge in their own time, or fill a party of up to eight.

## Give every topic its own place

The first version had 21 quizzes and 500 questions. There are now 274 topics and more than 118,000 questions, so finding one matters as much as playing it. Each category has its own color and crayon-style drawing, and a search field sits at the top. Learn adds 12 short courses, from yoga to personal finance.

## Keep sign-in optional

Anyone can open the link and play as a guest, with progress saved on that device. Signing in syncs XP, awards and friends between devices. Live matches run on a Cloudflare Worker over WebSockets, and the server adds up the points, so the browser can't claim a score.

[Play Quizdash](https://quizdash.designedbyalok.com) · [Read the rules and design notes](/ideas/quizdash)
