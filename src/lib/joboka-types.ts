export type LogoVariant = "sunrise" | "leaf" | "orb" | "violet" | "block";

export type CompanyVerificationStatus = "unverified" | "pending" | "verified" | "restricted";

export type PipelineStage =
  | "submitted"
  | "viewed"
  | "under_review"
  | "shortlisted"
  | "interview_scheduled"
  | "offer_received"
  | "not_selected"
  | "position_closed";

export const PIPELINE_STAGE_LABEL: Record<PipelineStage, string> = {
  submitted: "Submitted",
  viewed: "Viewed",
  under_review: "Under review",
  shortlisted: "Shortlisted",
  interview_scheduled: "Interview scheduled",
  offer_received: "Offer received",
  not_selected: "Not selected",
  position_closed: "Position closed",
};

export interface Company {
  id: string;
  name: string;
  industry: string;
  location: string;
  verified: boolean;
  verificationStatus: CompanyVerificationStatus;
  isFoundingEmployer: boolean;
  logo: LogoVariant;
  about: string;
  culture: string;
  benefits: string[];
  authorizedRecruiters: string[];
  size: string;
  website: string;
  avgResponseHours: number | null;
  responseRate: number | null;
  activeVacanciesCount: number;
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
  vacanciesCount: number;
  closingDate: string | null;
  hiringTimeline: string;
  workingConditions: string;
  isExpired: boolean;
}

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
  desiredRole?: string;
  careerGoals?: string;
  requiredBenefits?: string[];
  minAcceptableSalary?: number;
  desiredCompanyTraits?: string[];
  autopilotEnabled?: boolean;
  excludedEmployers?: string[];
  availabilityMode?: "active" | "open" | "private" | "not_interested";
}

export type ProposalStatus = "PENDING" | "ACCEPTED" | "DECLINED" | "WITHDRAWN" | "EXPIRED";

export interface Proposal {
  id: string;
  jobId: string;
  companyId: string;
  direction: "received" | "sent";
  role: string;
  salary: string;
  status: ProposalStatus;
  pipelineStage: PipelineStage;
  offerDetails: string | null;
  employerViewedAt: string | null;
  when: string;
  message: string;
  candidateName?: string;
  candidateCareerId?: string;
}

export interface ChatMessage {
  id: string;
  from: "me" | "them";
  text: string;
  time: string;
  read: boolean;
  interview?: {
    date: string;
    time: string;
    mode: string;
    location: string;
    status: "PENDING" | "CONFIRMED" | "DECLINED";
  };
}

export interface Conversation {
  id: string;
  companyId: string;
  counterpartName?: string;
  messages: ChatMessage[];
}

export type FeedCategory =
  | "achievement"
  | "education"
  | "certification"
  | "project"
  | "portfolio"
  | "promotion"
  | "milestone"
  | "research"
  | "industry_insight"
  | "learning"
  | "company_achievement"
  | "hiring_announcement";

export interface FeedPostDto {
  id: string;
  authorUserId: string;
  authorName: string;
  authorHeadline: string;
  authorCareerId: string;
  category: FeedCategory;
  title: string;
  body: string;
  link: string;
  moderationStatus: "approved" | "flagged" | "restricted";
  moderationReason: string;
  addedToCareerId: boolean;
  createdAt: string;
}

export interface NotificationDto {
  id: string;
  kind: string;
  title: string;
  body: string;
  link: string;
  read: boolean;
  createdAt: string;
}

export interface PlanConfigDto {
  id: string;
  audience: "candidate" | "employer";
  name: string;
  price: number;
  features: string[];
  elite: boolean;
  active: boolean;
}

export const EMPTY_GUEST_CANDIDATE: CandidateProfile = {
  firstName: "there",
  name: "Guest",
  headline: "",
  location: "",
  city: "",
  experienceYears: 0,
  qualification: "",
  skills: [],
  expectedSalary: 0,
  preferredCities: [],
  workModes: [],
  preferredIndustries: [],
  preferredTypes: ["Full-time"],
  verified: false,
  desiredRole: "",
  careerGoals: "",
  requiredBenefits: [],
  minAcceptableSalary: 0,
  desiredCompanyTraits: [],
  autopilotEnabled: false,
  excludedEmployers: [],
  availabilityMode: "open",
};

export const formatINR = (n: number) => `₹${n.toLocaleString("en-IN")}`;
