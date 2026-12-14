---
company: Guesswork
kind: project
role: Game Design & Engineering
period: "Dec 2026"
summary: "A shared word puzzle that brings the group chat into the game: one board, turns you can follow, and a daily puzzle you can share without spoilers."
website: https://guesswork.designedbyalok.com
order: 7
hero: /ideas/guesswork/og.png
projects:
  - title: Core interaction
    description: "One shared board, one guess per turn, with each guess attributed to a player."
  - title: Ways to play
    description: "Solo, pass-and-play, or a shared online room for up to eight people."
  - title: Daily Thread
    description: "Five words with a hidden theme, plus a spoiler-free result card."
---

## Move the conversation onto the board

My friends posted their morning word-puzzle grids in a group chat. The conversation around the results was the best part, but it happened after everyone had already played. I wanted to see what would change if people took turns on one board and had to respond to one another’s guesses.

<figure>
  <a href="/ideas/guesswork/duo.jpg" aria-label="Open this screenshot at full size"><img src="/ideas/guesswork/duo.jpg" alt="Two players on one Guesswork board, with the active turn, an open hint, and each guess labeled with a player name" width="508" height="1100" /></a>
  <figcaption>The shared board keeps the active turn visible and shows who made each guess.</figcaption>
</figure>

## Keep the familiar feedback; change the rules that don’t survive a group

The tiles and keyboard still work as word-puzzle players expect. The six-guess limit didn’t carry over: in a two-person game it would give each person only three turns. The board grows instead, and hints reveal information gradually so a group can keep playing when it gets stuck. Each row keeps its player’s name; the board is both a puzzle and a record of the conversation.

## Let a shared result start the next game

A Daily Thread card shows progress without exposing the words. Its link skips the cover and setup and opens the same daily puzzle for the next player. The recipient can start with the thing their friend shared before choosing a game mode. I’d test that path first on phones: tap a friend’s link, make a guess, reload, and see whether you can pick up the same round.

## Treat interrupted play as part of the design

An early server setup restarted during play and sometimes returned “Room not found.” I moved online room state into Cloudflare Durable Objects and saved changes before replying. The engineering choice protected a specific interaction: people taking turns should be able to come back to their group’s board after a server restart. This is a shipped design and engineering decision, not evidence of player retention.

[Play Guesswork](https://guesswork.designedbyalok.com) · [Read the rules and design notes](/ideas/guesswork)
