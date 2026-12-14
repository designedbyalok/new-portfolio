---
company: Mantel
kind: project
role: Creator & Solo Builder
period: "Oct 2026 – Present"
summary: "A content studio for a site you already own, designed to make a failed deployment as clear as a successful publish."
website: https://mantelcms.com
order: 7
hero: /projects/mantel/home.jpg
logo: /projects/mantel/logo.svg
photos:
  - src: /projects/mantel/phone-home.jpg
    caption: Home on a phone. Mantel installs as an app, with a tab bar, a quick + for new pieces and drafts that keep working offline.
    aspect: 390 / 844
  - src: /projects/mantel/phone-editor.jpg
    caption: The same editor on a phone, so a small update doesn't have to wait for a laptop.
    aspect: 390 / 844
projects:
  - title: First commit to working studio
    description: "3 weeks (9–29 Oct 2026)"
  - title: Content collections
    description: "21, from blog and case studies to books, films, places and uses"
  - title: Recovery points per piece
    description: "Up to 100, saved privately as you write"
  - title: Cookies set by its analytics
    description: "0"
---

## I. What Mantel is

I wanted to add a book to my portfolio. I ended up thinking about content schemas, a separate studio, and where the cover image should live. That was the wrong amount of effort for a small edit.

The harder problem appeared at the other end of the journey: when I click Publish, how do I know a reader can see the change? For a site that has to build, saving content and serving the new page are different events.

<figure>
  <a href="/projects/mantel/editor.jpg" aria-label="Open this screenshot at full size"><img src="/projects/mantel/editor.jpg" alt="The Mantel editor with a draft, an outline, and Preview and Publish controls" width="1280" height="900" /></a>
  <figcaption>The editor handles the draft. The release and hosting status answer a different question: what can the reader see?</figcaption>
</figure>

**My role:** I designed and built the studio, publishing model, and the portfolio’s Astro reader. **Status:** End-to-end pilot; this case does not claim that the portfolio migration is complete.

### One edit, three states

| What happened | What I need to know |
| --- | --- |
| I updated the description and closed my laptop. | The draft is saved. Visitors still see the last live version. |
| I published the draft. | There is a specific release for the host to build. I can identify the content it is meant to serve. |
| The host reported a failure. | The new release is not confirmed live. I can retry or investigate without treating the content as lost. |

I did not want one green checkmark to stand for all three. The build can fail after the content is saved; if the interface hides that boundary, the writer can’t tell whether to rewrite, retry, or do nothing.

## II. Why I started it

This portfolio ran on Sanity. It worked, but every small change carried the weight of a developer tool: schemas to keep in sync, a separate Studio to deploy, images living on someone else's CDN, and content split between Sanity documents and Markdown files in the repository, each with its own fallback rules. Adding a book I had just finished felt like a maintenance task.

In early October 2026 I wrote a product plan to replace that content layer with something of my own. The question behind it was simple: what would a CMS look like if it were built for one person's website rather than for an editorial team? It should make writing and small updates feel easy, keep the website I had already designed, and never trap the content inside the tool.

My own portfolio is the first customer. Every collection in Mantel exists because this site needed it, and the site's Astro build already has an adapter that reads from Mantel.

## III. What it is trying to achieve

The first milestone in the plan was one complete loop:

> Sign in → write a post → upload a photo → save a draft → preview → publish → see it on the portfolio → see how it is read → export everything.

Beyond that loop, Mantel is aiming for four things.

**Less upkeep.** Updating a personal site should take as long as the update itself. Writing, adding a project or logging a film should not mean opening a code editor or redeploying a schema.

**Room for the whole person.** A portfolio is more than a list of projects. Mantel treats books, films, photos, places and uses as first-class collections, and it can suggest sections a site doesn't have yet.

**Honest publishing.** "Published in the CMS" and "live on the website" are different states, and the studio shows them separately. A failed build should come with a reason and a retry button, not a green tick.

**No lock-in.** Your content, its history and your original images can be exported at any time, without any of your provider credentials.

<figure>
  <a href="/projects/mantel/books.jpg" aria-label="Open this screenshot at full size"><img src="/projects/mantel/books.jpg" alt="The Books collection in Mantel with a book open in a side panel showing title, reading status, rating and dates" width="1280" height="900" /></a>
  <figcaption>Collections have fields that fit them. A book keeps its reading journey: status, rating, and when you started and finished.</figcaption>
</figure>

## IV. Five design decisions

### 1. Bring your site, don't rebuild it

Onboarding connects GitHub, then Vercel or Cloudflare Pages, and lets you pick a project. Mantel reads the Markdown and frontmatter already in the repository and can import from Sanity, copying every image into its own media library in the background. Reads are budgeted so a large repository fits the Cloudflare Workers free plan, and if onboarding stops partway it resumes instead of starting over. Errors are written in plain language.

### 2. Publishing is a snapshot, not a sync

Each publish creates an immutable release. The website build reads one pinned release, so a publish during a build can't mix old and new content, and the site integration needs to make fallback behavior visible to avoid mistaking older content for that release. Renamed pieces get redirects automatically. Hosts report back whether a build is building, live, failed or unknown, and failures can be retried.

### 3. Analytics that respect the reader

Mantel's analytics are its own: a small, cookie-free script that stores daily counts and no IP addresses or user agents, and drops bots. Installing it is one click. Mantel detects the site's framework, commits the tag to the repository, or opens a pull request when the branch is protected. The dashboard says when a number isn't collected rather than showing a misleading zero.

<figure>
  <a href="/projects/mantel/analytics.jpg" aria-label="Open this screenshot at full size"><img src="/projects/mantel/analytics.jpg" alt="Mantel's analytics view in dark mode, showing visits and views over 30 days as a bar chart" width="1280" height="900" /></a>
  <figcaption>Analytics in dark mode. Visits and views over time, with metrics that aren't collected marked as such.</figcaption>
</figure>

### 4. Small updates from anywhere

The studio installs on a phone as an app, with a tab bar, sheets, quick actions that start from the camera, drafts that work offline, large titles that collapse as you scroll, and haptics on Android. It was designed for phones rather than shrunk to fit them, because "I just finished this book" usually happens away from a desk.

### 5. AI can help, but it can't publish

Mantel can connect to AI tools over MCP with tokens that belong to one site, expire after 7, 30 or 90 days, and can be revoked. A connection can read content or edit drafts, with checks for conflicting edits, but it can never publish, delete, upload files, or touch accounts and provider credentials. The person stays the one who decides what goes live.

## V. How it is built

The core is a single fetch handler that runs the same way on Bun with SQLite for local work and on Cloudflare Workers in production. Each user's data lives in its own Durable Object, with D1 holding sign-in, rate limits, analytics and a small registry that routes public requests to the right user. Media and the studio itself are served from R2 behind the edge cache.

The editor is built on TipTap and shares its roots with the one I built for [WritrPro](/projects/writrpro): slash commands, a selection toolbar, Markdown, images, tables, math, focus mode, an outline and find and replace. The studio is mostly plain JavaScript, with React loaded only for menus and dialogs. Sign-in uses Better Auth with email or Google, and email goes through Resend. A Storybook design system and Playwright tests with accessibility checks keep light, dark, desktop and phone in step.

On this site, a small adapter reads one Mantel release per build and maps it into the shapes the pages already use, so the templates didn't have to change. Every page, the RSS feed, search, social images and the sitemap come from that same release, and drafts can be previewed locally without being deployed.

## VI. Where it stands

Mantel reached an end-to-end pilot. Its public landing page is [mantelcms.com](https://mantelcms.com). In about three weeks of building, the studio went from a first commit to two full redesigns, a phone app, onboarding and import, publishing with build status, first-party analytics, export and AI connections.

It isn't production-ready yet, and I'm treating it that way. Before this portfolio switches over, its content and images need to be imported and reconciled against Sanity, and a build needs to pass against a pinned staging release. I also need to verify a real host publish and keep a rollback path ready. The importer is being extended for the edge cases this site has, such as matching work by company name, mirroring inline Sanity images and moving the site's redirects into releases. Responsive image sizes, production monitoring and final brand art are still to do.

The migration plan preserves Sanity and local Markdown as fallback sources until the content is reconciled and a staged release, host publish, and rollback are verified. The current live source is not asserted here.

**What I’d test next:** Give someone an existing personal site, ask them to publish one small change, and simulate a failed host build. Without a walkthrough, can they tell what is saved, what readers can see, and what to do next? I’d track whether they diagnose the right state before retrying, not just how fast they reach a green checkmark.
