---
company: Quizdash
kind: project
role: Game Design & Engineering
period: "Dec 2026"
summary: "A real-time 1v1 trivia game: the same questions for both players, ten seconds each, and the first correct answer wins the point."
website: https://quizdash.designedbyalok.com
order: 9
hero: /ideas/quizdash/og.jpg
projects:
  - title: Core interaction
    description: "Two players answer the same question at the same time, and the first correct answer wins the point."
  - title: Ways to play
    description: "Quick match against a live opponent, a friend invited by link or room code, or practice with a bot."
  - title: Topics and XP
    description: "21 topics and 500 questions, with XP and levels kept for each topic in the browser."
---

## Make trivia a race between two players

Trivia on your own is a small yes or no. With someone else looking at the same question, knowing the answer is only half of it: you also have to be quicker. Quizdash is built around that race. Both players see the same question and four answers, have ten seconds, and get one answer each. The first correct answer wins the point, and the other player can still answer correctly to earn XP.

<figure>
  <a href="/ideas/quizdash/question.jpg" aria-label="Open this screenshot at full size"><img src="/ideas/quizdash/question.jpg" alt="A Quizdash Movies question with four numbered answers, a ten-second timer, and both players' scores" width="508" height="1100" /></a>
  <figcaption>Both players see the same question, with the timer and both scores at the top.</figcaption>
</figure>

## Keep the score easy to read

QuizUp, the head-to-head trivia app that closed in 2021, used short challenges, friend and random matches, and XP for each topic. Quizdash borrows that shape and keeps scoring simple: every question is worth one point, so the score counts the questions each player won. A level score after the last question stays a tie.

## Give every player someone to play

Play now queues a live opponent for seven mixed questions. Invite friend opens a room with a link and a five-character code. Picking a topic starts a match of 5, 7 or 10 questions against a live opponent, a friend, or Dash, the practice bot. When nobody is waiting in the queue, a player can switch to Dash, which is always labeled as a bot.

## Let progress work without an account

Each correct answer earns 10 XP for its topic, plus 5 for winning the point, and every 100 XP adds a level. Progress, topic levels and the last 50 matches stay in the browser, so there is no sign-up. Live matches run on a Cloudflare Worker over WebSockets, with a Durable Object for the shared queue.

[Play Quizdash](https://quizdash.designedbyalok.com) · [Read the rules and design notes](/ideas/quizdash)
