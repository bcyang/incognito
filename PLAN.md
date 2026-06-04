# Incognito Development Plan

> **Archived Roadmap:** This is the historical development plan from when the project was active. It is preserved for reference on how a tool like this could be structured and expanded.

This document outlines the phased development of the Incognito CLI. Items are marked as complete as they are implemented.

## Phase 1: Core Architecture & Workflow 🏁
- [x] Initial research on data broker removal and legal standards.
- [x] Technical architecture design (Node.js + TypeScript + Prisma 7 + SQLite).
- [x] Database schema for Brokers, ScanResults, and TimelineActions.
- [x] CLI entry point with Commander.js.
- [x] Mock "Search & Discovery" logic.
- [x] Mock "Removal Execution" logic.
- [x] Timeline status and audit logging.

## Phase 2: Depth-First Automation (The "Solid Flow") 🏗️
- [ ] Create `Automator` interface for web-based removals.
- [ ] Implement real Playwright script for **TruePeopleSearch** (Navigation -> Form Fill -> Handshake).
- [ ] Create `Mailer` utility for email-based removals.
- [ ] Implement real Nodemailer logic for **Acxiom** with CCPA templates.
- [ ] Implement a "Verification" step that checks if a removal was actually successful.

## Phase 3: Scaling & Data Expansion 🚀
- [ ] Ingest the full 700+ broker list once the flow is verified.
- [ ] Port selectors for additional `WEB_FORM` brokers (Whitepages, Spokeo).
- [ ] Implement headless/headful toggle for debugging automation.
- [ ] Handle common bot-detection (User-Agent rotation, basic delays).

## Phase 4: Data Expansion & Discovery 🔍
- [ ] Ingest the full 700+ broker list from the "Big-Ass-Data-Broker-Opt-Out-List".
- [ ] Implement real scrapers for discovery (Vanish-style scanning).
- [ ] Add support for Physical Address and DOB search parameters.
- [ ] Implement "One-Click Unsubscribe" (RFC 8058) for mailing lists.

## Phase 5: Polishing & Validation ✨
- [ ] Add progress bars and better CLI visual feedback.
- [ ] Implement automated verification (re-scanning after 30 days).
- [ ] Exportable reports (PDF/JSON) for data removal proof.
- [ ] Error handling for broken forms and CAPTCHAs.
