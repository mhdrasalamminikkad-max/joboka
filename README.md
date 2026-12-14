# Kerala Career Match

JOBOKA — FULL-STACK RESPONSIVE WEB APPLICATION



1. Main Objective



Build a complete, functional, premium recruitment matchmaking web application called JOBOKA, using the attached reference image as the primary visual design specification.



The attached image is not merely inspiration. It is the approved visual direction for the entire application.



Reproduce its branding, colour palette, typography, spacing, navigation, buttons, input fields, job cards, professional profiles, icons and overall visual identity as accurately as possible.



Convert the mobile application design into a fully responsive web application that feels like a real native app on mobile devices and a sophisticated professional recruitment platform on desktop.



Do not redesign the application into a generic SaaS template.



Brand: JOBOKA

Tagline: Your Career. Your Match.

Category: Professional Matchmaking and Recruitment

Initial Market: Kerala, India

Languages: English and Malayalam



---



2. Strict Reference Image Instructions



Carefully analyze every screen in the attached reference image before writing code.



Recreate the following visual characteristics:



- Original green JOBOKA logo and wordmark.

- Deep forest-green brand identity.

- Clean white and soft off-white backgrounds.

- Dark, highly readable typography.

- Compact, professionally arranged job cards.

- Minimal border styling.

- Naturally rounded buttons and input fields.

- Consistent outline icons.

- Subtle green selection states.

- Green verification indicators.

- Professional profile photographs.

- Clean bottom navigation.

- Elegant black and gold Elite membership section.

- Messaging interface with soft-green message bubbles.



Recreate all interface elements as editable React components with real text, icons and functionality.



Do not use the entire reference image as a background.



Do not display artificial phone frames around the actual application.



Extract or reconstruct the JOBOKA logo as a clean SVG asset. Preserve the appearance of the reference logo as closely as possible.



Where the reference image does not specify a page, design that page using the same visual language.



Do not introduce a new branding direction.



---



3. Design Quality Requirements



The application must look like a professionally designed commercial product created by an experienced human UI/UX designer.



It must not look like an AI-generated website.



Avoid:



- Excessive gradients and glassmorphism.

- Purple and blue generic SaaS themes.

- Oversized hero headlines.

- Excessive rounded containers.

- Unnecessary shadows.

- Floating decorative elements.

- Too many colourful badges.

- Excessive dashboard statistics.

- Large empty spaces.

- Repetitive card layouts.

- Random illustrations.

- Unnecessary animations.

- Emoji-based navigation icons.

- Fake testimonials.

- Non-functional buttons.



Prioritize:



- Natural visual hierarchy.

- Compact information architecture.

- Beautiful typography.

- Clean alignment.

- Simple interactions.

- Consistent spacing.

- Accessible contrast.

- Fast performance.

- Clear navigation.

- Professional, trustworthy appearance.



The user should understand how to operate the platform without needing a tutorial.



---



4. Design System



Use the following colours as approximate starting values, adjusting them to match the uploaded reference image.



Design token| Colour

Primary Green| #075B43

Deep Forest| #073C35

Dark Green| #064B3B

Soft Mint| #E5F0E8

Background| #F8F9F8

Surface| #FFFFFF

Primary Text| #101418

Secondary Text| #626A70

Border| #E0E5E3

Success| #16834F

Error| #DC2626

Elite Gold| #D5B35D

Elite Background| #252923



Typography:



- Primary font: Inter.

- Alternative heading font: Plus Jakarta Sans.

- Malayalam font: Noto Sans Malayalam.

- Use medium and semibold font weights strategically.

- Maintain readable body text.



Component specifications:



- Standard button height: 44–48px.

- Input height: 44–48px.

- Button corner radius: approximately 8–10px.

- Job card radius: approximately 12px.

- Borders: subtle 1px neutral borders.

- Spacing system: 4, 8, 12, 16, 24 and 32px.

- Icons: Lucide React.

- Animations: subtle 150–250ms transitions.

- Minimum accessible touch targets: 44px.



Use reusable design tokens instead of inconsistent hardcoded styles.



---



5. Responsive Web Application Architecture



Mobile Experience



The mobile version must resemble the attached reference image as closely as possible.



Use:



- Native-app-style navigation.

- Fixed bottom navigation bar.

- Compact page headers.

- Full-width content.

- Bottom sheets for filters.

- Scrollable content.

- Sticky primary action buttons where appropriate.

- Mobile-friendly forms.

- Safe-area support.

- No horizontal scrolling.

- No artificial device borders.



Mobile bottom navigation:



Home | Jobs | Proposals | Messages | Profile



Tablet Experience



Adapt the mobile interface into a wider, balanced layout with two-column sections where appropriate.



Desktop Experience



Do not simply stretch the mobile UI.



Create a professional desktop application using:



- Left navigation sidebar.

- Compact top navigation.

- Central content area.

- Optional contextual right panel.

- Responsive job grids and lists.

- Split-view messaging.

- Advanced employer dashboards.

- Consistent JOBOKA visual identity.



Desktop discovery pages may use:



- Left: navigation and filters.

- Centre: available jobs or candidates.

- Right: selected profile or job details.



Create a Progressive Web App where supported so users can install JOBOKA on their phones.



---



6. Core Business Model



JOBOKA is not a traditional job portal.



It is a two-sided professional matchmaking platform inspired by matrimonial proposal systems.



The two primary participants are:



1. Professionals seeking employment or better career opportunities.

2. Employers seeking suitable professionals.



Both parties can discover each other and initiate proposals.



A candidate can send a proposal to a company for a specific vacancy.



An employer can send a proposal to a suitable professional for a specific vacancy.



When the receiving party accepts the proposal, create a mutual professional match and unlock private messaging.



Complete recruitment workflow:



Discover → Compatibility → Proposal → Mutual Match → Chat → Interview → Offer → Hiring.



---



7. User Roles



Create the following account types:



Candidate



- Freshers.

- Experienced professionals.

- Actively looking for employment.

- Currently employed but open to better opportunities.

- Executive professionals.



Employer



- Small businesses.

- Startups.

- Corporate companies.

- HR managers.

- Recruitment teams.



Both



Users who want to find opportunities and recruit professionals through separate workspaces.



Administrator



Authorized JOBOKA employees responsible for platform operations and verification.



Employer sub-roles:



- Company Owner.

- HR Manager.

- Recruiter.

- Restricted Viewer.



Enforce permissions on the server.



---



PART A — PUBLIC WEBSITE AND ONBOARDING



Page 01 — Public Landing Page



Create a premium recruitment website using the reference image's visual identity.



Include:



- JOBOKA logo.

- Header navigation.

- Find Jobs.

- Hire Talent.

- JOBOKA Elite.

- Pricing.

- Sign In.

- Get Started.



Hero section:



Headline: Find the right job or the right talent.



Description: A smarter, two-way platform that connects professionals and employers through mutual proposals.



Primary actions:



- Find a Job.

- Hire Talent.



Include professional photography, a clean search interface, popular job categories, selected real opportunities, how JOBOKA works, employer introduction, Elite introduction, subscription information, FAQ and footer.



Use restrained editorial-style design instead of a generic SaaS landing page.



Page 02 — About JOBOKA



Include mission, vision, company philosophy, professional matchmaking concept and how the platform works.



Page 03 — Login



Recreate the login screen from the reference image.



Include:



- JOBOKA logo.

- Welcome back heading.

- Email or supported mobile login.

- Password.

- Show/hide password.

- Forgot password.

- Sign In.

- Google sign-in.

- Apple sign-in only if configured.

- Registration link.



Authentication must work with the actual backend.



Page 04 — Registration



Create secure account registration with name, email, password, supported phone verification and consent.



Page 05 — Role Selection



Recreate the attached role selection screen.



Display three selectable options:



- I'm a Job Seeker.

- I'm an Employer.

- Both.



Each option must have a simple icon, explanation and clear selection indicator.



Page 06 — Candidate Onboarding



Create a visually clean multi-step onboarding process:



1. Personal information.

2. Education.

3. Professional experience.

4. Skills.

5. Career preferences.

6. Salary expectations.

7. Resume and portfolio.

8. Privacy settings.



Allow progress saving and resuming.



Page 07 — Employer Onboarding



Collect company name, industry, location, official website, business details, recruiter details and verification documents.



Page 08 — Verification Centre



Show verification status, submitted documents, pending requirements, rejection reasons and resubmission options.



Page 09 — Initial Preferences



Language, notification preferences, preferred jobs, career status and visibility controls.



---



PART B — CANDIDATE APPLICATION



Page 10 — Candidate Home



Recreate the candidate home dashboard in the reference image.



Header:



- Menu.

- JOBOKA logo.

- Notification bell.

- Profile photograph.



Greeting:



Good morning, followed by the user's first name.



Search:



Search jobs, companies or skills.



Quick actions:



- Jobs.

- Proposals.

- Interviews.

- Saved.



Display genuine notification counts.



Add the JOBOKA Elite banner in the dark and gold style shown in the reference.



Below the banner, display recommended jobs, recent proposals, upcoming interviews and profile completion where relevant.



Do not overload the dashboard.



Page 11 — Job Discovery



Recreate the Jobs screen from the reference image.



Top tabs:



- All Jobs.

- Recommended.

- Elite.



Filter controls:



- Location.

- Employment Type.

- Salary.

- Experience.

- Industry.

- Work Mode.

- Advanced Filters.



Each job card must include:



- Company logo.

- Job title.

- Company name.

- Location.

- Salary range.

- Employment type.

- Save icon.

- Verification indicator where applicable.

- Compatibility score where available.



Include functional searching, filtering, sorting, pagination and bookmarking.



Page 12 — Job Details



Recreate the Marketing Executive job details screen from the reference.



Include:



- Company logo and name.

- Verified status.

- Job title.

- Location.

- Posting date.

- Salary.

- Employment type.

- Experience requirement.



Tabs:



- Overview.

- Company.

- Match.



Overview contains job description, responsibilities, qualifications, skills, benefits and work conditions.



Company contains company profile information.



Match contains personalized compatibility analysis.



Add a sticky green Send Proposal button near the bottom.



Page 13 — Company Profile



Display company branding, overview, industry, location, verification, company culture, benefits and active vacancies.



Page 14 — Professional Profile



Recreate the profile screen from the reference.



Include:



- Profile photograph.

- Professional name.

- Current role.

- Verification.

- Profile completion progress.

- Personal details.

- Education.

- Work experience.

- Skills.

- Resume and documents.

- Portfolio.

- Career preferences.



Use a clean settings-style layout with icons, divider lines and chevrons.



Page 15 — Edit Profile



Provide editable profile sections with validation and real database persistence.



Page 16 — Resume and Portfolio



Allow secure resume, certificate and portfolio management with individual visibility controls.



Page 17 — Career Preferences



Allow users to choose preferred roles, expected salary, work locations, work modes, notice period and availability.



Page 18 — Saved Opportunities



Show saved jobs and companies with removal, search and availability status.



Page 19 — Profile Analytics



Show actual profile views, proposal activity, matching insights and profile improvement recommendations.



Page 20 — Career Assistant



Provide optional AI-assisted career guidance, CV improvement, skill-gap identification and interview preparation.



If an AI service is not configured, clearly mark this feature as unavailable rather than generating fake results.



---



PART C — PROPOSALS AND COMMUNICATION



Page 21 — Proposal Centre



Precisely recreate the proposal centre from the reference image.



Tabs:



- Received.

- Sent.

- Accepted.

- Declined.



Support additional Withdrawn and Expired states through filters or secondary navigation.



Incoming proposal cards must show:



- Company logo.

- Company name.

- Job role.

- Salary.

- Proposal message.

- Date or time.

- Green Accept button.

- Outlined Decline button.



Every action must update actual proposal status.



Page 22 — Send Proposal



Create a clean proposal form or modal containing:



- Selected vacancy.

- Recipient.

- Professional introduction.

- Salary expectations or offered salary.

- Availability.

- Relevant resume.

- Send confirmation.



Prevent duplicate proposals.



Page 23 — Proposal Tracking



Display a professional recruitment timeline showing proposal submission, acceptance, interview, offer and hiring status.



Page 24 — Mutual Matches



Display all accepted professional connections.



Each connection must support opening the relevant profile, messaging, interview scheduling and closing the connection.



Page 25 — Private Messaging



Recreate the messaging screen from the reference image as closely as possible.



Header:



- Back button.

- Recipient logo or photograph.

- Recipient name.

- Verification.

- Availability indicator only if based on actual presence data.

- More options.



Messaging:



- Light neutral incoming message bubbles.

- Soft-green outgoing message bubbles.

- Timestamps.

- Read status.

- Text input.

- Attachment control.

- Send button.

- Unread messages.

- Date separators.



Create real-time messaging.



Only allow conversation after mutual proposal acceptance.



Include report and block functionality.



Desktop messaging should use a conversation list and selected conversation split view.



Page 26 — Interview Scheduler



Create interview invitations with date, time, timezone, interview type, physical location or meeting link.



Show interview invitation cards inside chat, matching the reference image.



Actions:



- Accept.

- Reschedule.

- Decline.

- Cancel.



Page 27 — Interview History



Display upcoming, completed, rescheduled and cancelled interviews.



Page 28 — Offer Management



Manage employment offers, salary, joining date, offer documents, acceptance, rejection and hiring confirmation.



---



PART D — EMPLOYER WORKSPACE



Page 29 — Employer Dashboard



Create a clean JOBOKA Business dashboard consistent with the candidate application's branding.



Display:



- Active vacancies.

- Recommended professionals.

- New proposals.

- Upcoming interviews.

- Recent recruitment activity.

- Hiring progress.



Include a prominent Create Vacancy action.



Avoid overcrowded charts and generic administrative templates.



Page 30 — Create Vacancy



Create a multi-step vacancy creation process.



Fields:



- Job title.

- Job description.

- Industry.

- Location.

- Work mode.

- Employment type.

- Required experience.

- Mandatory qualifications.

- Required skills.

- Preferred skills.

- Minimum and maximum salary.

- Benefits.

- Number of openings.

- Application deadline.



Include draft saving, preview and publication workflow.



Page 31 — Vacancy Management



Allow employers to create, edit, publish, pause, renew and close vacancies.



Page 32 — Talent Discovery



Design a professional discovery interface for employers.



This page should feel like a professional matchmaking platform rather than a traditional CV database.



Candidate cards include:



- Optional professional photograph.

- Name or anonymous identity.

- Current profession.

- Experience.

- Qualification.

- Key skills.

- Expected salary.

- Location.

- Availability.

- Compatibility.

- Verification.



Actions:



View Profile | Shortlist | Send Proposal.



Respect all candidate privacy settings.



Page 33 — Candidate Details



Display permitted professional information, skills, experience, matching explanation and relevant documents.



Page 34 — Employer Proposal Centre



Manage incoming candidate proposals, outgoing invitations, accepted proposals and declined proposals.



Page 35 — Hiring Pipeline



Create a functional recruitment pipeline:



Matched → Interview → Offer → Hired → Closed.



Support authorized stage changes, filtering and recruitment history.



Page 36 — Team Management



Invite HR managers and recruiters, assign roles and manage access permissions.



Page 37 — Company Settings



Manage company profile, branding, verification documents, business details and settings.



Page 38 — Recruitment Analytics



Display actual hiring metrics, conversion rates, proposal activity, time to hire and vacancy performance.



---



PART E — JOBOKA ELITE



Page 39 — Elite Home



Create an elegant premium professional recruitment experience inspired by the Elite banner in the attached image.



Visual identity:



- Deep charcoal or forest-green background.

- Champagne-gold accents.

- Premium typography.

- Minimal luxury styling.

- Professional photography.



Do not use excessive gold gradients or glowing effects.



JOBOKA Elite connects highly qualified professionals and executive recruiters.



Page 40 — Elite Membership Application



Collect professional credentials, experience, qualifications, leadership achievements and verification documents.



Page 41 — Executive Profile



Create a sophisticated executive profile containing leadership experience, professional expertise, achievements, compensation preferences and privacy controls.



Page 42 — Elite Opportunities



Display executive opportunities for CEOs, CFOs, CTOs, directors, chartered accountants, senior managers, engineers and specialized professionals.



Page 43 — Confidential Recruitment



Allow currently employed professionals to discover better opportunities privately.



Features:



- Anonymous profile discovery.

- Hidden current employer.

- Controlled identity disclosure.

- Company blocking.

- Confidential proposals.

- Private executive recruitment.



Elite status must be based on verified professional qualifications, not simply payment.



Elite professionals may also appear in normal discovery according to their visibility preferences.



---



PART F — SUBSCRIPTIONS AND SETTINGS



Page 44 — Subscription Plans



Design clean subscription cards using the reference application's visual identity.



Candidate plans:



- Basic — Free.

- Plus — ₹199/month.

- Pro — ₹499/month.



Employer plans:



- Starter — ₹999/month.

- Growth — ₹2,499/month.

- Corporate Elite — ₹9,999/month.



All prices and benefits should be configurable.



Candidate basic functionality must include receiving legitimate proposals, accepting matches and communicating with accepted employers.



Premium plans may provide advanced filters, analytics, career tools and expanded usage limits.



Page 45 — Billing and Checkout



Implement secure subscription checkout, payment history, invoices, renewal controls, cancellation and payment failure handling.



Use Razorpay integration when credentials are configured.



Never simulate successful real payments.



Page 46 — Notifications



Create notifications for proposals, accepted matches, messages, interviews, offers, account verification and billing.



Page 47 — Account and Privacy



Include account settings, language, appearance, passwords, visibility, blocked users, personal data export and account deletion.



Page 48 — Help and Support



Create FAQs, contact support, support tickets, fraud reporting and complaint management.



---



PART G — JOBOKA ADMIN HQ



Page 49 — Admin Dashboard



Create a protected internal dashboard displaying actual:



- Registered candidates.

- Registered employers.

- Verified companies.

- Active jobs.

- Proposals.

- Mutual matches.

- Successful hires.

- Subscription revenue.

- Pending verifications.

- Support requests.



Do not invent real platform statistics.



Page 50 — Administration Centre



Create internal management modules for:



- Users.

- Companies.

- Employer verification.

- Elite verification.

- Job moderation.

- Fraud and abuse reports.

- Subscription management.

- Payment records.

- Refunds.

- Support tickets.

- SEO content.

- Platform configuration.

- Matching algorithm settings.

- Staff permissions.

- Audit logs.



Protect administrative routes with server-side role checks.



---



PART H — FUNCTIONAL MATCHING ENGINE



Implement a transparent rule-based professional compatibility system.



Initial matching weights:



- Skills: 35%.

- Experience: 20%.

- Salary compatibility: 15%.

- Location and work mode: 10%.

- Qualifications: 10%.

- Career preferences: 10%.



First evaluate mandatory job requirements.



Then calculate compatibility using actual candidate and vacancy data.



Display reasons for matching:



- Required skills matched.

- Experience meets requirement.

- Salary expectations align.

- Preferred location matches.

- Additional skill required.



Do not generate random percentages.



Compatibility is not a guarantee of employment.



Do not use caste, religion, gender, facial appearance or irrelevant personal characteristics in matching.



Paid membership must not artificially improve compatibility.



---



PART I — BACKEND AND DATABASE



Use Lovable's supported React and TypeScript stack with Tailwind CSS.



Use Supabase for:



- Authentication.

- PostgreSQL database.

- Storage.

- Real-time messaging.

- Backend functions.

- Row-level security.



Use Next.js only if the selected environment supports it appropriately.



Create the following relational database tables:



- users

- candidate_profiles

- companies

- company_members

- education

- work_experience

- skills

- candidate_skills

- career_preferences

- jobs

- job_requirements

- match_scores

- proposals

- matches

- conversations

- messages

- interviews

- offers

- saved_jobs

- saved_candidates

- verification_requests

- elite_memberships

- subscription_plans

- subscriptions

- payments

- notifications

- reports

- blocked_users

- support_tickets

- audit_logs



Use appropriate foreign keys, indexes, constraints and migration files.



Implement persistent data storage.



Do not rely on LocalStorage as the production database.



---



Proposal Business Logic



Proposal status values:



PENDING, ACCEPTED, DECLINED, WITHDRAWN, EXPIRED.



When an authorized recipient accepts a proposal:



1. Update proposal status.

2. Create exactly one mutual match.

3. Create or unlock an authorized conversation.

4. Notify both users.

5. Enable interview scheduling.



Perform related changes atomically.



Prevent unauthorized status changes and duplicate matches.



Only verified employers with genuine active vacancies may send recruitment proposals.



---



Security Requirements



Implement:



- Secure authentication.

- Server-side authorization.

- Supabase row-level security.

- Private document storage.

- Signed document access URLs.

- Input validation.

- Rate limiting.

- Spam protection.

- Secure payment webhooks.

- Role-based access control.

- Account deletion.

- Consent management.

- Audit logs.

- Reporting and blocking.



Never expose private API keys in frontend source code.



Never expose private candidate documents or contact details without authorization.



Do not mark the application production-ready until its security and privacy controls have been tested.



---



PART J — SEO AND PERFORMANCE



Public website pages must be search-engine friendly.



Create routes for:



- Homepage.

- Job discovery.

- Kerala jobs.

- Malappuram jobs.

- Kozhikode jobs.

- Kochi jobs.

- Job categories.

- Individual job details.

- Public company profiles.

- Employer information.

- Elite.

- Pricing.

- Career articles.



Implement:



- Page-specific titles.

- Meta descriptions.

- Open Graph metadata.

- Canonical URLs.

- XML sitemap.

- Robots.txt.

- Accurate JobPosting structured data.

- Optimized images.

- Lazy loading.

- Accessible HTML.



Use a supported rendering strategy that makes public vacancy content reliably indexable.



Do not index private candidate profiles, chats, proposals or documents.



---



PART K — DEVELOPMENT INSTRUCTIONS



Follow these stages without changing the approved visual identity.



Stage 1 — Visual Foundation



Analyze the attached reference image.



Create the JOBOKA logo, design tokens, reusable components, layouts and navigation.



First reproduce these reference screens:



1. Splash screen.

2. Welcome onboarding.

3. Role selection.

4. Login.

5. Candidate home.

6. Job discovery.

7. Job details.

8. Proposal centre.

9. Messaging.

10. Professional profile.



Ensure these screens closely match the reference before extending the design.



Stage 2 — Functional Marketplace



Connect Supabase authentication, profiles, employers, job vacancies, discovery, search, filters, saved jobs and compatibility calculations.



Stage 3 — Recruitment Workflow



Implement proposals, mutual matches, private chat, interviews and offers.



Stage 4 — Additional Workspaces



Implement employer workspace, Elite membership, subscriptions and administration.



Stage 5 — Quality Assurance



Complete responsive testing, permission testing, form validation, accessibility, loading states, error states, empty states and performance optimization.



---



FINAL NON-NEGOTIABLE REQUIREMENTS



- Use the attached image as the primary design specification.

- Preserve the JOBOKA branding throughout every screen.

- Do not create a generic AI-generated SaaS application.

- Build a real responsive web application, not a static screenshot.

- All navigation must work.

- All forms must validate and save correctly.

- All implemented buttons must perform meaningful actions.

- All private information must be protected.

- Clearly distinguish demonstration data from real user data.

- Do not silently remove any required functionality.

- Maintain reusable components and organized source code.

- Maintain a checklist of completed and pending pages.

- Clearly disclose unavailable external integrations.

- Provide a functional preview URL.



Build the application progressively, preserving working features and consistent design between stages.



Start by accurately reproducing the ten screens in the attached reference image. Make them responsive and interconnected. Then continue implementing the remaining JOBOKA pages using exactly the same professional design language.



The final product must feel like an authentic commercial application that users could install, trust and use every day.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://kerala-career-match.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/6ec1a366-66be-411a-ace6-b7555b20dffd).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
