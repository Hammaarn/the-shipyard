# Phase 5 UX Findings
> Agent: UX Designer. Session #105. Source: 05-ux-architecture.md + RECOVERY-STATUS.md.

---

## CRITICAL BUG (from Pessimist — not yet fixed)

**KYC state lost on Stripe OAuth redirect.**
Stripe Connect onboarding redirects the user off-domain and back. Any KYC form data
held only in React state is destroyed. Fix: persist entire KYC draft to the database
(or localStorage as fallback) before initiating the Stripe OAuth URL redirect.
Save happens silently on every step change — not on explicit "next." The redirect
trigger must call `await saveDraft()` before `window.location.href = stripeUrl`.
This is the #1 builder onboarding failure point.

---

## SCREEN INVENTORY (canonical list — 39 screens)

### Public (no auth)
1. Landing page
2. Browse jobs (filterable)
3. Job detail (public, read-only)
4. Builder profile (public)
5. Scan packages (pricing + info)
6. Sign up (role selector embedded)
7. Sign in
8. Email confirmation pending
9. Password reset request
10. Password reset (token link)

### Client (authenticated)
11. Dashboard — empty state
12. Dashboard — active state
13. Post job: step 1 (title + category)
14. Post job: step 2 (description)
15. Post job: step 3 (budget + skills)
16. Post job: step 4 (attachments)
17. Post job: step 5 (review + publish)
18. Job published confirmation
19. Job detail — client view
20. Application review — list view
21. Application detail
22. Comparison view (2–4 shortlisted)
23. Job in progress — milestone view
24. Milestone approval
25. Scan upsell (post-approval)
26. Scan in progress
27. Scan results — report viewer
28. Job completed + review prompt
29. Leave review (client)

### Builder (authenticated)
30. Welcome — profile setup prompt
31. Builder profile setup
32–38. KYC: intro / entity type / legal identity / tax ID / address / doc upload / review+submit
39. KYC submitted confirmation
40. KYC pending — verification wait
41. Job discovery (filtered + all tabs)
42. Job detail — builder view
43. Apply form
44. Application sent confirmation
45. Application management
46. Project — builder view
47. Submit milestone
48. Payment received notification
49. Earnings dashboard

### Admin
50. Admin dashboard
51. Verification queue
52. KYC applicant detail

---

## DROP-OFF HOTSPOT MAP

| Screen | Risk | Root cause | Mitigation |
|---|---|---|---|
| Email confirmation | HIGH | Email not arriving | Resend link after 60s. Timer visible. |
| Job post step 2 | MED | Blank page fear | Autosave every 10s. Character count. Helper copy. |
| Application list (15+) | HIGH | Overwhelm | Shortlist pattern. Sort + filter chips. |
| KYC intro | HIGH | "This feels like a tax form" | Trust bar persistent on every step. WHY labels. |
| KYC step 3 (personnummer) | CRITICAL | Anxiety about sharing ID number | Security note permanent, above fold. Plain language. |
| KYC step 5 (doc upload) | HIGH | Don't have file ready | Accept 3 formats. Show 30-day deletion promise. |
| KYC pending wait | HIGH | Feels like a black hole | Email at 24h. "Browse while waiting" CTA. |
| Scan upsell consent | MED | Cooling-off checkbox feels bureaucratic | One sentence: why the checkbox exists. Low-friction layout. |
| Builder: disabled Apply button | HIGH | No explanation = feels broken | Replace with inline contextual link, not disabled state |

---

## COLD START STRATEGY

The Shipyard launches with zero jobs and zero builders. Both sides see empty state.
This is the chicken-and-egg problem. Strategy:

**Pre-launch:** Seed 8–12 real job listings + 3–5 verified builder profiles from Erik's
network. Landing page shows these — real, scannable, live. Not fake data.

**Soft launch empty states:** Client empty state: "Be the first to post in [category]"
(scarcity framing, not failure). Builder empty job list: never blank — show last-posted
timestamp + "New jobs post daily." Email digest sends even with 2 jobs.

**Trust gap:** Early builders earn "Early Access" badge. Frame as signal, not absence.

**Scan packages as standalone entry:** Clients buy a scan without joining the marketplace.
Zero cold-start barrier. Seeds revenue and introduces the platform.

---

## INTERACTION PATTERNS — DECISIONS

**Accept action delay:** 1.5s before "Yes, accept" enables. Prevents rage-click. Correct friction.

**Reject sends notification, shortlist does not.** Rejection requires confirm dialog (irreversible).

**Preview IS the confirmation:** Step 5 preview = the review. No second dialog after publish.

**Disabled states must explain:** Never ship a disabled button without adjacent explanation.
"Apply" disabled = dead end. Replace with inline link: "Complete tax profile to apply. [Complete now]"

**Category cards, not dropdown:** 3-col mobile grid, 5-col desktop. Each card shows live job count.

**Budget: progressive disclosure.** Simple = range slider (5 bands). "Advanced" expander = exact
input + milestone breakdown.

**Autosave everywhere:** Job draft, KYC draft, application draft. Debounced 500ms. Return banner:
"You have a saved draft — continue where you left off."

---

## ACCESSIBILITY (WCAG 2.1 AA — non-negotiable)

- 44x44px minimum tap targets (mobile).
- Focus states: visible, high-contrast, on every interactive element.
- Form labels: always above input. Never placeholder-only.
- Error states: inline, below field, icon + text (not color alone).
- Screen reader announcements: form submit, step change, modal open/close.
- Modals: focus trap, Escape to close, return focus on dismiss.
- Scan report: text alternatives for all severity graphs and color indicators.
- `prefers-reduced-motion` respected on all transitions.

---

## OPEN DECISIONS (Erik input required)
1. Signup: separate landing CTAs ("Find work" / "Post a job") or single form + role radio?
   Separate CTAs cut drop-off but need two hero treatments.
2. Builder hourly rate: visible to clients pre-application? Trust signal vs. price anchoring.
3. F-skatt lookup: manual review or Creditsafe? F-skatt API does not exist (Paragraf-Ryttaren).
4. Bundle size CI gate: enforce <200KB initial JS before first component. Confirm it's wired.
