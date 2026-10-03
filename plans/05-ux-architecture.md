# The Shipyard — Phase 5 UX Architecture
> Complete user flow design. Journey maps, screen inventory, component list, accessibility checklist, critical decisions.
> Designed mobile-first. WCAG 2.1 AA minimum. Blocket-level simplicity.

---

## Design Orientation

**Who uses this and in what context:**
- Client: someone who needs a vibe-coder. May be technical or not. On a laptop, during business hours. Wants to find and hire fast.
- Builder: a freelance developer browsing for work. On mobile at odd hours. Wants to scan quickly and only apply to good fits.
- Admin: internal operator. Desktop only. Needs density, not beauty.

**The product promise in one sentence:**
Post a job, find a builder, pay safely, scan the code.

**The governing constraint:**
Every screen must be operable by someone who has never used a freelance marketplace before. Blocket simplicity. No jargon, no onboarding tutorials.

---

## 1. CLIENT JOURNEY MAP

```
ENTRY POINTS
  └─ Google search ("hire vibe coder")
  └─ Direct link / word of mouth
  └─ Scan package page (non-marketplace entry)

[LANDING PAGE]
  Decision point: "Does this make sense in 5 seconds?"
  Drop-off risk: HIGH — cold traffic
  Delight moment: seeing a real recent job listing, seeing real scan reports
  → [SIGN UP] or [BROWSE JOBS] (no auth required to browse)

[SIGN UP — CLIENT]
  Fields: email, password, display name, country
  Consent: ToS + Privacy (mandatory, separate checkboxes)
  Marketing consent: opt-in, unchecked by default
  → Email verification sent
  → Redirect to [EMAIL CONFIRMATION PENDING] screen
  Drop-off risk: email not arriving (show resend link after 60s)

[EMAIL CONFIRMED]
  One-time welcome screen
  Single CTA: "Post your first job" or "Browse builders"
  → [CLIENT DASHBOARD] (empty state)

[CLIENT DASHBOARD — EMPTY STATE]
  Prompt: "No active projects yet. Post a job to get started."
  Single CTA: "Post a job"
  No noise. No tutorial. Just the action.

[POST A JOB — STEP 1: TITLE + CATEGORY]
  Step indicator: 1 of 5
  Field: Job title (text, required, max 100 chars)
  Field: Category (9 options, visual card grid — not dropdown)
  Progress saved to draft automatically on each step
  → [STEP 2]

[POST A JOB — STEP 2: DESCRIPTION]
  Field: Description (rich textarea, required, min 50 chars, max 5000)
  Helper: "Describe what you need built, any technical requirements, and what success looks like."
  Autosave every 10 seconds
  → [STEP 3]

[POST A JOB — STEP 3: BUDGET + SKILLS]
  Field: Budget (two options — fixed price range slider, or "open to proposals")
  Field: Required skills (tag input, pre-suggested from category selection)
  Field: Deadline (date picker, optional)
  → [STEP 4]

[POST A JOB — STEP 4: ATTACHMENTS]
  Optional: upload reference files (designs, specs, existing code — max 10MB each, 3 files)
  Optional: link to existing repo
  This step is skippable (clearly labelled "Optional")
  → [STEP 5]

[POST A JOB — STEP 5: REVIEW + PUBLISH]
  Full preview of the job listing as builders will see it
  Edit links on each section (jump back to that step)
  CTA: "Publish job" (primary) | "Save as draft" (secondary)
  → [JOB PUBLISHED CONFIRMATION]

[JOB PUBLISHED CONFIRMATION]
  Delight moment: job is live
  Share link (copy to clipboard)
  "Notify me by email when applications arrive" toggle (on by default)
  CTA: "View my job" | "Post another job"
  → [JOB DETAIL — CLIENT VIEW]

[JOB DETAIL — CLIENT VIEW]
  Shows: title, description, category, budget, skills, deadline, status badge
  "Applications: 0" — updates in real time
  CTA: "Edit job" (only if status = open, no applications yet) | "Close job"
  → as applications arrive → [APPLICATION REVIEW]

[APPLICATION REVIEW — LIST VIEW]
  Client sees all applications in a scannable card list
  Each card: builder name + rating + headline + proposed price + timeline + first line of cover letter
  Sort: newest | price low-high | rating
  Filter: shortlisted | new | reviewed
  "Shortlist" action on each card (saves to shortlist, does not notify builder)
  Card click → [APPLICATION DETAIL]
  Drop-off risk: 15 applications is overwhelming — shortlist pattern reduces this
  Decision point: when ready to commit → "Accept" only available from [APPLICATION DETAIL]

[APPLICATION DETAIL]
  Full cover letter
  Builder profile summary (rating, completed jobs, verified badges)
  Proposed price + timeline
  Primary CTA: "Accept this builder" (high consequence — triggers modal)
  Secondary: "Shortlist" | "Reject" (gentle — sends rejection email to builder)
  Decision protection: acceptance modal — "Accepting [Name] will close all other applications. Are you sure?"
  Confirm button requires deliberate click (not pre-selected)
  → if accepted → [JOB IN PROGRESS]

[JOB IN PROGRESS — MILESTONE VIEW]
  Visual milestone tracker
  Each milestone: description, amount, status badge (pending / submitted / approved / paid)
  Messages tab: thread with builder
  Files tab: deliverables uploaded by builder
  Active milestone: CTA "Approve delivery" or "Open dispute" (only after builder submits)
  Drop-off risk: client delays approval — show elapsed time since submission

[MILESTONE APPROVAL]
  Builder has submitted. Client sees:
  Summary of what was delivered (builder's note)
  Files to review
  CTA: "Approve and release payment" (primary, green) | "Open dispute" (secondary, outlined)
  Approval confirmation: simple confirm ("Release 3 490 SEK to [Builder]?")
  → [UPSELL: SCAN PACKAGE] immediately after approval

[UPSELL: SCAN PACKAGE]
  Timing: right after final milestone approval
  Frame: "Your builder just delivered. Want to verify the code before you sign off?"
  Show three scan tiers (Quick / Deep / Ship Certification) as cards
  Payment already on file — one-click purchase
  Cooling-off consent checkbox (required, explained in plain Swedish/English)
  "Skip for now" link (low prominence, not a button)
  Delight moment: if they buy — they feel professional, not paranoid
  Drop-off risk: friction from consent checkbox — explain why (legal requirement, one sentence)
  → [SCAN IN PROGRESS] or → [JOB COMPLETED]

[SCAN IN PROGRESS]
  Status screen: "Your scan is running. We'll email you when it's ready."
  Estimated time shown (Quick: 1h, Deep: 4h, Ship Cert: 24h)
  Link to other active projects
  No spinner — this takes time. Set expectation.

[SCAN RESULTS — REPORT VIEWER]
  See section 6 of this document for full design spec
  → [JOB COMPLETED]

[JOB COMPLETED]
  Final status. All milestones paid.
  Prompt: "Leave a review for [Builder]" (14-day window shown as countdown)
  CTA: "Write review" | "Skip"
  If scan was purchased: "View scan report" card visible
  Shipyard Certified badge shown if applicable

[LEAVE REVIEW — CLIENT]
  Star rating (1-5, required)
  Free text (optional, max 500 chars)
  Dimensions (optional sub-ratings): quality, communication, speed
  Preview before submit
  Immutable after submit — warn the user before they confirm
  → review posted → back to [CLIENT DASHBOARD]

[CLIENT DASHBOARD — ACTIVE STATE]
  See section 7 of this document
```

**Client journey drop-off hotspots:**
1. Email confirmation — mitigate with resend link, clear messaging
2. Job posting step 2 (description) — autosave + character count + helper text
3. Application review with 15+ applications — shortlist pattern
4. Acceptance modal — deliberate friction is correct here, not a bug
5. Scan upsell cooling-off consent — explain the legal reason in one sentence

---

## 2. BUILDER JOURNEY MAP

```
ENTRY POINTS
  └─ "Freelance vibe coding" Google search
  └─ Twitter/Discord community referral
  └─ Direct invite from client

[LANDING PAGE]
  Builder-specific value prop visible: "Get paid. Keep your autonomy."
  Trust signals: F-skatt support, DAC7 handled, Stripe payouts
  CTA: "Find work" — visible alongside "Post a job"
  → [SIGN UP — BUILDER]

[SIGN UP — BUILDER]
  Same form as client: email, password, display name, country
  Role selection: "I want to: Find work / Post jobs / Both"
  Selecting "Find work" → builder role
  → Email verification → [BUILDER WELCOME]

[BUILDER WELCOME — PROFILE SETUP PROMPT]
  "Before you can apply to jobs, complete your builder profile."
  Three steps shown as a visual checklist:
    1. Builder profile (headline, skills, portfolio) — required to browse
    2. Tax profile (KYC) — required to apply
    3. Stripe Connect — required to receive payments
  User can complete in order or jump between steps
  Clear progress: "Step 1 of 3" pattern but non-linear navigation allowed

[BUILDER PROFILE SETUP]
  Fields: headline (required), bio (optional), skills (tag input, required min 1)
  Fields: portfolio URLs (optional, up to 5)
  Fields: hourly rate range (optional — sets expectation, not binding)
  Fields: availability status (available / busy / unavailable)
  Avatar upload (optional but recommended — trust signal)
  Save + continue → [KYC ONBOARDING]

[KYC ONBOARDING]
  See section 3 of this document for full design spec

[KYC PENDING — VERIFICATION WAIT]
  Status: "Your tax profile is being reviewed."
  Estimated time: "Usually within 1 business day"
  Notification: email when verified
  While waiting: can browse jobs, cannot apply
  "Browse available jobs" CTA — keeps builder engaged during wait
  Drop-off risk: HIGH — if wait feels like a black hole, builder leaves
  Mitigation: email at 24h if still pending, email when approved

[BUILDER DASHBOARD — VERIFIED STATE]
  See section 7 of this document

[JOB DISCOVERY]
  Filterable job list
  "Jobs for you" tab — filtered by builder's declared skills (default view)
  "All jobs" tab — unfiltered
  Each job card: title, category, budget, skills, deadline, posted date, client rating badge
  One-tap "Save job" (bookmark — does not notify client)
  Tap to open → [JOB DETAIL — BUILDER VIEW]
  Drop-off risk: irrelevant jobs — skills-filtered default view solves this

[JOB DETAIL — BUILDER VIEW]
  Full job description
  Client name + rating + previous job count
  Budget range shown
  Skills required (builder's matched skills highlighted)
  CTA: "Apply to this job" (primary, disabled if not verified)
  If not verified: "Complete tax profile to apply" link instead of disabled button
  Drop-off risk: CTA disabled without explanation → use inline hint, not tooltip

[APPLICATION — APPLY FORM]
  Field: Cover letter (required, min 100 chars, max 2000)
  Field: Proposed price (required — builder sets own price, input is theirs)
  Field: Proposed timeline (integer days + optional note)
  Helper: "Your price is yours. We take 10% commission at payout."
  Preview before submit
  Submit → confirmation screen → [APPLICATION SENT]

[APPLICATION SENT]
  Delight moment: clear confirmation
  "We'll notify you if the client shortlists or accepts your application."
  CTA: "Browse more jobs" | "View my applications"
  → [APPLICATION MANAGEMENT]

[APPLICATION MANAGEMENT]
  List of all applications with status badges:
  Applied | Shortlisted | Accepted | Rejected | Withdrawn
  Accepted application: CTA "Go to project" (high prominence)
  Rejected application: greyed out, still visible (learning signal)
  Withdrawn: labelled — cannot re-apply

[PROJECT — BUILDER VIEW]
  Same milestone tracker as client view but from builder perspective
  "Submit milestone" CTA when work is complete
  Message thread with client
  File upload for deliverables

[SUBMIT MILESTONE]
  Text field: "Describe what you've delivered" (required)
  File uploads: deliverables (required for final milestone, optional for intermediate)
  Submit → client is notified → status shows "Awaiting client approval"

[PAYMENT RECEIVED]
  Notification: "Client approved milestone 2. 3 490 SEK is being transferred to your account."
  Payout timing explained (Stripe standard schedule)
  Delight moment: earnings feel real and visible

[REVIEW RECEIVED]
  Notification when client leaves review
  Can view the review
  14-day window to respond (once)
  → [EARNINGS]

[EARNINGS]
  Payment history: all completed milestones, amounts, dates, commission deducted
  Upcoming payouts section
  Tax summary (totals for year — for their own records, not tax advice)
  DAC7 notice: "Your annual totals will be reported to Skatteverket if thresholds are met."
  → [BUILDER DASHBOARD]
```

**Builder journey drop-off hotspots:**
1. KYC onboarding — highest friction. Section 3 addresses this entirely.
2. Verification wait — black-hole feeling. Mitigate with progress email + can browse while waiting.
3. Disabled "Apply" button without explanation — replaced with inline contextual link.
4. No relevant jobs — skills-filtered default view reduces irrelevance.
5. Commission surprise — disclosed at application time, not payout time.

---

## 3. KYC ONBOARDING UX

**The problem:** Collecting government ID numbers, addresses, and business registrations feels like filling out a tax return. Users abandon. The information is genuinely required by law (DAC7). We cannot skip it. We must make it feel safe and purposeful.

**Core design principles for KYC:**
1. Explain WHY before asking each field. Not a tooltip — a permanent one-line explanation.
2. Show progress clearly. A 5-step form feels short; a "fill this form" feels endless.
3. Security signals must be visible, not buried in a footer.
4. Legal language must be translated into plain Swedish/English before display.

### KYC Flow Structure

```
[KYC INTRO SCREEN]
  Headline: "Tell us who you are"
  Sub-headline: "Swedish law requires us to collect this information before you can earn on The Shipyard. It's encrypted and only used for tax reporting."
  3 trust signals (visible, above the fold):
    - Lock icon: "Encrypted with AES-256 — your data is secure"
    - Law icon: "Required by DAC7 EU tax directive"
    - Shield icon: "Never shared with clients or other builders"
  Step list preview: 1. Entity type → 2. Legal identity → 3. Tax number → 4. Address → 5. Verification
  CTA: "Start"
  Secondary: "What is DAC7?" → expander (plain language explanation, no legal jargon)

[KYC STEP 1: ENTITY TYPE]
  "What describes you?"
  Three option cards (large tap targets):
    - Individual / Sole trader (privatperson / enskild firma)
    - Company (aktiebolag / handelsbolag)
    - Foreign entity (non-Swedish)
  Selection adapts the remaining steps (company shows org number, individual shows personnummer)
  Each card: icon + label + 1-sentence description
  Step indicator: 1 of 5

[KYC STEP 2: LEGAL IDENTITY]
  If individual:
    - Legal first name (required)
    - Legal last name (required)
    - Date of birth (required)
    - Helper: "Must match your ID document exactly."
  If company:
    - Company legal name (required)
    - Contact person name (required)
    - Company registration date
  Field labels: bold, above the input (never inside the input)
  Why shown: one-line explanation beneath each field
  Step indicator: 2 of 5

[KYC STEP 3: TAX IDENTIFICATION]
  If Swedish individual:
    - Personnummer field (format hint: YYYYMMDD-XXXX, shown in placeholder, cleared on focus)
    - F-skatt: "Do you have F-skattsedel?" Yes/No radio
    - If yes: "We'll verify this with Skatteverket."
    - If no: "You can still earn. F-skatt affects your tax situation, not your ability to use The Shipyard."
    - WHY label: "Swedish law (Skatteförfarandelagen) requires us to collect and report your personnummer annually."
  If Swedish company:
    - Organisationsnummer (format: 556XXX-XXXX)
    - VAT number (optional, Swedish format SE556XXXXXXXX01)
  If foreign:
    - Country of tax residence (dropdown)
    - TIN for that country
    - Foreign TIN format hints shown per country selected
  Security note (permanent, not dismissible): "Your tax number is encrypted before storage. We never see it in plain text after submission."
  Step indicator: 3 of 5

[KYC STEP 4: ADDRESS]
  Street address, postal code, city, country
  Pre-filled from profile country where possible
  WHY label: "DAC7 requires your registered address for annual reporting to Skatteverket."
  Step indicator: 4 of 5

[KYC STEP 5: IDENTITY VERIFICATION]
  "Upload a copy of your ID"
  Accepted: national ID card, passport, driving licence
  Drag-and-drop upload zone + "Browse files" button (accessible fallback)
  File requirements: "JPG, PNG or PDF — maximum 5MB — must be readable"
  WHY label: "DSA (EU Digital Services Act) requires platforms to verify trader identities."
  For companies: also upload company registration document (Bolagsverket extract)
  Preview thumbnail after upload
  Delete and re-upload if wrong
  Security note: "Documents are reviewed by our team and deleted within 30 days of verification."
  Step indicator: 5 of 5

[KYC REVIEW + SUBMIT]
  Summary of all entered information
  Each section shows entered data with an "Edit" link
  Final consent checkbox: "I confirm this information is accurate and I authorise The Shipyard to use it for tax reporting as required by DAC7."
  Submit CTA: "Submit for verification"
  → [KYC SUBMITTED CONFIRMATION]

[KYC SUBMITTED CONFIRMATION]
  "Your tax profile has been submitted."
  Timeline: "We'll review this within 1 business day."
  What happens next: three steps listed
    1. Our team reviews your documents
    2. You receive an email when verified
    3. You can start applying to jobs
  "Browse available jobs while you wait" — CTA (low pressure, keeps them engaged)
```

**KYC Error States:**
- Personnummer format wrong: inline error, format example, not "invalid input"
- File too large: "This file is X MB. Maximum is 5 MB. Try compressing it."
- Unsupported file type: list what is accepted, link to free converter if helpful
- Submission fails: preserve all entered data, show retry option, never clear the form

**Trust architecture for KYC:**
The trust signals need to be visible throughout, not just on the intro screen. Each step header should carry a persistent mini-trust bar: "Encrypted | Required by law | Reviewed by humans." This costs nothing in space and removes anxiety at the moments it peaks (step 3 and 5).

---

## 4. JOB POSTING FLOW

### Required vs Optional Fields

| Field | Required | Phase |
|---|---|---|
| Title | Yes | 1 |
| Category | Yes | 1 |
| Description | Yes (min 50 chars) | 1 |
| Budget | No (can say "open to proposals") | 1 |
| Required skills | No (recommended) | 1 |
| Deadline | No | 1 |
| Milestones | No (single payment default) | 2 |
| Attachments | No | 2 |
| Repo link | No | 2 |

### Category Selection UX

Nine categories must not become a dropdown. Dropdowns hide options and slow selection.

Design: a 3-column grid of category cards on mobile (scrollable), 5-column on desktop.
Each card: icon + label (2 words max) + count of active jobs in category (social proof).
Selected state: filled background, checkmark, accessible focus ring.
One selection at a time (single-select radio behavior).
"Other" category at the end with lower visual weight.

### Draft → Preview → Publish Flow

**Draft auto-save:** Every field change triggers a debounced save (500ms). Draft persists across sessions. On return, banner: "You have a saved draft — continue where you left off."

**Preview step:** Renders the job exactly as builders will see it. Not a separate page — an overlay/slide-up panel on mobile, right-panel on desktop. Allows in-place editing via "Edit section" links.

**Publish:** Single click from preview. No second confirmation needed — the preview IS the confirmation. After publish, job is live immediately (no queue).

### Progressive Disclosure

Step 3 (budget and skills) shows "Simple" mode by default:
- Budget: slider with labeled ranges (Under 5k / 5k–20k / 20k–50k / 50k+ / Open)
- Skills: 5 most common tags for the selected category shown as quick-select chips

"Advanced options" expander reveals:
- Fixed budget input (exact amount)
- Milestone breakdown
- Additional file types allowed
- Preferred builder verification level

This keeps the simple case simple and the complex case accessible.

---

## 5. APPLICATION REVIEW UX

### The Problem

15 applications. Each has a cover letter, proposed price, timeline, and a builder profile behind it. The client must compare and commit to one (rejecting 14 others — that action is irreversible for the rejected builders, even if the client regrets it).

### List View Design

Default view: ranked card list (newest first).
Each card (scannable in 2 seconds):
```
[Avatar] [Builder name] [Verified badge] [Rating: 4.8 (23 jobs)]
[Headline: "Full-stack developer, 5 years React"]
[Proposed: 12 500 SEK] [Timeline: 14 days]
[First line of cover letter, truncated to 100 chars]
[Actions: Shortlist | View | Reject]
```

Sort controls: Newest | Price: low to high | Rating
Filter chips: All | Shortlisted | New

"Shortlist" is a local favourite action — low commitment, does not notify the builder.
"Reject" sends a notification to the builder — confirm before sending ("Reject [Name]? They'll receive a notification. You can still unshortlist this.")

### Side-by-Side Comparison

When client has shortlisted 2-4 builders, a "Compare shortlisted" button appears (sticky at bottom of shortlist view).
Comparison view: 2 columns on mobile (swipe to reveal), 3-4 columns on desktop.
Row categories: Price | Timeline | Rating | Jobs completed | Verified | Cover letter excerpt
Not a table — styled card columns with equal visual weight.

### The Accept Action

This is the highest-consequence action in the client journey. It cannot be undone in-platform.

Placement: only available from the full [Application Detail] view — never from the list or comparison view.
Trigger: "Accept [Builder Name]" — bright primary button at the bottom of the detail view.
Consequence modal:
```
"Accept [Builder Name]?"

This will:
• Send [Name] a confirmation that they're hired
• Close this job to other applications
• Send a rejection to all other applicants

This cannot be undone.

[Cancel] [Yes, accept]
```

The confirm button says "Yes, accept" — not "OK" or "Confirm." Specific language forces the user to read it.
The cancel button is on the left. The confirm button is on the right. Both are equal width — no default selection.
Wait 1.5 seconds before enabling the "Yes, accept" button (prevents accidental double-tap / rage-click).

---

## 6. SCAN REPORT VIEWER

### Layout Structure

```
[REPORT HEADER]
  Job title (if linked) or "Standalone scan"
  Scan type badge: Quick / Deep / Ship Certification
  Date + code source (repo name or "uploaded files")
  Download PDF button (top right)

[EXECUTIVE SUMMARY]
  Overall health score: large letter grade (A / B / C / D / F)
  Color coded: A=green, B=blue, C=amber, D=orange, F=red
  Not a circle chart — a large, readable letter with colored background
  Three counts: [X] Critical | [X] Warning | [X] Info
  One-sentence plain-language summary of the overall state

[DIMENSION SCORES]
  Row of dimension cards (horizontal scroll on mobile):
  Security: B | Architecture: A | Performance: C | Maintainability: B | Compliance: A
  Each card: dimension name + letter grade + colored dot
  Tap to jump to that section of findings

[FINDINGS LIST]
  Grouped by severity: Critical → Warning → Info
  Each group is a collapsible section header with count
  Critical group is expanded by default; Warning and Info collapsed

[FINDING CARD]
  Severity badge (left border color coding: red / amber / grey)
  Title (bold, one line)
  Category tag: Security | Architecture | etc.
  File path + line number (monospace, copyable)
  Character attribution: "Found by Elliot Alderson" with small character avatar/icon
  Framing line (the character's voice, 1 sentence): "This pattern lets an attacker..."
  [Expand] reveals:
    - Description (full)
    - Impact (what could go wrong)
    - Recommendation (how to fix)
  Copy finding button (copies full finding as markdown — useful for pasting into GitHub issue)

[METHODOLOGY SECTION]
  Collapsible
  Characters used + their perspective (1 sentence each)
  Scan coverage summary
  Legal disclaimer (required)

[FOR SHIP CERTIFICATION ONLY]
  Remediation checklist (interactive checkboxes — local state, not saved to server)
  Re-scan status indicator
```

### Health Score Design Rationale

A letter grade (A–F) is immediately understood by anyone who went to school. A 73/100 score is ambiguous — is that good? A "C" is immediately meaningful. This is the Blocket simplicity principle applied to data viz.

The dimension vector cards serve dual purposes: they give the technically literate a breakdown, and they tell the non-technical client which category to care about ("Security is a D — that one matters").

Character attribution is not decorative. It gives the client a mental model for why the finding was included and what lens was used. "Elliot found this" means "a security-focused scanner found this" — even if the client does not know Elliot.

### PDF Export

The PDF is generated server-side on demand (not pre-generated). Matches the in-app report structure. Includes Shipyard branding and legal disclaimer. Generated within 30 seconds of request — show a loading indicator with "Generating your PDF..." and auto-download when ready.

---

## 7. DASHBOARD DESIGN

### CLIENT DASHBOARD

**Priority order on login (what they need most):**
1. Actions requiring their input right now (milestone to approve, review to leave, scan ready)
2. Active projects and their current status
3. Recent activity (notifications summary)
4. Quick-start if no projects exist

```
[ACTION REQUIRED SECTION — only shown when items exist]
  Card per action:
  "Milestone 2 submitted by [Builder] — review and approve" → [Go to milestone]
  "Scan report ready for [Job title]" → [View report]
  "Leave a review for [Builder] — 8 days remaining" → [Write review]
  Red dot on tab/nav indicating count

[ACTIVE PROJECTS]
  Card per active job
  Status: hiring / in progress / milestone pending
  Builder name (if accepted) or "X applications"
  Progress bar for milestone completion
  Last activity timestamp
  → job management

[COMPLETED PROJECTS]
  Collapsed section (expandable) — don't waste space on completed work

[QUICK ACTIONS]
  "Post a new job" CTA — always visible
  "Buy a scan" CTA (standalone scan entry point)
```

### BUILDER DASHBOARD

**Priority order on login:**
1. Responses to existing applications (accepted → must act)
2. Active project actions (milestone to submit)
3. New jobs matching their skills (browsing opportunity)
4. Earnings summary (motivation)

```
[APPLICATION RESPONSES — only shown when items exist]
  "You've been accepted for [Job title]!" → [Go to project] (high prominence)
  "Your application to [Job title] was rejected" (low prominence, greyed)

[ACTIVE PROJECTS]
  Same pattern as client but from builder perspective
  "Submit milestone" CTA when work is ready

[JOBS FOR YOU — preview]
  3 job cards matching skills
  "See all matching jobs" link
  If no matches: "Update your skills to see relevant jobs"

[EARNINGS SNAPSHOT]
  Current month earnings
  Pending payout amount
  Total earned (year to date)
  → Full earnings page

[QUICK STATS]
  Active proposals sent | Accepted rate | Average rating
  Low visual weight — informational, not action items
```

---

## 8. NOTIFICATION ARCHITECTURE

### Notification Events

| Event | In-app | Email | Who receives |
|---|---|---|---|
| Application received | Yes | Yes | Client |
| Application shortlisted | Yes | No | Builder |
| Application accepted | Yes | Yes | Builder |
| Application rejected | Yes | Yes | Builder |
| Milestone submitted | Yes | Yes | Client |
| Milestone approved | Yes | Yes | Builder |
| Milestone payment released | Yes | Yes | Builder |
| Dispute opened | Yes | Yes | Both |
| Dispute resolved | Yes | Yes | Both |
| Job completed | Yes | Yes | Both |
| Scan results ready | Yes | Yes | Client |
| Review received | Yes | Yes | Both |
| KYC verification approved | Yes | Yes | Builder |
| KYC verification rejected | Yes | Yes | Builder |
| F-skatt status change | Yes | Yes | Builder |
| DAC7 annual report filed | Yes | Yes | Builder |
| New message | Yes | Yes (digest, not per-message) | Both |
| Review response posted | Yes | No | Original reviewer |

### In-App Notification Center

**Bell icon in top nav** with unread badge count (capped at 99+).
Clicking opens a slide-in panel (not a page) from the right on desktop, from the bottom on mobile.

Panel structure:
```
[HEADER]
  "Notifications" | "Mark all read" button

[LIST — most recent first]
  Each notification:
  [Icon indicating type] [Title, bold if unread] [Timestamp — relative: "2 hours ago"]
  One-line summary of the event
  Tap/click → navigates to the relevant screen + marks as read

[EMPTY STATE]
  "No notifications yet. When things happen on your projects, they'll appear here."
```

**Grouping:** Same-event notifications within 24h are grouped ("3 new applications for [Job title]" rather than 3 separate notifications).

**Persistence:** Notifications are never deleted automatically from the center — users can dismiss individually or clear all.

### Email Notification Design

Subject lines must be immediately scannable without opening:
- "New application for [Job title]" — not "Notification from The Shipyard"
- "You've been accepted for [Job title]" — not "Application status update"
- "[Builder name] submitted milestone 2" — not "Milestone update"

Each email has a single primary action button. No paragraphs of text before the button. Reason (what happened), then action.

Notification preferences: users can turn off email for each event type independently. Accessible from Settings > Notifications. In-app notifications cannot be disabled (they are the product).

---

## 9. ERROR STATES AND EMPTY STATES

### Empty States — Every Page

| Screen | Empty state message | CTA |
|---|---|---|
| Client dashboard | "No active projects yet." | "Post your first job" |
| Client applications | "No applications yet. Check back soon." | "Edit job settings" |
| Builder dashboard | "No active projects." | "Browse available jobs" |
| Builder applications | "You haven't applied to any jobs yet." | "Find work" |
| Job discovery (no matches) | "No jobs match your current skills." | "Update your skills" |
| Notifications | "No notifications yet." | — |
| Messages | "No messages yet. Once you're connected with a builder, your conversation will appear here." | — |
| Scan reports | "No scans yet." | "Buy a scan" |
| Reviews received | "No reviews yet. Complete a project to receive your first review." | — |
| Earnings | "No earnings yet. Complete a milestone to see payouts here." | — |

**Empty state design rules:**
- Never show a blank page. Always show the message + illustration (simple, not decorative).
- The illustration should match the empty state conceptually (empty inbox illustration for no messages, etc.).
- CTA should be the most logical next action, not a generic "Get started."
- No clip-art style illustrations. Simple geometric or line-art style consistent with the design system.

### Loading States

**Page-level loading:** skeleton screens, not spinners. Match the shape of the content that will load. Show text skeletons for titles, rectangle skeletons for cards, circle skeletons for avatars.

**Action loading (buttons):** button shows a spinner icon + "Loading..." label, disabled state during request. Never show a full-page loader for a button action.

**Inline loading (fetching more applications, loading messages):** small inline spinner at the bottom of the list. "Loading more..." text.

### Error States

| Scenario | Message | Action |
|---|---|---|
| Page fails to load | "Something went wrong loading this page." | "Try again" button |
| Form submission fails | "[Specific field] could not be saved. Try again." | Retry — preserve all form data |
| Payment fails | "Your payment could not be processed. [Stripe error reason in plain language.]" | "Update payment method" |
| KYC submission fails | "Your tax profile could not be submitted. Your information is saved. Try again." | Retry |
| File upload fails | "Upload failed. The file may be too large or in an unsupported format." | Clear file, re-upload |
| Session expired | "Your session has expired. Sign in again to continue." | "Sign in" → returns to previous page |
| Permission denied | "You don't have access to this page." | "Go to dashboard" |
| 404 | "This page doesn't exist. It may have been moved or removed." | "Go home" |

**Error message rules:**
- Never say "An error occurred." — always say what specifically happened.
- Never expose technical details (stack traces, error codes) to users.
- Always preserve form data on error. Never clear a form the user spent 5 minutes filling in.
- Error messages must be announced to screen readers (ARIA live region).

### Validation Errors (Forms)

- Show errors inline, beneath the relevant field.
- Show errors after the user leaves a field (on blur), not as they type.
- On form submission with errors: scroll to first error, focus it, announce error count to screen readers.
- Error text: red (#DC2626 or equivalent with sufficient contrast), paired with an error icon.
- Never show a generic "Form has errors" at the top with no field-level detail.

---

## 10. ACCESSIBILITY-FIRST PATTERNS

### Keyboard Navigation Plan

All interactive elements must be reachable and operable via keyboard alone. Tab order must match visual reading order (left to right, top to bottom). No keyboard traps except intentional modal dialogs.

| Component | Keyboard behavior |
|---|---|
| Category card grid | Arrow keys to navigate between cards, Space/Enter to select |
| Job card list | Tab moves between cards, Enter opens detail |
| Application list | Tab through action buttons within each card |
| Acceptance modal | Focus locked inside modal, Escape closes without accepting, Tab cycles through Cancel → Accept |
| Notification panel | Escape closes panel, focus returns to bell icon |
| Scan report accordion | Enter/Space to expand/collapse sections |
| Star rating | Arrow keys to change rating, Enter to confirm |
| File upload | Enter opens file picker, drag-and-drop also supported |
| Tag/skill input | Type to filter, Enter to add, Delete to remove last tag |

**Skip navigation:** "Skip to main content" link at the very top of every page, visible only on focus. Essential for keyboard users on pages with complex navigation.

**Focus indicators:** 3px solid focus ring in a color that contrasts with both the focused element and surrounding background. Never rely on the browser default alone — style it consistently.

### Screen Reader Labels

Elements that require explicit `aria-label` or `aria-describedby`:

```
Verification badges:
  <span aria-label="Tax verified by Skatteverket">V</span>
  Not: <span>V</span> with a tooltip

Health score:
  <div aria-label="Overall health score: B (Good)">B</div>
  The grade letter alone is not enough

Star rating display:
  <div aria-label="Rating: 4.8 out of 5 stars, based on 23 reviews">
  Not: ★★★★☆ with no label

Application accept button:
  <button aria-describedby="accept-consequence-text">Accept this builder</button>
  <p id="accept-consequence-text" class="sr-only">
    Accepting will reject all other applicants. This cannot be undone.
  </p>

Notification badge:
  <span aria-label="7 unread notifications">7</span>

File upload dropzone:
  <div role="button" aria-label="Upload ID document. Drag and drop or click to browse.">

Milestone status:
  <span aria-label="Milestone 2: Approved and paid">

Loading skeleton:
  <div aria-busy="true" aria-label="Loading applications...">
```

### ARIA Live Regions

Elements that update dynamically must announce changes to screen readers:

```
Error messages: aria-live="assertive" (urgent, interrupts)
Success messages: aria-live="polite" (waits for user to finish)
Notification count: aria-live="polite"
Loading status: aria-live="polite"
Form field validation: aria-live="polite"
```

### Color and Contrast

All text: minimum 4.5:1 contrast ratio against background (AA standard).
Large text (18pt+ or 14pt+ bold): minimum 3:1 ratio.
Interactive elements (buttons, links): minimum 3:1 ratio against adjacent colors.

Colors never used as the only indicator:
- Severity in scan findings: use color + left border + text label ("Critical", "Warning", "Info")
- Application status: use color + text label ("Shortlisted", "Rejected")
- Form errors: use color + icon + text message
- Health grade: use color + letter

### Motion and Animation

All animations must respect `prefers-reduced-motion: reduce`. Two modes:
- Default: smooth transitions (200ms), skeleton pulse animations, milestone tracker progress animation
- Reduced motion: instant transitions, no pulse, static skeleton, no progress animation

Never use animation to convey information. Animation is enhancement only.

### Forms — Accessibility Checklist

Every form field must have:
- `<label>` element associated via `for` / `id` pairing (not placeholder as label)
- Error messages associated via `aria-describedby`
- Required fields marked with `aria-required="true"` AND visual indicator
- Autocomplete attributes on name, email, address fields (`autocomplete="given-name"` etc.)
- Input type matching the data (`type="email"`, `type="tel"`, `type="date"`)

Password fields:
- Show/hide toggle with `aria-label="Show password"` / `aria-label="Hide password"`
- Toggle changes `type` attribute, not visibility

File uploads:
- Always provide a `<button>` fallback for drag-and-drop zones
- `aria-label` describing accepted formats and limits

---

## SCREEN INVENTORY

Complete list of every screen in the product, its purpose, and the authentication state required.

### Public Screens (no auth)

| Screen | Purpose | Notes |
|---|---|---|
| Landing | Convert visitors to signups and jobs | Builder + Client dual messaging |
| Job browse | Filterable, searchable job list | SSR for SEO |
| Job detail (public) | Full job description | Apply CTA requires auth |
| Builder browse | Searchable builder directory | SSR for SEO |
| Builder profile (public) | Portfolio, skills, reviews, availability | SSR for SEO |
| Scan packages | Standalone scan product page | Conversion page |
| How it works | Product explanation, trust building | |
| About | Company, legal entity, team | |
| Terms of Service | Legal — B2B and B2C variants | |
| Privacy Policy | Legal — GDPR compliant | |
| Cookie Policy | Legal — ePrivacy compliant | |
| Sign up | Role-selecting registration | |
| Sign in | Authentication | |
| Email verification pending | Post-signup holding | |
| Password reset request | Recovery flow | |
| Password reset (token) | Recovery completion | |
| 404 | Not found | |
| 500 | Server error | |

### Client Screens (auth required, role: client)

| Screen | Purpose | Notes |
|---|---|---|
| Client dashboard | Overview of all active work + pending actions | |
| Post job — step 1 (title/category) | Job creation | Multi-step form |
| Post job — step 2 (description) | Job creation | |
| Post job — step 3 (budget/skills) | Job creation | |
| Post job — step 4 (attachments) | Job creation | Skippable |
| Post job — step 5 (review/publish) | Job creation | |
| Job published confirmation | Post-publish delight | |
| My jobs list | All client's jobs | |
| Job detail (client view) | Manage a specific job | |
| Application review — list | Browse all applications | |
| Application detail | Full application view + accept action | |
| Job in progress — milestones | Milestone tracker | |
| Milestone approval | Approve a submitted milestone | |
| Scan upsell | Post-approval scan purchase | |
| Scan purchase — tier selection | Buy a scan | |
| Scan — cooling-off consent | Legal requirement step | |
| Scan — code submission | Upload or link code | |
| Scan in progress | Status screen | |
| Scan report viewer | Interactive findings browser | |
| Messages | Per-job thread list + conversation | |
| Payment history | All transactions, invoices | |
| Consent management | View and withdraw consents | |
| Settings — profile | Display name, avatar, bio | |
| Settings — company | Company info if applicable | |
| Settings — notifications | Email preferences per event | |
| Settings — security | Password change, 2FA (future) | |
| Data export | DSAR — download my data | |
| Account deletion | GDPR deletion request | |

### Builder Screens (auth required, role: builder)

| Screen | Purpose | Notes |
|---|---|---|
| Builder dashboard | Active projects, new matching jobs, earnings | |
| Profile setup — builder info | Headline, skills, portfolio | Onboarding |
| KYC — intro | Set expectations, trust signals | |
| KYC — step 1: entity type | What kind of entity are you | |
| KYC — step 2: legal identity | Name, date of birth / company name | |
| KYC — step 3: tax ID | Personnummer / org number / foreign TIN | |
| KYC — step 4: address | Registered address | |
| KYC — step 5: ID upload | Document upload | |
| KYC — review + submit | Summary before submission | |
| KYC submitted confirmation | Post-submit holding screen | |
| KYC pending (verification wait) | Browse-while-waiting screen | |
| Job discovery — for you | Skills-filtered job list | |
| Job discovery — all jobs | Unfiltered job list | |
| Job detail (builder view) | Full job + apply CTA | |
| Apply to job | Cover letter + price + timeline | |
| Application sent confirmation | Post-apply delight | |
| Application management | All applications with status | |
| Project — builder view | Milestone tracker, messages, file uploads | |
| Submit milestone | Delivery form | |
| Messages | Per-job thread list + conversation | |
| Earnings | Payment history, pending payouts, tax summary | |
| Reviews — received | All reviews the builder has gotten | |
| Reviews — given | Reviews the builder has written | |
| Settings — profile | Public profile editing | |
| Settings — portfolio | Portfolio URL management | |
| Settings — availability | Available/busy/unavailable toggle | |
| Settings — rate card | Hourly rate range | |
| Settings — notifications | Email preferences | |
| Stripe Connect onboarding | Bank account and payout setup | Stripe-hosted |
| Data export | DSAR | |
| Account deletion | GDPR | |

### Admin Screens (role: admin)

| Screen | Purpose |
|---|---|
| Admin dashboard | Operational metrics, queue depths |
| Builder verification queue | Pending KYC reviews — approve or reject |
| KYC review detail | Full submission with documents |
| Content report queue | DSA notice-and-action |
| Content report detail | Report + decision interface |
| Dispute management | Active disputes, resolution interface |
| DAC7 reporting | Annual reporting status, pre-generation validation |
| F-skatt verification log | Automated check history |
| Audit log viewer | Append-only log with search and filter |
| DSAR tracker | Data export and deletion requests |
| User lookup | Search by email, view profile and history |

---

## COMPONENT LIST

### Foundation Components

| Component | Variants |
|---|---|
| Button | Primary / Secondary / Destructive / Ghost / Loading state / Disabled |
| Input | Text / Email / Password (with show/hide) / Number / Date / Search |
| Textarea | Default / Character count / Autosave indicator |
| Select | Dropdown / Filterable |
| Checkbox | Default / Indeterminate / Error state |
| Radio | Default / Card radio (large tap target) |
| Tag input | Add / Remove / Pre-suggestions |
| File upload | Dropzone + button fallback / Preview thumbnail / Error state |
| Form field wrapper | Label + input + error + helper text combined |
| Modal | With focus trap / Confirm variant (deliberate action) / Alert variant |
| Toast | Success / Error / Warning / Info — positioned top-right, auto-dismiss |
| Badge | Status / Verification / Category |
| Avatar | With fallback initials / With verification badge overlay |
| Skeleton | Text / Card / Avatar / Rectangle — all respect reduced-motion |

### Navigation Components

| Component | Variants |
|---|---|
| Top nav | Public (minimal) / Client (full) / Builder (full) / Admin (dense) |
| Side nav | Admin only |
| Mobile bottom nav | Client / Builder (4 tabs max) |
| Breadcrumb | Standard |
| Step indicator | Linear multi-step form progress |
| Tab bar | Horizontal tabs for content switching |

### Job and Application Components

| Component | Variants |
|---|---|
| Job card | Browse list / Dashboard preview / Search result |
| Job category card | Selection state / Default |
| Application card | List view / Shortlisted / Rejected |
| Builder card | Browse view / Application summary |
| Milestone tracker | Single payment / Multi-milestone / Completed |
| Milestone card | Pending / Submitted / Approved / Disputed / Paid |

### Scan Components

| Component | Variants |
|---|---|
| Scan tier card | Quick / Deep / Ship Certification / Subscription |
| Health score display | Large (report header) / Small (job card) |
| Dimension score row | Horizontal scrollable card row |
| Finding card | Critical / Warning / Info / Expanded |
| Scan status indicator | Pending / Processing / Complete / Failed |
| PDF export button | Default / Loading / Error |

### Trust and Social Proof Components

| Component | Variants |
|---|---|
| Verification badge | Tax verified / F-skatt / Stripe connected / Top rated |
| Star rating | Display (read-only) / Input (interactive) |
| Review card | Client review of builder / Builder review of client |
| Trust signal row | KYC page persistent bar |

### Dashboard Components

| Component | Variants |
|---|---|
| Action required card | Approve milestone / Leave review / Scan ready |
| Project status card | Client view / Builder view |
| Notification item | Read / Unread / Grouped |
| Earnings summary | Month / Year / Pending |
| Stats chip | Simple number + label |

---

## CRITICAL UX DECISIONS (Must resolve before implementation)

These are design decisions where a wrong choice will cause rebuilds. They must be settled in review with Erik before any code is written.

### Decision 1: Single-role vs dual-role accounts
**The issue:** Phase 1 spec allows `role: 'both'`. A person who is both a client and a builder.
**The UX problem:** A single dashboard cannot serve both contexts without confusion. Two dashboards require a context-switcher in the nav.
**Options:**
  A. Separate accounts per role (simplest, but users resist creating two accounts)
  B. Dual dashboard with tab/toggle switcher (complexity in navigation)
  C. Unified dashboard showing both contexts in one view (cluttered, confusing)
**Recommendation:** Option B with a clear, prominent context switcher in the top nav. "You're viewing as: Client [switch to Builder]". Build separately from the start.

### Decision 2: Milestone definition — client or builder?
**The issue:** Blueprint says "client defines milestones with amounts at job creation." But builders set their own price. This creates a conflict.
**The UX problem:** Client can't know what milestones make sense without knowing the builder's approach. Builder can't agree to milestones they didn't propose.
**Options:**
  A. Client sets milestones at posting → builder can propose changes before accepting
  B. Milestones negotiated in messaging after acceptance
  C. Single-payment default with optional milestone split (keeps simple cases simple)
**Recommendation:** Option C. Default to single payment. Post-acceptance, both parties agree to a milestone split via the platform (builder proposes, client approves).

### Decision 3: Job posting — is a budget required?
**The issue:** "Open to proposals" is a valid budget option. Many clients don't know what to budget.
**The UX problem:** If budget is optional, builders may apply speculatively without knowing if they're price-competitive. If required, clients who don't know their budget are blocked.
**Options:**
  A. Budget required, must pick a range
  B. Budget optional with "Open to proposals" toggle
  C. Budget required but can be set as "Open to proposals" — both shown in listing
**Recommendation:** Option C. Force the decision but allow "open" as a valid answer. Prevents empty budgets silently.

### Decision 4: Application limit per builder per job
**The issue:** One application per builder per job (Phase 1 rule). But what if a builder wants to revise their proposal?
**The UX problem:** No revision path means builders may submit low-quality first drafts, or clients see outdated proposals.
**Options:**
  A. No revision — submit once, done
  B. Builder can edit application until it is shortlisted (not after)
  C. Builder can withdraw and re-apply (counts as one attempt)
**Recommendation:** Option B. Builder can edit freely until the client shortlists them. After shortlisting, the application locks. This preserves the integrity of the comparison without punishing early appliers.

### Decision 5: Where does Stripe Connect onboarding live?
**The issue:** Stripe Connect onboarding redirects to Stripe's hosted flow. This is an external redirect in the middle of our onboarding.
**The UX problem:** After KYC approval, the builder must connect Stripe to receive payments. When and how do we prompt this? At KYC completion? On first acceptance? At first payout attempt?
**Options:**
  A. Prompt at KYC completion (early, but builder hasn't been paid yet — low motivation)
  B. Prompt at first job acceptance (motivated moment — they know they'll get paid)
  C. Prompt at first payout (too late — payment is queued waiting for setup)
**Recommendation:** Option B with a nudge. At KYC approval, show the Stripe step as incomplete in the profile checklist but do not gate anything. At first acceptance, surface a banner: "Set up your payout account to receive payment when the job is done." This creates the right motivational moment without friction.

### Decision 6: Mobile bottom nav — what are the 4 tabs?
**The issue:** Bottom nav on mobile should have at most 4 tabs (5 max, but cognitive load increases).
**Builder tabs:**
  Option A: Dashboard | Discover | Applications | Messages
  Option B: Home | Jobs | My work | Earnings
**Client tabs:**
  Option A: Dashboard | Post | My jobs | Messages
  Option B: Home | Post | Manage | Scan
**Recommendation:** Builder: Dashboard | Discover | My Work | Earnings. Client: Dashboard | Post Job | My Jobs | Scans. Keep labels short and role-specific. Use icons + labels (never icons alone — label removes ambiguity).

### Decision 7: KYC verification — manual or automated?
**The issue:** Phase 1 spec says "manual in Phase 1, automated later." Design must accommodate both.
**The UX problem:** Manual review creates an unknown wait. Automated review can give instant feedback.
**Design must handle:**
  - Currently: 24h manual queue
  - Future: instant verification via Skatteverket API
**Recommendation:** Design the waiting screen to be timeline-agnostic. "Your submission is being reviewed" with no stated time. If manual, admin triggers the approval. If automated in future, the same screen auto-resolves. Build the notification system for both instant and delayed outcomes from the start.

### Decision 8: The scan report — how to handle no findings?
**The issue:** A scan with zero critical findings is a good result. But a completely empty findings list may feel like the scan failed.
**Design must differentiate between:**
  - Scan ran, found nothing (good news)
  - Scan failed to run (error state, refund required)
**Recommendation:** "Zero critical findings" is a green delight moment. Show health score prominently (should be A or B), state explicitly: "No critical issues found. 3 informational notes below." Never show an empty list with no explanation.

---

*UX Architecture version 1.0 — Phase 5 pre-build design specification.*
*Next step: 3 creative direction moodboards. Pick one direction before any implementation.*
