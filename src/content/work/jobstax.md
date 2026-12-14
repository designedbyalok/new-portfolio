---
company: JobStax
kind: project
role: Creator & Solo Builder
period: "May 2026"
summary: "A job tracker built around one moment: save a listing, then see what needs a follow-up without rebuilding the context."
website: https://jobstax.vercel.app
order: 4
logo: /icon-stax.svg
projects:
  - title: Capture
    description: "Paste a listing. Review what the parser finds, and fill in what it misses."
  - title: Follow-up
    description: "One card holds the recruiter, résumé version, notes, and next action."
  - title: Release
    description: "Closed beta. Eight days from first commit to the first production deployment."
---

## The job was remembering what happened last

The application itself rarely starts in the tracker. It starts with a job listing, the PDF you sent, or a reply in your inbox. A useful tracker has to make it easy to save that first fragment and find the rest of the context when you return. I designed and built JobStax as a solo project around those two moments.

## Start with the link, not the form

A new application sometimes has just one piece of reliable information: a URL. JobStax starts there. It tries to pull in the title, company, location, and salary, then lets you review the result. When extraction fails, there’s a manual path so a broken parser doesn’t mean losing the listing. Incomplete information is fine at capture time; the user can finish the card later.

## Put context next to the next action

A spreadsheet shows more applications at once. I chose a board that shows fewer cards because I wanted each card to hold its own history: contacts, notes, the last interaction, and the résumé version sent. That last detail is why the résumé editor belongs here. A new draft doesn’t erase which version went to a recruiter. The trade-off is less density in exchange for less reconstruction when a conversation picks up again.

<figure>
  <img src="/images/work/jobstax-board.webp" alt="Abstract arrangement of application cards on a board" width="1400" height="900" />
  <figcaption>Concept illustration of the card-based board, not a product screenshot.</figcaption>
</figure>

## Batch reminders instead of sending another stream of alerts

A timestamp makes a stale application visible while you’re already on the board. A weekly digest brings applications that have gone quiet back into view. I kept both signals and skipped individual pings: a tool for a job search shouldn’t create a second inbox to clear.

## What shipped and what I’d test next

The closed beta included the five-stage board, link capture for five listing platforms, a weekly digest, and a résumé editor with a live preview and PDF export. The eight days are a build timeline, not a measure of adoption or time saved. I’d next watch someone reconnect an application after a week away: can they tell which résumé they sent, what happened last, and whether it’s time to follow up without leaving the board?

[Visit JobStax](https://jobstax.vercel.app)
