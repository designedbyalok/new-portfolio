type Screenshot = { src: string; title: string; alt: string; width: number; height: number };
type Reference = { href: string; label: string; context: string };

// Curated public artwork only. These links sit outside the Markdown body so
// the visual references still appear when Mantel serves the written case.
export const productScreenshots: Record<string, readonly Screenshot[]> = {
  plastic: [
    { src: "/projects/plastic/editor-code.jpg", title: "Canvas and HTML", alt: "Plastic's visual canvas next to the HTML that renders it", width: 1600, height: 1000 },
    { src: "/projects/plastic/editor-inspector.jpg", title: "Canvas and inspector", alt: "A phone-sized design with its properties visible in the Plastic inspector", width: 1600, height: 1000 },
    { src: "/projects/plastic/editor-agents.jpg", title: "Agent workspace", alt: "Plastic editing a page with an agent panel beside the canvas", width: 1600, height: 1000 },
  ],
  writrpro: [
    { src: "/projects/writrpro/library.jpg", title: "Capture library", alt: "A grid of saved articles, links and notes in WritrPro", width: 1600, height: 1000 },
    { src: "/projects/writrpro/editor.jpg", title: "Markdown editor", alt: "A WritrPro draft with headings, an outline and a code block", width: 1600, height: 1000 },
    { src: "/projects/writrpro/phone-home.jpg", title: "Mobile home", alt: "WritrPro on a phone with recently saved items", width: 736, height: 1600 },
  ],
  mantel: [
    { src: "/projects/mantel/editor.jpg", title: "Draft editor", alt: "Mantel's editor with an outline and separate preview and publishing controls", width: 1280, height: 900 },
    { src: "/projects/mantel/books.jpg", title: "Books collection", alt: "Mantel's Books collection with a record open for editing", width: 1280, height: 900 },
    { src: "/projects/mantel/analytics.jpg", title: "Analytics", alt: "Mantel's dark analytics view with a chart of visits and views", width: 1280, height: 900 },
  ],
  guesswork: [
    { src: "/ideas/guesswork/duo.jpg", title: "Shared board", alt: "A Guesswork board showing two players' guesses and the active turn", width: 508, height: 1100 },
    { src: "/ideas/guesswork/thread-play.jpg", title: "Daily Thread", alt: "Guesswork's Daily Thread with themed rounds and an on-screen keyboard", width: 508, height: 1100 },
  ],
  quizdash: [
    { src: "/ideas/quizdash/question.jpg", title: "A question in play", alt: "A Quizdash World Flags question with a flag, four answers, a countdown and both players' scores", width: 508, height: 1100 },
    { src: "/ideas/quizdash/result.jpg", title: "Match result", alt: "A Quizdash result screen showing both scores and the XP earned", width: 508, height: 1100 },
  ],
};

export const publicVisualReferences: Record<string, readonly Reference[]> = {
  "agent-builder": [
    { href: "https://fold.health/images/news/ai-operating-layer-3200.webp?v=771f6f8953", label: "Open Fold’s full-size product demo", context: "Fold’s published handoff example uses fictional patient data. It is product context, not a screenshot of the builder canvas." },
    { href: "https://fold.health/platform/ai-agents/", label: "See Fold’s AI agent examples", context: "The public walkthrough shows agent setup, clinical approval, and handoff." },
  ],
  worklists: [{ href: "https://fold.health/platform/population-intelligence/", label: "See Fold’s public worklist example", context: "Fold’s interactive example shows how a queue brings together a person, a priority, and a next action. The case-study diagram is a separate reconstruction." }],
  "hcc-coding": [{ href: "https://fold.health/platform/risk-adjustment/", label: "See Fold’s coder review walkthrough", context: "Scroll to retrospective review to see how Fold publicly demonstrates a coding decision alongside its source evidence." }],
  "email-builder": [{ href: "https://fold.health/platform/patient-engagement/", label: "See Fold’s public outreach examples", context: "This provides product context only. It is not a screenshot of the email editor." }],
  "fold-rule-builder": [{ href: "https://fold.health/platform/scheduling/", label: "See Fold’s public rules-based scheduling walkthrough", context: "This is a public example of a rule governing an action, not a screenshot of the rule authoring canvas." }],
  "roots-design-system": [{ href: "https://design.banyancloud.io/resources/", label: "Open Banyan’s Roots design resources", context: "Banyan’s resource index links to the public design-system artifacts." },{ href: "https://github.com/banyandata-cloud/roots", label: "View the public Roots component library", context: "The React implementation is public; the diagram in this case is illustrative." }],
  "posture-canvas": [{ href: "https://banyancloud.io/cloud/cspm/", label: "See Banyan’s public cloud posture product", context: "The current product site is useful context, not a screenshot of the historical canvas." }],
};
