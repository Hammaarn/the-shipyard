# Tobias van Schneider — Critique of The Shipyard Landing Page

> Reviewing Rauno Freiberg's build. This is a collaboration, not a demolition. The structure is competent — the question is whether it has a soul.

---

## Overall Impression

Rauno built a solid, well-structured landing page. The component architecture is clean, the motion system is respectful of reduced-motion, the color tokens are semantic, the accessibility baseline is real. This is not amateur work. The bones are right.

But I keep coming back to one question: **would I remember this page tomorrow?**

Right now, the answer is no. It is a well-executed dark marketplace template. The navy feels like "dark mode," not "ocean at night." The pirate personality exists in copy but not in feeling. The hero promises atmosphere and delivers text. The pirate cards — supposedly the product moat — are functionally identical to any SaaS feature card with different labels.

The 90/10 novelty budget Rauno describes is correct in principle. But his 10% is not doing enough work. When your novel element (the pirate scans) is the entire reason this product exists and not just another Upwork, that element needs to be magnetic. Right now it is polite.

---

## Section-by-Section

### Navigation

**What works:** Clean, functional, correct aria labels, mobile panel with AnimatePresence. The Anchor icon with "The Shipyard" wordmark is the right choice — an anchor is nautical without being novelty.

**What needs work:** Nothing. Leave it alone. The nav is the frame, not the painting. Rauno got this right.

### Hero

**What works:** The headline "Assemble your crew. Ship with confidence." is tight copy. Two lines, dual meaning (crew = team AND pirate crew). The gold on the second line creates the right hierarchy. Dual CTAs are correctly weighted (gold primary, ghost secondary).

**What does not work:**

1. **The hero is all text and invisible ambient orbs.** Standing at the helm of a ship should feel spatial, not flat. Rauno himself flagged this — the compass watermark class exists in pirate.css but is unused. I am adding it. Not as decoration. As grounding. A faint compass rose behind the heading anchors you in the nautical world without screaming "PIRATE THEME."

2. **The subtitle is a product spec, not a feeling.** "The freelance marketplace for vibe-coders. Post jobs, hire verified AI-assisted builders, and run pirate-themed code scans to ship quality software." That is a feature list wearing a sentence's clothes. The hero subtitle should answer the emotional question: *why should I care?* The features come later. I am rewriting this.

3. **The vertical spacing between hero and trust strip feels compressed.** The hero needs to breathe. When you stand at the bow of a ship, you do not immediately see the dashboard — there is sky first.

### Trust Strip

**What works:** Simple, familiar, correct. Numbers on a bar. No novelty needed here.

**What needs work:** The values are all gold. Gold is for action, not information. Trust numbers should feel established, not urgent. I am changing the values to `--text-primary` (the off-white) and keeping the labels in `--text-tertiary`. The gold was making this strip compete with CTAs for attention.

### How It Works

**What works:** The perspective toggle is genuinely clever. The spring-animated gold pill sliding between "I'm hiring" and "I'm building" communicates physical continuity. The 3-step cards are clear, scannable, correctly spaced.

**What needs work:**

1. **Step numbers steal focus from step titles.** The "Step 1 / Step 2 / Step 3" labels are gold uppercase — they pull the eye before the actual content. Step numbers are wayfinding, not content. I am demoting them to `--text-tertiary` and letting the titles carry the weight.

2. **The section subtitle is generic.** "Whether you're hiring or building, the process is designed to be fast, clear, and secure." Every marketplace on the internet says this. It is filler. Cut it or make it specific to what makes THIS process different.

### Featured Jobs

**What works:** Card grid is clean, the staggered reveal animation is subtle and effective, the "Browse all jobs" link in teal creates the right affordance. Job cards follow Fitts's Law with the full-coverage link.

**What needs work:**

1. **Six cards on a landing page is too many.** The eye glazes. Three cards create curiosity ("I want to see more"). Six cards create completion ("I have seen enough"). I am cutting to three — the strongest, most varied examples.

2. **The section title "Featured voyages" is pirate language on informational content.** This is where the pirate flavor creeps toward gimmick. Someone scanning for jobs wants to see "jobs." The pirate personality should live in the CTA ("Discover voyages") and the scan section, not in the section header for a job listing. I am changing this to "Featured jobs" — direct, professional.

### Pirate Scan Preview (THE MOAT)

**What works:** The concept is correct — show three characters, give them domain labels, include their voice via blockquote taglines. The gold glow on hover is subtle and warm.

**What needs work:** Everything about how these cards *feel*.

1. **These cards feel like feature boxes, not characters.** A Lucide icon in a gold square is a domain indicator, not a presence. Rauno flagged this — the icons are placeholders. But beyond the icons, the card layout itself is generic. Name, label, quote, tags. That is a product spec card. When you meet a person, you notice their posture before you read their resume.

2. **The tagline treatment is too restrained.** The blockquote with a thin left border is correct typographically but it whispers when it should declare. These are pirates. Their words should have weight. Not through font size — through space and contrast. I am giving the taglines more breathing room and making the border more intentional.

3. **Only three pirates shown.** The brief defines seven. Showing three is fine for a preview, but the "Explore all 7 pirates" link at the bottom needs to feel like a genuine invitation, not an afterthought. I am strengthening that CTA.

4. **No visual hierarchy between the featured pirate (Blackbeard) and the others.** The `featured` prop exists but only adds a subtle ring. Blackbeard — the flagship character — should feel like the one who steps forward when you enter the room.

### CTA Section

**What works:** Clean closing conversion. The copy "Ready to set sail?" is the right pirate-appropriate CTA for this context.

**What does not work:**

1. **"Join thousands of vibe-coders and clients already shipping quality software through The Shipyard."** Too many words. The landing page has already made its case. The closing CTA is not the place to re-argue — it is the place to open the door. Shorter, warmer, more direct.

2. **The secondary CTA "Inspect Your Ship" is for scans, not sign-up.** On a closing section, both CTAs should point toward getting started. One for clients, one for builders, or one primary with a secondary browse action. A scan CTA here is a tangent.

### Footer

**What works:** Four-column layout, rope divider using the SVG wave pattern, proper legal entity reference. Clean.

**What needs work:** The tagline "Built in Stockholm. Designed for builders everywhere." — this is good but slightly generic. I would keep it as-is for now. The footer is not where you fight for personality.

---

## The Core Issue

The page works as a marketplace template. It does not yet work as **The Shipyard**. The difference is atmospheric conviction. `#0f1729` should feel like you are underwater, looking up at light filtering through the surface. Right now it feels like every dark-mode SaaS page I have reviewed this year.

The fix is not more pirate elements. It is fewer elements, each doing more work. The compass watermark in the hero. The pirate cards with genuine character weight. The copy that speaks to a builder's ambition, not their feature checklist. The trust strip that feels established, not promotional.

Rauno built the ship. My job is to make sure when you step aboard, you feel something.

---

## Changes I Am Making

1. **Hero:** Add compass watermark SVG, rewrite subtitle, increase bottom breathing room
2. **Trust strip:** De-gold the values, let them feel factual rather than promotional
3. **How It Works:** Demote step numbers, sharpen subtitle copy
4. **Featured Jobs:** Cut from 6 to 3 cards, rename section to "Featured jobs"
5. **Pirate Cards:** Rework the card layout for character presence — larger icon area, more tagline weight, visual hierarchy for the featured pirate, a sense of meeting someone rather than reading a spec
6. **CTA Section:** Tighten copy, fix secondary CTA
7. **Overall:** Add subtle spatial refinements — more breathing room between sections, let the dark background do its work as negative space
