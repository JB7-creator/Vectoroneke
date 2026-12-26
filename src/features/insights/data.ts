import type { InsightArticle } from "./types";

/**
 * Initial Release 1 studio notes written by Vector One.
 * Clearly distinguishes general operational principles from empirical claims.
 * Zero invented statistics, testimonials, or unverified external citations.
 */
export const INSIGHTS: InsightArticle[] = [
  {
    slug: "diagnose-before-buying-software",
    title: "Why diagnosing the workflow matters more than buying new software",
    summary:
      "When operations feel chaotic, software vendors promise a clean fix. In practice, digitizing an unclear workflow usually moves the confusion onto a screen.",
    author: "Vector One Studio",
    authorRole: "Operating note",
    publishedAt: "2026-12-26",
    category: "Operations",
    tags: ["Process design", "Diagnosis", "Software selection"],
    readingTime: "4 min read",
    imageSrc: "/images/operations-whiteboard.jpg",
    imageAlt: "Quiet timber studio strategy room with notebooks, closed laptop, and process notes softly out of focus",
    relatedSolutionSlug: "ops-handoff-checklist",
    editorialNote:
      "This note reflects Vector One's working method and observations, not a statistical study or guaranteed financial outcome.",
    content: [
      {
        heading: "The familiar trap",
        paragraphs: [
          "When enquiries get missed, quotes lag, or stock counts disagree, the most common instinct is to buy a tool—a new CRM, an ERP subscription, or an AI add-on. Sometimes new software is genuinely the right move. Often, it simply adds another monthly bill on top of an unresolved ownership problem.",
          "If two people record orders differently in a notebook, giving them a cloud app does not automatically align their habits. Without agreed definitions and clear handoffs, teams end up keeping the old spreadsheet alongside the new system.",
        ],
      },
      {
        heading: "What a practical diagnosis checks first",
        paragraphs: [
          "Before recommending custom code, integrations, or AI, we try to answer four plain questions with the people actually doing the work:",
        ],
        bullets: [
          "Where does this work enter the business, and who owns the first step?",
          "Which information is repeatedly missing, retyped, or double-checked?",
          "What happens during peak hours or when the key person is away?",
          "Can the business fix this with a clearer rule or existing tool before adding new software?",
        ],
      },
      {
        heading: "Building the smallest useful test",
        paragraphs: [
          "Once the root friction is clear, the safest next step is rarely a six-month overhaul. A bounded pilot—often a cleaner intake form, a standardized checklist, or a focused single-workflow tool—tests whether the fix genuinely saves time and gets adopted by staff.",
          "Technology works best when it reinforces a clear operating habit rather than trying to hide the absence of one.",
        ],
      },
    ],
  },
  {
    slug: "hidden-cost-of-scattered-enquiries",
    title: "The hidden friction inside scattered WhatsApp, call, and email enquiries",
    summary:
      "Most growing businesses do not suffer from a total lack of enquiries. They suffer from losing track of which ones need a quote, a callback, or a clear next step.",
    author: "Vector One Studio",
    authorRole: "Operational breakdown",
    publishedAt: "2026-12-26",
    category: "Sales & Follow-Up",
    tags: ["Lead capture", "Follow-up", "Customer experience"],
    readingTime: "4 min read",
    imageSrc: "/images/workflow-review.jpg",
    imageAlt: "Overhead view of a sunlit walnut desk with laptop, open burgundy notebook sketches, coffee mug, and pen",
    relatedSolutionSlug: "unified-enquiry-intake",
    editorialNote:
      "No client conversion figures are cited here; every business should measure its own baseline before projecting improvements.",
    content: [
      {
        heading: "Why informal tracking breaks quietly",
        paragraphs: [
          "For businesses serving customers in Nairobi and across the region, enquiries rarely arrive through one tidy web form. They come through WhatsApp messages, phone calls, social comments, referrals, and walk-ins. Early on, one attentive owner can hold all of that context in their head.",
          "As volume grows or more staff answer messages, informal tracking fails silently. Nobody sets out to ignore a buyer; a message simply gets read while helping someone at the counter and disappears below twenty newer chats.",
        ],
      },
      {
        heading: "Symptoms worth auditing",
        paragraphs: [
          "You can usually spot enquiry friction in a single afternoon by checking a few straightforward behaviors:",
        ],
        bullets: [
          "Open quotes have no recorded next follow-up date or named owner.",
          "Customers repeat their requirements when handed from one staff member to another.",
          "Leadership cannot answer how many enquiries arrived last week without scrolling through personal phones.",
          "Staff hesitate to answer pricing questions because rules differ depending on who is asked.",
        ],
      },
      {
        heading: "A realistic starting point",
        paragraphs: [
          "You do not need an automated chatbot to stop losing track of serious buyers. Start with one shared log containing the customer's contact route, what they asked for, who owns the reply, current status, and the next action date. Once that habit sticks, automation and integrations have a clean foundation to support.",
        ],
      },
    ],
  },
  {
    slug: "where-ai-does-and-does-not-fit",
    title: "Where AI actually fits in everyday operations—and where simpler tools win",
    summary:
      "AI is useful for messy, unstructured information. For exact calculations, stock balances, approvals, and repeatable rules, plain software is usually safer and easier to trust.",
    author: "Vector One Studio",
    authorRole: "Technology perspective",
    publishedAt: "2026-12-26",
    category: "Automation & AI",
    tags: ["AI", "Automation", "Reliability"],
    readingTime: "3 min read",
    imageSrc: "/images/studio-collaboration.jpg",
    imageAlt: "Two East African colleagues reviewing operational notes together with coffee and a laptop in a bright studio",
    relatedSolutionSlug: "weekly-operations-digest",
    editorialNote:
      "Opinion and engineering judgment from Vector One. Any AI integration requires reviewing vendor data-retention and privacy policies first.",
    content: [
      {
        heading: "Separate judgment from rules",
        paragraphs: [
          "A common mistake in modern software pitches is treating AI as the default upgrade for every problem. In real business operations, reliability matters more than novelty. Customers and accountants expect exact answers when numbers, stock levels, or commitments are involved.",
          "If a rule can be written down clearly—for example, requiring a phone number or email on an enquiry form, assigning a status, or flagging stock below a reorder level—deterministic code handles it faster, cheaper, and predictably every single time.",
        ],
      },
      {
        heading: "When AI can genuinely help",
        paragraphs: [
          "AI becomes worth considering when inputs are messy or high-volume and a human still reviews the output:",
        ],
        bullets: [
          "Summarizing long customer threads or meeting notes into structured follow-up points.",
          "Drafting internal responses or categorizing unstructured feedback for review.",
          "Helping extract candidate fields from varied documents before a staff member verifies them.",
        ],
      },
      {
        heading: "The safety rule we follow",
        paragraphs: [
          "Any workflow we build should remain usable even if an external AI provider is offline or not configured. Core business data belongs in transparent, access-controlled systems—never buried inside a prompt.",
        ],
      },
    ],
  },
];

export function getInsightBySlug(slug: string): InsightArticle | undefined {
  return INSIGHTS.find((article) => article.slug === slug);
}
