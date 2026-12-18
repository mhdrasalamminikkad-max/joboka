// Plan catalogue. Moves to the subscription_plans table when billing is connected.
export interface Plan {
  id: string;
  audience: "candidate" | "employer";
  name: string;
  price: number;
  features: string[];
  elite?: boolean;
}

export const plans: Plan[] = [
  {
    id: "basic",
    audience: "candidate",
    name: "Basic",
    price: 0,
    features: [
      "Receive proposals from verified employers",
      "Accept matches and chat",
      "5 proposals per month",
    ],
  },
  {
    id: "plus",
    audience: "candidate",
    name: "Plus",
    price: 199,
    features: [
      "Everything in Basic",
      "25 proposals per month",
      "Advanced filters",
      "Profile views",
    ],
  },
  {
    id: "pro",
    audience: "candidate",
    name: "Pro",
    price: 499,
    features: [
      "Everything in Plus",
      "Unlimited proposals",
      "Profile analytics",
      "Career assistant",
    ],
  },
  {
    id: "starter",
    audience: "employer",
    name: "Starter",
    price: 999,
    features: ["2 active vacancies", "20 proposals per month", "Talent discovery"],
  },
  {
    id: "growth",
    audience: "employer",
    name: "Growth",
    price: 2499,
    features: [
      "10 active vacancies",
      "100 proposals per month",
      "Hiring pipeline",
      "3 team members",
    ],
  },
  {
    id: "corporate-elite",
    audience: "employer",
    name: "Corporate Elite",
    price: 9999,
    elite: true,
    features: [
      "Unlimited vacancies",
      "Elite talent access",
      "Confidential recruitment",
      "Recruitment analytics",
      "Unlimited team",
    ],
  },
];
