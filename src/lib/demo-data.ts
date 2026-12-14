// DEMONSTRATION DATA — sample records shown until real accounts and vacancies exist.
// Company names use "Example" style names on purpose; none are real employers.

export type LogoVariant = "sunrise" | "leaf" | "orb" | "violet" | "block";

export interface Company {
  id: string;
  name: string;
  industry: string;
  location: string;
  verified: boolean;
  logo: LogoVariant;
  about: string;
  size: string;
  website: string;
}

export interface Job {
  id: string;
  title: string;
  companyId: string;
  location: string;
  city: string;
  salaryMin: number;
  salaryMax: number;
  type: "Full-time" | "Part-time" | "Contract" | "Internship";
  workMode: "On-site" | "Hybrid" | "Remote";
  industry: string;
  experienceMin: number;
  experienceMax: number;
  postedDaysAgo: number;
  elite: boolean;
  description: string;
  responsibilities: string[];
  qualifications: string[];
  requiredSkills: string[];
  preferredSkills: string[];
  mandatoryQualification: string;
  benefits: string[];
}

export const companies: Company[] = [
  { id: "example-digital", name: "Example Digital Pvt. Ltd.", industry: "Digital Marketing", location: "Kozhikode, Kerala", verified: true, logo: "sunrise", about: "A growing digital agency helping Kerala businesses reach customers online through performance marketing, content and brand strategy.", size: "50–100 employees", website: "exampledigital.in" },
  { id: "greenleaf", name: "Greenleaf Solutions", industry: "Human Resources", location: "Kochi, Kerala", verified: true, logo: "leaf", about: "HR consulting and staffing partner for mid-sized manufacturers and retailers across South India.", size: "100–250 employees", website: "greenleaf.example" },
  { id: "orion-tech", name: "Orion Tech", industry: "Information Technology", location: "Trivandrum, Kerala", verified: false, logo: "orb", about: "Product engineering studio based at Technopark building SaaS tools for logistics companies.", size: "20–50 employees", website: "oriontech.example" },
  { id: "example-tech", name: "Example Technologies", industry: "Information Technology", location: "Kochi, Kerala", verified: true, logo: "sunrise", about: "Enterprise software services company with delivery centres in Kochi and Bengaluru.", size: "250–500 employees", website: "exampletech.example" },
  { id: "malabar-care", name: "Malabar Care Hospitals", industry: "Healthcare", location: "Malappuram, Kerala", verified: true, logo: "block", about: "Multi-speciality hospital network serving northern Kerala.", size: "500+ employees", website: "malabarcare.example" },
];

const std = {
  benefits: ["Health insurance", "Performance bonus", "Paid leave", "Learning allowance"],
};

export const jobs: Job[] = [
  { id: "marketing-executive", title: "Marketing Executive", companyId: "example-digital", location: "Kozhikode, Kerala", city: "Kozhikode", salaryMin: 25000, salaryMax: 40000, type: "Full-time", workMode: "On-site", industry: "Marketing", experienceMin: 1, experienceMax: 3, postedDaysAgo: 2, elite: false,
    description: "We're looking for a creative and result-driven Marketing Executive to join our growing team. You will be responsible for planning, executing, and monitoring marketing campaigns.",
    responsibilities: ["Plan and run digital marketing campaigns", "Manage social media and content", "Analyze campaign performance", "Coordinate with design and sales teams"],
    qualifications: ["Bachelor's degree in Marketing, Business or related field", "1–3 years of marketing experience"],
    requiredSkills: ["Digital Marketing", "Social Media", "Content Writing"], preferredSkills: ["Google Ads", "Canva"], mandatoryQualification: "Bachelor's", ...std },
  { id: "hr-coordinator", title: "HR Coordinator", companyId: "greenleaf", location: "Kochi, Kerala", city: "Kochi", salaryMin: 30000, salaryMax: 50000, type: "Full-time", workMode: "Hybrid", industry: "Human Resources", experienceMin: 2, experienceMax: 4, postedDaysAgo: 1, elite: false,
    description: "Coordinate end-to-end recruitment and onboarding for our client accounts.", responsibilities: ["Screen and schedule candidates", "Maintain employee records", "Run onboarding sessions"], qualifications: ["Degree in HR or Business", "2+ years in HR operations"],
    requiredSkills: ["Recruitment", "Communication", "MS Excel"], preferredSkills: ["HRMS"], mandatoryQualification: "Bachelor's", ...std },
  { id: "business-development-executive", title: "Business Development Executive", companyId: "orion-tech", location: "Trivandrum, Kerala", city: "Trivandrum", salaryMin: 35000, salaryMax: 60000, type: "Full-time", workMode: "On-site", industry: "Sales", experienceMin: 1, experienceMax: 3, postedDaysAgo: 3, elite: false,
    description: "Grow our customer base among logistics firms across Kerala and Tamil Nadu.", responsibilities: ["Generate and qualify leads", "Run product demos", "Close deals and maintain CRM"], qualifications: ["Any degree", "Sales experience preferred"],
    requiredSkills: ["Sales", "Communication", "Negotiation"], preferredSkills: ["CRM"], mandatoryQualification: "Bachelor's", ...std },
  { id: "business-executive", title: "Business Executive", companyId: "example-tech", location: "Kochi, Kerala", city: "Kochi", salaryMin: 30000, salaryMax: 40000, type: "Full-time", workMode: "Hybrid", industry: "Marketing", experienceMin: 1, experienceMax: 4, postedDaysAgo: 4, elite: false,
    description: "Support account managers on client engagement, marketing collateral and reporting.", responsibilities: ["Prepare client reports", "Coordinate marketing collateral", "Support account reviews"], qualifications: ["MBA or equivalent preferred"],
    requiredSkills: ["Communication", "Digital Marketing", "MS Excel"], preferredSkills: ["Presentation"], mandatoryQualification: "Bachelor's", ...std },
  { id: "staff-nurse", title: "Staff Nurse", companyId: "malabar-care", location: "Malappuram, Kerala", city: "Malappuram", salaryMin: 22000, salaryMax: 32000, type: "Full-time", workMode: "On-site", industry: "Healthcare", experienceMin: 0, experienceMax: 3, postedDaysAgo: 5, elite: false,
    description: "Provide patient care in our general medicine and surgical wards.", responsibilities: ["Patient monitoring", "Medication administration", "Shift handovers"], qualifications: ["B.Sc Nursing / GNM", "Kerala Nursing Council registration"],
    requiredSkills: ["Patient Care", "Communication"], preferredSkills: ["ICU Experience"], mandatoryQualification: "Nursing", ...std },
  { id: "content-strategist", title: "Content Strategist", companyId: "example-digital", location: "Kozhikode, Kerala", city: "Kozhikode", salaryMin: 28000, salaryMax: 45000, type: "Full-time", workMode: "Remote", industry: "Marketing", experienceMin: 2, experienceMax: 5, postedDaysAgo: 6, elite: false,
    description: "Own the content calendar for our English and Malayalam brand accounts.", responsibilities: ["Build content calendars", "Write and edit long-form content", "Measure engagement"], qualifications: ["Strong portfolio"],
    requiredSkills: ["Content Writing", "Social Media", "Malayalam"], preferredSkills: ["SEO"], mandatoryQualification: "Bachelor's", ...std },
  { id: "chief-financial-officer", title: "Chief Financial Officer", companyId: "malabar-care", location: "Kozhikode, Kerala", city: "Kozhikode", salaryMin: 400000, salaryMax: 600000, type: "Full-time", workMode: "On-site", industry: "Healthcare", experienceMin: 15, experienceMax: 25, postedDaysAgo: 7, elite: true,
    description: "Lead finance, treasury and compliance for a multi-hospital network. Confidential search.", responsibilities: ["Own financial strategy", "Lead audits and compliance", "Board reporting"], qualifications: ["Chartered Accountant", "15+ years in finance leadership"],
    requiredSkills: ["Financial Strategy", "Leadership", "Compliance"], preferredSkills: ["Healthcare"], mandatoryQualification: "Chartered Accountant", ...std },
  { id: "engineering-director", title: "Director of Engineering", companyId: "example-tech", location: "Kochi, Kerala", city: "Kochi", salaryMin: 350000, salaryMax: 500000, type: "Full-time", workMode: "Hybrid", industry: "Information Technology", experienceMin: 12, experienceMax: 20, postedDaysAgo: 3, elite: true,
    description: "Lead 80+ engineers across three delivery units.", responsibilities: ["Engineering strategy", "Hiring and mentoring leaders", "Delivery governance"], qualifications: ["B.Tech / M.Tech", "12+ years experience"],
    requiredSkills: ["Leadership", "Software Architecture", "Delivery Management"], preferredSkills: ["Cloud"], mandatoryQualification: "Bachelor's", ...std },
];

export const getCompany = (id: string) => companies.find((c) => c.id === id);
export const getJob = (id: string) => jobs.find((j) => j.id === id);

export interface CandidateProfile {
  firstName: string;
  name: string;
  headline: string;
  location: string;
  city: string;
  experienceYears: number;
  qualification: string;
  skills: string[];
  expectedSalary: number;
  preferredCities: string[];
  workModes: Array<Job["workMode"]>;
  preferredIndustries: string[];
  preferredTypes: Array<Job["type"]>;
  verified: boolean;
}

export const demoCandidate: CandidateProfile = {
  firstName: "Anjali",
  name: "Anjali Krishnan",
  headline: "Marketing Professional",
  location: "Kozhikode, Kerala",
  city: "Kozhikode",
  experienceYears: 2,
  qualification: "Bachelor's",
  skills: ["Digital Marketing", "Social Media", "Content Writing", "Communication", "Canva"],
  expectedSalary: 35000,
  preferredCities: ["Kozhikode", "Kochi"],
  workModes: ["On-site", "Hybrid"],
  preferredIndustries: ["Marketing"],
  preferredTypes: ["Full-time"],
  verified: true,
};

export type ProposalStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "WITHDRAWN" | "EXPIRED";

export interface Proposal {
  id: string;
  direction: "received" | "sent";
  jobId: string;
  companyId: string;
  role: string;
  salary: string;
  message: string;
  when: string;
  status: ProposalStatus;
}

export const demoProposals: Proposal[] = [
  { id: "p1", direction: "received", jobId: "business-executive", companyId: "example-tech", role: "Business Executive", salary: "₹35,000 / month", message: "We are impressed with your profile and would like to discuss this opportunity with you.", when: "2h ago", status: "PENDING" },
  { id: "p2", direction: "received", jobId: "hr-coordinator", companyId: "greenleaf", role: "Business Executive", salary: "₹30,000 – 45,000 / month", message: "Your skills match our requirements. Interested in a conversation?", when: "1d ago", status: "PENDING" },
  { id: "p3", direction: "received", jobId: "business-development-executive", companyId: "orion-tech", role: "Sales Associate", salary: "₹28,000 – 38,000 / month", message: "We have an opening in our Trivandrum sales team that fits your background.", when: "2d ago", status: "PENDING" },
  { id: "p4", direction: "sent", jobId: "content-strategist", companyId: "example-digital", role: "Content Strategist", salary: "₹38,000 / month expected", message: "I'd love to bring my bilingual content experience to your brand accounts.", when: "3d ago", status: "PENDING" },
  { id: "p5", direction: "received", jobId: "marketing-executive", companyId: "example-digital", role: "Marketing Executive", salary: "₹25,000 – 40,000 / month", message: "We'd like to invite you to interview for our marketing team.", when: "5d ago", status: "ACCEPTED" },
];

export interface ChatMessage {
  id: string;
  from: "me" | "them";
  text: string;
  time: string;
  read?: boolean;
  interview?: { date: string; time: string; mode: string; status: "PENDING" | "ACCEPTED" | "RESCHEDULE_REQUESTED" | "DECLINED" };
}

export interface Conversation {
  id: string;
  companyId: string;
  messages: ChatMessage[];
}

export const demoConversations: Conversation[] = [
  { id: "c1", companyId: "example-tech", messages: [
    { id: "m1", from: "them", text: "Hi Anjali, we've reviewed your profile and would like to move forward with a discussion for the Business Executive role.", time: "10:24 AM" },
    { id: "m2", from: "me", text: "Thank you for considering my profile. I'm very interested.", time: "10:37 AM", read: true },
    { id: "m3", from: "them", text: "Great! Can we schedule an interview this week?", time: "10:40 AM" },
    { id: "m4", from: "them", text: "", time: "10:42 AM", interview: { date: "Thu, 28 Aug 2025", time: "11:00 AM – 11:30 AM", mode: "Google Meet (Online)", status: "PENDING" } },
  ] },
  { id: "c2", companyId: "example-digital", messages: [
    { id: "m1", from: "them", text: "Thanks for accepting! Could you share a couple of campaign samples?", time: "Yesterday" },
    { id: "m2", from: "me", text: "Sure, I'll send them by this evening.", time: "Yesterday", read: true },
  ] },
];

export const formatINR = (n: number) => "₹" + n.toLocaleString("en-IN");
