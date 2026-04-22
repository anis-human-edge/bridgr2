# Bridgr — Product Requirements Document (PRD)
### Functional requirements, user stories, and acceptance criteria
**Version 1.0 — April 2026**

---

## 1. Product Vision

Bridgr is the product launch trustpad and creator career launchpad for skincare, health, and wellness brands entering new markets. 
The platform creates a structured trust-building cycle where brands receive AI-native local market intelligence and real-time feedback from local creators, and creators build professionally recognised profiles through the quality of their contributions.


The platform's core mechanism is progressive bilateral interaction: both sides sign up, build their profiles, and interact with each other's profiles over a monthly cycle. 
Every interaction — every like, comment, score, profile view, promotion signal, and search query — accumulates into a trust ledger that both parties can see. 
By the time they meet at the monthly flagship event, neither is guessing. The deal is the natural, inevitable outcome of weeks of accumulated knowledge and mutual investment.

**The positioning:** The best platform to launch your product. The best platform to start your creator business.

---

## 2. Scope — MVP (Phase 1)

The MVP covers the complete brand and creator journey for the skincare category in the UK market, including all platform screens, the AI intelligence engine, the monthly event cycle, and the commission tracking system. 
The manager dashboard is included from launch because editorial curation is a core differentiator, not a feature to be added later.

**In scope:** Landing page, brand planner (5-step), brand registration and login, product profile editor, published product profile with TikTok-style interaction layer, product AI chatbot, creator planner (5-step), creator registration and login, creator profile editor with featured content, published creator profile with platform credit, product/brand discovery browser (concern-led filters, AI chatbot), creator discovery browser (demographics-led filters, AI chatbot with inline profile previews), brand dashboard, creator dashboard, deal management, commission tracking, monthly cycle management, Top 10 system, event night mobile views, manager dashboard.

**Out of scope for MVP:** Mobile native apps, multi-language support, payment processing beyond Stripe Connect UK, categories beyond skincare and health/wellness, geographic expansion beyond UK, marketplace fees or subscriptions (free for MVP), automated social media posting.

---

## 3. User Journeys

### Journey 1: Brand — From Landing to First Deal

```
Visit landing page → Click "Launch my product"
  → Complete 5-step Brand Intelligence Planner (free, no account required)
  → View completed Product Intelligence Profile in right panel
  → Sign-up modal appears → Create account (or log in)
  → Redirected to Product Profile Editor (pre-filled from planner)
  → Review, edit, upload images, set visibility → Publish
  → Product enters pending approval queue
  → Manager approves within 48 hours
  → AI Audit runs automatically → Intelligence report available
  → Product appears in creator discovery pool
  → Creators like, comment, score, express promotion interest
  → Brand sees creator signals in dashboard
  → Brand browses creator discovery → Likes and saves relevant creators
  → Brand applies for event launch slot
  → Top 10 announced → Brand is featured (or not)
  → Event night → Brand meets matched creators → Deals agreed in room
  → Post-event: content published → affiliate links active → commission tracked
  → Results visible in brand dashboard
```

### Journey 2: Creator — From Landing to First Deal

```
Visit landing page → Click "Find products to promote"
  → Complete 5-step Creator Intelligence Planner (free, no account required)
  → View completed Creator Intelligence Profile in right panel
  → Sign-up modal appears → Create account (or log in)
  → Redirected to Creator Profile Editor (pre-filled from planner)
  → Review, edit, upload avatar, add featured videos, set visibility → Publish
  → Creator profile appears in brand discovery
  → Browse product pool → Filter by concerns, ingredients, values
  → Like products, leave comments, express promotion interest, click buy intent
  → Standing score builds based on contribution quality
  → Brand signals appear in dashboard (profile views, likes, saves, searches)
  → Register for monthly event
  → Top 10 announced → Creator is featured (or not)
  → Event night → Creator meets matched brands → Deals agreed in room
  → Post-event: create content → submit via platform → publish on social
  → Commission earned via affiliate link → Monthly payout
```

### Journey 3: Manager — Monthly Cycle Operation

```
Create new cycle → Set stage dates
  → Review brand applications → Approve or reject with reason
  → Monitor AI audit queue → Intervene on failures
  → Monitor creator applications → Approve or reject
  → Open feedback stage → Monitor creator engagement
  → Review scoring leaderboards → Apply overrides if needed
  → Lock scores → Build Top 10 lists (products and creators)
  → Publish Top 10 (irreversible) → Notifications fire
  → Manage event logistics → Confirm attendees → Build match pairs
  → Event night → Check in attendees → Monitor deal submissions
  → Post-event → Review content submissions → Handle disputes
  → Close cycle → Archive data → Start next cycle
```

---

## 4. Functional Requirements by Module

### 4.1 Public Pages

**FR-1.1** The landing page shall present dual CTAs for brands and creators, explain the platform value proposition, show the monthly event concept, and display trust pillars.

**FR-1.2** The landing page shall link to the Brand Intelligence Planner (for brands) and the Creator Intelligence Planner (for creators).

**FR-1.3** Both planners shall be fully usable without account creation. The conversion gate appears only after the final step analysis completes.

### 4.2 Brand Intelligence Planner

**FR-2.1** The planner shall have a 3-pane layout: left sidebar (step navigation), centre (form), right panel (accumulating Product Intelligence Profile).

**FR-2.2** The planner shall have 5 steps: Product Exposure (market footprint), Target Audience (customer profile), Competition (competitive position), Launch Strategy (channels and budget), Market Report (readiness and plan).

**FR-2.3** Each step shall have an "Analyse" button that triggers an AI analysis call. During analysis, the right panel sections shall display a shimmer loading animation for 1.5–2 seconds, then populate with structured data.

**FR-2.4** The right panel shall accumulate — sections populated by earlier steps shall remain visible as later steps are completed. Nothing resets between steps.

**FR-2.5** Step 2 shall include a dual-handle age range slider with bidirectional sync: dragging either handle updates the number display; typing a number moves the corresponding handle; quick preset pills (18+, 18–34, 25–44, 35–54, 45+) set both handles simultaneously.

**FR-2.6** Step 5 analysis completion shall auto-trigger the sign-up modal after a 2.2-second delay.

**FR-2.7** The sign-up modal shall show three unlock cards (live product profile, market intelligence report, creator signals dashboard), a tab switcher (Create account / Log in), and route to the Product Profile Editor on success.

### 4.3 Creator Intelligence Planner

**FR-3.1** The planner shall mirror the brand planner's 3-pane layout with a creator-green accent colour system.

**FR-3.2** The planner shall have 5 steps: Identity & Reach (name, DOB, gender, platforms, region, frequency, journey stage, self-introduction), Content Focus & Expertise (authority pillar with 15 sub-niches, strength pitch, audience profile, 6 technical capabilities), Conversion & Strategy (content format, engagement rate, best work link, creator role), Strategic Alignment (12 product categories, 6 content approaches, 4 deal types), Creator Readiness Report (6 blockers, 5 strengths, time commitment slider, deal expectations, free text).

**FR-3.3** Platform link rows shall use a compact select (110px fixed) for platform name and a wide monospace input for the URL, with add/remove functionality (max 5).

**FR-3.4** The primary audience region selector shall offer 28 specific country/region options grouped by continent, plus a custom text input for "Other."

**FR-3.5** The right panel shall generate a Creator Match Score (0–100) with a readiness tier (Ready to Partner / Building Profile / Exploring) and specific gap/strength/action items.

### 4.4 Product Profile Editor

**FR-4.1** The editor shall be a two-pane layout: left sidebar (section navigation with completeness indicator) and centre (scrollable editor with collapsible sections).

**FR-4.2** All fields shall be pre-populated from the planner data submitted during registration.

**FR-4.3** The editor shall support image upload: one main product image (180×180px slot) and three thumbnail slots. Images may be auto-extracted from submitted channel URLs where available; manual upload is the fallback.

**FR-4.4** The visibility selector shall be accessible from both the nav bar (dropdown) and the inline visibility section. Both controls shall stay synchronised.

**FR-4.5** All input changes shall auto-save after 800ms of inactivity and display a green toast notification.

**FR-4.6** The "Publish profile" button shall make the page live at the selected visibility level. "Preview live page" shall open the published profile view.

### 4.5 Published Product Profile

**FR-5.1** The page shall display an auto-advancing image carousel (5-second interval), product content (badges, title, tagline, price, commission, description, selling points, audience, founder note, buy links), and the TikTok-style vertical interaction bar.

**FR-5.2** The interaction bar shall be fixed to the right edge of the viewport with 5 vertically stacked buttons: Like (toggle with animation + count), Comment (slide panel with existing comments + input), Buy Intent (count + redirect to buy link), Promote (form panel for collaboration signal), Private DM (subscription paywall for non-Pro users).

**FR-5.3** Like count and comment count shall be publicly visible. Buy intent count shall be publicly visible. Promote count shall be visible to the brand only. DM is fully private.

**FR-5.4** The AI product chatbot shall be a floating button that opens a 320×400px chat window. It shall answer questions about ingredients, suitability, usage, price, commission, and where to buy — scoped to the product profile content only.

**FR-5.5** All interaction signals (like, comment, buy intent, promote, DM) shall feed the brand's dashboard in real time.

### 4.6 Creator Profile Editor

**FR-6.1** The editor shall follow the same two-pane pattern as the product editor, with creator-green accent colour.

**FR-6.2** The editor shall include 9 collapsible sections: Identity & bio, Platforms (links + frequency + engagement rate + best work link), Authority pillar, Capabilities, Content strategy, Featured content (video URLs + titles, max 6, with thumbnail preview), Product categories, Collaboration preferences (deal types + availability + commission + working notes), Visibility settings (4 levels).

**FR-6.3** The Featured Content section shall support up to 6 video entries. Each entry has a video URL field (monospace) and a title/description field. The first entry is marked as "pinned" and appears as the hero reel on the published profile.

### 4.7 Published Creator Profile

**FR-7.1** The page shall display: hero card (avatar, badges, name, handle, strength pitch, meta row), standing stats (match score, standing tier, cycles active, brand avg rating), platform credit (5 interaction counts: likes given, comments given, buy intent clicks, promote signals, products scored), featured video showcase (2×2 grid with platform badges, durations, view/like/save counts), bio, authority + capabilities cards, content strategy + categories cards, platform links, brand deal history (deal cards with status and star rating), brand feedback aggregate scores (content quality, communication, deadline reliability with visual bars), collaboration preferences, working notes.

**FR-7.2** The featured video showcase shall display up to 4 videos in a 2×2 grid. The pinned video shall have a "Pinned" badge. Each card shall show a play button, duration, platform badge, title, and engagement metrics.

### 4.8 Product/Brand Discovery Browser (Creator View)

**FR-8.1** The browser shall have a 3-column layout: left filter panel, centre results grid, right AI chatbot panel (togglable).

**FR-8.2** The left filter panel shall be concern-led (not category-led): Skin concerns (9 options), Health & wellness goals (8 options), Key ingredients (8 options), Product values (6 options), Commission rate slider (min), Price range selector.

**FR-8.3** Results shall toggle between Products and Brands views via a toggle in the search bar.

**FR-8.4** Each product card shall display: image area, match percentage, category badge, brand name, product name, concern chips (colour-coded to match active filters), description, price, commission rate, engagement stats (likes, comments, rating).

**FR-8.5** Product and brand cards shall respect visibility settings. Products set to "By invitation only" shall not appear in public browse. Products set to "Registered creators only" shall appear only to logged-in creators.

**FR-8.6** The match banner shall explain why results appeared: "Based on your concerns (X, Y) and interest in Z."

**FR-8.7** The AI chatbot shall return inline product recommendation cards with match percentages and one-line explanations. Suggested queries shall appear as clickable chips.

### 4.9 Creator Discovery Browser (Brand View)

**FR-9.1** The browser shall follow the same 3-column layout as the product browser but with demographics-first filters: Gender toggle, Age range inputs (min/max), Content niche pills, Region selector, Creator role selector, Standing tier pills, Engagement rate slider.

**FR-9.2** Creator cards shall display: avatar, name, handle, strength pitch, niche badges, video thumbnails (up to 3 with durations), stats row (engagement rate, review count, brand rating, deal count), Like and Save buttons, visibility badge.

**FR-9.3** Like and Save actions on creator cards shall be recorded and reflected in the creator's dashboard as "Brand signals."

**FR-9.4** The AI chatbot shall return inline creator cards with Like, Save, and "View profile" buttons. The "View profile" button shall expand an inline preview within the chat showing: bio, profile data (key-value rows), featured videos (thumbnails), brand deal history, and a "Open full profile in new tab" link at the bottom. The preview is collapsible (toggle button changes between "View profile ▼" and "Hide preview ▲").

### 4.10 Brand Dashboard

**FR-10.1** The dashboard shall display: welcome bar (logo, name, location, category, product count, badges), cycle progress bar (7 clickable stages), event countdown banner, 6 stat tiles (AI score, likes, comments, buy intent, promote signals, active deals — each with weekly trend), quick link cards (Find creators, Intelligence, Deal room, Messages, Settings).

**FR-10.2** The product portfolio section shall list all products with Edit and View buttons. Each product card shall show 5 interaction counts (likes, comments, buy intent, promote, deals) and a creator sentiment bar (positive/neutral/negative percentages). An "Add new product" card shall link to the planner.

**FR-10.3** The creator activity feed shall show real-time signals: who liked, who commented (with text preview), who clicked promote, who clicked buy intent, who viewed — with creator handle, timestamp, and signal type badge.

**FR-10.4** The AI intelligence feed shall show: sentiment headlines, Top 10 probability, creator match alerts, competitor activity alerts, content-live notifications. Each item shall be colour-coded by type (insight/amber, positive/green, alert/red).

**FR-10.5** The deal room shall show active deals with creator name, product, commission, content delivery progress bar, link clicks, and conversions.

**FR-10.6** The lifetime summary shall show 8 metrics: total likes, comments, buy intent, promote, DMs received, active deals, revenue driven, content pieces live.

### 4.11 Creator Dashboard

**FR-11.1** The dashboard shall display: welcome bar, event countdown banner with standing nudge, 5 stat tiles (match score, standing tier, active deals, commission earned, brand signals this week), quick links.

**FR-11.2** Two-column split: "Brand signals on you" (profile views, likes, saves, search appearances with exact query) and "My activity on products" (likes, comments, promote signals, buy clicks, DMs — each linking to the product page).

**FR-11.3** Active deals grid with commission earned, content delivery progress, brand rating per deal.

**FR-11.4** Lifetime interaction summary (6 tiles) and "Products I'm tracking" (product cards with interaction badges and last interaction timestamp).

### 4.12 Scoring System

**FR-12.1** Product composite score shall be computed from AI audit score (external market intelligence) and engagement score (creator activity volume and quality).

**FR-12.2** Creator composite score shall be computed from contribution score (feedback quality and depth) and relevance score (niche match with engaged products).

**FR-12.3** Scores shall recompute automatically when underlying data changes.

**FR-12.4** Manager override of any score field shall require a written reason and shall be logged immutably.

**FR-12.5** Score values shall never be displayed as raw numbers to brands or creators — always paired with plain-English interpretation and tier label.

### 4.13 Event and Top 10 System

**FR-13.1** The Top 10 publish action shall be irreversible and shall fire simultaneous push and email notifications to all featured parties and all event attendees.

**FR-13.2** Manager reordering of Top 10 positions shall be limited to 2 positions from the computed rank (system-enforced).

**FR-13.3** Event night mobile views shall be mobile-first. Creators see shortlisted brands with their own comment surfaced. "Interested" button sends instant push to the brand.

**FR-13.4** Deal form on event night shall capture: brand, creator, product, commission rate, content commitment, and require confirmation from both parties.

### 4.14 Messaging

**FR-14.1** Messaging shall only be available when a Deal, Match, or Interest signal exists between the two parties.

**FR-14.2** Private DM on product profile pages shall be gated behind Creator Pro subscription.

**FR-14.3** All messages shall be plain text only (no file attachments).

**FR-14.4** Either party can flag a message as inappropriate. Flagged messages appear in the manager moderation queue.

### 4.15 Commission and Payout

**FR-15.1** Each Deal shall generate a unique first-party affiliate link (short-code redirect hosted on Bridgr).

**FR-15.2** Click and conversion events shall be tracked first-party only — no third-party tracking pixels.

**FR-15.3** Monthly payout cycle: aggregate conversions per creator → compute gross commission → deduct platform margin → initiate Stripe Connect transfer → update payout status.

**FR-15.4** Creator receives push + email notification on payout completion.

---

## 5. Non-Functional Requirements

**NFR-1** Page load time shall be under 2 seconds for all dashboard views on a standard broadband connection.

**NFR-2** Real-time updates (new likes, comments, signals) shall appear on dashboards within 3 seconds of the triggering action.

**NFR-3** The platform shall support 500 concurrent users during event night without performance degradation.

**NFR-4** All user data shall be stored in EU-hosted servers and comply with UK GDPR.

**NFR-5** Profile deletion shall remove all personal data within 30 days. Active deals shall be handled via manager mediation. Anonymised aggregate data retained for analytics.

**NFR-6** All API endpoints returning user data shall enforce Row-Level Security based on the requesting user's role and the target entity's visibility setting.

**NFR-7** The platform shall be fully functional at 375px viewport width (mobile). Event night screens are mobile-first.

**NFR-8** Data retention: cycle data retained for 36 months, then anonymised and aggregated only.

---

*PRD v1.0 — Bridgr Platform — April 2026*
