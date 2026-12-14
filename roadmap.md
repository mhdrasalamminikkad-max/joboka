# JOBOKA roadmap

Source: owner's Next-Generation Product Upgrade brief.

## Phase 1 — launch essentials
- [x] Database: profiles (Career ID), career entries, roles, fraud reports, Founding Employer applications, audit log; email + Google sign-in enabled
- [x] Pages written, untested: Career ID (/profile), public Career ID (/id/$careerId), Company Passport (/company/$companyId), report dialog component
- [ ] Sign-in screen (/login) still demo: wire to real email + Google sign-in, sign-out, password reset; add auth listener in __root
- [ ] AppShell, home, jobs pages: use the signed-in member (useSession/useCandidate) instead of the demo candidate; link job detail to Company Passport and report dialog
- [ ] Founding Employer application page and admin page (tables exist, pages not built)
- [ ] Browser check of all new pages
- [ ] First admin account — waiting for the owner's admin email address (must sign up first)
- [ ] Company Passport backed by real employer accounts (currently demo companies, labelled)
- [ ] Real vacancies published by verified employers (transparent fields, expiry)
- [ ] Proposals, messages, interviews stored in the database (currently demo, in-memory)
- [ ] Photo, résumé file and verification document uploads (private storage)

## Phase 2
- [ ] Career Autopilot (preferences + notifications), employer shortlisting dashboard, professional feed, hiring accountability stats

## Phase 3
- [ ] Advanced credential verification, Elite criteria, analytics, payments (needs a payment provider)
