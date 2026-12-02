export interface EsgMetric {
  id?: string | undefined;
  value: string;
  label: string;
  /** Optional downloadable PDF (Frameworks cards). */
  url?: string | null | undefined;
}

export interface EsgAccordion {
  title: string;
  body: string;
  imageUrl?: string | null;
}

export interface EsgReport {
  title: string;
  description: string;
  year: string;
  url?: string | null;
}

export interface EsgMetricGroup {
  title: string;
  metrics: EsgMetric[];
}

export interface EsgGovernance {
  highlight: { title: string; value: string; label: string };
  items: string[];
  /** Optional expandable text per item title, shown when the card is clicked. */
  details?: Record<string, string> | undefined;
}

export interface EsgSection {
  slug: string;
  title: string;
  eyebrow: string;
  hero: string;
  metricsPeriod?: string | undefined;
  metrics: EsgMetric[];
  metricGroups?: EsgMetricGroup[] | undefined;
  governance?: EsgGovernance | undefined;
  accordions: EsgAccordion[];
  reports?: EsgReport[] | undefined;
  bannerImage?: string | null;
  committee?: import("@/lib/esg-committee").EsgCommittee | undefined;
}

export const ESG_SECTIONS: EsgSection[] = [
  {
    slug: "policies",
    title: "Policies",
    eyebrow: "Responsible Business",
    hero: "Clear principles and accountable practices that guide our people, partners and projects — supporting ethical conduct, safe workplaces and responsible growth.",
    metrics: [],
    accordions: [
      {
        title: "Environmental & Sustainability Policy",
        body: "We are committed to responsible environmental management across our operations and projects. Our approach covers regulatory compliance, resource efficiency, emissions reduction, water stewardship, waste management and continual improvement.",
      },
      {
        title: "Occupational Health, Safety & Environment Policy",
        body: "We work to provide safe and healthy workplaces through hazard identification, risk controls, training and active employee participation. Our project teams and partners are expected to follow established safety systems and prevent incidents.",
      },
      {
        title: "Code of Conduct & Business Ethics",
        body: "Our Code of Conduct guides employees, directors and business partners in acting with integrity. It addresses legal compliance, fair competition, conflicts of interest, respectful conduct and responsible use of company resources.",
      },
      {
        title: "Anti-Bribery & Anti-Corruption Policy",
        body: "We prohibit bribery, corruption, facilitation payments and improper inducements in every form. Employees and representatives must maintain accurate records and conduct all business relationships transparently and lawfully.",
      },
      {
        title: "Human Rights & Labour Policy",
        body: "We support equal opportunity, dignity and respect across our workforce and value chain. We do not tolerate discrimination, child labour, forced labour or harassment, and we promote fair and responsible employment practices.",
      },
      {
        title: "Whistle Blower & Grievance Policy",
        body: "We provide channels for employees, vendors and other stakeholders to raise concerns in good faith. Reports are handled confidentially and reviewed through established processes, with protection against retaliation.",
      },
    ],
  },
  {
    slug: "environmental",
    title: "Environmental",
    eyebrow: "Planet First",
    hero: "Infrastructure that respects the planet it is built on — reducing carbon, expanding renewable energy and closing the loop on waste.",
    metricsPeriod: "FY 2025–26 vs FY 2024–25",
    metrics: [
      { value: "22%", label: "Reduction in Energy Consumption" },
      { value: "32%", label: "Reduction in Scope 1 & 2 Emissions" },
      { value: "83%", label: "Reduction in Water Consumption" },
      { value: "98%", label: "of Waste Generated Was Recycled" },
      { value: "100%", label: "Environmental Compliance" },
    ],
    accordions: [
      {
        title: "Carbon Reduction",
        body: "We measure and manage emissions across every project lifecycle — from material sourcing to construction and operations. Energy-efficient equipment, optimized logistics and low-carbon materials have cut our carbon intensity by 40% against our baseline, with a clear roadmap toward deeper reductions.",
      },
      {
        title: "Renewable Energy",
        body: "Our waste-to-energy and solar installations convert environmental liabilities into clean power. India's largest waste-to-energy plant in Delhi, delivered by Ramky, processes municipal waste while feeding renewable electricity into the grid.",
      },
      {
        title: "Waste Management & Circularity",
        body: "From engineered landfills to material recovery and leachate treatment, our approach keeps resources in circulation. We design every water and waste project for maximum recovery, reuse and safe disposal — protecting groundwater, soil and communities.",
      },
      {
        title: "Water Stewardship",
        body: "Water is central to our business and our responsibility. Our treatment plants return hundreds of millions of litres of safe water to the environment every day, and our project designs prioritize recycling and recharge.",
      },
    ],
  },
  {
    slug: "social",
    title: "Social",
    eyebrow: "People & Communities",
    hero: "Progress is only real when people share in it — safe workplaces, inclusive teams and communities that grow alongside our projects.",
    metricsPeriod: "FY 2025–26",
    metrics: [],
    metricGroups: [
      {
        title: "CSR & Social Impact",
        metrics: [
          { value: "45,000+", label: "Lives Impacted" },
          { value: "50+", label: "CSR Activities" },
          { value: "₹58.30 Mn", label: "CSR Spend" },
          { value: "26,095", label: "Health Beneficiaries" },
          { value: "4,686", label: "Students Supported" },
          { value: "2,140", label: "People Skill-Trained" },
        ],
      },
      {
        title: "Workforce & Safety",
        metrics: [
          { value: "1,041", label: "Employees" },
          { value: "100%", label: "Employee Health Insurance Coverage" },
          { value: "100%", label: "Performance Reviews Completed" },
          { value: "0", label: "LTR (Lost Time Rate)" },
          { value: "0", label: "POSH Complaints" },
          { value: "87%+", label: "Employees Trained on Health & Safety" },
        ],
      },
      {
        title: "Inclusion & Responsible Business",
        metrics: [
          { value: "100%", label: "Employees Covered by Equal Opportunity Policies" },
          { value: "100%", label: "Medical Coverage for Employees" },
          { value: "1,041", label: "Total Permanent Employees" },
          { value: "6.34%", label: "Women Employees" },
          { value: "13.90%", label: "Directly Sourced from MSMEs / Small Producers" },
          { value: "100%", label: "Operations Assessed for Health & Safety Practised" },
        ],
      },
    ],
    accordions: [
      {
        title: "Diversity & Inclusion",
        body: "We are building a workforce that reflects the communities we serve — expanding opportunities for women in engineering and site leadership, and ensuring fair, merit-based growth at every level of the organization.",
      },
      {
        title: "Community Impact",
        body: "Our CSR programmes focus on education, healthcare, sanitation and skill development in the regions around our projects. We engage local communities early, hire locally where possible, and invest in infrastructure that outlasts construction.",
      },
      {
        title: "Employee Wellness & Safety",
        body: "Safety is a non-negotiable value, not a statistic. Every site operates under rigorous health and safety systems with continuous training, protective equipment and transparent incident reporting — because every person goes home safe, every day.",
      },
      {
        title: "Skills & Livelihoods",
        body: "Through on-the-job training and partnerships with local institutions, we help workers build transferable skills that raise incomes long after a project is complete.",
      },
    ],
  },
  {
    slug: "governance",
    title: "Governance",
    eyebrow: "Ethics & Accountability",
    hero: "Trust is built on how we govern — independent oversight, transparent disclosure and ethics that guide every decision.",
    metricsPeriod: "Current Governance Framework",
    metrics: [],
    governance: {
      highlight: {
        title: "Independent Board Oversight",
        value: "4/7",
        label: "Independent Directors on the Board",
      },
      items: [
        "Risk Management Committee",
        "CSR Committee",
        "Nomination & Remuneration Committee",
        "Stakeholders’ Relationship Committee",
        "Audit Committee",
        "Zero Reported Corruption Cases",
        "Whistle Blower Policy",
      ],
    },
    accordions: [
      {
        title: "Corporate Ethics",
        body: "Our Code of Conduct applies to every employee, director and business partner. It covers anti-bribery and anti-corruption, fair competition, conflicts of interest and respectful workplace conduct — reinforced through mandatory training and leadership accountability.",
      },
      {
        title: "Board Oversight & Leadership Standards",
        body: "A majority-independent Board with dedicated audit, risk and stakeholder committees provides oversight of strategy, compliance and executive performance. Leadership is held to clear standards of integrity, disclosure and succession planning.",
      },
      {
        title: "Data Privacy & Security",
        body: "We protect the data of employees, clients and partners through defined access controls, secure systems and compliance with applicable data protection regulations. Privacy is treated as a governance responsibility, not an IT afterthought.",
      },
      {
        title: "Whistleblower & Grievance Mechanisms",
        body: "Confidential channels allow anyone — employees, vendors or community members — to raise concerns without fear of retaliation. Every report is reviewed independently and tracked to resolution.",
      },
    ],
  },
  {
    slug: "esg-reporting",
    title: "Sustainability (ESG) Reports",
    eyebrow: "Transparency In Action",
    hero: "Formal disclosures, frameworks and reports — download our latest ESG publications and track our performance year over year.",
    metrics: [
      { value: "2026", label: "Integrated Report with Sustainability Disclosures" },
      { value: "BRSR", label: "Business Responsibility and Sustainability Reporting" },
      { value: "GRI", label: "Global Reporting Initiative" },
      { value: "SASB", label: "Sustainability Accounting Standards Board" },
    ],
    accordions: [
      {
        title: "Our Reporting Approach",
        body: "We report with reference to the Global Reporting Initiative (GRI) Standards and the SASB framework for engineering and construction, alongside SEBI's Business Responsibility and Sustainability Reporting (BRSR) requirements. Our disclosures cover environmental performance, workforce and community impact, and governance practices.",
      },
      {
        title: "Assurance & Data Quality",
        body: "Key ESG data points are compiled under internal controls and reviewed by senior management before publication. We are progressively expanding external assurance across our most material metrics.",
      },
    ],
    reports: [
      {
        title: "Sustainability Report 2026",
        description:
          "Our flagship annual report covering strategy, performance and targets across environmental, social and governance themes. Integrated report with sustainability disclosures.",
        year: "2026",
      },
      {
        title: "GRI Content Index",
        description: "A topic-by-topic index mapping our disclosures to the GRI Standards for easy reference and comparison.",
        year: "2026",
      },
      {
        title: "SASB Framework Disclosure",
        description: "Sector-specific metrics aligned to the SASB Engineering & Construction Services standard.",
        year: "2026",
      },
      {
        title: "BRSR Report",
        description: "Business Responsibility and Sustainability Report as filed with Indian stock exchanges under SEBI regulations.",
        year: "2025-26",
      },
    ],
  },
  {
    slug: "esg-rating",
    title: "ESG Rating",
    eyebrow: "Independent Assessment",
    hero: "Our ESG performance as independently rated by NSE Sustainability Ratings & Analytics — year-wise ratings and rating category.",
    metrics: [],
    accordions: [],
  },
];

export function getEsgSection(slug: string) {
  return ESG_SECTIONS.find((section) => section.slug === slug);
}
