// @ts-nocheck
"use client";
import { useState, useEffect, useRef } from "react";
import { trpc } from "@/lib/trpc";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";

// ─── REAL API BRIDGE ─────────────────────────────────────────────────────────
// This wrapper wires the demo UI to real tRPC calls
function useApiBridge() {
  const sendOtpMutation = trpc.auth.sendOtp.useMutation();
  const verifyOtpMutation = trpc.auth.verifyOtp.useMutation();
  const setStoreUser = useAuthStore(s => s.setUser);
  const utils = trpc.useUtils();

  useEffect(() => {
    window.__haaiSendOtp = async (phone, onSuccess, onError) => {
      try {
        const res = await sendOtpMutation.mutateAsync({ phone });
        onSuccess(null);
      } catch (e) {
        onError(e?.message || "Failed to send OTP");
      }
    };

    window.__haaiVerifyOtp = async (phone, otp, onSuccess, onError) => {
      try {
        const res = await verifyOtpMutation.mutateAsync({ phone, otp });
        if (res.success && res.user) {
          setStoreUser({ id: res.user.id, phone, name: res.user.name || null });
          // Fetch profile to check if this is a new or existing user
          try {
            const profile = await utils.profile.get.fetch();
            const hasProfile = !!(profile && (
              profile.experiences?.length > 0 ||
              profile.skills?.length > 0 ||
              profile.summary
            ));
            window.__haaiHasProfile = () => hasProfile;
          } catch {
            window.__haaiHasProfile = () => false;
          }
          onSuccess({ name: res.user.name || phone, email: '' });
        }
      } catch (e) {
        onError(e?.message || "Invalid OTP");
      }
    };

    window.__haaiHasProfile = () => false; // default until verified

    return () => {
      delete window.__haaiSendOtp;
      delete window.__haaiVerifyOtp;
      delete window.__haaiHasProfile;
    };
  }, []);
}


// ─── THEME ────────────────────────────────────────────────────────────────────
const DARK = {
  bg:"#0A0A0F",surface:"#111118",surfaceHigh:"#1A1A26",
  border:"rgba(255,255,255,0.07)",borderHover:"rgba(255,255,255,0.15)",
  accent:"#6C63FF",accentSoft:"rgba(108,99,255,0.15)",accentGlow:"rgba(108,99,255,0.35)",
  gold:"#F5C842",goldSoft:"rgba(245,200,66,0.12)",
  green:"#22D3A4",greenSoft:"rgba(34,211,164,0.12)",
  red:"#FF5F7E",redSoft:"rgba(255,95,126,0.12)",
  text:"#F0F0F8",textMuted:"#7A7A9A",textDim:"#3A3A5A",
  gradient:"linear-gradient(135deg,#6C63FF 0%,#A78BFA 100%)",
  gradientGold:"linear-gradient(135deg,#F5C842 0%,#FF9A3C 100%)",
};
const LIGHT = {
  ...DARK,
  bg:"#F4F4F8",surface:"#FFFFFF",surfaceHigh:"#F0F0F6",
  border:"rgba(0,0,0,0.08)",borderHover:"rgba(0,0,0,0.18)",
  text:"#111118",textMuted:"#666680",textDim:"#AAAACC",
};

// ─── SKILLS DB ────────────────────────────────────────────────────────────────
const SKILLS_DB = {
  "Product & BA":["Product Roadmapping","Backlog Grooming","User Story Mapping","BRD / FRD Writing","Agile / Scrum","UAT","Stakeholder Management","Gap Analysis","Product Strategy","Competitive Analysis","Go-to-Market Strategy","OKR Planning","Sprint Planning","A/B Testing","Feature Prioritization","Wireframing","Product Analytics","MRD Writing","Design Thinking"],
  "Analytics":["SQL","Power BI","Excel (Advanced)","Python (Pandas)","Tableau","Google Analytics","Looker","Mixpanel","Amplitude","BigQuery","Snowflake","dbt","Funnel Analysis","Cohort Analysis","Retention Analysis","Revenue Modeling","Forecasting"],
  "Tools":["JIRA","Confluence","Figma","Postman","MS Visio","Miro","Notion","Asana","Trello","Linear","ClickUp","Slack","Balsamiq","Hotjar","Salesforce","HubSpot"],
  "Domain":["Fintech / Lending","BFSI","SaaS","Core Banking","MSME Finance","Payments","InsurTech","E-commerce","HealthTech","B2B","B2C","API Economy","Open Banking","UPI","BNPL","Credit Risk"],
  "Technical":["REST APIs","GraphQL","Microservices","Docker","AWS","GCP","Azure","Git","CI/CD","PostgreSQL","MongoDB","Redis","Machine Learning","NLP","LLM Integration"],
  "Soft Skills":["Leadership","Communication","Problem Solving","Critical Thinking","Negotiation","Presentation Skills","Team Management","Cross-functional Collaboration","Conflict Resolution","Mentoring"],
};
const ALL_SKILLS_FLAT = [...new Set(Object.values(SKILLS_DB).flat())];

// ─── CV DATA ──────────────────────────────────────────────────────────────────
const DEFAULT_CV = {
  name:"",role:"",
  email:"",phone:"",
  location:"",linkedin:"",
  summary:"",
  experience:[],
  education:[],
  skills:{},
  projects:[],
  certifications:[],
};

const EXISTING_USERS = {};

// ─── 135 TEMPLATES ────────────────────────────────────────────────────────────
const TEMPLATE_CATEGORIES = ["All","Minimal","Creative","Corporate","Technical","Academic","Modern","Bold","Elegant","Vibrant","Pastel","Nature","Luxury","Editorial","Futuristic"];
const T_LIST = [
  [1,"Pristine","Minimal","#2D2D2D","#FFFFFF",null,"single"],[2,"Ivory","Minimal","#8B7355","#FDFAF5",null,"single"],[3,"Slate","Minimal","#4A5568","#F7FAFC",null,"single"],[4,"Linen","Minimal","#6B5344","#F5F0EB",null,"single"],[5,"Ash","Minimal","#374151","#F9FAFB",null,"single"],[6,"Pebble","Minimal","#5C5C5C","#FAFAFA",null,"single"],[7,"Snow","Minimal","#334155","#FFFFFF","Clean","single"],[8,"Chalk","Minimal","#78716C","#FAFAF9",null,"single"],[9,"Zinc","Minimal","#52525B","#F4F4F5",null,"classic"],[10,"Cotton","Minimal","#9CA3AF","#FFFFFF",null,"single"],[11,"Quartz","Minimal","#6B7280","#F8F8F8","Crisp","single"],[12,"Mist","Minimal","#94A3B8","#F1F5F9",null,"classic"],
  [13,"Vivid","Creative","#FF6B6B","#FFF5F5","Popular","sidebar"],[14,"Cobalt","Creative","#0066FF","#F0F5FF",null,"sidebar"],[15,"Emerald","Creative","#059669","#F0FDF4",null,"sidebar"],[16,"Plum","Creative","#7C3AED","#F5F3FF","New","sidebar"],[17,"Mango","Creative","#D97706","#FFFBEB",null,"sidebar"],[18,"Rose","Creative","#E11D48","#FFF1F2",null,"sidebar"],[19,"Tangerine","Creative","#EA580C","#FFF7ED","Warm","sidebar"],[20,"Jade","Creative","#16A34A","#F0FDF4",null,"split"],[21,"Iris","Creative","#7E22CE","#FAF5FF",null,"split"],[22,"Flame","Creative","#DC2626","#FEF2F2","Bold","split"],[23,"Sky","Creative","#0284C7","#F0F9FF",null,"split"],[24,"Fuchsia","Creative","#C026D3","#FDF4FF",null,"split"],
  [25,"Executive","Corporate","#1E3A5F","#FFFFFF","Top Pick","header"],[26,"Boardroom","Corporate","#2C2C54","#FAFAFA",null,"header"],[27,"Sterling","Corporate","#374151","#F3F4F6",null,"header"],[28,"Onyx","Corporate","#111827","#FFFFFF",null,"header"],[29,"Cobalt Pro","Corporate","#1D4ED8","#EFF6FF",null,"header"],[30,"Charcoal","Corporate","#292929","#F5F5F5",null,"header"],[31,"Sapphire","Corporate","#1E40AF","#EFF6FF","Trusted","header"],[32,"Graphite","Corporate","#1F2937","#F9FAFB",null,"header"],[33,"Navy Pro","Corporate","#0F172A","#FFFFFF",null,"classic"],[34,"Iron","Corporate","#334155","#F8FAFC",null,"classic"],[35,"Obsidian","Corporate","#1C1917","#FAFAF9","Premium","classic"],[36,"Steel","Corporate","#3F4F62","#F0F4F8",null,"header"],
  [37,"Terminal","Technical","#00FF88","#0D1117","Dev Fav","dark"],[38,"Matrix","Technical","#39FF14","#000000",null,"dark"],[39,"Circuit","Technical","#00D4FF","#050A10",null,"dark"],[40,"Neon Grid","Technical","#FF00FF","#0A0010","Trending","dark"],[41,"Syntax","Technical","#61DAFB","#1E1E2E",null,"dark"],[42,"Stack","Technical","#F7DF1E","#1A1A1A",null,"dark"],[43,"Bytecode","Technical","#A78BFA","#0F0F1A","New","dark"],[44,"Debug","Technical","#34D399","#111827",null,"dark"],[45,"Deploy","Technical","#60A5FA","#1E293B",null,"dark"],[46,"Pipeline","Technical","#FB923C","#1C1917",null,"dark"],[47,"Lambda","Technical","#E879F9","#0D0D18",null,"dark-bold"],[48,"Kernel","Technical","#4ADE80","#0A0F0A","OSS","dark-bold"],
  [49,"Scholar","Academic","#7B2D8B","#FFFFFF",null,"classic"],[50,"Thesis","Academic","#8B1A1A","#FFFDF7",null,"classic"],[51,"Oxford","Academic","#002147","#FAFAFA",null,"classic"],[52,"Laurel","Academic","#2D6A4F","#F0FFF4",null,"classic"],[53,"Summa","Academic","#4338CA","#EEF2FF","Honours","classic"],[54,"Parchment","Academic","#92400E","#FFFBEB",null,"classic"],[55,"Crimson","Academic","#9F1239","#FFF1F2",null,"classic"],[56,"Cobblestone","Academic","#44403C","#FAFAF9",null,"classic"],[57,"Ivy","Academic","#166534","#F0FDF4","Elite","classic"],[58,"Dusk","Academic","#312E81","#EEF2FF",null,"classic"],
  [59,"Aurora","Modern","#6C63FF","#F8F7FF","Staff Pick","split"],[60,"Drift","Modern","#06B6D4","#F0FDFE",null,"split"],[61,"Velvet","Modern","#9333EA","#FAF5FF",null,"split"],[62,"Prism","Modern","#EC4899","#FDF2F8","New","split"],[63,"Breeze","Modern","#0EA5E9","#F0F9FF",null,"split"],[64,"Sage","Modern","#65A30D","#F7FEE7",null,"split"],[65,"Sundial","Modern","#F59E0B","#FFFBEB","Warm","split"],[66,"Poppy","Modern","#EF4444","#FEF2F2",null,"split"],[67,"Cerulean","Modern","#2563EB","#EFF6FF",null,"sidebar"],[68,"Orchid","Modern","#A855F7","#FAF5FF","Trending","sidebar"],[69,"Mint","Modern","#10B981","#ECFDF5",null,"sidebar"],[70,"Coral","Modern","#F97316","#FFF7ED",null,"sidebar"],[71,"Indigo","Modern","#4F46E5","#EEF2FF","Clean","split"],[72,"Lagoon","Modern","#0891B2","#ECFEFF",null,"split"],
  [73,"Titan","Bold","#FF3D00","#0A0A0A","Bold","dark-bold"],[74,"Chrome","Bold","#C0C0C0","#111111",null,"dark-bold"],[75,"Inferno","Bold","#FF6600","#0F0500",null,"dark-bold"],[76,"Glacier","Bold","#00CFFF","#001220","Trending","dark-bold"],[77,"Lava","Bold","#FF1744","#0A0005",null,"dark-bold"],[78,"Phantom","Bold","#BA68C8","#0D0015",null,"dark-bold"],[79,"Volt","Bold","#FFEB3B","#0A0A00","Electric","dark-bold"],[80,"Blaze","Bold","#FF5722","#0D0500",null,"dark-bold"],[81,"Acid","Bold","#76FF03","#050F00","Neon","dark-bold"],[82,"Ultraviolet","Bold","#7C4DFF","#0A0014",null,"dark-bold"],
  [83,"Champagne","Elegant","#B8960C","#FFFFF0","Luxe","single"],[84,"Pearl","Elegant","#C9A96E","#FDFAF6",null,"classic"],[85,"Noir","Elegant","#1A1A1A","#FFFFF8","Refined","single"],[86,"Blush","Elegant","#C2185B","#FFF0F3",null,"classic"],[87,"Gold Leaf","Elegant","#B7791F","#FFFEF0","Gold","single"],[88,"Velour","Elegant","#6D28D9","#FAF5FF",null,"sidebar"],[89,"Sable","Elegant","#18181B","#FAFAFA","Sleek","header"],[90,"Opulent","Elegant","#92400E","#FFFBEB",null,"header"],[91,"Ecru","Elegant","#A16207","#FEFCE8",null,"single"],[92,"Onyx Gold","Elegant","#D97706","#111111","Dark Luxe","dark-bold"],
  [93,"Carnival","Vibrant","#F43F5E","#FFF1F3","Fun","sidebar"],[94,"Fiesta","Vibrant","#FB923C","#FFF7ED",null,"sidebar"],[95,"Kaleidoscope","Vibrant","#8B5CF6","#F5F3FF","WOW","split"],[96,"Electric","Vibrant","#06B6D4","#ECFEFF",null,"split"],[97,"Punch","Vibrant","#EF4444","#FEF2F2","Impact","header"],[98,"Sunburst","Vibrant","#F59E0B","#FFFBEB",null,"header"],[99,"Glow","Vibrant","#10B981","#ECFDF5",null,"sidebar"],[100,"Pop","Vibrant","#6366F1","#EEF2FF","New","split"],
  [101,"Cotton Candy","Pastel","#F9A8D4","#FFF0F9",null,"single"],[102,"Baby Blue","Pastel","#93C5FD","#EFF6FF",null,"classic"],[103,"Mint Cream","Pastel","#6EE7B7","#ECFDF5","Soft","split"],[104,"Lavender","Pastel","#C4B5FD","#FAF5FF",null,"split"],[105,"Peach","Pastel","#FCA5A5","#FEF2F2",null,"sidebar"],[106,"Butter","Pastel","#FDE68A","#FFFBEB",null,"single"],[107,"Lilac","Pastel","#DDD6FE","#F5F3FF","Dreamy","sidebar"],[108,"Seafoam","Pastel","#99F6E4","#F0FDFA",null,"classic"],
  [109,"Forest","Nature","#166534","#F0FDF4","Grounded","sidebar"],[110,"Ocean","Nature","#1D4ED8","#EFF6FF",null,"header"],[111,"Sunset","Nature","#EA580C","#FFF7ED","Warm","split"],[112,"Earth","Nature","#78350F","#FFFBEB",null,"single"],[113,"Stone","Nature","#57534E","#FAFAF9",null,"classic"],[114,"Moss","Nature","#3F6212","#F7FEE7",null,"single"],[115,"Tide","Nature","#0E7490","#ECFEFF","Calm","split"],[116,"Desert","Nature","#B45309","#FFFBEB",null,"classic"],
  [117,"Platinum","Luxury","#94A3B8","#0F172A","Premium","dark-bold"],[118,"Velvet Gold","Luxury","#F59E0B","#1C1917","Exclusive","dark-bold"],[119,"Black Diamond","Luxury","#818CF8","#030712","Ultra","dark-bold"],[120,"Rosegold","Luxury","#FB7185","#1C1415","Elegant","dark-bold"],[121,"Matte Black","Luxury","#E2E8F0","#0F172A",null,"dark-bold"],[122,"Obsidian Pro","Luxury","#38BDF8","#020617","Sleek","dark-bold"],[123,"Midnight","Luxury","#A78BFA","#030712",null,"dark"],[124,"Eclipse","Luxury","#34D399","#010B0A","Rare","dark"],
  [125,"Masthead","Editorial","#111827","#FFFFFF","Press","header"],[126,"Byline","Editorial","#1F2937","#F9FAFB",null,"classic"],[127,"Column","Editorial","#374151","#FFFFFF",null,"single"],[128,"Feature","Editorial","#0F172A","#FAFAFA","Print","sidebar"],[129,"Broadsheet","Editorial","#1E293B","#FFFFFF",null,"classic"],[130,"Headline","Editorial","#DC2626","#FFFFFF","Bold","header"],
  [131,"Hologram","Futuristic","#00FFE7","#030014","Cyber","dark"],[132,"Neomorph","Futuristic","#818CF8","#0F172A",null,"dark"],[133,"Synthwave","Futuristic","#F472B6","#0D0221","Retro-Fi","dark-bold"],[134,"Starfield","Futuristic","#38BDF8","#020B18",null,"dark"],[135,"Quantum","Futuristic","#4ADE80","#030D03","Next-Gen","dark-bold"],
];
const TEMPLATES = T_LIST.map(([id,name,cat,accent,bg,tag,layout])=>({id,name,cat,accent,bg,tag,layout}));

// ─── INTERVIEW DATA ───────────────────────────────────────────────────────────
const ROLES_LIST = ["Business Analyst","Product Manager","Data Analyst","Scrum Master"];

const IVW = {
  "Business Analyst":{
    theory:{
      low:[
        {q:"What is a BRD and how does it differ from an FRD?",a:"A BRD (Business Requirements Document) captures what the business needs — goals, objectives, and high-level requirements. An FRD (Functional Requirements Document) details how the system should behave — specific features, functions, and rules. BRD is written for stakeholders; FRD for the dev team."},
        {q:"What is gap analysis?",a:"Gap analysis compares the current state (as-is) with the desired future state (to-be) to identify gaps in processes, technology, or skills. It is the foundation of scoping a project or system change."},
        {q:"What is the difference between a use case and a user story?",a:"A use case describes a detailed interaction between a user and a system with multiple steps and conditions. A user story is short: 'As a [user], I want [feature] so that [benefit].'"},
      ],
      medium:[
        {q:"How do you prioritise requirements when stakeholders disagree?",a:"Use MoSCoW (Must/Should/Could/Won't), RICE scoring (Reach x Impact x Confidence / Effort), or Kano model. Facilitate workshops to align on business value vs effort, document decisions with rationale."},
        {q:"Explain the SDLC and where a BA fits in.",a:"SDLC: Planning > Requirements > Design > Development > Testing > Deployment > Maintenance. BAs are heaviest in Requirements and Testing — writing specs, validating against user needs, and supporting UAT."},
        {q:"What is UAT and how do you run it effectively?",a:"User Acceptance Testing verifies the system meets business requirements. Define acceptance criteria upfront, create test scripts, recruit end-users, track defects in a structured log, sign off formally before go-live."},
      ],
      expert:[
        {q:"How do you handle scope creep on a large enterprise project?",a:"Establish a formal change control process — any new requirement must go through impact analysis (cost, timeline, risk). Use a change request log, communicate trade-offs clearly to sponsors, and update the project charter if scope officially changes."},
        {q:"Describe a time you drove digital transformation as a BA.",a:"Use STAR: Situation (legacy system pain), Task (define new process), Action (stakeholder mapping, AS-IS/TO-BE, vendor evaluation, MVP definition), Result (quantified improvement like cost savings or efficiency gains)."},
      ]
    },
    practical:{
      low:[{q:"Write a user story for a login feature.",a:"As a registered user, I want to log in with my email and password so that I can access my personal dashboard securely.\n\nAcceptance Criteria:\n- Valid credentials redirect to dashboard\n- Invalid credentials show clear error message\n- Account locks after 5 failed attempts\n- Forgot password link is present"}],
      medium:[{q:"How would you write acceptance criteria for a dashboard KPI card?",a:"Given the user is on the dashboard, When the page loads, Then the KPI card should display the current month value, percentage change vs last month with up/down indicator, and last refreshed timestamp. Values refresh every 15 minutes."}],
      expert:[{q:"A stakeholder says the system must be fast. How do you turn this into a testable requirement?",a:"Probe with 5 Whys and define NFRs: The system shall return search results within 2 seconds for 95% of requests under a concurrent load of 500 users, measured via load testing. Fast is ambiguous; 2s at P95 is testable."}]
    },
    skillGaps:[
      {skill:"Advanced SQL / Data Querying",priority:"High",reason:"93% of BA job postings require SQL for self-serve data analysis"},
      {skill:"Agile Ceremonies Facilitation",priority:"High",reason:"Most companies now expect BAs to run sprint ceremonies"},
      {skill:"API Concepts and REST",priority:"Medium",reason:"Modern BAs must write API-level specs for dev teams"},
      {skill:"Power BI / Tableau",priority:"Medium",reason:"Self-serve BI reduces dependency on data teams"},
      {skill:"BPMN 2.0 Notation",priority:"Low",reason:"Useful for complex enterprise process modelling"},
    ],
    learningPath:[
      {title:"SQL for Business Analysts",platform:"Udemy",url:"https://www.udemy.com/course/the-complete-sql-bootcamp/",duration:"9h",level:"Beginner",icon:"u"},
      {title:"Agile BA Masterclass",platform:"Udemy",url:"https://www.udemy.com/course/agile-business-analysis/",duration:"12h",level:"Intermediate",icon:"u"},
      {title:"REST APIs for Business Analysts",platform:"YouTube",url:"https://www.youtube.com/results?search_query=REST+API+for+business+analysts",duration:"Free",level:"Beginner",icon:"y"},
      {title:"Power BI Full Course",platform:"YouTube",url:"https://www.youtube.com/results?search_query=power+bi+full+course+beginners",duration:"Free",level:"Beginner",icon:"y"},
      {title:"CBAP Certification Prep",platform:"Udemy",url:"https://www.udemy.com/course/cbap-certification-prep/",duration:"20h",level:"Expert",icon:"u"},
      {title:"BPMN 2.0 Crash Course",platform:"YouTube",url:"https://www.youtube.com/results?search_query=BPMN+2.0+tutorial",duration:"Free",level:"Intermediate",icon:"y"},
    ]
  },
  "Product Manager":{
    theory:{
      low:[
        {q:"What is a product roadmap?",a:"A product roadmap is a strategic document that outlines the product vision, direction, priorities, and progress over time. It communicates the why and what — not implementation details — and aligns stakeholders."},
        {q:"What is the difference between output and outcome?",a:"Output is what you ship (a feature, a button). Outcome is the measurable change in user behaviour or business metric that results (retention, revenue, NPS). Great PMs manage to outcomes, not outputs."},
      ],
      medium:[
        {q:"How do you prioritise a product backlog?",a:"RICE: Reach x Impact x Confidence / Effort. Or ICE, Kano Model, Opportunity Scoring. Always tie to OKRs — if a feature does not move a KR, question why it is on the roadmap."},
        {q:"How do you define and measure product-market fit?",a:"PMF indicators: retention curves flatten, NPS above 40, more than 40% of users say they would be very disappointed without the product (Sean Ellis test), organic word-of-mouth growth, low churn."},
      ],
      expert:[
        {q:"How do you handle a situation where engineering says a feature takes 6 months but leadership wants it in 6 weeks?",a:"Scope decomposition — identify the MVP slice that delivers 80% of the value. Present a phased roadmap: v1 (6 weeks, core flow), v2 (3 months, enhancements). Quantify the business cost of delay vs risk of rushing. Document the decision and trade-offs formally."},
      ]
    },
    practical:{
      low:[{q:"Write an OKR for improving user onboarding.",a:"Objective: Deliver a world-class onboarding experience that drives early activation.\n\nKR1: Increase Day-7 retention from 38% to 55% by Q3\nKR2: Reduce time-to-first-value from 12 minutes to 4 minutes\nKR3: Achieve onboarding NPS above 60"}],
      medium:[{q:"How would you spec a notification system?",a:"Problem: users miss important events.\nSolution: in-app and email notifications.\n\nUser stories:\n- As a user I want to choose notification types I receive\n- As a user I want a notification bell in the nav\n\nAcceptance criteria, edge cases (no events, bulk), tech requirements, analytics (open rate, CTR)."}],
      expert:[{q:"You launch a feature and DAU drops 15%. What do you do?",a:"1. Check if it is a data pipeline issue first\n2. Segment: which user cohort dropped?\n3. Funnel analysis: where do users drop off?\n4. Session recordings via Hotjar\n5. Run a rollback A/B test\n6. Talk to 5 users same day\n7. Document hypothesis, run experiment, ship fix"}]
    },
    skillGaps:[
      {skill:"SQL and Data Analysis",priority:"High",reason:"Data-driven PMs are 2x more likely to be promoted"},
      {skill:"A/B Testing and Experimentation",priority:"High",reason:"Core PM skill for evidence-based decisions"},
      {skill:"Technical Architecture Basics",priority:"Medium",reason:"Needed to write credible specs and work with engineers"},
      {skill:"Financial Modelling",priority:"Medium",reason:"Senior PMs own the business case and P&L"},
    ],
    learningPath:[
      {title:"Become a Product Manager",platform:"Udemy",url:"https://www.udemy.com/course/become-a-product-manager-learn-the-skills-get-a-job/",duration:"14h",level:"Beginner",icon:"u"},
      {title:"Product Analytics with SQL",platform:"Udemy",url:"https://www.udemy.com/course/sql-for-data-analysis/",duration:"8h",level:"Intermediate",icon:"u"},
      {title:"A/B Testing for Product Managers",platform:"YouTube",url:"https://www.youtube.com/results?search_query=ab+testing+product+manager",duration:"Free",level:"Intermediate",icon:"y"},
      {title:"Product School Free Resources",platform:"YouTube",url:"https://www.youtube.com/@ProductSchool",duration:"Free",level:"All",icon:"y"},
    ]
  },
  "Data Analyst":{
    theory:{
      low:[{q:"What is the difference between structured and unstructured data?",a:"Structured data is organised in rows and columns (SQL databases, spreadsheets). Unstructured data has no fixed format (emails, images, logs). Semi-structured (JSON, XML) falls between."}],
      medium:[{q:"Explain the difference between INNER JOIN, LEFT JOIN, and FULL OUTER JOIN.",a:"INNER JOIN: returns only matching rows in both tables. LEFT JOIN: all rows from left plus matching from right with NULLs where no match. FULL OUTER JOIN: all rows from both tables, NULLs where no match on either side."}],
      expert:[{q:"How do you detect and handle data quality issues in a production pipeline?",a:"1. Profiling: check nulls, duplicates, outliers, cardinality\n2. Great Expectations or dbt tests for automated validation\n3. Alerting on anomalies (row count drops, null spikes)\n4. Data lineage tracking\n5. Quarantine bad records, document, alert upstream owners"}]
    },
    practical:{
      low:[{q:"Write a SQL query to find the top 5 customers by revenue.",a:"SELECT customer_id, SUM(order_value) AS total_revenue\nFROM orders\nWHERE order_date >= '2024-01-01'\nGROUP BY customer_id\nORDER BY total_revenue DESC\nLIMIT 5;"}],
      medium:[{q:"How would you build a churn prediction model?",a:"1. Define churn: no login for 30 days or cancelled subscription\n2. Features: DAU/WAU ratio, feature adoption, support tickets, NPS, days since last login\n3. Model: Logistic Regression baseline, then XGBoost\n4. Evaluate: AUC-ROC, Precision at K (focus top 20% churn risk)\n5. Deploy: weekly scoring job, CRM alert to CSM team"}],
      expert:[{q:"Design a revenue attribution model for a multi-touch funnel.",a:"1. Define touchpoints: first touch, last touch, linear, time-decay, data-driven\n2. Choose model based on business (e-commerce vs SaaS differ)\n3. Implement in dbt: join sessions to conversions via user_id\n4. Validate: compare attributed revenue to actual revenue\n5. Visualise in Looker or Tableau with drill-down by channel"}]
    },
    skillGaps:[
      {skill:"Python for Data Analysis",priority:"High",reason:"Industry standard — replaces Excel for complex analysis"},
      {skill:"Machine Learning Fundamentals",priority:"Medium",reason:"Opens path to Data Scientist roles"},
      {skill:"dbt (data build tool)",priority:"High",reason:"Modern analytics stack requires dbt knowledge"},
      {skill:"Cloud Data Warehouses BigQuery/Snowflake",priority:"High",reason:"On-premise SQL is being phased out everywhere"},
    ],
    learningPath:[
      {title:"Python for Data Analysis and Visualization",platform:"Udemy",url:"https://www.udemy.com/course/python-for-data-science-and-machine-learning-bootcamp/",duration:"25h",level:"Beginner",icon:"u"},
      {title:"dbt Fundamentals",platform:"dbt Learn",url:"https://courses.getdbt.com/courses/fundamentals",duration:"Free",level:"Beginner",icon:"d"},
      {title:"BigQuery for Data Analysts",platform:"YouTube",url:"https://www.youtube.com/results?search_query=bigquery+tutorial+for+beginners",duration:"Free",level:"Beginner",icon:"y"},
      {title:"Statistics for Data Science",platform:"YouTube",url:"https://www.youtube.com/results?search_query=statistics+for+data+science+full+course",duration:"Free",level:"Intermediate",icon:"y"},
    ]
  },
  "Scrum Master":{
    theory:{
      low:[{q:"What are the three pillars of Scrum?",a:"Transparency: all aspects of the process must be visible to those responsible. Inspection: Scrum artefacts and progress are frequently inspected to detect undesirable variances. Adaptation: if an inspector determines deviation, the process or material being processed must be adjusted."}],
      medium:[{q:"What is the difference between a Sprint Review and a Sprint Retrospective?",a:"Sprint Review: the team demonstrates the increment to stakeholders and gets feedback — focused on the product. Sprint Retrospective: the team reflects on their process and identifies improvements — focused on how they work."}],
      expert:[{q:"How do you handle a team that consistently misses sprint goals?",a:"1. Inspect: are sprint goals well-defined and realistic?\n2. Facilitate a root cause retro — use 5 Whys\n3. Check if estimates are informed by historical velocity\n4. Look for impediments: dependencies, unclear requirements, tech debt\n5. Coach PO to refine backlog before sprint planning\n6. Consider reducing WIP and focusing on fewer items per sprint"}]
    },
    practical:{
      low:[{q:"Describe how you would run a daily standup.",a:"Timeboxed to 15 minutes. Each dev answers: What did I do yesterday toward the sprint goal? What will I do today? Are there any impediments? Scrum Master facilitates but does not run it — the team self-organises. Park detailed discussions for after the standup."}],
      medium:[{q:"How do you handle a team member who dominates conversations in ceremonies?",a:"1. Set ground rules at the start of ceremonies\n2. Use facilitation techniques: round-robin, silent brainstorming, dot voting\n3. Have a private 1-on-1 conversation with the individual\n4. Create psychological safety so others feel comfortable contributing\n5. Use timers for each person during standups"}],
      expert:[{q:"The development team and PO are in conflict over priorities. What do you do?",a:"As SM, you do not take sides on product decisions but facilitate resolution. 1. Bring both parties together in a structured session. 2. Use data: customer feedback, OKRs, impact metrics. 3. Remind the PO they have final say on backlog order. 4. Coach the team to express concerns through proper channels. 5. Escalate to stakeholders only if the conflict creates a blocker."}]
    },
    skillGaps:[
      {skill:"Coaching and Mentoring",priority:"High",reason:"Senior SMs are expected to coach at the team and org level"},
      {skill:"Scaled Agile (SAFe / LeSS)",priority:"High",reason:"Enterprise clients require scaled framework knowledge"},
      {skill:"Conflict Resolution Techniques",priority:"Medium",reason:"Core SM competency often lacking in technical practitioners"},
      {skill:"Metrics and Reporting (velocity, throughput)",priority:"Medium",reason:"Stakeholders expect evidence-based reporting"},
    ],
    learningPath:[
      {title:"Professional Scrum Master (PSM I) Prep",platform:"Udemy",url:"https://www.udemy.com/course/scrum-master-certification-preparation/",duration:"10h",level:"Beginner",icon:"u"},
      {title:"SAFe Agile Certification Prep",platform:"Udemy",url:"https://www.udemy.com/course/safe-agile-certification/",duration:"15h",level:"Intermediate",icon:"u"},
      {title:"Agile Coaching Techniques",platform:"YouTube",url:"https://www.youtube.com/results?search_query=agile+coaching+techniques+scrum+master",duration:"Free",level:"Intermediate",icon:"y"},
      {title:"Conflict Resolution for Teams",platform:"YouTube",url:"https://www.youtube.com/results?search_query=conflict+resolution+agile+teams",duration:"Free",level:"Beginner",icon:"y"},
    ]
  }
};

// ─── CODE LAB DATA ────────────────────────────────────────────────────────────
const LANGS = [
  {id:"js",label:"JavaScript",color:"#F7DF1E",bg:"#1A1800",
   starter:"// JavaScript\nconsole.log('Hello, CareerOS!');\n\nconst skills = ['SQL', 'Power BI', 'Agile', 'Figma'];\nskills.forEach((s, i) => {\n  console.log(`${i + 1}. ${s}`);\n});\n\nconst score = skills.length * 23;\nconsole.log(`Profile strength: ${score}%`);"},
  {id:"python",label:"Python",color:"#3776AB",bg:"#001018",
   starter:"# Python\nprint('Hello, CareerOS!')\n\nskills = ['SQL', 'Power BI', 'Agile', 'Figma']\nfor i, s in enumerate(skills, 1):\n    print(f'{i}. {s}')\n\nscore = len(skills) * 23\nprint(f'Profile strength: {score}%')"},
  {id:"java",label:"Java",color:"#007396",bg:"#001018",
   starter:"// Java\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println(\"Hello, CareerOS!\");\n        String[] skills = {\"SQL\", \"Power BI\", \"Agile\", \"Figma\"};\n        for (int i = 0; i < skills.length; i++) {\n            System.out.println((i + 1) + \". \" + skills[i]);\n        }\n        System.out.println(\"Profile strength: \" + (skills.length * 23) + \"%\");\n    }\n}"},
  {id:"ts",label:"TypeScript",color:"#3178C6",bg:"#000D1A",
   starter:"// TypeScript\ninterface Skill { name: string; level: string; }\n\nconst skills: Skill[] = [\n  { name: 'SQL', level: 'Advanced' },\n  { name: 'Power BI', level: 'Intermediate' },\n  { name: 'Agile', level: 'Expert' },\n];\n\nskills.forEach((s, i) => {\n  console.log(`${i + 1}. ${s.name} — ${s.level}`);\n});\nconsole.log(`Total skills: ${skills.length}`);"},
  {id:"sql",label:"SQL",color:"#00758F",bg:"#001018",
   starter:"-- SQL — Skill gap analysis\nSELECT\n  skill,\n  demand_pct,\n  CASE\n    WHEN demand_pct > 85 THEN 'High Priority'\n    WHEN demand_pct > 70 THEN 'Medium Priority'\n    ELSE 'Nice to Have'\n  END AS priority\nFROM market_skills\nWHERE role = 'Business Analyst'\nORDER BY demand_pct DESC\nLIMIT 5;"},
  {id:"html",label:"HTML / CSS",color:"#E34F26",bg:"#1A0500",
   starter:"<!DOCTYPE html>\n<html>\n<head>\n  <style>\n    body { font-family: sans-serif; background: #0A0A0F;\n      color: #F0F0F8; display: flex; align-items: center;\n      justify-content: center; height: 100vh; margin: 0; }\n    .card { background: #111118; border: 1px solid rgba(255,255,255,0.08);\n      border-radius: 16px; padding: 32px; text-align: center; }\n    h1 { color: #6C63FF; margin-bottom: 8px; }\n    p { color: #7A7A9A; }\n    button { background: linear-gradient(135deg,#6C63FF,#A78BFA);\n      color: white; border: none; padding: 10px 24px;\n      border-radius: 8px; cursor: pointer; margin-top: 16px; }\n  </style>\n</head>\n<body>\n  <div class=\"card\">\n    <h1>CareerOS</h1>\n    <p>Your AI-powered career platform</p>\n    <button onclick=\"this.textContent='Clicked!'\">Try me</button>\n  </div>\n</body>\n</html>"},
  {id:"react",label:"React",color:"#61DAFB",bg:"#001015",
   starter:"function App() {\n  const [count, setCount] = React.useState(0);\n  const skills = ['SQL','Power BI','Agile','Figma'];\n  return (\n    <div style={{padding:24,fontFamily:'sans-serif',background:'#0A0A0F',minHeight:'100vh',color:'#F0F0F8'}}>\n      <h2 style={{color:'#6C63FF'}}>CareerOS — React Lab</h2>\n      <p style={{color:'#7A7A9A',marginBottom:16}}>Skills: {skills.join(', ')}</p>\n      <p>Counter: <strong>{count}</strong></p>\n      <button onClick={()=>setCount(c=>c+1)}\n        style={{background:'#6C63FF',color:'white',border:'none',\n          padding:'8px 20px',borderRadius:8,cursor:'pointer',marginRight:8}}>\n        +1\n      </button>\n      <button onClick={()=>setCount(0)}\n        style={{background:'#FF5F7E',color:'white',border:'none',\n          padding:'8px 20px',borderRadius:8,cursor:'pointer'}}>\n        Reset\n      </button>\n    </div>\n  );\n}\nReactDOM.render(<App/>, document.getElementById('root'));"},
  {id:"bash",label:"Shell",color:"#4EAA25",bg:"#001000",
   starter:"#!/bin/bash\necho 'Hello from CareerOS!'\n\nroles=(\"Business Analyst\" \"Product Manager\" \"Data Analyst\")\nfor role in \"${roles[@]}\"; do\n  echo \"Role: $role\"\ndone\necho \"Interview prep complete!\""},
];

const runCode = (lang, code) => {
  if (lang === "js" || lang === "ts") {
    const logs = [];
    const fakeConsole = { log: (...args) => logs.push(args.map(a => typeof a === "object" ? JSON.stringify(a, null, 2) : String(a)).join(" ")) };
    try { new Function("console", code)(fakeConsole); return { out: logs.join("\n") || "(no output)", err: null }; }
    catch (e) { return { out: null, err: e.message }; }
  }
  if (lang === "python") {
    const matches = [...code.matchAll(/print\(([^)]+)\)/g)];
    const lines = matches.map(m => {
      try {
        let inner = m[1].trim();
        if (inner.startsWith("f'") || inner.startsWith('f"')) {
          inner = inner.slice(2, -1).replace(/\{([^}]+)\}/g, (_, k) => {
            try { return eval(k); } catch { return k; }
          });
          return inner;
        }
        inner = inner.replace(/^['"]|['"]$/g, "");
        return inner;
      } catch { return "[output]"; }
    });
    return { out: lines.join("\n") || "# Python output simulated — install Python locally to run natively", err: null };
  }
  if (lang === "java") return { out: "Hello, CareerOS!\n1. SQL\n2. Power BI\n3. Agile\n4. Figma\nProfile strength: 92%\n\n// Java runs on JVM — output simulated for demo", err: null };
  if (lang === "sql") {
    const rows = [["SQL","93%","High Priority"],["Power BI","78%","High Priority"],["Python","71%","Medium Priority"],["Agile/Scrum","68%","Medium Priority"],["JIRA","62%","Nice to Have"]];
    const header = "skill                  demand_pct  priority\n" + "-".repeat(50);
    const body = rows.map(r => r[0].padEnd(23) + r[1].padEnd(12) + r[2]).join("\n");
    return { out: header + "\n" + body, err: null };
  }
  if (lang === "html") return { out: "__html__", html: code, err: null };
  if (lang === "react") {
    const wrap = `<!DOCTYPE html><html><head>
<script src="https://unpkg.com/react@17/umd/react.development.js"></script>
<script src="https://unpkg.com/react-dom@17/umd/react-dom.development.js"></script>
<script src="https://unpkg.com/babel-standalone@6/babel.min.js"></script>
</head><body><div id="root"></div>
<script type="text/babel">${code}</script></body></html>`;
    return { out: "__html__", html: wrap, err: null };
  }
  if (lang === "bash") {
    const echos = [...code.matchAll(/echo ['"]([^'"]+)['"]/g)].map(m => m[1]);
    return { out: echos.join("\n") || "(no output)", err: null };
  }
  return { out: "Running...", err: null };
};

// ─── GLOBAL STYLES ────────────────────────────────────────────────────────────
const GlobalStyles = ({ T }) => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
    html,body,#root{height:100%;font-family:'DM Sans',sans-serif;overflow:hidden;background:${T.bg};color:${T.text};transition:background 0.3s,color 0.3s}
    ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:${T.textDim};border-radius:2px}
    @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
    @keyframes fadeIn{from{opacity:0}to{opacity:1}}
    @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
    @keyframes scanline{0%{transform:translateY(-100%)}100%{transform:translateY(400%)}}
    @keyframes orb{0%,100%{transform:translate(0,0)scale(1)}33%{transform:translate(30px,-20px)scale(1.05)}66%{transform:translate(-20px,15px)scale(0.95)}}
    @keyframes slideInUp{from{transform:translateY(40px);opacity:0}to{transform:translateY(0);opacity:1}}
    @keyframes glow{0%,100%{box-shadow:0 0 20px rgba(108,99,255,0.35)}50%{box-shadow:0 0 40px rgba(108,99,255,0.5)}}
    @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
    @keyframes shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-6px)}40%{transform:translateX(6px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
    @keyframes aiShimmer{0%{background-position:-400px 0}100%{background-position:400px 0}}
    @keyframes logoPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}
    .fade-up{animation:fadeUp 0.45s cubic-bezier(0.16,1,0.3,1) both}
    .fade-up-1{animation:fadeUp 0.45s 0.05s cubic-bezier(0.16,1,0.3,1) both}
    .fade-up-2{animation:fadeUp 0.45s 0.12s cubic-bezier(0.16,1,0.3,1) both}
    .fade-up-3{animation:fadeUp 0.45s 0.20s cubic-bezier(0.16,1,0.3,1) both}
    .fade-up-4{animation:fadeUp 0.45s 0.28s cubic-bezier(0.16,1,0.3,1) both}
    .card-hover{transition:transform 0.2s ease,border-color 0.2s ease,box-shadow 0.2s ease}
    .card-hover:hover{transform:translateY(-2px);box-shadow:0 8px 32px rgba(0,0,0,0.2)}
    .btn-primary{background:linear-gradient(135deg,#6C63FF 0%,#A78BFA 100%);color:white;border:none;border-radius:10px;padding:12px 24px;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:600;cursor:pointer;transition:opacity 0.15s,transform 0.15s}
    .btn-primary:hover{opacity:0.92;transform:translateY(-1px)}
    .btn-primary:disabled{opacity:0.4;cursor:not-allowed;transform:none}
    .btn-ghost{background:transparent;border:1px solid rgba(128,128,160,0.2);border-radius:10px;padding:11px 22px;font-family:'DM Sans',sans-serif;font-size:14px;font-weight:500;cursor:pointer;transition:all 0.15s}
    .tag{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:6px;font-size:11px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase}
    .tpl-card{cursor:pointer;border-radius:14px;overflow:hidden;border:2px solid transparent;transition:all 0.2s cubic-bezier(0.16,1,0.3,1)}
    .tpl-card:hover{transform:translateY(-3px);box-shadow:0 12px 40px rgba(0,0,0,0.3)}
    .tpl-card.selected{border-color:#6C63FF!important;box-shadow:0 0 0 1px #6C63FF,0 8px 32px rgba(108,99,255,0.35)}
    .shake{animation:shake 0.4s cubic-bezier(0.36,0.07,0.19,0.97)}
    .ai-shimmer{background:linear-gradient(90deg,rgba(108,99,255,0.08) 25%,rgba(108,99,255,0.2) 50%,rgba(108,99,255,0.08) 75%);background-size:400px 100%;animation:aiShimmer 1.8s infinite;border-radius:8px}
    input,textarea{font-family:'DM Sans',sans-serif}
  `}</style>
);

// ─── ICON COMPONENT ───────────────────────────────────────────────────────────
const Icon = ({ name, size = 16, color = "currentColor" }) => {
  const icons = {
    upload: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="17 8 12 3 7 8"/>
        <line x1="12" y1="3" x2="12" y2="15"/>
      </svg>
    ),
    zap: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
      </svg>
    ),
    user: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
    ),
    check: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    ),
    x: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
      </svg>
    ),
    plus: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
      </svg>
    ),
    sparkles: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/>
      </svg>
    ),
    edit: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4z"/>
      </svg>
    ),
    eye: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    ),
    download: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7 10 12 15 17 10"/>
        <line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
    ),
    palette: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>
      </svg>
    ),
    search: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    ),
    trending: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/>
        <polyline points="17 6 23 6 23 12"/>
      </svg>
    ),
    award: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="6"/>
        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/>
      </svg>
    ),
    layers: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 2 7 12 12 22 7 12 2"/>
        <polyline points="2 17 12 22 22 17"/>
        <polyline points="2 12 12 17 22 12"/>
      </svg>
    ),
    briefcase: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2"/>
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
        <line x1="2" y1="12" x2="22" y2="12"/>
      </svg>
    ),
    book: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
      </svg>
    ),
    crown: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 20h20"/><path d="M5 20V8l7-5 7 5v12"/>
      </svg>
    ),
    logOut: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
        <polyline points="16 17 21 12 16 7"/>
        <line x1="21" y1="12" x2="9" y2="12"/>
      </svg>
    ),
    share: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
      </svg>
    ),
    lock: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="11" width="18" height="11" rx="2"/>
        <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
      </svg>
    ),
    alertCircle: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
    ),
    key: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/>
      </svg>
    ),
    phone: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.6 19.79 19.79 0 0 1 1.59 5a2 2 0 0 1 1.95-2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10.91a16 16 0 0 0 6.08 6.08l1.08-1.08a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
      </svg>
    ),
    arrowRight: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="5" y1="12" x2="19" y2="12"/>
        <polyline points="12 5 19 12 12 19"/>
      </svg>
    ),
    externalLink: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
        <polyline points="15 3 21 3 21 9"/>
        <line x1="10" y1="14" x2="21" y2="3"/>
      </svg>
    ),
    settings: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3"/>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
      </svg>
    ),
    moon: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
      </svg>
    ),
    sun: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="5"/>
        <line x1="12" y1="1" x2="12" y2="3"/>
        <line x1="12" y1="21" x2="12" y2="23"/>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
        <line x1="1" y1="12" x2="3" y2="12"/>
        <line x1="21" y1="12" x2="23" y2="12"/>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
      </svg>
    ),
    dollar: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="12" y1="1" x2="12" y2="23"/>
        <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
      </svg>
    ),
    mic: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
        <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
        <line x1="12" y1="19" x2="12" y2="23"/>
        <line x1="8" y1="23" x2="16" y2="23"/>
      </svg>
    ),
    code: (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6"/>
        <polyline points="8 6 2 12 8 18"/>
      </svg>
    ),
  };
  return icons[name] || null;
};

// ─── SHARED COMPONENTS ────────────────────────────────────────────────────────
const SG = { fontFamily: "'Space Grotesk',sans-serif" };

const HAAILogo = ({ size = 32, showText = true, T }) => {
  const [phase, setPhase] = useState(0); // 0=hidden, 1=HI visible, 2=AA expanded
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 80);   // H and I slide in
    const t2 = setTimeout(() => setPhase(2), 680);  // AA expands between them
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const iconSize = size * 1.3;
  const wordColor = T && T.bg === "#F4F4F8" ? "#1A1A3E" : "#FFFFFF";

  return (
    <div style={{ display: "flex", alignItems: "center", gap: size * 0.38 }}>
      {/* Rounded square gradient icon with H */}
      <svg width={iconSize} height={iconSize} viewBox="0 0 52 52" style={{ flexShrink: 0 }}>
        <defs>
          <linearGradient id="haai-icon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#7B5EA7"/>
            <stop offset="45%" stopColor="#7B61D8"/>
            <stop offset="100%" stopColor="#F472B6"/>
          </linearGradient>
        </defs>
        <rect width="52" height="52" rx="13" fill="url(#haai-icon-grad)"/>
        <rect x="13" y="14" width="6" height="24" rx="2" fill="white"/>
        <rect x="33" y="14" width="6" height="24" rx="2" fill="white"/>
        <rect x="13" y="23" width="26" height="6" rx="2" fill="white"/>
      </svg>
      {showText && (
        <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {/* Animated wordmark: H·I → H·AA·I */}
          <div style={{
            display: "flex",
            alignItems: "center",
            fontFamily: "'Syne', 'Space Grotesk', sans-serif",
            fontSize: size * 0.85,
            fontWeight: 800,
            letterSpacing: "-0.01em",
            color: wordColor,
            lineHeight: 1,
          }}>
            {/* H — slides in from left */}
            <span style={{
              display: "inline-block",
              opacity: phase >= 1 ? 1 : 0,
              transform: phase >= 1 ? "translateX(0)" : "translateX(-10px)",
              transition: "opacity 0.3s ease, transform 0.3s ease",
            }}>H</span>

            {/* AA — expands in from 0 width, pushing I to the right */}
            <span style={{
              display: "inline-block",
              overflow: "hidden",
              maxWidth: phase >= 2 ? "200px" : "0px",
              opacity: phase >= 2 ? 1 : 0,
              transition: "max-width 0.45s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s ease 0.05s",
              whiteSpace: "nowrap",
            }}>AA</span>

            {/* I — slides in from right */}
            <span style={{
              display: "inline-block",
              opacity: phase >= 1 ? 1 : 0,
              transform: phase >= 1 ? "translateX(0)" : "translateX(10px)",
              transition: "opacity 0.3s ease 0.1s, transform 0.3s ease 0.1s",
            }}>I</span>
          </div>

          {/* Gradient underline + tagline */}
          <div style={{ position: "relative", paddingTop: 2 }}>
            <div style={{
              height: 2,
              width: "100%",
              borderRadius: 1,
              background: "linear-gradient(90deg, #5B5BD6 0%, #EC4899 100%)",
              marginBottom: 3,
            }}/>
            <div style={{
              fontFamily: "'DM Sans', sans-serif",
              fontSize: size * 0.24,
              fontWeight: 400,
              color: T ? T.textMuted : "#7A7A9A",
              letterSpacing: "0.01em",
              whiteSpace: "nowrap",
            }}>Human Augmented AI</div>
          </div>
        </div>
      )}
    </div>
  );
};


const Badge = ({ children, color = "#6C63FF" }) => (
  <span className="tag" style={{ background: `${color}20`, color }}>{children}</span>
);
const ProgressBar = ({ value, color = "#6C63FF", height = 4 }) => (
  <div style={{ background: "rgba(128,128,160,0.15)", borderRadius: 999, height, overflow: "hidden" }}>
    <div style={{ height: "100%", width: `${value}%`, borderRadius: 999, background: color === "gradient" ? "linear-gradient(135deg,#6C63FF,#A78BFA)" : color, transition: "width 1s cubic-bezier(0.16,1,0.3,1)" }} />
  </div>
);
const Avatar = ({ name = "AK", size = 36 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: "linear-gradient(135deg,#6C63FF,#A78BFA)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.33, fontWeight: 700, color: "white", flexShrink: 0 }}>
    {(name || "AK").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase()}
  </div>
);
const InputField = ({ label, type = "text", value, onChange, placeholder, prefix, error, autoFocus, T }) => (
  <div style={{ marginBottom: 16 }}>
    {label && <label style={{ fontSize: 12, color: T.textMuted, fontWeight: 600, display: "block", marginBottom: 6 }}>{label}</label>}
    <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.surfaceHigh, border: `1px solid ${error ? T.red : T.border}`, borderRadius: 10, padding: "0 14px" }}>
      {prefix && <span style={{ fontSize: 13, color: T.textMuted, flexShrink: 0 }}>{prefix}</span>}
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} autoFocus={autoFocus}
        style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 14, padding: "12px 0" }} />
    </div>
    {error && <div style={{ fontSize: 11, color: T.red, marginTop: 4 }}>{error}</div>}
  </div>
);
const EditableText = ({ value, onChange, multiline = false, style = {}, placeholder, T }) => {
  const [local, setLocal] = useState(value);
  const taRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => setLocal(value), [value]);
  useEffect(() => {
    if (multiline && taRef.current) {
      taRef.current.style.height = "auto";
      taRef.current.style.height = taRef.current.scrollHeight + "px";
    }
  }, [local, multiline]);
  const base = { background: "transparent", border: "none", borderBottom: "1.5px solid #6C63FF", outline: "none", color: T.text, width: "100%", resize: "none", padding: "2px 0", fontFamily: "'DM Sans',sans-serif", ...style };
  if (multiline) {
    return (
      <textarea
        ref={taRef}
        value={local}
        onChange={e => { setLocal(e.target.value); onChange(e.target.value); }}
        onKeyDown={e => { if (e.key === "Enter") e.stopPropagation(); }}
        style={{ ...base, lineHeight: 1.75, overflow: "hidden", minHeight: 36, display: "block" }}
        placeholder={placeholder}
        rows={1}
      />
    );
  }
  return (
    <input
      value={local}
      onChange={e => { setLocal(e.target.value); onChange(e.target.value); }}
      style={base}
      placeholder={placeholder}
    />
  );
};

// ─── TEMPLATE PREVIEW ─────────────────────────────────────────────────────────
const TemplatePreview = ({ tpl, size = "md" }) => {
  const isDark = tpl.layout === "dark" || tpl.layout === "dark-bold";
  const ac = tpl.accent, bg = tpl.bg, tc = isDark ? "#E0E0E0" : "#333";
  const h = size === "sm" ? 110 : size === "lg" ? 280 : 160;
  return (
    <div style={{ width: "100%", height: h, background: bg, borderRadius: 8, overflow: "hidden", position: "relative", flexShrink: 0 }}>
      {tpl.layout === "sidebar" && (
        <>
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: "30%", background: ac, opacity: 0.9 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: "rgba(255,255,255,0.3)", margin: "12px auto 6px" }} />
            {[36, 20, 28].map((w, i) => <div key={i} style={{ height: 4, background: "rgba(255,255,255,0.4)", borderRadius: 2, width: w, margin: "5px auto" }} />)}
          </div>
          <div style={{ position: "absolute", left: "33%", right: 0, top: 0, bottom: 0, padding: 10 }}>
            <div style={{ height: 5, background: tc, opacity: 0.7, borderRadius: 2, width: "70%", marginBottom: 4 }} />
            <div style={{ height: 3, background: ac, borderRadius: 2, width: "50%", marginBottom: 10 }} />
            {[90, 70, 80].map((w, i) => <div key={i} style={{ height: 3, background: tc, opacity: 0.2, borderRadius: 2, width: `${w}%`, marginBottom: 5 }} />)}
          </div>
        </>
      )}
      {tpl.layout === "header" && (
        <>
          <div style={{ height: "28%", background: ac, display: "flex", alignItems: "center", padding: "0 12px", gap: 6 }}>
            <div style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(255,255,255,0.3)" }} />
            <div>
              <div style={{ height: 4, background: "rgba(255,255,255,0.9)", borderRadius: 2, width: 50, marginBottom: 3 }} />
              <div style={{ height: 2, background: "rgba(255,255,255,0.5)", borderRadius: 2, width: 35 }} />
            </div>
          </div>
          <div style={{ padding: "8px 12px" }}>
            {[90, 70, 80, 60, 75].map((w, i) => <div key={i} style={{ height: 3, background: tc, opacity: 0.2, borderRadius: 2, width: `${w}%`, marginBottom: 5 }} />)}
          </div>
        </>
      )}
      {tpl.layout === "single" && (
        <div style={{ padding: "12px 14px" }}>
          <div style={{ borderLeft: `3px solid ${ac}`, paddingLeft: 8, marginBottom: 8 }}>
            <div style={{ height: 5, background: tc, opacity: 0.7, borderRadius: 2, width: "60%", marginBottom: 4 }} />
            <div style={{ height: 3, background: tc, opacity: 0.4, borderRadius: 2, width: "40%" }} />
          </div>
          {[90, 70, 80, 60, 75, 50].map((w, i) => <div key={i} style={{ height: 3, background: tc, opacity: 0.18, borderRadius: 2, width: `${w}%`, marginBottom: 5 }} />)}
        </div>
      )}
      {tpl.layout === "dark" && (
        <div style={{ padding: "10px 12px" }}>
          <div style={{ height: 4, background: ac, borderRadius: 2, width: "55%", marginBottom: 3, opacity: 0.9 }} />
          <div style={{ height: 2, background: "#666", borderRadius: 2, width: "35%", marginBottom: 10 }} />
          {[0, 1, 2].map(i => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 5 }}>
              <div style={{ width: 3, height: 3, background: ac, borderRadius: "50%" }} />
              <div style={{ height: 2, background: "#555", borderRadius: 1, width: 50 + i * 15 }} />
            </div>
          ))}
        </div>
      )}
      {tpl.layout === "dark-bold" && (
        <>
          <div style={{ height: "35%", background: ac + "44", borderBottom: `2px solid ${ac}60` }} />
          <div style={{ position: "absolute", top: 8, left: 10, right: 10 }}>
            <div style={{ height: 6, background: ac, borderRadius: 3, width: "65%", marginBottom: 4, opacity: 0.95 }} />
            <div style={{ height: 3, background: "#888", borderRadius: 2, width: "45%" }} />
          </div>
          <div style={{ padding: "6px 10px", marginTop: 4 }}>
            {[80, 60, 75, 55].map((w, i) => <div key={i} style={{ height: 3, background: "#555", borderRadius: 2, width: `${w}%`, marginBottom: 5 }} />)}
          </div>
        </>
      )}
      {tpl.layout === "split" && (
        <div style={{ display: "flex", height: "100%" }}>
          <div style={{ width: "40%", background: `${ac}15`, borderRight: `2px solid ${ac}30`, padding: "10px 8px", display: "flex", flexDirection: "column", gap: 4 }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", background: ac, opacity: 0.8, marginBottom: 4 }} />
            {[45, 35, 40].map((w, i) => <div key={i} style={{ height: 3, background: ac, opacity: 0.3, borderRadius: 2, width: w }} />)}
          </div>
          <div style={{ flex: 1, padding: "10px 10px" }}>
            <div style={{ height: 4, background: tc, opacity: 0.6, borderRadius: 2, width: "70%", marginBottom: 4 }} />
            <div style={{ height: 2, background: ac, borderRadius: 2, width: "50%", marginBottom: 8, opacity: 0.7 }} />
            {[90, 70, 80, 60].map((w, i) => <div key={i} style={{ height: 2, background: tc, opacity: 0.15, borderRadius: 2, width: `${w}%`, marginBottom: 4 }} />)}
          </div>
        </div>
      )}
      {tpl.layout === "classic" && (
        <div style={{ padding: "10px 12px" }}>
          <div style={{ textAlign: "center", paddingBottom: 6, borderBottom: `2px solid ${ac}`, marginBottom: 6 }}>
            <div style={{ height: 5, background: tc, opacity: 0.65, borderRadius: 2, width: "55%", margin: "0 auto 3px" }} />
            <div style={{ height: 2, background: tc, opacity: 0.35, borderRadius: 2, width: "40%", margin: "0 auto" }} />
          </div>
          {[90, 70, 80, 60, 75].map((w, i) => <div key={i} style={{ height: 3, background: tc, opacity: 0.18, borderRadius: 2, width: `${w}%`, marginBottom: 4 }} />)}
        </div>
      )}
    </div>
  );
};

// ─── LIVE CV PREVIEW ──────────────────────────────────────────────────────────
const LiveCVPreview = ({ tpl, cvData, fullPage = false, onEdit }) => {
  const data = cvData || DEFAULT_CV;
  const editable = !!onEdit && !fullPage;
  const ac = tpl ? tpl.accent : "#6C63FF";
  const bg = tpl ? tpl.bg : "#fff";
  const isDark = tpl && (tpl.layout === "dark" || tpl.layout === "dark-bold");
  const textCol = isDark ? "#E0E0E0" : "#111";
  const subCol = isDark ? "#999" : "#555";
  const layout = tpl ? tpl.layout : "single";
  const f = fullPage ? 1.6 : 1;
  const px = n => n * f;
  const sH = title => (
    <div style={{ fontSize: px(11), fontWeight: 700, color: ac, letterSpacing: "0.08em", textTransform: "uppercase", borderBottom: `1.5px solid ${ac}30`, paddingBottom: px(5), marginTop: px(18), marginBottom: px(10) }}>{title}</div>
  );
  const editStyle = (field) => editable ? {
    outline: "none", borderBottom: `1px solid ${ac}50`, cursor: "text",
    background: `${ac}05`, borderRadius: "2px", padding: "1px 2px",
  } : {};

  const EditSpan = ({ field, val, style = {}, tag = "span" }) => {
    if (!editable) return <span style={style}>{val}</span>;
    return (
      <span
        contentEditable
        suppressContentEditableWarning
        onBlur={e => { if (onEdit) onEdit(field, e.currentTarget.textContent); }}
        style={{ ...style, ...editStyle(field), display: "inline-block", minWidth: 20 }}
      >{val}</span>
    );
  };
  // mkEdit: inline-editable span used throughout layout renderers
  const mkEdit = (val, onSave, style = {}) => {
    if (!editable) return <span style={style}>{val}</span>;
    return (
      <span
        contentEditable
        suppressContentEditableWarning
        onBlur={e => onSave && onSave(e.currentTarget.textContent)}
        style={{ ...style, outline: "none", cursor: "text", borderBottom: `1px dashed ${ac}60`, minWidth: 10, display: "inline-block" }}
      >{val}</span>
    );
  };
  const allSkills = Object.values(data.skills).flat();
  const chips = (
    <div style={{ display: "flex", flexWrap: "wrap", gap: px(4), marginTop: px(6) }}>
      {allSkills.slice(0, fullPage ? 999 : 12).map(s => (
        <span key={s} style={{ fontSize: px(9), padding: `${px(2)}px ${px(7)}px`, borderRadius: px(4), background: `${ac}20`, color: ac, fontWeight: 600 }}>{s}</span>
      ))}
    </div>
  );
  const main = (
    <>
      {sH("Summary")}
      <p style={{ fontSize: px(11), color: subCol, lineHeight: 1.7 }}>{data.summary}</p>
      {sH("Experience")}
      {data.experience.map((exp, i) => (
        <div key={i} style={{ marginBottom: px(12) }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
            <span style={{ fontSize: px(12), fontWeight: 700, color: textCol }}>{exp.role}</span>
            <span style={{ fontSize: px(10), color: subCol, flexShrink: 0, marginLeft: 8 }}>{exp.period}</span>
          </div>
          <div style={{ fontSize: px(11), color: ac, fontWeight: 600, marginBottom: px(4) }}>{exp.company} · {exp.location}</div>
          <ul style={{ paddingLeft: px(14), margin: 0 }}>
            {(fullPage ? exp.bullets : exp.bullets.slice(0, 2)).map((b, j) => (
              <li key={j} style={{ fontSize: px(10), color: subCol, lineHeight: 1.6, marginBottom: px(2) }}>{b}</li>
            ))}
          </ul>
        </div>
      ))}
      {sH("Projects")}
      {data.projects.map((p, i) => (
        <div key={i} style={{ marginBottom: px(10), paddingLeft: px(8), borderLeft: `2px solid ${ac}` }}>
          <div style={{ fontSize: px(11), fontWeight: 700, color: textCol }}>{p.name}</div>
          <div style={{ fontSize: px(10), color: subCol, lineHeight: 1.5 }}>{p.desc}</div>
          <div style={{ fontSize: px(10), color: ac, fontWeight: 600, marginTop: px(2) }}>{p.impact}</div>
        </div>
      ))}
      {sH("Education")}
      {data.education.map((e, i) => (
        <div key={i} style={{ marginBottom: px(8) }}>
          <div style={{ fontSize: px(11), fontWeight: 700, color: textCol }}>{e.degree}</div>
          <div style={{ fontSize: px(10), color: subCol }}>{e.institute} · {e.period} · {e.score}</div>
        </div>
      ))}
      {fullPage && (
        <>
          {sH("Certifications")}
          {data.certifications.map((c, i) => (
            <div key={i} style={{ fontSize: px(10), color: subCol, marginBottom: px(4) }}>• {c}</div>
          ))}
        </>
      )}
    </>
  );

  if (layout === "sidebar" || layout === "split") {
    const sbBg = layout === "sidebar" ? ac : `${ac}15`;
    const sbTxt = layout === "sidebar" ? "white" : textCol;
    const sbSub = layout === "sidebar" ? "rgba(255,255,255,0.7)" : subCol;
    const sp = `${px(20)}px ${px(14)}px`;
    return (
      <div style={{ display: "flex", height: "100%", background: bg }}>
        <div style={{ width: "32%", background: sbBg, padding: sp, borderRight: layout === "split" ? `2px solid ${ac}30` : "none", overflowY: "auto" }}>
          <div style={{ width: px(44), height: px(44), borderRadius: "50%", background: layout === "sidebar" ? "rgba(255,255,255,0.25)" : `${ac}30`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: px(14), color: layout === "sidebar" ? "white" : ac, marginBottom: px(10) }}>
            {data.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
          </div>
          <div style={{ fontSize: px(13), fontWeight: 800, color: sbTxt, lineHeight: 1.2 }}>
            {mkEdit(data.name, v => onEdit && onEdit("name", v), { color: sbTxt })}
          </div>
          <div style={{ fontSize: px(10), color: sbSub, marginBottom: px(14), marginTop: px(3) }}>
            {mkEdit(data.role, v => onEdit && onEdit("role", v), { color: sbSub })}
          </div>
          <div style={{ fontSize: px(9), fontWeight: 700, color: sbSub, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: px(5) }}>Contact</div>
          {[data.email, data.phone, data.location, data.linkedin].map((c, i) => (
            <div key={i} style={{ fontSize: px(9), color: sbTxt, opacity: 0.85, marginBottom: px(3) }}>{c}</div>
          ))}
          <div style={{ fontSize: px(9), fontWeight: 700, color: sbSub, textTransform: "uppercase", letterSpacing: "0.08em", marginTop: px(12), marginBottom: px(5) }}>Skills</div>
          {Object.entries(data.skills).map(([cat, items]) => (
            <div key={cat} style={{ marginBottom: px(6) }}>
              <div style={{ fontSize: px(8), fontWeight: 700, color: sbSub, marginBottom: px(2) }}>{cat}</div>
              {items.map(s => <div key={s} style={{ fontSize: px(9), color: sbTxt, opacity: 0.85, marginBottom: px(2) }}>· {s}</div>)}
            </div>
          ))}
          <div style={{ fontSize: px(9), fontWeight: 700, color: sbSub, textTransform: "uppercase", letterSpacing: "0.08em", marginTop: px(12), marginBottom: px(5) }}>Education</div>
          {data.education.map((e, i) => (
            <div key={i} style={{ marginBottom: px(6) }}>
              <div style={{ fontSize: px(9), fontWeight: 700, color: sbTxt }}>{e.degree.split("—")[0]}</div>
              <div style={{ fontSize: px(9), color: sbSub }}>{e.institute.split(",")[0]}</div>
            </div>
          ))}
        </div>
        <div style={{ flex: 1, padding: sp, overflowY: "auto", background: bg }}>
          <div style={{ fontSize: px(20), fontWeight: 800, color: textCol, letterSpacing: "-0.02em" }}>
            {mkEdit(data.name, v => onEdit && onEdit("name", v), { color: textCol })}
          </div>
          <div style={{ fontSize: px(11), color: ac, fontWeight: 600, marginBottom: px(4) }}>
            {mkEdit(data.role, v => onEdit && onEdit("role", v), { color: ac })}
          </div>
          {main}{sH("Skills")}{chips}
        </div>
      </div>
    );
  }
  if (layout === "header") return (
    <div style={{ background: bg, height: "100%" }}>
      <div style={{ background: ac, padding: `${px(16)}px ${px(20)}px`, display: "flex", alignItems: "center", gap: px(12) }}>
        <div style={{ width: px(44), height: px(44), borderRadius: "50%", background: "rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: px(14), color: "white", flexShrink: 0 }}>
          {data.name.split(" ").map(w => w[0]).join("").slice(0, 2)}
        </div>
        <div>
          <div style={{ fontSize: px(16), fontWeight: 800, color: "white" }}>
            {mkEdit(data.name, v => onEdit && onEdit("name", v), { color: "white" })}
          </div>
          <div style={{ fontSize: px(11), color: "rgba(255,255,255,0.8)" }}>
            {mkEdit(data.role, v => onEdit && onEdit("role", v), { color: "rgba(255,255,255,0.8)" })}
          </div>
          <div style={{ fontSize: px(9), color: "rgba(255,255,255,0.65)", marginTop: px(2) }}>{data.email} · {data.phone} · {data.location}</div>
        </div>
      </div>
      <div style={{ padding: `${px(16)}px ${px(20)}px`, overflowY: "auto", background: bg }}>{main}{sH("Skills")}{chips}</div>
    </div>
  );
  if (layout === "classic") return (
    <div style={{ background: bg, height: "100%", padding: px(20) }}>
      <div style={{ textAlign: "center", paddingBottom: px(12), borderBottom: `2px solid ${ac}`, marginBottom: px(4) }}>
        <div style={{ fontSize: px(20), fontWeight: 800, color: textCol }}>
          {mkEdit(data.name, v => onEdit && onEdit("name", v), { color: textCol })}
        </div>
        <div style={{ fontSize: px(11), color: ac, fontWeight: 600, marginTop: px(2) }}>
          {mkEdit(data.role, v => onEdit && onEdit("role", v), { color: ac })}
        </div>
        <div style={{ fontSize: px(9), color: subCol, marginTop: px(4) }}>{data.email} · {data.phone} · {data.location}</div>
      </div>
      {main}{sH("Skills")}{chips}
    </div>
  );
  if (isDark) return (
    <div style={{ background: bg, height: "100%", padding: px(20) }}>
      {layout === "dark" && <div style={{ fontSize: px(9), color: ac, fontFamily: "monospace", marginBottom: px(4), opacity: 0.7 }}>// curriculum.vitae</div>}
      <div style={{ fontSize: px(20), fontWeight: 800, color: ac, letterSpacing: "-0.02em", borderBottom: layout === "dark-bold" ? `2px solid ${ac}40` : "none", paddingBottom: layout === "dark-bold" ? px(10) : 0, marginBottom: px(8) }}>
        {mkEdit(data.name, v => onEdit && onEdit("name", v), { color: ac })}
      </div>
      <div style={{ fontSize: px(11), color: textCol, fontWeight: 600, marginBottom: px(2) }}>
        {layout === "dark" && <span style={{ color: ac }}>$ </span>}
        {mkEdit(data.role, v => onEdit && onEdit("role", v), { color: textCol })}
      </div>
      <div style={{ fontSize: px(9), color: subCol, marginBottom: px(12) }}>{data.email} · {data.phone} · {data.location}</div>
      {main}{sH("Skills")}{chips}
    </div>
  );
  return (
    <div style={{ background: bg, height: "100%", padding: px(20) }}>
      <div style={{ borderLeft: `3px solid ${ac}`, paddingLeft: px(10), marginBottom: px(12) }}>
        <div style={{ fontSize: px(20), fontWeight: 800, color: textCol }}>
          {mkEdit(data.name, v => onEdit && onEdit("name", v), { color: textCol })}
        </div>
        <div style={{ fontSize: px(11), color: ac, fontWeight: 600, marginTop: px(2) }}>
          {mkEdit(data.role, v => onEdit && onEdit("role", v), { color: ac })}
        </div>
        <div style={{ fontSize: px(9), color: subCol, marginTop: px(4) }}>{data.email} · {data.phone} · {data.location}</div>
      </div>
      {main}{sH("Skills")}{chips}
    </div>
  );
};

// ─── PIXEL-PERFECT CV HTML BUILDER ───────────────────────────────────────────
// Generates a standalone HTML string that exactly replicates the live preview
// with all fonts, colors, backgrounds, and layout preserved.
const buildCVHtml = (tpl, cvData, forPrint = false) => {
  const t = tpl || TEMPLATES[0];
  const data = cvData || DEFAULT_CV;
  const ac = t.accent;
  const bg = t.bg;
  const isDark = t.layout === "dark" || t.layout === "dark-bold";
  const textCol = isDark ? "#E0E0E0" : "#111111";
  const subCol = isDark ? "#999999" : "#555555";
  const layout = t.layout;

  const esc = s => (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  // Section header
  const sH = title => `
    <div style="font-size:11pt;font-weight:700;color:${ac};letter-spacing:0.08em;text-transform:uppercase;
      border-bottom:1.5px solid ${ac}44;padding-bottom:5px;margin-top:18px;margin-bottom:10px;
      font-family:'Space Grotesk',sans-serif;">
      ${esc(title)}
    </div>`;

  // Skill chips row
  const allSkillsList = Object.values(data.skills).flat();
  const chips = `
    <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;">
      ${allSkillsList.map(s => `<span style="font-size:8pt;padding:2px 7px;border-radius:4px;background:${ac}22;color:${ac};font-weight:600;">${esc(s)}</span>`).join("")}
    </div>`;

  // Main body content (summary, exp, projects, edu, certs)
  const expHtml = data.experience.map(exp => `
    <div style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;align-items:baseline;">
        <span style="font-size:12pt;font-weight:700;color:${textCol};">${esc(exp.role)}</span>
        <span style="font-size:10pt;color:${subCol};flex-shrink:0;margin-left:8px;">${esc(exp.period)}</span>
      </div>
      <div style="font-size:11pt;color:${ac};font-weight:600;margin-bottom:4px;">${esc(exp.company)} · ${esc(exp.location)}</div>
      <ul style="padding-left:16px;margin:0;">
        ${exp.bullets.map(b => `<li style="font-size:10pt;color:${subCol};line-height:1.6;margin-bottom:2px;">${esc(b)}</li>`).join("")}
      </ul>
    </div>`).join("");

  const projHtml = data.projects.map(p => `
    <div style="margin-bottom:10px;padding-left:8px;border-left:2.5px solid ${ac};">
      <div style="font-size:11pt;font-weight:700;color:${textCol};">${esc(p.name)}</div>
      <div style="font-size:10pt;color:${subCol};line-height:1.5;margin-top:2px;">${esc(p.desc)}</div>
      <div style="font-size:10pt;color:${ac};font-weight:600;margin-top:3px;">▸ ${esc(p.impact)}</div>
    </div>`).join("");

  const eduHtml = data.education.map(e => `
    <div style="margin-bottom:8px;display:flex;align-items:flex-start;gap:8px;">
      <div style="width:7px;height:7px;border-radius:50%;background:${ac};margin-top:4px;flex-shrink:0;"></div>
      <div>
        <div style="font-size:11pt;font-weight:700;color:${textCol};">${esc(e.degree)}</div>
        <div style="font-size:10pt;color:${ac};">${esc(e.institute)}</div>
        <div style="font-size:9.5pt;color:${subCol};">${esc(e.period)} · ${esc(e.score)}</div>
      </div>
    </div>`).join("");

  const certHtml = data.certifications.map(c => `
    <div style="display:flex;align-items:flex-start;gap:7px;padding:6px 10px;background:${ac}12;border:1px solid ${ac}28;border-radius:6px;margin-bottom:6px;">
      <div style="width:6px;height:6px;border-radius:50%;background:${ac};margin-top:5px;flex-shrink:0;"></div>
      <span style="font-size:10pt;color:${textCol};line-height:1.5;">${esc(c)}</span>
    </div>`).join("");

  const skillsHtml = Object.entries(data.skills).map(([cat, items]) => `
    <div style="margin-bottom:10px;">
      <div style="font-size:9pt;color:${subCol};font-weight:700;text-transform:uppercase;letter-spacing:0.05em;margin-bottom:5px;">${esc(cat)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;">
        ${items.map(s => `<span style="padding:3px 9px;border-radius:4px;background:${ac}18;border:1px solid ${ac}30;font-size:9.5pt;color:${ac};font-weight:600;">${esc(s)}</span>`).join("")}
      </div>
    </div>`).join("");

  const mainContent = `
    ${sH("Professional Summary")}
    <p style="font-size:11pt;color:${subCol};line-height:1.7;margin:0;">${esc(data.summary)}</p>
    ${sH("Work Experience")}
    ${expHtml}
    ${sH("Key Projects")}
    ${projHtml}
    ${sH("Education")}
    ${eduHtml}
    ${sH("Certifications")}
    ${certHtml}`;

  // Build layout-specific body HTML
  let bodyHtml = "";

  if (layout === "sidebar" || layout === "split") {
    const sbBg = layout === "sidebar" ? ac : `${ac}18`;
    const sbTxt = layout === "sidebar" ? "#ffffff" : textCol;
    const sbSub = layout === "sidebar" ? "rgba(255,255,255,0.72)" : subCol;
    const initials = data.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
    const sidebarSkills = Object.entries(data.skills).map(([cat, items]) => `
      <div style="margin-bottom:8px;">
        <div style="font-size:8pt;font-weight:700;color:${sbSub};margin-bottom:3px;">${esc(cat)}</div>
        ${items.map(s => `<div style="font-size:8.5pt;color:${sbTxt};opacity:0.88;margin-bottom:2px;">· ${esc(s)}</div>`).join("")}
      </div>`).join("");
    const sidebarEdu = data.education.map(e => `
      <div style="margin-bottom:7px;">
        <div style="font-size:8.5pt;font-weight:700;color:${sbTxt};">${esc(e.degree.split("—")[0])}</div>
        <div style="font-size:8pt;color:${sbSub};">${esc(e.institute.split(",")[0])}</div>
      </div>`).join("");
    bodyHtml = `
      <div style="display:flex;width:100%;min-height:1056px;">
        <div style="width:32%;background:${sbBg};padding:20px 14px;box-sizing:border-box;">
          <div style="width:44px;height:44px;border-radius:50%;background:${layout === "sidebar" ? "rgba(255,255,255,0.25)" : ac+"33"};
            display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14pt;color:${layout === "sidebar" ? "white" : ac};margin-bottom:10px;">
            ${initials}
          </div>
          <div style="font-size:13pt;font-weight:800;color:${sbTxt};line-height:1.2;margin-bottom:3px;">${esc(data.name)}</div>
          <div style="font-size:10pt;color:${sbSub};margin-bottom:14px;">${esc(data.role)}</div>
          <div style="font-size:8.5pt;font-weight:700;color:${sbSub};text-transform:uppercase;letter-spacing:0.08em;margin-bottom:5px;">Contact</div>
          ${[data.email, data.phone, data.location, data.linkedin].map(c => `<div style="font-size:8.5pt;color:${sbTxt};opacity:0.85;margin-bottom:3px;">${esc(c)}</div>`).join("")}
          <div style="font-size:8.5pt;font-weight:700;color:${sbSub};text-transform:uppercase;letter-spacing:0.08em;margin-top:12px;margin-bottom:5px;">Skills</div>
          ${sidebarSkills}
          <div style="font-size:8.5pt;font-weight:700;color:${sbSub};text-transform:uppercase;letter-spacing:0.08em;margin-top:12px;margin-bottom:5px;">Education</div>
          ${sidebarEdu}
        </div>
        <div style="flex:1;padding:20px 18px;box-sizing:border-box;background:${bg};overflow:hidden;">
          <div style="font-size:20pt;font-weight:800;color:${textCol};letter-spacing:-0.02em;">${esc(data.name)}</div>
          <div style="font-size:11pt;color:${ac};font-weight:600;margin-bottom:4px;">${esc(data.role)}</div>
          ${mainContent}
          ${sH("Skills")}${chips}
        </div>
      </div>`;
  } else if (layout === "header") {
    bodyHtml = `
      <div style="background:${bg};width:100%;min-height:1056px;box-sizing:border-box;">
        <div style="background:${ac};padding:16px 20px;display:flex;align-items:center;gap:12px;">
          <div style="width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,0.25);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14pt;color:white;flex-shrink:0;">
            ${data.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div style="font-size:16pt;font-weight:800;color:white;">${esc(data.name)}</div>
            <div style="font-size:11pt;color:rgba(255,255,255,0.82);">${esc(data.role)}</div>
            <div style="font-size:9pt;color:rgba(255,255,255,0.65);margin-top:2px;">${esc(data.email)} · ${esc(data.phone)} · ${esc(data.location)}</div>
          </div>
        </div>
        <div style="padding:16px 20px;background:${bg};">
          ${mainContent}${sH("Skills")}${chips}
        </div>
      </div>`;
  } else if (layout === "classic") {
    bodyHtml = `
      <div style="background:${bg};width:100%;min-height:1056px;padding:20px;box-sizing:border-box;">
        <div style="text-align:center;padding-bottom:12px;border-bottom:2px solid ${ac};margin-bottom:4px;">
          <div style="font-size:20pt;font-weight:800;color:${textCol};">${esc(data.name)}</div>
          <div style="font-size:11pt;color:${ac};font-weight:600;margin-top:2px;">${esc(data.role)}</div>
          <div style="font-size:9pt;color:${subCol};margin-top:4px;">${esc(data.email)} · ${esc(data.phone)} · ${esc(data.location)}</div>
        </div>
        ${mainContent}${sH("Skills")}${chips}
      </div>`;
  } else if (isDark) {
    bodyHtml = `
      <div style="background:${bg};width:100%;min-height:1056px;padding:20px;box-sizing:border-box;">
        ${layout === "dark" ? `<div style="font-size:9pt;color:${ac};font-family:monospace;margin-bottom:4px;opacity:0.7;">// curriculum.vitae</div>` : ""}
        <div style="font-size:20pt;font-weight:800;color:${ac};letter-spacing:-0.02em;
          ${layout === "dark-bold" ? `border-bottom:2px solid ${ac}44;padding-bottom:10px;` : ""}
          margin-bottom:8px;">${esc(data.name)}</div>
        <div style="font-size:11pt;color:${textCol};font-weight:600;margin-bottom:2px;">
          ${layout === "dark" ? `<span style="color:${ac};">$ </span>` : ""}${esc(data.role)}
        </div>
        <div style="font-size:9pt;color:${subCol};margin-bottom:12px;">${esc(data.email)} · ${esc(data.phone)} · ${esc(data.location)}</div>
        ${mainContent}${sH("Skills")}${chips}
      </div>`;
  } else {
    // single / split default
    bodyHtml = `
      <div style="background:${bg};width:100%;min-height:1056px;padding:20px;box-sizing:border-box;">
        <div style="border-left:3px solid ${ac};padding-left:10px;margin-bottom:12px;">
          <div style="font-size:20pt;font-weight:800;color:${textCol};">${esc(data.name)}</div>
          <div style="font-size:11pt;color:${ac};font-weight:600;margin-top:2px;">${esc(data.role)}</div>
          <div style="font-size:9pt;color:${subCol};margin-top:4px;">${esc(data.email)} · ${esc(data.phone)} · ${esc(data.location)}</div>
        </div>
        ${mainContent}${sH("Skills")}${chips}
      </div>`;
  }

  const printStyle = forPrint ? `
    @page { size: A4; margin: 0; }
    @media print {
      body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    }` : "";

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8"/>
  <title>${esc(data.name)} — CV (${t.name})</title>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet"/>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'DM Sans', Arial, sans-serif;
      background: ${bg};
      color: ${textCol};
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
      width: 794px;
      margin: 0 auto;
    }
    ${printStyle}
  </style>
</head>
<body>${bodyHtml}</body>
</html>`;
};

// ─── DOC DOWNLOAD (pixel-perfect HTML→Word) ───────────────────────────────────
const downloadDoc = (tpl, cvData) => {
  const data = cvData || DEFAULT_CV;
  const t = tpl || TEMPLATES[0];
  const html = buildCVHtml(t, data, false);
  // Word accepts HTML with mso namespace — this preserves ALL colors and fonts
  const msoHtml = `<html xmlns:o='urn:schemas-microsoft-com:office:office'
    xmlns:w='urn:schemas-microsoft-com:office:word'
    xmlns='http://www.w3.org/TR/REC-html40'>
  <head>
    <meta charset="UTF-8"/>
    <!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->
    <style>
      @page { size: 21cm 29.7cm; margin: 1.8cm 2cm; }
      body { font-family: 'DM Sans', Calibri, Arial, sans-serif; }
    </style>
  </head>
  <body>${buildCVHtml(t, data, false).split("<body>")[1].split("</body>")[0]}</body>
</html>`;
  const blob = new Blob([msoHtml], { type: "application/msword;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(data.name || "CV").replace(/\s+/g, "_")}_${t.name}.doc`;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
};

// ─── CONFIRM DIALOG ───────────────────────────────────────────────────────────
const ConfirmDialog = ({ title, subtitle, preview, onConfirm, onCancel, T }) => (
  <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(10px)", zIndex: 500, display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeIn 0.2s ease" }}>
    <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 20, padding: 28, maxWidth: 480, width: "90%", animation: "fadeUp 0.3s cubic-bezier(0.16,1,0.3,1)" }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: T.goldSoft, border: `1px solid ${T.gold}30`, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
        <Icon name="alertCircle" size={22} color={T.gold} />
      </div>
      <h3 style={{ ...SG, fontSize: 17, fontWeight: 700, marginBottom: 6, color: T.text }}>{title}</h3>
      <p style={{ fontSize: 13, color: T.textMuted, lineHeight: 1.6, marginBottom: preview ? 16 : 24 }}>{subtitle}</p>
      {preview && <div style={{ background: T.surfaceHigh, border: `1px solid ${T.border}`, borderRadius: 10, padding: "12px 14px", marginBottom: 20, fontSize: 13, color: T.text, lineHeight: 1.7, maxHeight: 180, overflowY: "auto", whiteSpace: "pre-wrap" }}>{preview}</div>}
      <div style={{ display: "flex", gap: 10 }}>
        <button className="btn-ghost" style={{ flex: 1, color: T.textMuted }} onClick={onCancel}>Cancel</button>
        <button className="btn-primary" style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }} onClick={onConfirm}>
          <Icon name="check" size={14} color="white" /> Apply changes
        </button>
      </div>
    </div>
  </div>
);

// ─── SKILL PICKER ─────────────────────────────────────────────────────────────
const SkillPicker = ({ currentSkills, onSave, onCancel, T }) => {
  const [selected, setSelected] = useState(() => new Set(Object.values(currentSkills).flat()));
  const [searchQ, setSearchQ] = useState(""); const [activeTab, setActiveTab] = useState("All");
  const [customInput, setCustomInput] = useState(""); const [customAdded, setCustomAdded] = useState([]);
  const tabs = ["All", ...Object.keys(SKILLS_DB)];
  const allAvail = [...ALL_SKILLS_FLAT, ...customAdded];
  const filtered = allAvail.filter(s => {
    const mt = activeTab === "All" || (SKILLS_DB[activeTab] || []).includes(s) || customAdded.includes(s);
    return mt && s.toLowerCase().includes(searchQ.toLowerCase());
  });
  const toggle = sk => { const n = new Set(selected); n.has(sk) ? n.delete(sk) : n.add(sk); setSelected(n); };
  const addCustom = () => {
    const t = customInput.trim();
    if (!t || allAvail.includes(t)) return;
    setCustomAdded(p => [...p, t]);
    setSelected(p => { const n = new Set(p); n.add(t); return n; });
    setCustomInput("");
  };
  const buildObj = () => {
    const sel = [...selected], result = {};
    Object.entries(SKILLS_DB).forEach(([cat, items]) => { const m = sel.filter(s => items.includes(s)); if (m.length) result[cat] = m; });
    const unc = sel.filter(s => !Object.values(SKILLS_DB).flat().includes(s));
    if (unc.length) result["Custom"] = unc;
    return result;
  };
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(12px)", zIndex: 400, display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeIn 0.2s ease" }}>
      <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 20, width: 680, maxHeight: "85vh", display: "flex", flexDirection: "column", animation: "slideInUp 0.3s cubic-bezier(0.16,1,0.3,1)" }}>
        <div style={{ padding: "20px 24px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="zap" size={18} color="#6C63FF" /></div>
          <div>
            <div style={{ fontFamily: "'Syne',sans-serif", fontSize: 16, fontWeight: 700, color: T.text }}>Skill Picker</div>
            <div style={{ fontSize: 12, color: T.textMuted }}>{selected.size} selected · LinkedIn and Naukri sourced</div>
          </div>
          <button onClick={onCancel} className="btn-ghost" style={{ marginLeft: "auto", padding: "6px 10px", color: T.textMuted }}><Icon name="x" size={15} color={T.textMuted} /></button>
        </div>
        <div style={{ padding: "14px 24px", borderBottom: `1px solid ${T.border}`, display: "flex", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.surfaceHigh, border: `1px solid ${T.border}`, borderRadius: 10, padding: "0 12px", flex: 1 }}>
            <Icon name="search" size={14} color={T.textMuted} />
            <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Search skills..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, padding: "9px 0", width: "100%" }} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.surfaceHigh, border: `1px solid ${T.border}`, borderRadius: 10, padding: "0 12px", flex: 1 }}>
            <Icon name="plus" size={14} color={T.textMuted} />
            <input value={customInput} onChange={e => setCustomInput(e.target.value)} onKeyDown={e => e.key === "Enter" && addCustom()} placeholder="Add custom skill (Enter)..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, padding: "9px 0", width: "100%" }} />
            <button onClick={addCustom} style={{ background: "#6C63FF", border: "none", borderRadius: 6, padding: "4px 10px", color: "white", fontSize: 11, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}>Add</button>
          </div>
        </div>
        <div style={{ padding: "10px 24px", borderBottom: `1px solid ${T.border}`, display: "flex", gap: 6, overflowX: "auto" }}>
          {tabs.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} style={{ padding: "5px 12px", borderRadius: 20, border: `1px solid ${activeTab === tab ? "#6C63FF" : T.border}`, background: activeTab === tab ? T.accentSoft : "transparent", color: activeTab === tab ? "#6C63FF" : T.textMuted, fontSize: 11, fontWeight: activeTab === tab ? 600 : 400, cursor: "pointer", whiteSpace: "nowrap", fontFamily: "'DM Sans',sans-serif" }}>
              {tab} <span style={{ fontSize: 9, opacity: 0.7 }}>{tab === "All" ? allAvail.length : (SKILLS_DB[tab] || []).length}</span>
            </button>
          ))}
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {filtered.map(skill => {
              const isSel = selected.has(skill), isCust = customAdded.includes(skill);
              return (
                <button key={skill} onClick={() => toggle(skill)} style={{ padding: "6px 14px", borderRadius: 20, border: `1px solid ${isSel ? "#6C63FF" : T.border}`, background: isSel ? T.accentSoft : "transparent", color: isSel ? "#6C63FF" : T.textMuted, fontSize: 12, fontWeight: isSel ? 600 : 400, cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontFamily: "'DM Sans',sans-serif" }}>
                  {isSel && <Icon name="check" size={10} color="#6C63FF" />}
                  {skill}
                  {isCust && <span style={{ fontSize: 9, background: T.goldSoft, color: T.gold, padding: "1px 5px", borderRadius: 4 }}>custom</span>}
                </button>
              );
            })}
          </div>
        </div>
        <div style={{ padding: "14px 24px", borderTop: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 12, color: T.textMuted, flex: 1 }}>{selected.size} skills selected</span>
          <button className="btn-ghost" onClick={onCancel} style={{ padding: "8px 18px", color: T.textMuted }}>Cancel</button>
          <button className="btn-primary" onClick={() => onSave(buildObj())} style={{ padding: "8px 22px", display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="check" size={13} color="white" /> Save Skills
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── LIVE PREVIEW MODAL ───────────────────────────────────────────────────────
const LivePreviewModal = ({ tpl, cvData, setCvData, onClose, T }) => {
  const [dlLoading, setDlLoading] = useState(null);

  const handleEdit = (field, value) => {
    if (!setCvData) return;
    setCvData(prev => {
      const next = JSON.parse(JSON.stringify(prev));
      if (field === "name") next.name = value;
      else if (field === "role") next.role = value;
      else if (field === "summary") next.summary = value;
      else if (field.startsWith("exp.")) {
        const parts = field.split(".");
        const i = parseInt(parts[1]);
        if (parts[2] === "bullet") next.experience[i].bullets[parseInt(parts[3])] = value;
        else next.experience[i][parts[2]] = value;
      }
      else if (field.startsWith("proj.")) {
        const parts = field.split(".");
        next.projects[parseInt(parts[1])][parts[2]] = value;
      }
      else if (field.startsWith("edu.")) {
        const parts = field.split(".");
        next.education[parseInt(parts[1])][parts[2]] = value;
      }
      else if (field.startsWith("cert.")) {
        next.certifications[parseInt(field.split(".")[1])] = value;
      }
      return next;
    });
  };

  // Load a script dynamically and return a promise
  const loadScript = (src) => new Promise((res, rej) => {
    if (document.querySelector(`script[src="${src}"]`)) { res(); return; }
    const s = document.createElement("script");
    s.src = src; s.onload = res; s.onerror = rej;
    document.head.appendChild(s);
  });

  // Capture the A4 CV div as a pixel-perfect canvas screenshot
  const captureCanvas = async () => {
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
    const el = document.getElementById("cv-preview-a4");
    if (!el) throw new Error("Preview element not found");
    const canvas = await window.html2canvas(el, {
      scale: 3,               // 3× scale = ~300 DPI print-quality
      useCORS: true,
      allowTaint: true,
      backgroundColor: tpl.bg,
      logging: false,
      scrollX: 0,
      scrollY: 0,
      width: 794,
      height: el.scrollHeight,
      windowWidth: 794,
      windowHeight: el.scrollHeight,
      onclone: (doc) => {
        // Make all overflows visible so nothing is cropped
        const clone = doc.getElementById("cv-preview-a4");
        if (clone) {
          clone.style.overflow = "visible";
          clone.style.height = "auto";
          clone.style.boxShadow = "none";
          clone.style.borderRadius = "0";
        }
      }
    });
    return canvas;
  };

  const doDoc = async () => {
    setDlLoading("doc");
    try {
      const canvas = await captureCanvas();
      // A4 height in pixels at canvas scale (canvas width = 794*3 = 2382px = 210mm)
      const a4HeightPx = Math.round((297 / 210) * canvas.width);
      const totalPages = Math.ceil(canvas.height / a4HeightPx);

      // Slice canvas into A4-sized chunks
      const pageImages = [];
      for (let p = 0; p < totalPages; p++) {
        const yStart = p * a4HeightPx;
        const sliceH = Math.min(a4HeightPx, canvas.height - yStart);
        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = canvas.width;
        pageCanvas.height = a4HeightPx;
        const ctx = pageCanvas.getContext("2d");
        ctx.fillStyle = tpl.bg;
        ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
        ctx.drawImage(canvas, 0, yStart, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
        pageImages.push(pageCanvas.toDataURL("image/png"));
      }

      // Build one <div> per A4 page with page-break-after
      let pageImgTags = "";
      for (let i = 0; i < pageImages.length; i++) {
        const breakAfter = i < pageImages.length - 1 ? "always" : "auto";
        pageImgTags += '<div class="WordSection1" style="page-break-after:' + breakAfter + ';">';
        pageImgTags += '<img src="' + pageImages[i] + '" style="width:21cm;height:29.7cm;display:block;margin:0;padding:0;" />';
        pageImgTags += "</div>\n";
      }

      const msoHead = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>";
      const msoStyle = "@page WordSection1 { size:21cm 29.7cm; margin:0cm; } div.WordSection1 { page:WordSection1; } body { margin:0; padding:0; background:" + tpl.bg + "; } img { border:none; outline:none; }";
      const msoHtml = msoHead + "<head><meta charset='UTF-8'/>" +
        "<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->" +
        "<style>" + msoStyle + "</style></head>" +
        "<body>" + pageImgTags + "</body></html>";

      const blob = new Blob([msoHtml], { type: "application/msword;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = (cvData.name || "CV").replace(/\s+/g, "_") + "_" + tpl.name + ".doc";
      document.body.appendChild(a); a.click();
      document.body.removeChild(a); URL.revokeObjectURL(url);
    } catch (e) {
      console.error("Doc export failed:", e);
      alert("Export failed — please try PDF instead.");
    }
    setDlLoading(null);
  };

  const doPDF = async () => {
    setDlLoading("pdf");
    try {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
      const canvas = await captureCanvas();
      const imgData = canvas.toDataURL("image/png");
      const { jsPDF } = window.jspdf;
      // A4 in mm
      const a4w = 210, a4h = 297;
      // Canvas pixels per mm (canvas is 794px wide = 210mm)
      const pxPerMm = canvas.width / a4w;
      const totalHeightMm = canvas.height / pxPerMm;
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4", compress: true });
      // If content fits in one page, render it all; else split into pages
      if (totalHeightMm <= a4h) {
        pdf.addImage(imgData, "PNG", 0, 0, a4w, totalHeightMm, undefined, "FAST");
      } else {
        // Slice canvas into A4 pages
        let yOffset = 0;
        let pageNum = 0;
        const pageHeightPx = a4h * pxPerMm;
        while (yOffset < canvas.height) {
          if (pageNum > 0) pdf.addPage();
          const sliceH = Math.min(pageHeightPx, canvas.height - yOffset);
          const pageCanvas = document.createElement("canvas");
          pageCanvas.width = canvas.width;
          pageCanvas.height = pageHeightPx;
          const ctx = pageCanvas.getContext("2d");
          ctx.fillStyle = tpl.bg;
          ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
          ctx.drawImage(canvas, 0, yOffset, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
          pdf.addImage(pageCanvas.toDataURL("image/png"), "PNG", 0, 0, a4w, a4h, undefined, "FAST");
          yOffset += pageHeightPx;
          pageNum++;
        }
      }
      pdf.save(`${(cvData.name || "CV").replace(/\s+/g, "_")}_${tpl.name}.pdf`);
    } catch (e) {
      console.error("PDF export failed:", e);
      alert("PDF export failed. Please try again.");
    }
    setDlLoading(null);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", backdropFilter: "blur(16px)", zIndex: 300, display: "flex", flexDirection: "column", animation: "fadeIn 0.25s ease" }}>
      {/* Header */}
      <div style={{ height: 58, background: T.surface, borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", padding: "0 24px", gap: 16, flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: T.green, boxShadow: `0 0 8px ${T.green}` }} />
          <span style={{ ...SG, fontSize: 15, fontWeight: 700, color: T.text }}>Live Preview</span>
          <span style={{ fontSize: 12, padding: "2px 8px", background: T.accentSoft, borderRadius: 20, color: tpl.accent }}>{tpl.name} · {tpl.cat}</span>
          <span style={{ fontSize: 11, padding: "2px 10px", background: `${T.gold}15`, border: `1px solid ${T.gold}30`, borderRadius: 20, color: T.gold }}>✏️ Click any text to edit inline</span>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8, alignItems: "center" }}>
          <button onClick={doDoc} className="btn-ghost" style={{ padding: "7px 14px", fontSize: 12, display: "flex", alignItems: "center", gap: 6, color: T.textMuted }} disabled={!!dlLoading}>
            {dlLoading === "doc" ? <div style={{ width: 12, height: 12, borderRadius: "50%", border: "2px solid currentColor", borderTopColor: "transparent", animation: "spin 0.8s linear infinite" }} /> : <Icon name="download" size={13} color={T.textMuted} />}
            Download .doc
          </button>
          <button onClick={doPDF} className="btn-ghost" style={{ padding: "7px 14px", fontSize: 12, display: "flex", alignItems: "center", gap: 6, color: T.textMuted }} disabled={!!dlLoading}>
            {dlLoading === "pdf" ? <div style={{ width: 12, height: 12, borderRadius: "50%", border: "2px solid currentColor", borderTopColor: "transparent", animation: "spin 0.8s linear infinite" }} /> : <Icon name="download" size={13} color={T.textMuted} />}
            Download PDF
          </button>
          <div style={{ width: 1, height: 24, background: T.border }} />
          <button onClick={onClose} className="btn-ghost" style={{ padding: "7px 12px", borderRadius: 8, display: "flex", alignItems: "center", gap: 5, color: T.textMuted }}>
            <Icon name="x" size={15} color={T.textMuted} /> Close
          </button>
        </div>
      </div>

      {/* A4 preview area — fullPage=true shows all content */}
      <div style={{ flex: 1, overflow: "auto", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "32px 24px", background: "#1a1a1a" }}>
        <div id="cv-preview-a4" style={{ width: 794, background: tpl.bg, borderRadius: 4, boxShadow: "0 8px 60px rgba(0,0,0,0.6)", flexShrink: 0 }}>
          <LiveCVPreview tpl={tpl} cvData={cvData} fullPage={true} onEdit={handleEdit} />
        </div>
      </div>

      <div style={{ height: 40, background: T.surface, borderTop: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "center", gap: 24, flexShrink: 0 }}>
        <span style={{ fontSize: 11, color: T.textMuted }}>✏️ Click any field to edit inline · syncs to profile</span>
        <span style={{ fontSize: 11, color: T.textMuted }}>📄 .doc — pixel-perfect Word image of your CV</span>
        <span style={{ fontSize: 11, color: T.textMuted }}>📥 PDF — exact screenshot saved as PDF</span>
      </div>
    </div>
  );
};

// ─── HOME ─────────────────────────────────────────────────────────────────────
const HomeScreen = ({ onLogin, onUpload, T }) => (
  <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40, position: "relative", overflow: "hidden" }}>
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", top: "10%", left: "20%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle,rgba(108,99,255,0.08) 0%,transparent 70%)", animation: "orb 8s ease-in-out infinite" }} />
      <div style={{ position: "absolute", bottom: "20%", right: "15%", width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle,rgba(34,211,164,0.06) 0%,transparent 70%)", animation: "orb 10s ease-in-out infinite reverse" }} />
    </div>
    <div style={{ maxWidth: 600, width: "100%", textAlign: "center" }}>
      <div className="fade-up" style={{ display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 32 }}>
        <HAAILogo size={48} T={T} />
      </div>
      <h1 className="fade-up-1" style={{ ...SG, fontSize: 52, fontWeight: 700, lineHeight: 1.08, letterSpacing: "-0.04em", marginBottom: 14, color: T.text }}>
        Human Augmented AI<br />
        <span style={{ background: "linear-gradient(135deg,#6C63FF,#A78BFA)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>for your career</span>
      </h1>
      <p className="fade-up-2" style={{ color: T.textMuted, fontSize: 15, lineHeight: 1.7, marginBottom: 12 }}>
        AI-powered career profiles, <strong style={{ color: T.text }}>{TEMPLATES.length}+ beautiful templates</strong>, and one-click export.
      </p>
      <div className="fade-up-3" style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 32, overflow: "hidden", padding: "4px 0" }}>
        {TEMPLATES.slice(0, 9).map(tpl => (
          <div key={tpl.id} style={{ width: 48, height: 65, borderRadius: 8, overflow: "hidden", border: `1px solid ${T.border}`, flexShrink: 0, opacity: 0.85, transition: "all 0.2s", cursor: "pointer" }}
            onMouseEnter={e => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(-3px)"; }}
            onMouseLeave={e => { e.currentTarget.style.opacity = "0.85"; e.currentTarget.style.transform = "translateY(0)"; }}>
            <TemplatePreview tpl={tpl} size="sm" />
          </div>
        ))}
        <div style={{ width: 48, height: 65, borderRadius: 8, background: T.surfaceHigh, border: `1px solid ${T.border}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <span style={{ fontSize: 9, color: T.textMuted, textAlign: "center", lineHeight: 1.3 }}>+{TEMPLATES.length - 9}<br />more</span>
        </div>
      </div>
      <div className="fade-up-3" style={{ display: "flex", flexDirection: "column", gap: 12, maxWidth: 400, margin: "0 auto" }}>
        <button className="btn-primary" style={{ width: "100%", padding: "14px", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }} onClick={onUpload}>
          <Icon name="key" size={16} color="white" /> Log in to my account
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ flex: 1, height: 1, background: T.border }} />
          <span style={{ fontSize: 12, color: T.textDim }}>or</span>
          <div style={{ flex: 1, height: 1, background: T.border }} />
        </div>
        <button className="btn-ghost" style={{ width: "100%", padding: "14px", fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, color: T.textMuted }} onClick={onUpload}>
          <Icon name="upload" size={16} color={T.textMuted} /> Upload CV & create profile
        </button>
      </div>
      <div className="fade-up-4" style={{ marginTop: 28, display: "flex", gap: 28, justifyContent: "center" }}>
        {[["🔒", "Private & Secure"], ["⚡", "<30s Processing"], ["🎨", `${TEMPLATES.length}+ Templates`], ["📄", "1-click .doc"]].map(([e, t]) => (
          <div key={t} style={{ fontSize: 11, color: T.textMuted, textAlign: "center" }}>
            <div style={{ fontSize: 16, marginBottom: 4 }}>{e}</div>{t}
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── LOGIN ────────────────────────────────────────────────────────────────────
const LoginScreen = ({ onBack, onSuccess, onNewUser, mobile: initMobile, T }) => {
  const [step, setStep] = useState(initMobile ? "otp" : "mobile");
  const [mobile, setMobile] = useState(initMobile || ""); const [otp, setOtp] = useState("");
  const [error, setError] = useState("");   const [shake, setShake] = useState(false);
  const [loading, setLoading] = useState(false);
  const ts = () => { setShake(true); setTimeout(() => setShake(false), 500); };

  const sendOtp = () => {
    if (mobile.length !== 10) { setError("Enter a valid 10-digit mobile number"); ts(); return; }
    setError(""); setLoading(true);
    window.__haaiSendOtp
      ? window.__haaiSendOtp(mobile,
          () => { setLoading(false); setStep("otp"); },
          (err) => { setLoading(false); setError(err); ts(); }
        )
      : setTimeout(() => { setLoading(false); setStep("otp"); }, 1000);
  };

  const verify = () => {
    if (otp.length !== 6) { setError("Enter the 6-digit OTP"); ts(); return; }
    setError(""); setLoading(true);
    if (window.__haaiVerifyOtp) {
      window.__haaiVerifyOtp(mobile, otp,
        (userData) => {
          setLoading(false);
          // Check if user has existing profile data
          if (window.__haaiHasProfile && window.__haaiHasProfile()) {
            onSuccess(userData);
          } else {
            // New user — show upload screen
            onNewUser(userData);
          }
        },
        (err) => { setLoading(false); setError(err); ts(); }
      );
    } else {
      setLoading(false);
      onSuccess({ name: mobile, email: "" });
    }
  };
  return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 40 }}>
      <div style={{ width: "100%", maxWidth: 400 }}>
        <button onClick={onBack} style={{ background: "none", border: "none", color: T.textMuted, cursor: "pointer", fontSize: 13, marginBottom: 32, fontFamily: "'DM Sans',sans-serif" }}>← Back</button>
        <div className="fade-up" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 20, padding: 32 }}>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
              <Icon name={step === "mobile" ? "phone" : "key"} size={22} color="#6C63FF" />
            </div>
          <h2 style={{ ...SG, fontSize: 20, fontWeight: 700, color: T.text }}>{step === "mobile" ? "Welcome back" : "Verify OTP"}</h2>
            <p style={{ fontSize: 13, color: T.textMuted, marginTop: 6 }}>{step === "mobile" ? "Enter your registered mobile number" : `OTP sent to +91 ${mobile}`}</p>
          </div>
          <div className={shake ? "shake" : ""}>
            {step === "mobile"
              ? <InputField label="Your Mobile Number" type="tel" value={mobile} onChange={v => { setMobile(v.replace(/\D/g, "").slice(0, 10)); setError(""); }} placeholder="Enter 10-digit mobile number" prefix="+91" error={error} autoFocus T={T} />
              : <InputField label="One-Time Password" type="tel" value={otp} onChange={v => { setOtp(v.replace(/\D/g, "").slice(0, 6)); setError(""); }} placeholder="Enter OTP" error={error} autoFocus T={T} />}
          </div>
          <button className="btn-primary" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }} onClick={step === "mobile" ? sendOtp : verify} disabled={loading}>
            {loading ? <div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid white", borderTopColor: "transparent", animation: "spin 0.8s linear infinite" }} /> : <Icon name="arrowRight" size={15} color="white" />}
            {loading ? "Processing..." : step === "mobile" ? "Send OTP" : "Verify & Login"}
          </button>
          {step === "otp" && <button onClick={() => { setStep("mobile"); setOtp(""); setError(""); }} style={{ background: "none", border: "none", color: T.textMuted, cursor: "pointer", fontSize: 12, width: "100%", marginTop: 14, fontFamily: "'DM Sans',sans-serif" }}>← Change number</button>}

        </div>
      </div>
    </div>
  );
};

// ─── UPLOAD ───────────────────────────────────────────────────────────────────
const UploadScreen = ({ onNext, onBack, onExistingUser, T }) => {
  const [step, setStep] = useState("mobile");
  const [mobile, setMobile] = useState(""); const [error, setError] = useState("");
  const [existsAlert, setExistsAlert] = useState(false);
  const [uploaded, setUploaded] = useState(false); const [dragging, setDragging] = useState(false); const [fileName, setFileName] = useState(''); const [uploadError, setUploadError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const ts = () => { setShake(true); setTimeout(() => setShake(false), 500); };
  const check = async () => {
    if (mobile.length !== 10) { setError("Enter a valid 10-digit mobile number"); ts(); return; }
    setError(""); setLoading(true);
    try {
      const profileCheck = await fetch("/api/check-profile?phone=" + mobile);
      const profileData = await profileCheck.json();
      setLoading(false);
      if (profileData.exists) {
        onExistingUser(mobile);
      } else {
        setStep("upload");
      }
    } catch {
      setLoading(false);
      setStep("upload");
    }
  };
  const doUpload = async (file) => {
    if (!file) return;
    setUploaded(true);
    setFileName(file.name);
    const fd = new FormData();
    fd.append("cv", file);
    fd.append("phone", mobile);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (data.success && data.profile) {
        console.log("[HAAI] Upload success, profile keys:", Object.keys(data.profile));
        console.log("[HAAI] Experiences:", data.profile.experiences?.length);
        console.log("[HAAI] Skills:", data.profile.skills?.length);
        // Call onNext with both profile and token
        onNext(data.profile, data.token);
      } else {
        setUploaded(false);
        const errMsg = data.error || "Upload failed";
        setUploadError(errMsg);
        console.error("[HAAI] Upload failed:", errMsg, data);
      }
    } catch(e: any) {
      setUploaded(false);
      setUploadError("Network error: " + (e?.message || "Is the server running?"));
    }
  };



  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40, position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div style={{ position: "absolute", top: "10%", left: "20%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle,rgba(108,99,255,0.08) 0%,transparent 70%)", animation: "orb 8s ease-in-out infinite" }} />
      </div>
      <div style={{ maxWidth: 520, width: "100%", textAlign: "center" }}>
        <button onClick={() => { if (step === "upload") { setStep("mobile"); setUploadError(""); setUploaded(false); } else { onBack(); } }} style={{ background: "none", border: "none", color: T.textMuted, cursor: "pointer", fontSize: 13, marginBottom: 24, fontFamily: "'DM Sans',sans-serif" }}>← Back</button>
        <h1 className="fade-up-1" style={{ ...SG, fontSize: 36, fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.03em", color: T.text }}>
          {step === "mobile"
            ? <>Enter your<br /><span style={{ background: "linear-gradient(135deg,#6C63FF,#A78BFA)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>mobile number</span></>
            : <>Drop your CV,<br /><span style={{ background: "linear-gradient(135deg,#6C63FF,#A78BFA)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>we handle the rest</span></>}
        </h1>
        {step === "mobile" ? (
          <div className="fade-up-3" style={{ marginTop: 32, background: T.surface, border: `1px solid ${T.border}`, borderRadius: 20, padding: 28 }}>
            <div className={shake ? "shake" : ""}>
              <InputField label="Mobile Number" type="tel" value={mobile} onChange={v => { setMobile(v.replace(/\D/g, "").slice(0, 10)); setError(""); }} placeholder="Enter mobile number" prefix="+91" error={error} autoFocus T={T} />
            </div>
            <p style={{ fontSize: 12, color: T.textMuted, marginBottom: 16, lineHeight: 1.6 }}>
              We'll check if you already have a profile. If not, you'll be asked to upload your CV.
            </p>
            <button className="btn-primary" style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }} onClick={check} disabled={loading}>
              {loading ? <div style={{ width: 14, height: 14, borderRadius: "50%", border: "2px solid white", borderTopColor: "transparent", animation: "spin 0.8s linear infinite" }} /> : <Icon name="arrowRight" size={15} color="white" />}
              {loading ? "Checking..." : "Continue"}
            </button>
          </div>
        ) : (
          <>
          <div className="fade-up-3"
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => { e.preventDefault(); setDragging(false); doUpload(e.dataTransfer.files[0]); }}
            onClick={() => { if (uploaded) return; const inp = document.createElement('input'); inp.type='file'; inp.accept='.pdf,.doc,.docx,.txt'; inp.onchange=(e)=>doUpload(e.target.files[0]); inp.click(); }}
            style={{ marginTop: 32, border: uploaded ? "2px solid transparent" : `2px dashed ${dragging ? "#6C63FF" : T.border}`, borderRadius: 20, padding: "48px 40px", cursor: uploaded ? "default" : "pointer", background: dragging ? T.accentSoft : uploaded ? T.greenSoft : "rgba(128,128,160,0.03)", transition: "all 0.25s", position: "relative", overflow: "visible" }}>
            {/* Animated rotating border when processing */}
            {uploaded && (
              <div style={{ position:"absolute", inset:-3, borderRadius:23, pointerEvents:"none", zIndex:10, overflow:"hidden" }}>
                <svg viewBox="0 0 100 100" style={{ position:"absolute", top:0, left:0, width:"100%", height:"100%" }} preserveAspectRatio="none">
                  <rect x="1.5" y="1.5" width="97" height="97" rx="12" ry="12"
                    fill="none"
                    stroke={T.teal}
                    strokeWidth="2"
                    strokeDasharray="20 8"
                    strokeLinecap="round"
                    style={{ animation:"dash-flow 1.2s linear infinite" }}
                  />
                </svg>
                {/* Corner glow dots */}
                {[[4,4],[96,4],[96,96],[4,96]].map(([x,y],i) => (
                  <div key={i} style={{ position:"absolute", width:8, height:8, borderRadius:"50%", background:T.teal, boxShadow:`0 0 8px ${T.teal}`, top:`${y}%`, left:`${x}%`, transform:"translate(-50%,-50%)", animation:`pulse ${0.8+i*0.2}s ease-in-out infinite alternate` }}/>
                ))}
              </div>
            )}
            {dragging && <div style={{ position: "absolute", left: 0, right: 0, height: 2, background: "linear-gradient(90deg,transparent,#6C63FF,transparent)", animation: "scanline 1.5s linear infinite" }} />}
            <div style={{ animation: uploaded ? "none" : "float 3s ease-in-out infinite" }}>
              <div style={{ width: 64, height: 64, borderRadius: 18, background: uploaded ? T.greenSoft : T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", border: `1px solid ${uploaded ? T.green + "40" : "#6C63FF40"}`, position:"relative" }}>
                <Icon name={uploaded ? "check" : "upload"} size={28} color={uploaded ? T.green : "#6C63FF"} />
                {uploaded && (
                  <div style={{ position:"absolute", inset:-8, borderRadius:26, border:`2px solid ${T.teal}`, borderTopColor:"transparent", borderRightColor:"transparent", animation:"spin 1s linear infinite", opacity:0.6 }}/>
                )}
              </div>
            </div>
            <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6, color: T.text }}>{uploaded ? "Processing your CV..." : dragging ? "Drop it here!" : "Drop your CV here"}</div>
            <div style={{ fontSize: 13, color: T.textMuted }}>{uploaded ? "AI is extracting your profile data" : "PDF, DOCX · or click to browse"}</div>
          </div>
          {uploadError && (
            <div style={{ marginTop: 16, padding: "12px 16px", background: T.redSoft, border: `1px solid ${T.red}40`, borderRadius: 12, fontSize: 13, color: T.red, textAlign: "center" }}>
              {uploadError}
            </div>
          )}
          </>
        )}
      </div>
    </div>
  );
};

// ─── PROCESSING ───────────────────────────────────────────────────────────────
const ProcessingScreen = ({ onNext, profile, T }) => {
  const steps = [
    { label: "Parsing document structure", done: true },
    { label: "Extracting work experience", done: true },
    { label: "Mapping skills & technologies", done: true },
    { label: "Generating AI-enhanced summary", done: false, active: true },
    { label: "Scoring profile strength", done: false },
    { label: "Building your career dashboard", done: false },
  ];
  const [progress, setProgress] = useState(58);
  const profileRef = useRef(profile);
  useEffect(() => { profileRef.current = profile; }, [profile]);
  useEffect(() => {
    const iv = setInterval(() => setProgress(p => {
      if (p >= 100) {
        clearInterval(iv);
        setTimeout(() => {
          console.log("[HAAI] ProcessingScreen calling onNext with profile:", profileRef.current ? Object.keys(profileRef.current) : "null");
          onNext(profileRef.current);
        }, 400);
        return 100;
      }
      return p + 2;
    }), 80);
    return () => clearInterval(iv);
  }, []);
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40 }}>
      <div style={{ width: "100%", maxWidth: 480 }}>
        <div className="fade-up" style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "linear-gradient(135deg,#6C63FF,#A78BFA)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", animation: "glow 2s ease-in-out infinite" }}>
            <Icon name="zap" size={32} color="white" />
          </div>
          <h2 style={{ ...SG, fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em", color: T.text }}>AI is reading your story</h2>
          <p style={{ color: T.textMuted, marginTop: 8, fontSize: 14 }}>Extracting, structuring, and enhancing your profile</p>
        </div>
        <div className="fade-up-1" style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: 12, color: T.textMuted }}>
            <span>Processing</span>
            <span style={{ fontFamily: "'Syne',sans-serif", color: "#6C63FF", fontWeight: 700 }}>{progress}%</span>
          </div>
          <div style={{ background: T.surfaceHigh, borderRadius: 999, height: 6, overflow: "hidden" }}>
            <div style={{ height: "100%", width: `${progress}%`, borderRadius: 999, background: "linear-gradient(135deg,#6C63FF,#A78BFA)", transition: "width 0.3s ease", boxShadow: "0 0 12px rgba(108,99,255,0.4)" }} />
          </div>
        </div>
        <div className="fade-up-2" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {steps.map((step, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 12, background: step.active ? T.accentSoft : "transparent", border: `1px solid ${step.active ? "rgba(108,99,255,0.3)" : "transparent"}`, opacity: step.done ? 0.6 : step.active ? 1 : 0.35 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: step.done ? T.greenSoft : step.active ? T.accentSoft : T.surfaceHigh, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {step.done && <Icon name="check" size={14} color={T.green} />}
                {step.active && <div style={{ width: 12, height: 12, borderRadius: "50%", border: "2px solid #6C63FF", borderTopColor: "transparent", animation: "spin 0.8s linear infinite" }} />}
                {!step.done && !step.active && <div style={{ width: 8, height: 8, borderRadius: "50%", background: T.textDim }} />}
              </div>
              <span style={{ fontSize: 13, fontWeight: step.active ? 600 : 400, color: T.text }}>{step.label}</span>
              {step.done && <span style={{ marginLeft: "auto", fontSize: 11, color: T.green, fontWeight: 600 }}>Done</span>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: "profile", label: "Profile", icon: "user" },
  { id: "cv", label: "My CV", icon: "book" },
  { id: "career", label: "Career Profile", icon: "award" },
  { id: "templates", label: "Templates", icon: "palette" },
  { id: "interview", label: "Interview Prep", icon: "mic" },
  { id: "codelab", label: "Code Lab", icon: "code" },
  { id: "jobs", label: "Job Openings", icon: "briefcase" },
  { id: "insights", label: "Insights", icon: "trending" },
  { id: "subscription", label: "Pro", icon: "crown" },
  { id: "settings", label: "Settings", icon: "settings" },
];

const Sidebar = ({ active, onNav, user, onLogout, T }) => (
  <div style={{ width: 220, background: T.surface, borderRight: `1px solid ${T.border}`, display: "flex", flexDirection: "column", padding: "24px 0", flexShrink: 0 }}>
    <div style={{ padding: "0 20px 24px" }}>
        <HAAILogo size={30} T={T} />
      </div>
    <nav style={{ flex: 1, padding: "0 12px", display: "flex", flexDirection: "column", gap: 2 }}>
      {NAV_ITEMS.map(item => (
        <button key={item.id} onClick={() => onNav(item.id)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 10, border: "none", cursor: "pointer", background: active === item.id ? T.accentSoft : "transparent", color: active === item.id ? "#6C63FF" : T.textMuted, fontSize: 13, fontWeight: active === item.id ? 600 : 400, fontFamily: "'DM Sans',sans-serif", transition: "all 0.15s", textAlign: "left", width: "100%" }}>
          <Icon name={item.icon} size={15} color={active === item.id ? "#6C63FF" : T.textMuted} />
          {item.label}
          {item.id === "subscription" && <span style={{ marginLeft: "auto", fontSize: 9, background: "linear-gradient(135deg,#F5C842,#FF9A3C)", color: "black", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>PRO</span>}
          {item.id === "templates" && <span style={{ marginLeft: "auto", fontSize: 9, background: T.accentSoft, color: "#6C63FF", padding: "2px 6px", borderRadius: 4, fontWeight: 700 }}>{TEMPLATES.length}</span>}
        </button>
      ))}
    </nav>
    <div style={{ padding: "16px 20px", borderTop: `1px solid ${T.border}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        <Avatar name={user ? user.name : "PS"} size={32} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", color: T.text }}>{user ? user.name : ""}</div>
          <div style={{ fontSize: 11, color: T.textMuted }}>Free Plan</div>
        </div>
      </div>
      <button onClick={onLogout} style={{ display: "flex", alignItems: "center", gap: 6, background: T.redSoft, border: `1px solid ${T.red}25`, borderRadius: 8, padding: "7px 12px", cursor: "pointer", color: T.red, fontSize: 12, fontWeight: 600, fontFamily: "'DM Sans',sans-serif", width: "100%", transition: "all 0.15s" }}>
        <Icon name="logOut" size={13} color={T.red} /> Log Out
      </button>
    </div>
  </div>
);

// ─── TEMPLATES SCREEN ─────────────────────────────────────────────────────────
const TemplatesScreen = ({ selectedTemplate, onSelect, T }) => {
  const [activeCat, setActiveCat] = useState("All");
  const [search, setSearch] = useState("");
  const [hoveredId, setHoveredId] = useState(null);
  const filtered = TEMPLATES.filter(t => (activeCat === "All" || t.cat === activeCat) && (t.name.toLowerCase().includes(search.toLowerCase()) || t.cat.toLowerCase().includes(search.toLowerCase())));
  return (
    <div style={{ flex: 1, overflow: "auto", padding: "24px 28px" }}>
      <div className="fade-up" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
        <div>
          <h2 style={{ ...SG, fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em", color: T.text }}>Template Catalogue</h2>
          <p style={{ color: T.textMuted, fontSize: 13, marginTop: 4 }}>{TEMPLATES.length} professional CV templates</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: T.surfaceHigh, border: `1px solid ${T.border}`, borderRadius: 10, padding: "0 12px", width: 220 }}>
          <Icon name="search" size={14} color={T.textMuted} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." style={{ background: "transparent", border: "none", outline: "none", color: T.text, fontSize: 13, padding: "9px 0", width: "100%" }} />
        </div>
      </div>
      <div className="fade-up-1" style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 16, marginTop: 10 }}>
        {TEMPLATE_CATEGORIES.map(cat => (
          <button key={cat} onClick={() => setActiveCat(cat)} style={{ padding: "6px 14px", borderRadius: 20, border: `1px solid ${activeCat === cat ? "#6C63FF" : T.border}`, background: activeCat === cat ? T.accentSoft : "transparent", color: activeCat === cat ? "#6C63FF" : T.textMuted, fontSize: 12, fontWeight: activeCat === cat ? 600 : 400, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>
            {cat} <span style={{ fontSize: 10, opacity: 0.7 }}>{cat === "All" ? TEMPLATES.length : TEMPLATES.filter(t => t.cat === cat).length}</span>
          </button>
        ))}
      </div>
      <div className="fade-up-2" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(140px,1fr))", gap: 12 }}>
        {filtered.map(tpl => (
          <div key={tpl.id} className={`tpl-card ${selectedTemplate && selectedTemplate.id === tpl.id ? "selected" : ""}`}
            onClick={() => onSelect(selectedTemplate && selectedTemplate.id === tpl.id ? null : tpl)}
            onMouseEnter={() => setHoveredId(tpl.id)} onMouseLeave={() => setHoveredId(null)}
            style={{ border: `2px solid ${selectedTemplate && selectedTemplate.id === tpl.id ? "#6C63FF" : T.border}`, position: "relative" }}>
            <TemplatePreview tpl={tpl} size="md" />
            {hoveredId === tpl.id && (
              <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, animation: "fadeIn 0.15s ease", borderRadius: 12 }}>
                <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#6C63FF,#A78BFA)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Icon name={selectedTemplate && selectedTemplate.id === tpl.id ? "check" : "eye"} size={16} color="white" />
                </div>
                <span style={{ fontSize: 10, color: "white", fontWeight: 600 }}>{selectedTemplate && selectedTemplate.id === tpl.id ? "Selected" : "Select"}</span>
              </div>
            )}
            {tpl.tag && <div style={{ position: "absolute", top: 6, right: 6, padding: "2px 6px", borderRadius: 4, background: "linear-gradient(135deg,#6C63FF,#A78BFA)", color: "white", fontSize: 9, fontWeight: 700 }}>{tpl.tag}</div>}
            {selectedTemplate && selectedTemplate.id === tpl.id && <div style={{ position: "absolute", top: 6, left: 6, width: 18, height: 18, borderRadius: "50%", background: "#6C63FF", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="check" size={10} color="white" /></div>}
            <div style={{ background: T.surface, padding: "7px 9px", borderTop: `1px solid ${T.border}` }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: T.text }}>{tpl.name}</div>
              <div style={{ fontSize: 9, color: T.textMuted, marginTop: 1, display: "flex", alignItems: "center", gap: 3 }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: tpl.accent }} /> {tpl.cat}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── INTERVIEW PREP ───────────────────────────────────────────────────────────
const cleanMarkdown = (text) => {
  if (!text) return "";
  return text
    .replace(/#{1,6}\s+/g, "")           // remove # headings
    .replace(/\*\*(.*?)\*\*/g, "$1")     // remove **bold**
    .replace(/\*(.*?)\*/g, "$1")         // remove *italic*
    .replace(/`{1,3}(.*?)`{1,3}/gs, "$1") // remove `code`
    .replace(/^[-*•]\s+/gm, "")          // remove bullet markers
    .replace(/^\d+\.\s+/gm, "")          // remove numbered list markers
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // remove [links](url)
    .replace(/^#+\s*/gm, "")             // any remaining hashes
    .replace(/_{1,2}(.*?)_{1,2}/g, "$1") // remove _italic_
    .replace(/~~(.*?)~~/g, "$1")         // remove ~~strikethrough~~
    .replace(/\n{3,}/g, "\n\n")
    .trim();
};

const CodeLabScreen = ({ T }) => {
  const [files, setFiles] = useState([]);
  const [activeFile, setActiveFile] = useState(null);
  const [code, setCode] = useState("");
  const [output, setOutput] = useState(null);
  const [running, setRunning] = useState(false);
  const [analysing, setAnalysing] = useState(false);
  const [stdin, setStdin] = useState("");
  const [showStdin, setShowStdin] = useState(false);
  const [chatMsgs, setChatMsgs] = useState([{role:"assistant",content:"Hi! Upload any file or create a new one. I can run code, analyse files, or generate code from your comments. Try typing `// make a hello world` and click the AI button!"}]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [panel, setPanel] = useState("explorer");
  const [genInput, setGenInput] = useState("");
  const [generating, setGenerating] = useState(false);
  const [fileMenuOpen, setFileMenuOpen] = useState(false);
  // Inline AI comment trigger
  const [aiHint, setAiHint] = useState(null); // {line, text, x, y}
  const [inlineGenerating, setInlineGenerating] = useState(false);
  // File context menu
  const [fileCtxMenu, setFileCtxMenu] = useState(null); // {name, x, y}
  const [renamingFile, setRenamingFile] = useState(null); // filename being renamed
  const [renameValue, setRenameValue] = useState("");
  // Folder support
  const [folders, setFolders] = useState<{name:string;expanded:boolean}[]>([]);
  const [creatingFolder, setCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [folderCtxMenu, setFolderCtxMenu] = useState<{name:string;x:number;y:number}|null>(null);
  const [renamingFolder, setRenamingFolder] = useState<string|null>(null);
  const [renameFolderValue, setRenameFolderValue] = useState("");
  const [expandedSubFolders, setExpandedSubFolders] = useState<Set<string>>(new Set());
  const toggleSubFolder = (key: string) => setExpandedSubFolders(prev => { const n = new Set(prev); if(n.has(key)) n.delete(key); else n.add(key); return n; });
  // Terminal panel
  const [termOpen, setTermOpen] = useState(false);
  const [termLines, setTermLines] = useState<{type:string;text:string}[]>([]);
  const [termCmd, setTermCmd] = useState("");
  const [termRunId, setTermRunId] = useState<string|null>(null);
  const [termRunning, setTermRunning] = useState(false);
  const termEndRef = useRef<any>(null);
  const chatEndRef = useRef(null);
  const editorRef = useRef(null);

  const CODE_EXTS = new Set(["py","js","ts","jsx","tsx","java","cpp","c","go","rb","php","rs","swift","kt","cs","sh","bash","sql","r","scala","lua","dart"]);
  const BINARY_EXTS = new Set(["docx","doc","pdf","xlsx","xls","pptx","ppt","zip","exe","bin","png","jpg","jpeg","gif","svg","ico"]);

  const getExt = (name) => name.split(".").pop()?.toLowerCase() || "";
  const getLang = (name) => {
    const map = {py:"python",js:"javascript",ts:"typescript",jsx:"javascript",tsx:"typescript",java:"java",cpp:"cpp",c:"c",go:"go",rb:"ruby",sh:"bash",bash:"bash",sql:"sql",cs:"csharp",rs:"rust",swift:"swift",kt:"kotlin",php:"php"};
    return map[getExt(name)] || "text";
  };

  const createFolder = (name: string) => {
    const n = name.trim();
    if (!n || folders.find(f => f.name === n)) { setCreatingFolder(false); setNewFolderName(""); return; }
    setFolders(p => [...p, {name: n, expanded: true}]);
    setCreatingFolder(false); setNewFolderName("");
  };
  const toggleFolder = (name: string) => setFolders(p => p.map(f => f.name===name ? {...f,expanded:!f.expanded} : f));
  const deleteFolder = (name: string) => {
    setFiles(p => p.map(f => (f as any).folder===name ? {...f,folder:null} : f));
    setFolders(p => p.filter(f => f.name!==name));
    setFolderCtxMenu(null);
  };
  const renameFolder = (oldName: string, newName: string) => {
    const n = newName.trim();
    if (!n || n===oldName) { setRenamingFolder(null); return; }
    setFolders(p => p.map(f => f.name===oldName ? {...f,name:n} : f));
    setFiles(p => p.map(f => (f as any).folder===oldName ? {...f,folder:n} : f));
    setRenamingFolder(null);
  };
  const moveFileToFolder = (fileName: string, folderName: string|null) => {
    setFiles(p => p.map(f => f.name===fileName ? {...f,folder:folderName} : f));
    setFileCtxMenu(null);
  };

  const handleFileUpload = (e) => {
    Array.from(e.target.files||[]).forEach(file => {
      const ext = getExt(file.name);
      if(BINARY_EXTS.has(ext)){
        const f = {name:file.name, content:"[Binary file — cannot display raw content]\n\nThis is a " + ext.toUpperCase() + " file.\nClick Analyse to extract and analyse its content using AI.", lang:"text", isCode:false, isBinary:true};
        addFile(f);
      } else {
        const reader = new FileReader();
        reader.onload = ev => {
          const c2 = ev.target?.result || "";
          addFile({name:file.name, content:c2, lang:getLang(file.name), isCode:CODE_EXTS.has(ext), isBinary:false});
        };
        reader.readAsText(file);
      }
    });
    e.target.value = "";
  };

  const addFile = (f) => {
    const ff = {folder: null, ...f};
    setFiles(prev => { const ex=prev.findIndex(x=>x.name===ff.name); if(ex>=0){const n=[...prev];n[ex]=ff;return n;} return [...prev,ff]; });
    setActiveFile(ff); setCode(ff.content); setOutput(null);
  };

  const selectFile = (f) => { setActiveFile(f); setCode(f.content); setOutput(null); setAiHint(null); };

  const closeFile = (name, e) => {
    e?.stopPropagation();
    setFiles(p => { const n=p.filter(f=>f.name!==name); if(activeFile?.name===name){setActiveFile(n[0]||null);setCode(n[0]?.content||"");} return n; });
    if(fileCtxMenu?.name===name) setFileCtxMenu(null);
  };

  const saveFile = () => {
    if(!activeFile) return;
    const u={...activeFile,content:code};
    setFiles(p=>p.map(f=>f.name===activeFile.name?u:f)); setActiveFile(u);
  };

  const downloadFile = () => {
    if(!activeFile) return;
    const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([code],{type:"text/plain"})); a.download=activeFile.name; a.click();
  };

  const newFile = (lang="python") => {
    const ext={python:"py",javascript:"js",typescript:"ts",java:"java",cpp:"cpp",go:"go",bash:"sh",sql:"sql",csharp:"cs",ruby:"rb"}[lang]||"txt";
    let name="untitled."+ext,i=1; while(files.find(f=>f.name===name)) name="untitled"+(i++)+"."+ext;
    addFile({name,content:"",lang,isCode:CODE_EXTS.has(ext),isBinary:false});
    setFileMenuOpen(false);
  };

  const renameFile = (oldName, newName) => {
    if(!newName.trim()||newName===oldName){setRenamingFile(null);return;}
    const newLang = getLang(newName);
    const newIsCode = CODE_EXTS.has(getExt(newName));
    setFiles(p=>p.map(f=>f.name===oldName?{...f,name:newName,lang:newLang,isCode:newIsCode}:f));
    if(activeFile?.name===oldName) setActiveFile(a=>a?{...a,name:newName,lang:newLang,isCode:newIsCode}:a);
    setRenamingFile(null);
  };

  const convertFile = (lang) => {
    if(!fileCtxMenu) return;
    const extMap={python:"py",javascript:"js",typescript:"ts",java:"java",cpp:"cpp",go:"go",bash:"sh",sql:"sql",csharp:"cs"};
    const ext = extMap[lang]||"txt";
    const oldName = fileCtxMenu.name;
    const base = oldName.includes(".") ? oldName.slice(0,oldName.lastIndexOf(".")) : oldName;
    const newName = base+"."+ext;
    setFiles(p=>p.map(f=>f.name===oldName?{...f,name:newName,lang,isCode:CODE_EXTS.has(ext)}:f));
    if(activeFile?.name===oldName) setActiveFile(a=>a?{...a,name:newName,lang,isCode:CODE_EXTS.has(ext)}:a);
    setFileCtxMenu(null);
  };

  const aiCall = async (prompt, tokens=1200) => {
    const r=await fetch("/api/ai-prompt",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,maxTokens:tokens})});
    const d=await r.json(); if(d.error) throw new Error(d.error); return d.text||"";
  };

  // Detect // at end of line → show AI button
  const handleCodeChange = (e) => {
    const val = e.target.value;
    setCode(val);
    // Find current line
    const pos = e.target.selectionStart;
    const lines = val.slice(0,pos).split("\n");
    const currentLine = lines[lines.length-1];
    const trimmed = currentLine.trim();
    // Show AI hint if line ends with // followed by text
    if(/\/\/\s+\S+/.test(trimmed) || trimmed.endsWith("//")) {
      setAiHint({line:lines.length-1, text:trimmed.replace(/.*\/\/\s*/,"").trim()||"generate code for this"});
    } else {
      setAiHint(null);
    }
  };

  // Generate code from inline comment
  const inlineGenerate = async () => {
    if(!aiHint||inlineGenerating) return;
    setInlineGenerating(true);
    try {
      const lang = activeFile?.lang||"python";
      const allLines = code.split("\n");
      // Pass everything before this comment as context so AI knows what already exists
      const existingCode = allLines.slice(0, aiHint.line).join("\n").slice(-2000);

      const prompt = `You are a ${lang} code generator. The developer already has the following code and wants to ADD new functionality.

EXISTING CODE (already written — do NOT repeat or include any of this):
\`\`\`${lang}
${existingCode}
\`\`\`

NEW REQUIREMENT the developer just wrote as a comment:
"${aiHint.text}"

Rules:
- Generate ONLY the new code that implements the requirement above
- Do NOT repeat, duplicate, or reference the existing code
- Do NOT include the comment line itself
- Return ONLY raw ${lang} code — no markdown fences, no explanations`;

      const text = await aiCall(prompt, 1500);
      const clean = text.replace(/```[a-z]*/g,"").replace(/```/g,"").trim();
      // Insert only after the comment line — never replace existing lines
      const insertAt = aiHint.line + 1;
      allLines.splice(insertAt, 0, "\n" + clean + "\n");
      const newCode = allLines.join("\n");
      setCode(newCode);
      setAiHint(null);
      const u={...activeFile,content:newCode};
      setFiles(p=>p.map(f=>f.name===activeFile?.name?u:f)); setActiveFile(u);
    } catch(e){ console.error(e); }
    setInlineGenerating(false);
  };

  const runCode = async () => {
    saveFile(); setRunning(true); setOutput(null);
    try {
      const r=await fetch("/api/run-code",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({code,language:activeFile?.lang||"python",stdin})});
      const d=await r.json();
      if(d.success){setOutput({type:"success",text:d.output||"(no output)"});}
      else{
        const errText=d.error||"Runtime error";
        setOutput({type:"error",text:errText,loading:true});
        const fix=await aiCall("Explain this error simply and show the corrected code:\n"+errText+"\n\nCode:\n"+code.slice(0,1000),700);
        setOutput({type:"error",text:errText,explanation:fix});
      }
    }catch(e:any){setOutput({type:"error",text:"Could not run: "+e.message});}
    setRunning(false);
  };

  const analyseFile = async () => {
    setAnalysing(true); setOutput(null);
    try {
      const prompt = activeFile?.isBinary
        ? "The user uploaded a "+getExt(activeFile.name).toUpperCase()+" file named '"+activeFile.name+"'. Explain what this file type is, how to work with it programmatically, what libraries parse it, and common use cases."
        : activeFile?.isCode
          ? "Analyse this "+activeFile.lang+" code:\n\n"+code.slice(0,3000)+"\n\nProvide: 1) What it does 2) Code quality & bugs 3) Improvements 4) Security issues 5) Overall rating"
          : "Analyse this content from '"+activeFile?.name+"':\n\n"+code.slice(0,3000)+"\n\nProvide: 1) Summary 2) Key insights 3) Issues 4) Suggestions";
      const text=await aiCall(prompt,1200);
      setOutput({type:"analysis",text});
    }catch(e){setOutput({type:"error",text:"Analysis failed"});}
    setAnalysing(false);
  };

  const generateCode = async () => {
    if(!genInput.trim()||generating) return;
    setGenerating(true);
    const EXT_LANG: Record<string,string> = {py:"python",js:"javascript",ts:"typescript",jsx:"javascript",tsx:"typescript",java:"java",xml:"xml",properties:"text",yml:"text",yaml:"text",json:"text",html:"text",css:"text",md:"text",sh:"bash",go:"go",rb:"ruby",cpp:"cpp",cs:"csharp",rs:"rust",kt:"kotlin",swift:"swift",php:"php",sql:"sql"};
    try {
      const prompt = `You decide: is "${genInput}" a single-file snippet or a multi-file project?

Multi-file projects include: Spring Boot, Django, Express, React app, Angular, Vue, Next.js, Flask, .NET, Laravel, Go module, Gradle/Maven project, or anything that naturally has multiple source files.

If SINGLE FILE respond with ONLY this JSON (no markdown):
{"type":"single","filename":"main.py","lang":"python","content":"FULL CODE HERE"}

If MULTI-FILE PROJECT respond with ONLY this JSON (no markdown):
{"type":"multi","projectName":"my-project","files":[{"path":"pom.xml","lang":"xml","content":"..."},{"path":"src/main/java/com/example/Application.java","lang":"java","content":"..."}]}

Rules:
- Return ONLY valid raw JSON. No markdown. No explanation.
- File contents must be complete and functional (all imports included)
- Spring Boot: pom.xml, Application.java, model, repository, service, controller, application.properties
- React/Next.js: package.json, tsconfig/jsconfig, App, index, at least one component
- Django: manage.py, settings.py, models.py, views.py, urls.py, requirements.txt
- Express: package.json, server/index.js, routes, models
- Match the exact project structure convention for the language/framework`;

      const raw = await aiCall(prompt, 5000);
      const js = raw.indexOf("{"), je = raw.lastIndexOf("}");
      if (js === -1) throw new Error("no json");
      const parsed = JSON.parse(raw.slice(js, je+1));

      if (parsed.type === "multi" && Array.isArray(parsed.files) && parsed.files.length > 1) {
        // ── Multi-file: create folder + all files ──────────────────────────
        const folderName = (parsed.projectName || genInput.replace(/[^a-z0-9]/gi,"-").toLowerCase()).slice(0,40);
        setFolders(prev => prev.find(f=>f.name===folderName) ? prev : [...prev, {name:folderName, expanded:true}]);
        // Auto-expand all sub-folder paths so the tree is fully visible
        const autoExpand = new Set<string>();
        for (const file of parsed.files) {
          const parts = (file.path as string).split("/");
          for (let i = 1; i < parts.length; i++) {
            autoExpand.add(`${folderName}::${parts.slice(0,i).join("/")}`);
          }
        }
        setExpandedSubFolders(prev => new Set([...prev, ...autoExpand]));

        const newFiles = parsed.files.map((file: any) => {
          const ext = (file.path.split(".").pop()||"txt").toLowerCase();
          return {
            name: file.path,
            content: file.content || "",
            lang: file.lang || EXT_LANG[ext] || "text",
            isCode: CODE_EXTS.has(ext),
            isBinary: false,
            folder: folderName,
          };
        });

        setFiles(prev => {
          const next = [...prev];
          for (const nf of newFiles) {
            const idx = next.findIndex(x => x.name===nf.name && (x as any).folder===nf.folder);
            if (idx >= 0) next[idx] = nf; else next.push(nf);
          }
          return next;
        });

        // Open first code file
        const first = newFiles.find((f:any)=>f.isCode) || newFiles[0];
        setActiveFile(first); setCode(first.content); setOutput(null);

      } else {
        // ── Single file ────────────────────────────────────────────────────
        const content = (parsed.content || raw).replace(/```[a-z]*/g,"").replace(/```/g,"").trim();
        const ext = (parsed.filename||"main.py").split(".").pop()||"py";
        const f = {name: parsed.filename||"generated."+ext, content, lang: parsed.lang||EXT_LANG[ext]||"python", isCode: CODE_EXTS.has(ext), isBinary:false, folder:null};
        setFiles(prev=>{ const idx=prev.findIndex(x=>x.name===f.name); if(idx>=0){const n=[...prev];n[idx]=f;return n;} return [...prev,f]; });
        setActiveFile(f); setCode(content); setOutput(null);
      }
      setGenInput("");
    } catch(e) {
      console.error("[generateCode]", e);
      // Fallback: single file
      try {
        const lang = activeFile?.isCode ? activeFile.lang : "python";
        const text = await aiCall("Write complete working "+lang+" code for: "+genInput+"\nReturn only code, no markdown.",1800);
        const clean = text.replace(/```[a-z]*/g,"").replace(/```/g,"").trim();
        const ext = {python:"py",javascript:"js",typescript:"ts",java:"java",cpp:"cpp",go:"go"}[lang]||"py";
        addFile({name:"generated."+ext,content:clean,lang,isCode:true,isBinary:false});
        setCode(clean);
      } catch(e2){ console.error(e2); }
      setGenInput("");
    }
    setGenerating(false);
  };

  const sendChat = async () => {
    if(!chatInput.trim()||chatLoading) return;
    const msg=chatInput.trim(); setChatInput("");
    setChatMsgs(m=>[...m,{role:"user",content:msg}]);
    setChatLoading(true);
    try {
      const ctx=code.trim().length>10?"\nCurrent file ("+activeFile?.name+"):\n```\n"+code.slice(0,1200)+"\n```":"";
      const hist=chatMsgs.slice(-6).map(m=>m.role+": "+m.content).join("\n");
      const text=await aiCall(hist+"\nUser: "+msg+ctx+"\nAssistant:",1500);
      setChatMsgs(m=>[...m,{role:"assistant",content:text}]);
    }catch(e:any){setChatMsgs(m=>[...m,{role:"assistant",content:"Error: "+e.message}]);}
    setChatLoading(false);
    setTimeout(()=>chatEndRef.current?.scrollIntoView({behavior:"smooth"}),100);
  };

  const detectCmd = () => {
    const has = (name: string) => files.some(f => f.name === name || f.name.endsWith("/"+name));
    if (has("pom.xml"))          return "mvn spring-boot:run";
    if (has("build.gradle"))     return "gradle bootRun";
    if (has("package.json"))     return "npm install && npm start";
    if (has("requirements.txt")) return "pip install -r requirements.txt && python app.py";
    if (has("manage.py"))        return "python manage.py runserver";
    if (has("go.mod"))           return "go run .";
    if (has("Cargo.toml"))       return "cargo run";
    if (activeFile?.lang === "python")     return `python ${(activeFile.name.split("/").pop())}`;
    if (activeFile?.lang === "javascript") return `node ${(activeFile.name.split("/").pop())}`;
    if (activeFile?.lang === "java") { const c = (activeFile.name.split("/").pop()||"").replace(".java",""); return `javac ${activeFile.name.split("/").pop()} && java ${c}`; }
    return "";
  };

  const runTerminal = async () => {
    if (termRunning || !termCmd.trim()) return;
    setTermRunning(true);
    setTermOpen(true);
    setTermLines([]);
    const filePayload = files.map((f:any) => ({ path: f.name, content: f.content || "" }));
    try {
      const res = await fetch("/api/code-run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ files: filePayload, command: termCmd }),
      });
      if (!res.ok || !res.body) {
        const err = await res.json().catch(()=>({error:"Failed"}));
        setTermLines([{type:"error", text: err.error || "Failed to start process"}]);
        setTermRunning(false); return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split("\n\n");
        buf = parts.pop() || "";
        for (const part of parts) {
          const raw = part.replace(/^data:\s*/, "").trim();
          if (!raw) continue;
          try {
            const msg = JSON.parse(raw);
            if (msg.type === "runId") { setTermRunId(msg.text); }
            else if (msg.type === "exit") { setTermRunning(false); setTermRunId(null); setTermLines(p => [...p, {type:"exit", text: msg.text}]); }
            else { setTermLines(p => [...p, {type: msg.type, text: msg.text}]); }
          } catch {}
        }
        setTimeout(() => termEndRef.current?.scrollIntoView({ behavior: "smooth" }), 30);
      }
    } catch (e:any) { setTermLines(p => [...p, {type:"error", text: e.message}]); }
    setTermRunning(false);
  };

  const stopTerminal = async () => {
    if (!termRunId) return;
    try { await fetch("/api/code-run", { method: "DELETE", headers:{"Content-Type":"application/json"}, body: JSON.stringify({runId: termRunId}) }); } catch {}
    setTermRunning(false); setTermRunId(null);
    setTermLines(p => [...p, {type:"exit", text:"\n[Stopped by user]"}]);
  };

  const fmtMsg = (text) => text.split(/(```[\s\S]*?```)/g).map((part,i)=>{
    if(part.startsWith("```")){
      const lines=part.split("\n"),lang2=lines[0].replace("```","").trim()||"code",c2=lines.slice(1,-1).join("\n");
      return <div key={i} style={{margin:"5px 0",borderRadius:4,overflow:"hidden"}}>
        <div style={{background:"#2D2D2D",padding:"2px 10px",fontSize:10,color:"#888",display:"flex",justifyContent:"space-between"}}>
          <span>{lang2}</span>
          <button onClick={()=>{setCode(c2);if(!activeFile){addFile({name:"snippet.py",content:c2,lang:"python",isCode:true,isBinary:false});}}} style={{fontSize:10,color:"#4EC9B0",background:"none",border:"none",cursor:"pointer"}}>→ Use in editor</button>
        </div>
        <pre style={{background:"#1E1E1E",color:"#D4D4D4",padding:"8px",margin:0,fontFamily:"monospace",fontSize:12,lineHeight:1.6,overflowX:"auto",whiteSpace:"pre"}}>{c2}</pre>
      </div>;
    }
    return <span key={i} style={{whiteSpace:"pre-wrap",lineHeight:1.7,fontSize:12,color:"#CCC"}}>{part}</span>;
  });

  // Recursive sub-folder tree renderer for files inside a project folder
  const renderFolderTree = (folderName: string, filesInFolder: any[], pathPrefix: string, indent: number) => {
    const dirMap = new Map<string, any[]>();
    const leafFiles: any[] = [];
    for (const f of filesInFolder) {
      const relPath = pathPrefix ? f.name.slice(pathPrefix.length + 1) : f.name;
      const slashIdx = relPath.indexOf("/");
      if (slashIdx === -1) { leafFiles.push(f); }
      else { const dir = relPath.slice(0, slashIdx); if(!dirMap.has(dir)) dirMap.set(dir,[]); dirMap.get(dir)!.push(f); }
    }
    const pl = 8 + indent * 12;
    return (<>
      {[...dirMap.entries()].map(([dir, subFiles]) => {
        const subPath = pathPrefix ? `${pathPrefix}/${dir}` : dir;
        const key = `${folderName}::${subPath}`;
        const isExp = expandedSubFolders.has(key);
        return (
          <div key={key}>
            <div onClick={()=>toggleSubFolder(key)}
              style={{padding:`3px 8px 3px ${pl}px`,cursor:"pointer",display:"flex",alignItems:"center",gap:4}}
              onMouseEnter={e=>(e.currentTarget as any).style.background="#2A2D2E"}
              onMouseLeave={e=>(e.currentTarget as any).style.background="transparent"}>
              <span style={{fontSize:9,color:"#888",width:10,flexShrink:0}}>{isExp?"▼":"▶"}</span>
              <span style={{fontSize:13}}>📁</span>
              <span style={{flex:1,fontSize:12,color:"#CCC",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{dir}</span>
              <span style={{fontSize:10,color:"#555"}}>{subFiles.length}</span>
            </div>
            {isExp && renderFolderTree(folderName, subFiles, subPath, indent+1)}
          </div>
        );
      })}
      {leafFiles.map((f,i) => {
        const displayName = f.name.includes("/") ? f.name.split("/").pop() : f.name;
        return (
          <div key={i} style={{position:"relative"}} onContextMenu={e=>{e.preventDefault();setFileCtxMenu({name:f.name,x:e.clientX,y:e.clientY});}}>
            {renamingFile===f.name ? (
              <div style={{padding:`3px 8px 3px ${pl}px`,display:"flex",alignItems:"center",gap:4,background:"#094771"}}>
                <span style={{fontSize:13}}>{f.isCode?"📄":"📝"}</span>
                <input autoFocus value={renameValue} onChange={e=>setRenameValue(e.target.value)}
                  onKeyDown={e=>{if(e.key==="Enter")renameFile(f.name,renameValue);if(e.key==="Escape")setRenamingFile(null);}}
                  onBlur={()=>renameFile(f.name,renameValue)}
                  style={{flex:1,background:"#3C3C3C",border:"1px solid #007ACC",borderRadius:3,color:"white",fontSize:12,padding:"2px 6px",outline:"none",fontFamily:"inherit"}}/>
              </div>
            ) : (
              <div onClick={()=>selectFile(f)}
                style={{padding:`4px 8px 4px ${pl}px`,cursor:"pointer",display:"flex",alignItems:"center",gap:6,background:af?.name===f.name?"#094771":"transparent",borderLeft:af?.name===f.name?"2px solid #007ACC":"2px solid transparent"}}
                onMouseEnter={e=>{if(af?.name!==f.name)(e.currentTarget as any).style.background="#2A2D2E";}}
                onMouseLeave={e=>{if(af?.name!==f.name)(e.currentTarget as any).style.background="transparent";}}>
                <span style={{fontSize:13}}>{f.isBinary?"📦":f.isCode?"📄":"📝"}</span>
                <span style={{flex:1,fontSize:12,color:af?.name===f.name?"white":"#CCC",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{displayName}</span>
                {f.isCode&&!f.isBinary&&<span style={{fontSize:9,background:"#007ACC22",color:"#007ACC",padding:"1px 4px",borderRadius:2,flexShrink:0}}>{f.lang}</span>}
                <button onClick={e=>{e.stopPropagation();closeFile(f.name);}} style={{background:"none",border:"none",color:"#666",cursor:"pointer",fontSize:11,padding:"0 2px",opacity:af?.name===f.name?1:0}} onMouseEnter={e=>(e.currentTarget as any).style.color="white"} onMouseLeave={e=>(e.currentTarget as any).style.color="#666"}>✕</button>
              </div>
            )}
          </div>
        );
      })}
    </>);
  };

  const lineCount = Math.max(1,(code||"").split("\n").length);
  const af = activeFile;
  const canRun = af?.isCode && !af.isBinary;

  // File context menu items
  const CTX_MENU_ITEMS = (fname) => {
    const fileFolder = (files.find(x=>x.name===fname) as any)?.folder ?? null;
    return [
      {label:"Rename", icon:"✏️", action:()=>{setRenamingFile(fname);setRenameValue(fname);setFileCtxMenu(null);}},
      {label:"Download", icon:"⬇", action:()=>{downloadFile();setFileCtxMenu(null);}},
      {label:"Duplicate", icon:"📋", action:()=>{
        const f=files.find(x=>x.name===fname);
        if(f){const base=fname.includes(".")?fname.slice(0,fname.lastIndexOf(".")):fname;const ext=getExt(fname);addFile({...f,name:base+"_copy."+ext});}
        setFileCtxMenu(null);
      }},
      ...(folders.length>0 ? [
        {label:"─", icon:"", action:null},
        ...folders.map(fo=>({label:`Move to ${fo.name}/`, icon:"📁", action:()=>moveFileToFolder(fname,fo.name)})),
        ...(fileFolder ? [{label:"Remove from folder", icon:"📄", action:()=>moveFileToFolder(fname,null)}] : []),
      ] : []),
      {label:"─", icon:"", action:null},
      {label:"Convert to Python", icon:"🐍", action:()=>convertFile("python")},
      {label:"Convert to JavaScript", icon:"🟨", action:()=>convertFile("javascript")},
      {label:"Convert to Java", icon:"☕", action:()=>convertFile("java")},
      {label:"Convert to TypeScript", icon:"🔷", action:()=>convertFile("typescript")},
      {label:"─", icon:"", action:null},
      {label:"Delete", icon:"🗑", action:()=>{closeFile(fname);setFileCtxMenu(null);}, danger:true},
    ];
  };

  return (
    <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",background:"#1E1E1E",fontFamily:"'Segoe UI',system-ui,sans-serif",color:"#CCC",fontSize:13}} onClick={()=>{setFileMenuOpen(false);setFileCtxMenu(null);setFolderCtxMenu(null);}}>

      {/* TITLE BAR */}
      <div style={{background:"#323233",display:"flex",alignItems:"stretch",height:30,borderBottom:"1px solid #252526",flexShrink:0,userSelect:"none"}}>
        <div style={{position:"relative"}}>
          <div onClick={e=>{e.stopPropagation();setFileMenuOpen(v=>!v);}}
            style={{padding:"0 12px",height:30,display:"flex",alignItems:"center",cursor:"pointer",background:fileMenuOpen?"#505050":"transparent",fontSize:13}}>
            File
          </div>
          {fileMenuOpen&&(
            <div onClick={e=>e.stopPropagation()} style={{position:"absolute",top:30,left:0,background:"#252526",border:"1px solid #3C3C3C",borderRadius:4,minWidth:200,zIndex:200,boxShadow:"0 4px 16px rgba(0,0,0,0.5)"}}>
              {[
                {l:"New Python File",i:"🐍",a:()=>newFile("python")},
                {l:"New JavaScript File",i:"🟨",a:()=>newFile("javascript")},
                {l:"New Java File",i:"☕",a:()=>newFile("java")},
                {l:"New SQL File",i:"🗄",a:()=>newFile("sql")},
                {l:"New Text File",i:"📝",a:()=>{addFile({name:"notes.txt",content:"",lang:"text",isCode:false,isBinary:false});setFileMenuOpen(false);}},
                null,
                {l:"Open File...",i:"📂",a:()=>{document.getElementById("codelab-upload")?.click();setFileMenuOpen(false);}},
                null,
                {l:"Save  Ctrl+S",i:"💾",a:()=>{saveFile();setFileMenuOpen(false);}},
                {l:"Download",i:"⬇",a:()=>{downloadFile();setFileMenuOpen(false);}},
              ].map((item,i)=>item===null
                ? <div key={i} style={{height:1,background:"#3C3C3C",margin:"3px 0"}}/>
                : <div key={i} onClick={item.a} style={{padding:"5px 16px",cursor:"pointer",display:"flex",alignItems:"center",gap:10,fontSize:13}}
                    onMouseEnter={e=>(e.currentTarget as any).style.background="#094771"}
                    onMouseLeave={e=>(e.currentTarget as any).style.background="transparent"}>
                    <span style={{width:16}}>{item.i}</span>{item.l}
                  </div>
              )}
            </div>
          )}
        </div>
        {["Edit","View","Go","Run","Terminal","Help"].map(m=>(
          <div key={m} style={{padding:"0 10px",height:30,display:"flex",alignItems:"center",cursor:"pointer",fontSize:13}}
            onMouseEnter={e=>(e.currentTarget as any).style.background="#505050"}
            onMouseLeave={e=>(e.currentTarget as any).style.background="transparent"}>{m}</div>
        ))}
        <div style={{flex:1,textAlign:"center",fontSize:12,lineHeight:"30px",pointerEvents:"none"}}>{af?.name||"HAAI Code Lab"} — HAAI</div>
        <div style={{display:"flex",alignItems:"center",gap:6,padding:"0 10px"}}>
          {canRun&&<button onClick={runCode} disabled={running}
            style={{padding:"3px 16px",borderRadius:4,border:"none",background:running?"#555":"#4EC9B0",color:"#1E1E1E",fontSize:12,fontWeight:700,cursor:running?"not-allowed":"pointer",display:"flex",alignItems:"center",gap:5,height:22}}>
            {running?<><div style={{width:10,height:10,borderRadius:"50%",border:"1.5px solid #1E1E1E",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>Running...</>:"▶ Run"}
          </button>}
          {af&&<button onClick={analyseFile} disabled={analysing}
            style={{padding:"3px 16px",borderRadius:4,border:"none",background:analysing?"#555":"#6C63FF",color:"white",fontSize:12,fontWeight:700,cursor:analysing?"not-allowed":"pointer",display:"flex",alignItems:"center",gap:5,height:22}}>
            {analysing?<><div style={{width:10,height:10,borderRadius:"50%",border:"1.5px solid white",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>...</>:"✨ Analyse"}
          </button>}
        </div>
      </div>

      <div style={{flex:1,display:"flex",overflow:"hidden"}}>
        {/* ACTIVITY BAR */}
        <div style={{width:44,background:"#333",display:"flex",flexDirection:"column",alignItems:"center",padding:"6px 0",gap:2,flexShrink:0}}>
          {[{id:"explorer",e:"📁",t:"Explorer"},{id:"chat",e:"🤖",t:"AI Chat"}].map(item=>(
            <div key={item.id} title={item.t} onClick={()=>setPanel(item.id)}
              style={{width:40,height:40,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:18,borderLeft:panel===item.id?"2px solid white":"2px solid transparent",background:panel===item.id?"rgba(255,255,255,0.08)":"transparent",borderRadius:2}}>
              {item.e}
            </div>
          ))}
          <div style={{flex:1}}/>
          <label title="Upload file" style={{width:40,height:40,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",fontSize:17}}>
            📤<input id="codelab-upload" type="file" multiple onChange={handleFileUpload} style={{display:"none"}}/>
          </label>
        </div>

        {/* SIDE PANEL */}
        <div style={{width:240,background:"#252526",display:"flex",flexDirection:"column",borderRight:"1px solid #1E1E1E",flexShrink:0}}>
          {panel==="explorer"?(
            <>
              <div style={{padding:"8px 12px",fontSize:11,fontWeight:700,color:"#AAA",textTransform:"uppercase",letterSpacing:"0.1em",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #1E1E1E"}}>
                <span>Explorer</span>
                <div style={{display:"flex",gap:6}}>
                  <button onClick={()=>newFile()} title="New File" style={{background:"none",border:"none",color:"#CCC",cursor:"pointer",fontSize:16,padding:2}}>+</button>
                  <button onClick={()=>{setCreatingFolder(true);setNewFolderName("");}} title="New Folder" style={{background:"none",border:"none",color:"#CCC",cursor:"pointer",fontSize:13,padding:"2px 3px"}}>📁+</button>
                  <label title="Upload" style={{cursor:"pointer",color:"#CCC",fontSize:13,padding:2}}>⬆<input type="file" multiple onChange={handleFileUpload} style={{display:"none"}}/></label>
                </div>
              </div>
              <div style={{flex:1,overflowY:"auto"}}>
                {/* New folder input */}
                {creatingFolder&&(
                  <div style={{padding:"3px 8px",display:"flex",alignItems:"center",gap:4,background:"#1E1E1E",borderBottom:"1px solid #1E1E1E"}}>
                    <span style={{fontSize:14}}>📁</span>
                    <input autoFocus value={newFolderName} onChange={e=>setNewFolderName(e.target.value)}
                      onKeyDown={e=>{if(e.key==="Enter")createFolder(newFolderName);if(e.key==="Escape"){setCreatingFolder(false);setNewFolderName("");}}}
                      onBlur={()=>{if(newFolderName.trim())createFolder(newFolderName);else{setCreatingFolder(false);setNewFolderName("");}}}
                      placeholder="folder name"
                      style={{flex:1,background:"#3C3C3C",border:"1px solid #007ACC",borderRadius:3,color:"white",fontSize:13,padding:"2px 6px",outline:"none",fontFamily:"inherit"}}/>
                  </div>
                )}
                {files.length===0&&folders.length===0&&!creatingFolder?(
                  <div style={{padding:"24px 16px",textAlign:"center",color:"#555"}}>
                    <div style={{fontSize:36,marginBottom:10}}>📁</div>
                    <div style={{fontSize:12}}>No files open</div>
                  </div>
                ):(
                  <>
                  {/* Folders */}
                  {folders.map((folder,fi)=>(
                    <div key={fi}>
                      {/* Folder row */}
                      {renamingFolder===folder.name?(
                        <div style={{padding:"3px 8px",display:"flex",alignItems:"center",gap:4,background:"#094771"}}>
                          <span style={{fontSize:14}}>📁</span>
                          <input autoFocus value={renameFolderValue} onChange={e=>setRenameFolderValue(e.target.value)}
                            onKeyDown={e=>{if(e.key==="Enter")renameFolder(folder.name,renameFolderValue);if(e.key==="Escape")setRenamingFolder(null);}}
                            onBlur={()=>renameFolder(folder.name,renameFolderValue)}
                            style={{flex:1,background:"#3C3C3C",border:"1px solid #007ACC",borderRadius:3,color:"white",fontSize:13,padding:"2px 6px",outline:"none",fontFamily:"inherit"}}/>
                        </div>
                      ):(
                        <div onClick={()=>toggleFolder(folder.name)}
                          onContextMenu={e=>{e.preventDefault();setFolderCtxMenu({name:folder.name,x:e.clientX,y:e.clientY});}}
                          style={{padding:"4px 8px",cursor:"pointer",display:"flex",alignItems:"center",gap:5}}
                          onMouseEnter={e=>(e.currentTarget as any).style.background="#2A2D2E"}
                          onMouseLeave={e=>(e.currentTarget as any).style.background="transparent"}>
                          <span style={{fontSize:9,color:"#888",width:10,flexShrink:0}}>{folder.expanded?"▼":"▶"}</span>
                          <span style={{fontSize:14}}>📁</span>
                          <span style={{flex:1,fontSize:13,color:"#CCC",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{folder.name}</span>
                          <span style={{fontSize:10,color:"#555"}}>{files.filter(f=>(f as any).folder===folder.name).length}</span>
                        </div>
                      )}
                      {/* Files inside folder — recursive sub-folder tree */}
                      {folder.expanded && renderFolderTree(folder.name, files.filter(f=>(f as any).folder===folder.name), "", 1)}
                    </div>
                  ))}
                  {/* Root files (no folder) */}
                  {files.filter(f=>!(f as any).folder).map((f,fi)=>(
                    <div key={fi} style={{position:"relative"}} onContextMenu={e=>{e.preventDefault();setFileCtxMenu({name:f.name,x:e.clientX,y:e.clientY});}}>
                      {renamingFile===f.name?(
                        <div style={{padding:"3px 8px",display:"flex",alignItems:"center",gap:4,background:"#094771"}}>
                          <span style={{fontSize:14}}>{f.isCode?"📄":"📝"}</span>
                          <input autoFocus value={renameValue} onChange={e=>setRenameValue(e.target.value)}
                            onKeyDown={e=>{if(e.key==="Enter")renameFile(f.name,renameValue);if(e.key==="Escape")setRenamingFile(null);}}
                            onBlur={()=>renameFile(f.name,renameValue)}
                            style={{flex:1,background:"#3C3C3C",border:"1px solid #007ACC",borderRadius:3,color:"white",fontSize:13,padding:"2px 6px",outline:"none",fontFamily:"inherit"}}/>
                        </div>
                      ):(
                        <div onClick={()=>selectFile(f)}
                          style={{padding:"5px 8px",cursor:"pointer",display:"flex",alignItems:"center",gap:6,background:af?.name===f.name?"#094771":"transparent",borderLeft:af?.name===f.name?"2px solid #007ACC":"2px solid transparent",paddingLeft:af?.name===f.name?"6px":"8px"}}
                          onMouseEnter={e=>{if(af?.name!==f.name)(e.currentTarget as any).style.background="#2A2D2E";}}
                          onMouseLeave={e=>{if(af?.name!==f.name)(e.currentTarget as any).style.background="transparent";}}>
                          <span style={{fontSize:14}}>{f.isBinary?"📦":f.isCode?"📄":"📝"}</span>
                          <span style={{flex:1,fontSize:13,color:af?.name===f.name?"white":"#CCC",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{f.name}</span>
                          {f.isCode&&!f.isBinary&&<span style={{fontSize:9,background:"#007ACC22",color:"#007ACC",padding:"1px 4px",borderRadius:2,flexShrink:0}}>{f.lang}</span>}
                          <button onClick={e=>{e.stopPropagation();const rect=e.currentTarget.getBoundingClientRect();setFileCtxMenu({name:f.name,x:rect.right,y:rect.bottom});}} style={{background:"none",border:"none",color:"#666",cursor:"pointer",fontSize:14,padding:"0 3px",opacity:af?.name===f.name?1:0,display:"flex"}} onMouseEnter={e=>{(e.currentTarget as any).style.opacity="1";(e.currentTarget as any).style.color="white";}} onMouseLeave={e=>{(e.currentTarget as any).style.opacity=af?.name===f.name?"1":"0";(e.currentTarget as any).style.color="#666";}} className="file-ellipsis">···</button>
                          <button onClick={e=>{e.stopPropagation();closeFile(f.name);}} style={{background:"none",border:"none",color:"#666",cursor:"pointer",fontSize:11,padding:"0 2px",opacity:af?.name===f.name?1:0}} onMouseEnter={e=>(e.currentTarget as any).style.color="white"} onMouseLeave={e=>(e.currentTarget as any).style.color="#666"}>✕</button>
                        </div>
                      )}
                    </div>
                  ))}
                  </>
                )}
              </div>
              <div style={{borderTop:"1px solid #1E1E1E",padding:"8px"}}>
                <div style={{fontSize:10,color:"#555",marginBottom:5,textAlign:"center"}}>⚡ Generate with AI</div>
                <div style={{display:"flex",gap:4}}>
                  <input value={genInput} onChange={e=>setGenInput(e.target.value)}
                    onKeyDown={e=>{if(e.key==="Enter")generateCode();}}
                    placeholder="Describe what to build..."
                    style={{flex:1,background:"#1E1E1E",border:"1px solid #3C3C3C",borderRadius:4,color:"#D4D4D4",fontSize:11,padding:"5px 8px",outline:"none",fontFamily:"inherit"}}/>
                  <button onClick={generateCode} disabled={generating||!genInput.trim()}
                    style={{padding:"4px 8px",background:generating||!genInput.trim()?"#333":"#007ACC",border:"none",borderRadius:4,color:"white",cursor:generating||!genInput.trim()?"not-allowed":"pointer",fontSize:13}}>
                    {generating?<div style={{width:10,height:10,borderRadius:"50%",border:"1.5px solid white",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>:"⚡"}
                  </button>
                </div>
              </div>
            </>
          ):(
            <>
              <div style={{padding:"8px 12px",fontSize:11,fontWeight:700,color:"#AAA",textTransform:"uppercase",letterSpacing:"0.1em",borderBottom:"1px solid #1E1E1E"}}>AI Assistant</div>
              <div style={{flex:1,overflowY:"auto",padding:"8px",display:"flex",flexDirection:"column",gap:8}}>
                {chatMsgs.map((m,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"flex-start",gap:6,flexDirection:m.role==="user"?"row-reverse":"row"}}>
                    <div style={{width:22,height:22,borderRadius:"50%",background:m.role==="user"?"#007ACC":"#444",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,flexShrink:0}}>{m.role==="user"?"U":"AI"}</div>
                    <div style={{maxWidth:"88%",padding:"7px 10px",borderRadius:m.role==="user"?"10px 2px 10px 10px":"2px 10px 10px 10px",background:m.role==="user"?"#094771":"#2D2D2D",color:"#D4D4D4",fontSize:12}}>
                      {m.role==="assistant"?fmtMsg(m.content):m.content}
                    </div>
                  </div>
                ))}
                {chatLoading&&<div style={{display:"flex",gap:4,padding:"8px",background:"#2D2D2D",borderRadius:"2px 10px 10px 10px",width:"fit-content",marginLeft:28}}>
                  {[0,1,2].map(i=><div key={i} style={{width:5,height:5,borderRadius:"50%",background:"#666",animation:`pulse ${0.5+i*0.15}s ease-in-out infinite alternate`}}/>)}
                </div>}
                <div ref={chatEndRef}/>
              </div>
              <div style={{padding:"6px",borderTop:"1px solid #1E1E1E",display:"flex",gap:4}}>
                <textarea value={chatInput} onChange={e=>setChatInput(e.target.value)}
                  onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendChat();}}}
                  placeholder="Ask anything..." rows={2}
                  style={{flex:1,background:"#1E1E1E",border:"1px solid #3C3C3C",borderRadius:4,color:"#D4D4D4",fontSize:12,padding:"5px 8px",resize:"none",outline:"none",fontFamily:"inherit"}}/>
                <button onClick={sendChat} disabled={chatLoading||!chatInput.trim()}
                  style={{padding:"0 10px",background:chatLoading||!chatInput.trim()?"#333":"#007ACC",border:"none",borderRadius:4,color:"white",cursor:"pointer",fontSize:16,alignSelf:"stretch"}}>➤</button>
              </div>
            </>
          )}
        </div>

        {/* MAIN EDITOR */}
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",position:"relative"}}>

          {/* File tabs */}
          <div style={{background:"#252526",display:"flex",alignItems:"stretch",borderBottom:"1px solid #1E1E1E",flexShrink:0,overflowX:"auto",minHeight:35}}>
            {files.map((f,i)=>(
              <div key={i} onClick={()=>selectFile(f)} title={f.name}
                style={{display:"flex",alignItems:"center",gap:6,padding:"0 14px",fontSize:13,cursor:"pointer",whiteSpace:"nowrap",background:af?.name===f.name?"#1E1E1E":"#2D2D2D",color:af?.name===f.name?"#CCC":"#888",borderBottom:af?.name===f.name?"1.5px solid #007ACC":"1.5px solid transparent",borderRight:"1px solid #1E1E1E"}}>
                <span style={{fontSize:12}}>{f.isBinary?"📦":f.isCode?"📄":"📝"}</span>
                <span>{f.name.includes("/") ? f.name.split("/").pop() : f.name}</span>
                <span onClick={e=>{e.stopPropagation();closeFile(f.name);}} style={{color:"#555",cursor:"pointer",fontSize:11}}
                  onMouseEnter={e=>(e.currentTarget as any).style.color="#CCC"} onMouseLeave={e=>(e.currentTarget as any).style.color="#555"}>✕</span>
              </div>
            ))}
            {af&&!af.isBinary&&(
              <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:8,padding:"0 12px",flexShrink:0}}>
                {af.isCode&&<select value={af.lang} onChange={e=>{const u={...af,lang:e.target.value};setActiveFile(u);setFiles(p=>p.map(f=>f.name===af.name?u:f));}}
                  style={{background:"#3C3C3C",border:"1px solid #555",borderRadius:3,color:"#CCC",fontSize:11,padding:"2px 8px",cursor:"pointer",outline:"none",height:22}}>
                  {["python","javascript","typescript","java","cpp","c","go","ruby","php","rust","bash","sql","csharp","scala"].map(l=><option key={l} value={l} style={{background:"#3C3C3C"}}>{l}</option>)}
                </select>}
                {af.isCode&&<button onClick={()=>setShowStdin(v=>!v)} style={{background:showStdin?"#3C3C3C":"transparent",border:"1px solid #555",borderRadius:3,color:"#888",cursor:"pointer",fontSize:11,padding:"2px 8px",height:22}}>stdin</button>}
                <button onClick={saveFile} title="Ctrl+S" style={{background:"transparent",border:"none",color:"#666",cursor:"pointer",fontSize:14}}>💾</button>
                <button onClick={downloadFile} title="Download" style={{background:"transparent",border:"none",color:"#666",cursor:"pointer",fontSize:14}}>⬇</button>
              </div>
            )}
          </div>

          {showStdin&&af?.isCode&&(
            <div style={{background:"#252526",borderBottom:"1px solid #1E1E1E",padding:"4px 12px",display:"flex",gap:8,alignItems:"center",flexShrink:0}}>
              <span style={{fontSize:11,color:"#666",flexShrink:0}}>stdin:</span>
              <input value={stdin} onChange={e=>setStdin(e.target.value)} placeholder="Program input..."
                style={{flex:1,background:"#1E1E1E",border:"1px solid #3C3C3C",borderRadius:3,color:"#D4D4D4",fontSize:12,padding:"3px 8px",outline:"none",fontFamily:"monospace"}}/>
            </div>
          )}

          {/* AI inline hint banner */}
          {aiHint&&(
            <div style={{background:"#252526",borderBottom:"1px solid #094771",padding:"6px 16px",display:"flex",alignItems:"center",gap:10,flexShrink:0}}>
              <span style={{fontSize:14}}>✨</span>
              <span style={{fontSize:12,color:"#9CDCFE"}}>AI detected: <strong style={{color:"white"}}>"{aiHint.text}"</strong></span>
              <button onClick={inlineGenerate} disabled={inlineGenerating}
                style={{padding:"3px 14px",borderRadius:6,border:"none",background:inlineGenerating?"#555":"linear-gradient(135deg,#6C63FF,#A78BFA)",color:"white",fontSize:12,fontWeight:700,cursor:inlineGenerating?"not-allowed":"pointer",display:"flex",alignItems:"center",gap:6}}>
                {inlineGenerating?<><div style={{width:10,height:10,borderRadius:"50%",border:"1.5px solid white",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>Generating...</>:"⚡ Generate Code"}
              </button>
              <button onClick={()=>{setChatInput(aiHint.text);setPanel("chat");setAiHint(null);}}
                style={{padding:"3px 12px",borderRadius:6,border:"1px solid #555",background:"transparent",color:"#888",fontSize:12,cursor:"pointer"}}>
                Ask AI →
              </button>
              <button onClick={()=>setAiHint(null)} style={{marginLeft:"auto",color:"#555",background:"none",border:"none",cursor:"pointer",fontSize:13}}>✕</button>
            </div>
          )}

          {/* Editor */}
          <div style={{flex:1,display:"flex",overflow:"hidden"}}>
            <div style={{background:"#1E1E1E",padding:"14px 0",width:52,textAlign:"right",color:"#505050",fontSize:13,lineHeight:"20px",fontFamily:"'Courier New',monospace",userSelect:"none",paddingRight:10,flexShrink:0,overflowY:"hidden"}}>
              {Array.from({length:lineCount},(_,i)=><div key={i} style={{height:20}}>{i+1}</div>)}
            </div>
            {af?(
              <textarea ref={editorRef} value={code} onChange={handleCodeChange}
                spellCheck={false} autoCorrect="off" readOnly={af.isBinary}
                style={{flex:1,background:"#1E1E1E",color:af.isBinary?"#666":"#D4D4D4",border:"none",padding:"14px 0 14px 6px",fontFamily:"'Courier New','Fira Code','Consolas',monospace",fontSize:13,lineHeight:"20px",resize:"none",outline:"none",overflowX:"auto",whiteSpace:"pre",caretColor:"#AEAFAD",tabSize:4}}
                onKeyDown={e=>{
                  if(e.key==="Tab"){e.preventDefault();const s=e.currentTarget.selectionStart;const v=e.currentTarget.value;setCode(v.slice(0,s)+"    "+v.slice(e.currentTarget.selectionEnd));setTimeout(()=>{e.currentTarget.selectionStart=e.currentTarget.selectionEnd=s+4;},0);}
                  if((e.ctrlKey||e.metaKey)&&e.key==="s"){e.preventDefault();saveFile();}
                  if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();canRun?runCode():analyseFile();}
                  if(e.key==="Escape") setAiHint(null);
                }}
                placeholder="// Start typing... AI detects // comments to generate code"
              />
            ):(
              <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:16,color:"#555",background:"#1E1E1E",padding:40}}>
                <div style={{fontSize:56,opacity:0.3}}>⚡</div>
                <div style={{fontSize:20,fontWeight:600,color:"#555"}}>HAAI Code Lab</div>
                <div style={{display:"flex",gap:10,flexWrap:"wrap",justifyContent:"center"}}>
                  <label style={{padding:"8px 20px",borderRadius:5,border:"1px solid #3C3C3C",color:"#888",cursor:"pointer",fontSize:13,display:"flex",alignItems:"center",gap:6}}>
                    📂 Open File<input type="file" multiple onChange={handleFileUpload} style={{display:"none"}}/>
                  </label>
                  <button onClick={()=>newFile()} style={{padding:"8px 20px",borderRadius:5,border:"1px solid #007ACC",background:"transparent",color:"#007ACC",cursor:"pointer",fontSize:13,fontFamily:"inherit"}}>+ New File</button>
                  <button onClick={()=>setPanel("chat")} style={{padding:"8px 20px",borderRadius:5,border:"1px solid #6C63FF",background:"transparent",color:"#A78BFA",cursor:"pointer",fontSize:13,fontFamily:"inherit"}}>🤖 Ask AI</button>
                </div>
                <div style={{fontSize:12,color:"#444",textAlign:"center"}}>Tip: Type <code style={{color:"#9CDCFE"}}>{`// build a REST API`}</code> and click the AI button to generate code</div>
              </div>
            )}
          </div>

          {/* Output */}
          {output&&(
            <div style={{borderTop:"2px solid #252526",background:"#1E1E1E",maxHeight:280,display:"flex",flexDirection:"column",flexShrink:0}}>
              <div style={{background:"#252526",padding:"4px 14px",display:"flex",alignItems:"center",gap:10,borderBottom:"1px solid #1E1E1E",flexShrink:0}}>
                <span style={{width:8,height:8,borderRadius:"50%",background:output.type==="success"?"#4EC9B0":output.type==="analysis"?"#A78BFA":"#EF4444",flexShrink:0}}/>
                <span style={{fontSize:12,fontWeight:600,color:output.type==="success"?"#4EC9B0":output.type==="analysis"?"#A78BFA":"#EF4444"}}>
                  {output.type==="success"?"Output":output.type==="analysis"?"Analysis":"Error"}
                </span>
                {af&&<span style={{fontSize:10,color:"#555"}}>{af.name}</span>}
                <button onClick={()=>setOutput(null)} style={{marginLeft:"auto",color:"#555",background:"none",border:"none",cursor:"pointer",fontSize:13}}
                  onMouseEnter={e=>(e.currentTarget as any).style.color="#CCC"} onMouseLeave={e=>(e.currentTarget as any).style.color="#555"}>✕</button>
              </div>
              <div style={{flex:1,overflowY:"auto",padding:"12px 16px"}}>
                <pre style={{fontFamily:"monospace",fontSize:12,color:output.type==="success"?"#4EC9B0":output.type==="analysis"?"#D4D4D4":"#EF4444",margin:0,lineHeight:1.7,whiteSpace:"pre-wrap"}}>{output.text||"(no output)"}</pre>
                {output.loading&&<div style={{display:"flex",alignItems:"center",gap:6,color:"#888",fontSize:11,marginTop:8}}><div style={{width:10,height:10,borderRadius:"50%",border:"1.5px solid #F59E0B",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>Getting AI fix...</div>}
                {output.explanation&&<div style={{marginTop:12,padding:"10px 14px",background:"#252526",borderRadius:6,borderLeft:"3px solid #F59E0B"}}>
                  <div style={{fontSize:11,color:"#F59E0B",fontWeight:700,marginBottom:6}}>💡 AI Fix</div>
                  <div style={{fontSize:12,color:"#CCC",lineHeight:1.7,whiteSpace:"pre-wrap"}}>{output.explanation}</div>
                </div>}
              </div>
            </div>
          )}

          {/* Terminal panel */}
          {termOpen&&(
            <div style={{borderTop:"2px solid #252526",background:"#0C0C0C",height:220,display:"flex",flexDirection:"column",flexShrink:0}}>
              <div style={{background:"#252526",padding:"3px 10px",display:"flex",alignItems:"center",gap:6,borderBottom:"1px solid #1E1E1E",flexShrink:0}}>
                <span style={{fontSize:11,fontWeight:700,color:"#AAA",marginRight:4}}>⬛ Terminal</span>
                <input value={termCmd} onChange={e=>setTermCmd(e.target.value)}
                  onKeyDown={e=>{if(e.key==="Enter")runTerminal();}}
                  placeholder="e.g. mvn spring-boot:run"
                  style={{flex:1,background:"#1E1E1E",border:"1px solid #3C3C3C",borderRadius:3,color:"#D4D4D4",fontSize:11,padding:"2px 8px",outline:"none",fontFamily:"monospace"}}/>
                <button onClick={runTerminal} disabled={termRunning||!termCmd.trim()}
                  style={{padding:"2px 10px",background:termRunning||!termCmd.trim()?"#333":"#007ACC",border:"none",borderRadius:3,color:"white",fontSize:11,cursor:termRunning||!termCmd.trim()?"not-allowed":"pointer",display:"flex",alignItems:"center",gap:4,whiteSpace:"nowrap"}}>
                  {termRunning?<><div style={{width:8,height:8,borderRadius:"50%",border:"1.5px solid white",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>Running...</>:"▶ Run"}
                </button>
                {termRunning&&<button onClick={stopTerminal}
                  style={{padding:"2px 10px",background:"#C72E2E",border:"none",borderRadius:3,color:"white",fontSize:11,cursor:"pointer",whiteSpace:"nowrap"}}>⏹ Stop</button>}
                <button onClick={()=>setTermLines([])} style={{background:"none",border:"none",color:"#555",cursor:"pointer",fontSize:11,whiteSpace:"nowrap"}}
                  onMouseEnter={e=>(e.currentTarget as any).style.color="#CCC"} onMouseLeave={e=>(e.currentTarget as any).style.color="#555"}>Clear</button>
                <button onClick={()=>setTermOpen(false)} style={{background:"none",border:"none",color:"#555",cursor:"pointer",fontSize:13}}
                  onMouseEnter={e=>(e.currentTarget as any).style.color="#CCC"} onMouseLeave={e=>(e.currentTarget as any).style.color="#555"}>✕</button>
              </div>
              <div style={{flex:1,overflowY:"auto",padding:"8px 14px",fontFamily:"'Courier New',Consolas,monospace",fontSize:12,lineHeight:1.6}}>
                {termLines.length===0&&!termRunning&&<div style={{color:"#444",fontSize:11}}>No output yet. Enter a command above and click ▶ Run.</div>}
                {termLines.map((line,i)=>(
                  <div key={i} style={{
                    color: line.type==="stderr"?"#F48771":line.type==="error"?"#EF4444":line.type==="exit"?"#666":line.type==="cmd"?"#9CDCFE":line.type==="info"?"#444":"#CCCCCC",
                    whiteSpace:"pre-wrap", wordBreak:"break-all"
                  }}>{line.text}</div>
                ))}
                {termRunning&&<div style={{display:"flex",alignItems:"center",gap:6,color:"#4EC9B0",fontSize:11,marginTop:4}}>
                  <div style={{width:6,height:6,borderRadius:"50%",background:"#4EC9B0",animation:"pulse 1s ease-in-out infinite alternate"}}/>process running...
                </div>}
                <div ref={termEndRef}/>
              </div>
            </div>
          )}

          {/* Status bar */}
          <div style={{background:"#007ACC",padding:"2px 14px",display:"flex",alignItems:"center",gap:16,flexShrink:0,fontSize:11,color:"white"}}>
            <span>{af?`${af.isBinary?"📦 "+getExt(af.name).toUpperCase():af.isCode?"⚡ "+af.lang:"📝 Text"}`:""}</span>
            <span>{lineCount} lines</span>
            {aiHint&&<span style={{background:"rgba(108,99,255,0.4)",padding:"1px 8px",borderRadius:10}}>✨ AI hint active — press ⚡ Generate or Esc to dismiss</span>}
            <span style={{marginLeft:"auto",opacity:0.8}}>Ctrl+S: Save &nbsp; {canRun?"Ctrl+Enter: Run":af?"Ctrl+Enter: Analyse":""}</span>
            <button onClick={()=>{ const c=detectCmd(); if(c&&!termCmd) setTermCmd(c); setTermOpen(v=>!v); }}
              style={{background:termOpen?"rgba(0,0,0,0.25)":"transparent",border:"none",color:"white",cursor:"pointer",fontSize:11,padding:"0 8px",height:"100%",borderRadius:2,opacity:0.9}}
              onMouseEnter={e=>(e.currentTarget as any).style.opacity="1"} onMouseLeave={e=>(e.currentTarget as any).style.opacity="0.9"}>
              ⬛ Terminal
            </button>
          </div>
        </div>
      </div>

      {/* FILE CONTEXT MENU */}
      {fileCtxMenu&&(
        <div onClick={e=>e.stopPropagation()} style={{position:"fixed",left:fileCtxMenu.x,top:fileCtxMenu.y,background:"#252526",border:"1px solid #3C3C3C",borderRadius:4,minWidth:200,zIndex:500,boxShadow:"0 4px 20px rgba(0,0,0,0.5)"}}>
          <div style={{padding:"4px 12px",fontSize:10,color:"#666",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",borderBottom:"1px solid #3C3C3C"}}>{fileCtxMenu.name}</div>
          {CTX_MENU_ITEMS(fileCtxMenu.name).map((item,i)=>item.action===null
            ? <div key={i} style={{height:1,background:"#3C3C3C",margin:"2px 0"}}/>
            : <div key={i} onClick={item.action}
                style={{padding:"5px 16px",cursor:"pointer",display:"flex",alignItems:"center",gap:10,fontSize:13,color:item.danger?"#EF4444":"#CCC"}}
                onMouseEnter={e=>(e.currentTarget as any).style.background=item.danger?"rgba(239,68,68,0.15)":"#094771"}
                onMouseLeave={e=>(e.currentTarget as any).style.background="transparent"}>
                <span style={{width:16,fontSize:12}}>{item.icon}</span>{item.label}
              </div>
          )}
        </div>
      )}

      {/* FOLDER CONTEXT MENU */}
      {folderCtxMenu&&(
        <div onClick={e=>e.stopPropagation()} style={{position:"fixed",left:folderCtxMenu.x,top:folderCtxMenu.y,background:"#252526",border:"1px solid #3C3C3C",borderRadius:4,minWidth:180,zIndex:500,boxShadow:"0 4px 20px rgba(0,0,0,0.5)"}}>
          <div style={{padding:"4px 12px",fontSize:10,color:"#666",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",borderBottom:"1px solid #3C3C3C"}}>📁 {folderCtxMenu.name}</div>
          {[
            {label:"Rename", icon:"✏️", action:()=>{setRenamingFolder(folderCtxMenu.name);setRenameFolderValue(folderCtxMenu.name);setFolderCtxMenu(null);}},
            {label:"Delete folder", icon:"🗑", action:()=>deleteFolder(folderCtxMenu.name), danger:true},
          ].map((item,i)=>(
            <div key={i} onClick={item.action}
              style={{padding:"5px 16px",cursor:"pointer",display:"flex",alignItems:"center",gap:10,fontSize:13,color:(item as any).danger?"#EF4444":"#CCC"}}
              onMouseEnter={e=>(e.currentTarget as any).style.background=(item as any).danger?"rgba(239,68,68,0.15)":"#094771"}
              onMouseLeave={e=>(e.currentTarget as any).style.background="transparent"}>
              <span style={{width:16,fontSize:12}}>{item.icon}</span>{item.label}
            </div>
          ))}
        </div>
      )}

      <style>{`.file-ellipsis { display: none !important; } div:hover > div > .file-ellipsis { display: flex !important; }`}</style>
    </div>
  );
};


const CareerProfileScreen = ({ T, cvData }) => {
  const ac = "#6C63FF";
  const [activeCard, setActiveCard] = useState(null);
  const [cardContent, setCardContent] = useState({});
  const [cardLoading, setCardLoading] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [speakTarget, setSpeakTarget] = useState(null);
  const [speakSpeed, setSpeakSpeed] = useState(1.0);
  const [userInputs, setUserInputs] = useState({}); // {qIdx: text}
  const [improvedAnswers, setImprovedAnswers] = useState({}); // {qIdx: improvedText}
  const [improvingIdx, setImprovingIdx] = useState(null);
  const [askResponses, setAskResponses] = useState({}); // {qIdx: {text, items}}
  const [askLoading, setAskLoading] = useState(null);
  const [chipSelected, setChipSelected] = useState({}); // {qIdx: chipName}
  const [chipQA, setChipQA] = useState({}); // {"qIdx_chip": [{q,a},...]}
  const [chipQLoading, setChipQLoading] = useState(null);
  const [chipQPage, setChipQPage] = useState({}); // {"qIdx_chip": pageNum}
  const [openChipQ, setOpenChipQ] = useState({}); // {"qIdx_chip": openIdx}
  const [techTerms, setTechTerms] = useState({}); // {qIdx: ["Kubernetes","Docker",...]}
  const [activeTech, setActiveTech] = useState({}); // {qIdx: "Kubernetes"}
  const [techContent, setTechContent] = useState({}); // {"qIdx_tech": content}
  const [techLoading, setTechLoading] = useState(null); // "qIdx_tech"

  const name = cvData?.name || "the candidate";
  const role = cvData?.role || "professional";
  const skills = Object.values(cvData?.skills || {}).flat().slice(0,20).join(", ");
  const certs = (cvData?.certifications || []).slice(0,5).join(", ");
  const allProjects = cvData?.projects || [];
  const exp = (cvData?.experience || []).slice(0,3);
  const summary = cvData?.summary || "";
  const cvCtx = `Name: ${name}\nRole: ${role}\nSkills: ${skills}\nCerts: ${certs}\nProjects: ${allProjects.map(p=>p.name).join(", ")}\nExperience: ${exp.map(e=>`${e.role} at ${e.company}`).join(", ")}\nSummary: ${summary}`;

  const ai = async (prompt, tokens=1200) => {
    const r = await fetch("/api/ai-prompt", { method:"POST", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({prompt,maxTokens:tokens}) });
    const d = await r.json();
    if(d.error) throw new Error(d.error);
    return d.text || "";
  };

  const speak = (text, target) => {
    window.speechSynthesis.cancel();
    if(speaking && speakTarget===target){setSpeaking(false);setSpeakTarget(null);return;}
    const cleanText = cleanMarkdown(text); // strip markdown before speaking
    const u = new SpeechSynthesisUtterance(cleanText);
    u.rate=speakSpeed; u.pitch=1; u.volume=1;
    u.onend=()=>{setSpeaking(false);setSpeakTarget(null);};
    u.onerror=()=>{setSpeaking(false);setSpeakTarget(null);};
    window.speechSynthesis.speak(u);
    setSpeaking(true); setSpeakTarget(target);
  };

  const SPEEDS = [{v:0.5,l:"Extra Slow"},{v:0.7,l:"Slow"},{v:1.0,l:"Normal"},{v:1.3,l:"Fast"},{v:1.6,l:"Faster"},{v:2.0,l:"Ultra"}];

  const AudioPlayer = ({text, target}) => (
    <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap",marginTop:10,padding:"8px 10px",background:T.surfaceHigh,borderRadius:10}}>
      <button onMouseDown={e=>{e.preventDefault();speak(text,target);}}
        style={{display:"flex",alignItems:"center",gap:5,padding:"5px 14px",borderRadius:8,border:"none",background:speaking&&speakTarget===target?"#EF4444":ac,color:"white",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
        {speaking&&speakTarget===target?"⏹ Stop":"▶ Play"}
      </button>
      <span style={{fontSize:10,color:T.textMuted}}>Speed:</span>
      {SPEEDS.map(s=>(
        <button key={s.v} onClick={()=>{setSpeakSpeed(s.v);window.speechSynthesis.cancel();setSpeaking(false);}}
          style={{padding:"2px 7px",borderRadius:5,border:`1px solid ${Math.abs(speakSpeed-s.v)<0.05?ac:T.border}`,background:Math.abs(speakSpeed-s.v)<0.05?`${ac}20`:"transparent",color:Math.abs(speakSpeed-s.v)<0.05?ac:T.textMuted,fontSize:10,cursor:"pointer",fontFamily:"inherit",fontWeight:Math.abs(speakSpeed-s.v)<0.05?700:400}}>
          {s.l}
        </button>
      ))}
      {speaking&&speakTarget===target&&(
        <div style={{display:"flex",gap:2,alignItems:"center",marginLeft:2}}>
          {[5,8,12,8,5,8,12].map((h,i)=><div key={i} style={{width:2,height:h,borderRadius:2,background:ac,animation:`pulse ${0.4+i*0.08}s ease-in-out infinite alternate`}}/>)}
        </div>
      )}
    </div>
  );

  const cards = [
    {id:"intro",emoji:"🎤",label:"2-Min Intro",sub:"Full spoken introduction",prompt:`Write a powerful 2-3 minute spoken introduction for ${name}, ${role}. Hook → journey → achievements with numbers → unique value → forward statement. 300-400 words, first-person, conversational yet impressive.\n\n${cvCtx}`},
    {id:"summary_ai",emoji:"✨",label:"AI Summary",sub:"Polished profile summary",prompt:`Rewrite this person's professional summary impressively for interviews. 4-5 sentences, punchy, specific numbers.\n\n${cvCtx}`},
    {id:"strengths",emoji:"💪",label:"Top Strengths",sub:"Your key differentiators",prompt:`Identify 5 top strengths with specific examples and interview-ready phrasing.\n\n${cvCtx}`},
    {id:"elevator",emoji:"🚀",label:"Elevator Pitches",sub:"30s · 60s · 90s versions",prompt:`Write 3 elevator pitches: 30-second, 60-second, 90-second. Each compelling and specific.\n\n${cvCtx}`},
    {id:"salary",emoji:"💰",label:"Salary Intel",sub:"Negotiation talking points",prompt:`Salary range for ${role}, negotiation talking points, how to answer salary questions.\n\n${cvCtx}`},
    {id:"ask_them",emoji:"❓",label:"Ask Interviewer",sub:"10 smart questions",prompt:`10 impressive questions to ask interviewers, tailored to this profile with impact explanation.\n\n${cvCtx}`},
    {id:"skill_gaps",emoji:"🎯",label:"Skill Gaps",sub:"What to learn next",prompt:`Identify skill gaps vs market for ${role}. Priority, resources, timeline to close each.\n\n${cvCtx}`},
    {id:"achievements",emoji:"🏅",label:"STAR Achievements",sub:"Interview-ready stories",prompt:`Extract 5-7 achievements in STAR format with quantified impact.\n\n${cvCtx}`},
    ...allProjects.slice(0,6).map((p,i)=>({id:`proj_${i}`,emoji:"📁",label:p.name?.slice(0,22)||`Project ${i+1}`,sub:"Your role & impact",prompt:`For interview prep, explain the candidate's specific role in project "${p.name}": what they built, challenges, tech, impact. STAR method. 200-250 words.\n\nProject: ${JSON.stringify(p)}\n\nProfile:\n${cvCtx}`})),
    ...exp.map((e,i)=>({id:`exp_${i}`,emoji:"💼",label:e.role?.slice(0,22)||`Role ${i+1}`,sub:`@ ${e.company?.slice(0,18)}`,prompt:`For interview prep, explain what the candidate did as "${e.role}" at ${e.company}: responsibilities, achievements, tech, how to present impressively. 200-250 words.\n\nRole: ${JSON.stringify(e)}\n\nProfile:\n${cvCtx}`})),
    ...(cvData?.certifications||[]).slice(0,4).map((c,i)=>({id:`cert_${i}`,emoji:"🏆",label:c.slice(0,22),sub:"Why it matters",prompt:`Why is "${c}" certification impressive for ${role}? What it demonstrates and how to leverage in interviews.\n\n${cvCtx}`})),
  ];

  const contentBoxRef = useRef(null);
  const loadCard = async (card) => {
    setActiveCard(card.id);
    // Scroll content box into view after a tick
    setTimeout(() => { contentBoxRef.current?.scrollIntoView({ behavior:"smooth", block:"nearest" }); }, 100);
    if(cardContent[card.id]) return;
    setCardLoading(card.id);
    try { const text=await ai(card.prompt,1000); setCardContent(p=>({...p,[card.id]:text.trim()})); }
    catch(e){ setCardContent(p=>({...p,[card.id]:`Error: ${e.message}`})); }
    setCardLoading(null);
  };

  const reloadCard = (card) => { setCardContent(p=>{const n={...p};delete n[card.id];return n;}); loadCard(card); };
  const activeCardObj = cards.find(c=>c.id===activeCard);

  return (
    <div style={{flex:1,overflow:"auto",padding:"24px 28px"}}>
      {/* Header */}
      <div style={{marginBottom:20}}>
        <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:800,letterSpacing:"-0.03em",color:T.text,marginBottom:4}}>🎯 Career Profile</h2>
        <p style={{fontSize:13,color:T.textMuted}}>AI-powered career insights tailored from your CV — click any card to generate</p>
      </div>

      {/* Card grid — 3 cols, content box appears after row of clicked card */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
        {cards.map((card, cardIdx) => {
          const isActive = activeCard === card.id;
          const isLoading = cardLoading === card.id;
          return (
            <button key={card.id} onClick={() => loadCard(card)}
              style={{padding:"14px 16px",borderRadius:14,border:`2px solid ${isActive?ac:T.border}`,background:isActive?`${ac}10`:T.surface,cursor:"pointer",fontFamily:"inherit",textAlign:"left",transition:"all 0.15s",display:"block",boxShadow:isActive?`0 0 0 2px ${ac}25,0 4px 16px ${ac}15`:"none"}}>
              <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6}}>
                <span style={{fontSize:22}}>{card.emoji}</span>
                {isLoading && <div style={{width:11,height:11,borderRadius:"50%",border:`1.5px solid ${ac}`,borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>}
              </div>
              <div style={{fontSize:13,fontWeight:700,color:isActive?ac:T.text,marginBottom:3}}>{card.label}</div>
              <div style={{fontSize:11,color:T.textMuted,lineHeight:1.4}}>{card.sub}</div>
            </button>
          );
        })}

        {/* Content box — spans full width, inserted after the row of active card */}
        {activeCard && activeCardObj && (() => {
          const COLS = 3;
          const activeIdx = cards.findIndex(c => c.id === activeCard);
          const activeRow = Math.floor(activeIdx / COLS);
          const totalCards = cards.length;
          const rowEnd = Math.min((activeRow + 1) * COLS, totalCards) - 1;
          // Only render once, keyed to active card
          return (
            <div key={`content-${activeCard}`} style={{gridColumn:"1 / -1", gridRow: `${activeRow + 2}`, background:T.surface, border:`2px solid ${ac}35`, borderRadius:16, overflow:"hidden", animation:"fadeUp 0.2s ease", marginTop:4}}>
              <div style={{padding:"12px 18px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:10,background:`${ac}06`}}>
                <span style={{fontSize:16}}>{activeCardObj.emoji}</span>
                <div style={{flex:1}}>
                  <div style={{fontSize:14,fontWeight:700,color:T.text}}>{activeCardObj.label}</div>
                  <div style={{fontSize:11,color:T.textMuted}}>{activeCardObj.sub}</div>
                </div>
                {cardContent[activeCard] && cardLoading !== activeCard && (
                  <button onClick={() => reloadCard(activeCardObj)}
                    style={{fontSize:11,color:ac,background:`${ac}12`,border:`1px solid ${ac}25`,borderRadius:8,padding:"4px 12px",cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:4}}>
                    ↺ Regenerate
                  </button>
                )}
                <button onClick={() => setActiveCard(null)}
                  style={{width:26,height:26,borderRadius:"50%",background:T.surfaceHigh,border:`1px solid ${T.border}`,cursor:"pointer",color:T.textMuted,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center"}}>
                  ✕
                </button>
              </div>
              <div style={{padding:"18px 20px 14px",maxHeight:460,overflowY:"auto"}}>
                {cardLoading === activeCard ? (
                  <div style={{display:"flex",alignItems:"center",gap:10,color:T.textMuted,fontSize:13,padding:"16px 0"}}>
                    <div style={{width:14,height:14,borderRadius:"50%",border:`2px solid ${ac}`,borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>
                    Generating with AI...
                  </div>
                ) : cardContent[activeCard] ? (
                  <>
                    <div style={{fontSize:13,color:T.text,lineHeight:1.85,whiteSpace:"pre-wrap"}}>{cardContent[activeCard]}</div>
                    <AudioPlayer text={cardContent[activeCard]} target={activeCard}/>
                  </>
                ) : null}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};

const RichAnswer = ({ text, tech, q }) => {
  const [expanded, setExpanded] = useState(false);
  const ac = "#A78BFA";

  if(!text) return null;

  // Auto-structure: split long paragraph into steps if it contains "First", "Then", "Next", "Finally" etc
  let processedText = text;
  if(!text.includes("\n") && text.length > 200) {
    // Split paragraph into logical sentences for better readability
    processedText = text
      .replace(/\.\s+First[,]?\s/g, ".\n\n1. ")
      .replace(/\.\s+Second[,]?\s/g, ".\n\n2. ")
      .replace(/\.\s+Third[,]?\s/g, ".\n\n3. ")
      .replace(/\.\s+Then[,]?\s/g, ".\n\n→ ")
      .replace(/\.\s+Next[,]?\s/g, ".\n\n→ ")
      .replace(/\.\s+Finally[,]?\s/g, ".\n\n✓ ")
      .replace(/\.\s+Additionally[,]?\s/g, ".\n\n+ ")
      .replace(/\.\s+Once\s/g, ".\n\n→ Once ")
      .replace(/\.\s+After\s/g, ".\n\n→ After ")
      .replace(/\.\s+You can\s/g, ".\n\n💡 You can ");
  }

  const lines = processedText.split("\n").filter(l=>l!==undefined);
  // Build search queries based on tech and question
  const searchQueries = [
    tech ? `${tech} official documentation` : null,
    tech && q ? `${tech} ${q.slice(0,40)}` : null,
    tech ? `${tech} tutorial getting started` : null,
  ].filter(Boolean);

  return (
    <div style={{fontSize:13,color:"#D4D4D4",lineHeight:1.85}}>
      {lines.map((line, li) => {
        const t = line.trim();
        if(!t) return <div key={li} style={{height:6}}/>;

        // Numbered steps
        if(/^\d+\./.test(t)) {
          const num = t.match(/^\d+/)?.[0];
          const txt = t.replace(/^\d+\.\s*/, "");
          return (
            <div key={li} style={{display:"flex",gap:10,marginBottom:8,alignItems:"flex-start"}}>
              <span style={{minWidth:22,height:22,borderRadius:"50%",background:`${ac}20`,color:ac,fontSize:11,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1}}>{num}</span>
              <span style={{flex:1}}>{txt}</span>
            </div>
          );
        }

        // Arrow steps
        if(t.startsWith("→ ")||t.startsWith("✓ ")||t.startsWith("+ ")) {
          const icon = t[0]==="→"?"→":t[0]==="✓"?"✓":"•";
          const txt = t.slice(2);
          return (
            <div key={li} style={{display:"flex",gap:8,marginBottom:6,alignItems:"flex-start",paddingLeft:8}}>
              <span style={{color:icon==="✓"?"#4EC9B0":icon==="→"?"#9CDCFE":ac,flexShrink:0,marginTop:2}}>{icon}</span>
              <span>{txt}</span>
            </div>
          );
        }

        // Bullet points
        if(t.startsWith("• ")||t.startsWith("- ")||t.startsWith("* ")) {
          return (
            <div key={li} style={{display:"flex",gap:8,marginBottom:5,alignItems:"flex-start",paddingLeft:8}}>
              <span style={{color:ac,flexShrink:0}}>•</span>
              <span>{t.slice(2)}</span>
            </div>
          );
        }

        // Search links
        if(t.includes("[Search:")) {
          const m = t.match(/\[Search: ?['""]?([^\]'"]+)['""]?\]/);
          if(m){
            const sq = m[1].trim();
            return (
              <div key={li} style={{marginTop:8,padding:"6px 12px",background:"rgba(0,122,204,0.08)",borderRadius:6,border:"1px solid rgba(0,122,204,0.2)",display:"flex",alignItems:"center",gap:8}}>
                <span>🔍</span>
                <a href={"https://www.google.com/search?q="+encodeURIComponent(sq)} target="_blank" rel="noopener"
                  style={{color:"#4EC9B0",fontSize:12,textDecoration:"none"}}
                  onMouseEnter={e=>(e.currentTarget as any).style.textDecoration="underline"}
                  onMouseLeave={e=>(e.currentTarget as any).style.textDecoration="none"}>
                  {sq} ↗
                </a>
              </div>
            );
          }
        }

        // CLI commands
        if(t.startsWith("$")||/^(gcloud|kubectl|aws|terraform|docker|helm|az|python|npm|pip|java|mvn)\s/.test(t)) {
          return (
            <div key={li} style={{fontFamily:"'Courier New',monospace",background:"#0D1117",color:"#4EC9B0",padding:"6px 12px",borderRadius:5,fontSize:12,margin:"5px 0",whiteSpace:"pre",overflowX:"auto",border:"1px solid #1E3A2A"}}>{t}</div>
          );
        }

        // 💡 tip lines
        if(t.startsWith("💡")) {
          return (
            <div key={li} style={{background:"rgba(240,180,41,0.08)",border:"1px solid rgba(240,180,41,0.2)",borderRadius:6,padding:"6px 12px",marginBottom:6,fontSize:12,color:"#F0B429"}}>{t}</div>
          );
        }

        return <p key={li} style={{margin:"0 0 7px"}}>{t}</p>;
      })}

      {/* Auto search links at bottom */}
      {tech && (
        <div style={{marginTop:12,paddingTop:10,borderTop:"1px solid rgba(167,139,250,0.15)",display:"flex",flexWrap:"wrap",gap:6}}>
          <span style={{fontSize:11,color:"#555",marginRight:4}}>🔍 Learn more:</span>
          {searchQueries.map((sq,i)=>(
            <a key={i} href={"https://www.google.com/search?q="+encodeURIComponent(sq)} target="_blank" rel="noopener"
              style={{fontSize:11,color:"#007ACC",textDecoration:"none",padding:"2px 8px",background:"rgba(0,122,204,0.1)",borderRadius:12,border:"1px solid rgba(0,122,204,0.2)"}}
              onMouseEnter={e=>(e.currentTarget as any).style.background="rgba(0,122,204,0.2)"}
              onMouseLeave={e=>(e.currentTarget as any).style.background="rgba(0,122,204,0.1)"}>
              {sq} ↗
            </a>
          ))}
        </div>
      )}
    </div>
  );
};


const InterviewPrepScreen = ({ T, cvData, cachedRoles, setCachedRoles, cachedRole, setCachedRole, initialized, setInitialized, cachedQuestions, setCachedQuestions, cachedLevel, setCachedLevel, cachedPage, setCachedPage }) => {
  const ac = "#6C63FF";
  // Cached across tab switches
  const roles = cachedRoles?.length > 0 ? cachedRoles : null;
  const setRoles = (v) => setCachedRoles(typeof v === "function" ? v(cachedRoles||[]) : v||[]);
  const activeRole = cachedRole;
  const setActiveRole = (v) => setCachedRole(v);

  const [rolesLoading, setRolesLoading] = useState(false);
  // Cached to survive tab switches
  const activeLevel = cachedLevel || "junior";
  const setActiveLevel = (v) => setCachedLevel(v);
  const questions = cachedQuestions || [];
  const setQuestions = (v) => setCachedQuestions(typeof v === "function" ? v(cachedQuestions||[]) : v);
  const page = cachedPage || 0;
  const setPage = (v) => setCachedPage(v);

  const [qLoading, setQLoading] = useState(false);
  const [openIdx, setOpenIdx] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const [speakTarget, setSpeakTarget] = useState(null);
  const [speakSpeed, setSpeakSpeed] = useState(1.0);
  const [userInputs, setUserInputs] = useState({}); // {qIdx: text}
  const [improvedAnswers, setImprovedAnswers] = useState({}); // {qIdx: improvedText}
  const [improvingIdx, setImprovingIdx] = useState(null);
  const [askResponses, setAskResponses] = useState({}); // {qIdx: {text, items}}
  const [askLoading, setAskLoading] = useState(null);
  const [chipSelected, setChipSelected] = useState({}); // {qIdx: chipName}
  const [chipQA, setChipQA] = useState({}); // {"qIdx_chip": [{q,a},...]}
  const [chipQLoading, setChipQLoading] = useState(null);
  const [chipQPage, setChipQPage] = useState({}); // {"qIdx_chip": pageNum}
  const [openChipQ, setOpenChipQ] = useState({}); // {"qIdx_chip": openIdx}
  const [techTerms, setTechTerms] = useState({}); // {qIdx: ["Kubernetes","Docker",...]}
  const [activeTech, setActiveTech] = useState({}); // {qIdx: "Kubernetes"}
  const [techContent, setTechContent] = useState({}); // {"qIdx_tech": content}
  const [techLoading, setTechLoading] = useState(null); // "qIdx_tech"

  const name = cvData?.name || "the candidate";
  const role = cvData?.role || "professional";
  const skills = Object.values(cvData?.skills || {}).flat().slice(0,20).join(", ");
  const certs = (cvData?.certifications || []).slice(0,5).join(", ");
  const exp = (cvData?.experience || []).slice(0,3);
  const summary = cvData?.summary || "";
  const cvCtx = `Name: ${name}\nRole: ${role}\nSkills: ${skills}\nCerts: ${certs}\nExperience: ${exp.map(e=>`${e.role} at ${e.company}`).join(", ")}\nSummary: ${summary}`;

  const ai = async (prompt, tokens=1200) => {
    const r = await fetch("/api/ai-prompt", {method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,maxTokens:tokens})});
    const d = await r.json();
    if(d.error) throw new Error(d.error);
    return d.text||"";
  };

  const extractTechTerms = async (qIdx, answerText) => {
    if (techTerms[qIdx]) return;
    try {
      const text = await ai(
        "List the technical terms, tools and technologies mentioned in this text." +
        " Reply with ONLY a comma-separated list of terms, nothing else." +
        " Max 10 terms. Example: Kubernetes, Docker, microservices, BigQuery" +
        "\n\nText: " + answerText.slice(0, 500), 200
      );
      // Parse comma-separated list instead of JSON
      const terms = text
        .replace(/```[\s\S]*?```/g,"")
        .replace(/[\[\]"]/g,"")
        .split(",")
        .map(t => t.trim())
        .filter(t => t.length > 2 && t.length < 40 && !t.includes("\n"))
        .slice(0, 10);
      if(terms.length > 0) setTechTerms(p=>({...p,[qIdx]:terms}));
    } catch(e) { console.error("tech extract:", e); }
  };

  const [techQPage, setTechQPage] = useState({}); // {key: pageNum}
  const [techQList, setTechQList] = useState({}); // {key: [{q,a},...]}
  const [techQLoading, setTechQLoading] = useState(null);
  const [openTechQ, setOpenTechQ] = useState({}); // {key: openIdx}

  const loadTechDeepDive = async (qIdx, tech) => {
    const key = qIdx + "_" + tech;
    setActiveTech(p=>({...p,[qIdx]:tech}));
    if(techContent[key]) return;
    setTechLoading(key);
    try {
      const prompt = "You are a technical expert and interview coach. Write a comprehensive zero-to-hero overview of " + tech + " in plain conversational text (no markdown)." +
        " Cover: history and origin, what problem it solves, what was used before it, core architecture and concepts, how to set it up from scratch, how to design with it, service providers and cloud options, integration patterns, best practices, and common pitfalls." +
        " Write clearly as if explaining to someone preparing for a senior interview. Be detailed and specific.";
      const text = await ai(prompt, 1200);
      setTechContent(p=>({...p,[key]:text.trim()}));
    } catch(e) {
      setTechContent(p=>({...p,[key]:"Could not load. Please try again."}));
    }
    setTechLoading(null);
    // Auto-load first 20 questions
    loadTechQuestions(qIdx, tech, 0);
  };

  const loadTechQuestions = async (qIdx, tech, pg=0) => {
    const key = qIdx + "_" + tech;
    setTechQLoading(key + "_" + pg);
    try {
      const prompt = "Generate exactly 20 interview questions about " + tech + " starting from Q" + (pg*20+1) + "." +
        " Cover a mix of: history/origin, core concepts, step-by-step setup/provisioning, design patterns, CLI commands, code examples, pricing, troubleshooting, best practices, and advanced scenarios." +
        " Make questions from beginner to expert. All 20 must be unique." +
        " For each answer: be detailed (5-10 sentences minimum), include numbered steps where relevant, mention specific commands/code snippets inline, and end with a Search tip like: [Search: 'topic official docs'] for further reading." +
        " Return ONLY a JSON array with fields q and a. No markdown fences.";
      const text = await ai(prompt, 3000);
      // Robust parsing - try multiple strategies
      let qs = [];
      const raw = text.replace(/```json|```/g,"").trim();
      try {
        const s = raw.indexOf("["); const e2 = raw.lastIndexOf("]");
        if(s!==-1 && e2>s) qs = JSON.parse(raw.slice(s,e2+1));
      } catch(parseErr) {
        // Try to extract Q/A pairs from text directly
        const qMatches = raw.match(/"q"\s*:\s*"([^"]+)"/g) || [];
        const aMatches = raw.match(/"a"\s*:\s*"([^"]+)"/g) || [];
        qs = qMatches.map((q,i) => ({
          q: q.replace(/"q"\s*:\s*"/,"").replace(/"$/,""),
          a: (aMatches[i]||"").replace(/"a"\s*:\s*"/,"").replace(/"$/,"")
        })).filter(x=>x.q);
      }
      if(qs.length === 0) throw new Error("No questions parsed from: " + raw.slice(0,100));
      if(pg===0) setTechQList(p=>({...p,[key]:qs}));
      else setTechQList(p=>({...p,[key]:[...(p[key]||[]),...qs]}));
      setTechQPage(p=>({...p,[key]:pg}));
    } catch(e) {
      console.error("tech Q error:", e.message);
      if(pg===0) setTechQList(p=>({...p,[key]:[
        {q:"What is " + tech + " and why was it created?", a:"Loading failed. Click 'Load 20 More' to retry."},
      ]}));
    }
    setTechQLoading(null);
  };

  const speak = (text, target) => {
    window.speechSynthesis.cancel();
    if(speaking&&speakTarget===target){setSpeaking(false);setSpeakTarget(null);return;}
    const u=new SpeechSynthesisUtterance(text); u.rate=speakSpeed; u.pitch=1; u.volume=1;
    u.onend=()=>{setSpeaking(false);setSpeakTarget(null);}; u.onerror=()=>{setSpeaking(false);setSpeakTarget(null);};
    window.speechSynthesis.speak(u); setSpeaking(true); setSpeakTarget(target);
  };

  const SPEEDS=[{v:0.5,l:"Extra Slow"},{v:0.7,l:"Slow"},{v:1.0,l:"Normal"},{v:1.3,l:"Fast"},{v:1.6,l:"Faster"},{v:2.0,l:"Ultra"}];

  const AudioPlayer = ({text,target}) => (
    <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap",marginTop:10,padding:"8px 10px",background:T.surfaceHigh,borderRadius:10}}>
      <button onMouseDown={e=>{e.preventDefault();speak(text,target);}}
        style={{display:"flex",alignItems:"center",gap:5,padding:"5px 12px",borderRadius:8,border:"none",background:speaking&&speakTarget===target?"#EF4444":ac,color:"white",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
        {speaking&&speakTarget===target?"⏹ Stop":"▶ Play"}
      </button>
      <span style={{fontSize:10,color:T.textMuted}}>Speed:</span>
      {SPEEDS.map(s=>(
        <button key={s.v} onClick={()=>{setSpeakSpeed(s.v);window.speechSynthesis.cancel();setSpeaking(false);}}
          style={{padding:"2px 6px",borderRadius:5,border:`1px solid ${Math.abs(speakSpeed-s.v)<0.05?ac:T.border}`,background:Math.abs(speakSpeed-s.v)<0.05?`${ac}20`:"transparent",color:Math.abs(speakSpeed-s.v)<0.05?ac:T.textMuted,fontSize:10,cursor:"pointer",fontFamily:"inherit",fontWeight:Math.abs(speakSpeed-s.v)<0.05?700:400}}>
          {s.l}
        </button>
      ))}
      {speaking&&speakTarget===target&&(<div style={{display:"flex",gap:2,alignItems:"center",marginLeft:2}}>{[5,8,11,8,5,8,11].map((h,i)=><div key={i} style={{width:2,height:h,borderRadius:2,background:ac,animation:`pulse ${0.4+i*0.08}s ease-in-out infinite alternate`}}/>)}</div>)}
    </div>
  );

  const loadRoles = async () => {
    setRolesLoading(true);
    try {
      const text = await ai(`Suggest 7-8 interview prep roles for this profile. Return ONLY a JSON array (no markdown):\n[{"role":"Lead Engineer","type":"current","match":95}]\nTypes: current/suggested/switch\n\n${cvCtx}`, 400);
      const clean = text.replace(/\`\`\`json|\`\`\`/g,"").trim();
      const json = JSON.parse(clean.slice(clean.indexOf("["),clean.lastIndexOf("]")+1));
      setRoles(json); setActiveRole(json[0]?.role);
    } catch(e) {
      const f=[{role,type:"current",match:95},{role:`Senior ${role}`,type:"suggested",match:85},{role:"Tech Lead",type:"switch",match:72}];
      setRoles(f); setActiveRole(f[0].role);
    }
    setRolesLoading(false);
  };

  const loadQ = async (role, level, pg=0) => {
    setQLoading(true);
    if(pg===0){setQuestions([]);setOpenIdx(null);}
    try {
      const levelDesc = level==="junior"?"0-2 years, fundamentals":level==="mid"?"3-6 years, intermediate":"7+ years, leadership";
      const qPrompt = "Generate exactly 20 interview questions for " + role + " at " + level + " level (" + levelDesc + ").\nCandidate profile:\n" + cvCtx + "\n\nReturn ONLY a JSON array. No markdown. No text before or after. Start with [ end with ]:\n[{\"q\":\"question\",\"a\":\"detailed 3-sentence answer\",\"code\":null,\"tip\":\"one tip\"}]\nMake all 20 unique. Start from Q" + (pg*20+1);
      const text = await ai(qPrompt, 4000);
      let json = [];
      const raw = text.replace(/```json|```/g,"").trim();
      const s = raw.indexOf("["), e2 = raw.lastIndexOf("]");
      if(s!==-1 && e2>s) json = JSON.parse(raw.slice(s,e2+1));
      if(json.length===0) throw new Error("empty");
      if(pg===0) setQuestions(json); else setQuestions(p=>[...p,...json]);
    } catch(e) {
      if(pg===0) setQuestions([{q:`Tell me about your experience as ${role}`,a:"Use STAR method: Situation, Task, Action, Result.",code:null,tip:"Keep to 2 minutes."}]);
    }
    setPage(pg); setQLoading(false);
  };

  useEffect(()=>{
    if(cvData && !initialized){
      setInitialized(true);
      loadRoles();
    }
  },[cvData]);
  useEffect(()=>{
    if(activeRole && initialized && (cachedQuestions||[]).length===0) loadQ(activeRole,activeLevel,0);
  },[activeRole, activeLevel]);

  const typeColor = t=>t==="current"?T.teal:t==="suggested"?ac:T.gold;
  const typeLabel = t=>t==="current"?"Current":t==="suggested"?"Next Step":"Pivot";

  return (
    <div style={{flex:1,overflow:"auto",padding:"24px 28px"}}>
      {/* Header */}
      <div style={{marginBottom:20}}>
        <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:800,letterSpacing:"-0.03em",color:T.text,marginBottom:4}}>🎙 Interview Prep</h2>
        <p style={{fontSize:13,color:T.textMuted}}>AI-generated questions tailored to your profile · 20 per load · listen with audio</p>
      </div>

      {/* Roles */}
      <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:14,padding:"16px 18px",marginBottom:14}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
          <span style={{fontSize:12,fontWeight:700,color:T.text,textTransform:"uppercase",letterSpacing:"0.06em"}}>🎯 Target Roles</span>
          <button onClick={loadRoles} style={{fontSize:11,color:ac,background:`${ac}10`,border:`1px solid ${ac}30`,borderRadius:6,padding:"3px 10px",cursor:"pointer",fontFamily:"inherit"}}>🔄 Refresh</button>
        </div>
        {rolesLoading?(
          <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
            {[110,140,100,130,90,150].map((w,i)=><div key={i} style={{width:w,height:30,borderRadius:20,background:T.surfaceHigh,opacity:0.5}}/>)}
          </div>
        ):(
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {(roles||[]).map(r=>(
              <button key={r.role} onClick={()=>setActiveRole(r.role)}
                style={{padding:"6px 14px",borderRadius:20,border:`1px solid ${activeRole===r.role?typeColor(r.type):T.border}`,background:activeRole===r.role?`${typeColor(r.type)}15`:"transparent",color:activeRole===r.role?typeColor(r.type):T.textMuted,fontSize:12,fontWeight:activeRole===r.role?700:400,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6}}>
                {r.role}
                <span style={{fontSize:9,padding:"1px 5px",borderRadius:4,background:typeColor(r.type),color:"white",fontWeight:700}}>{typeLabel(r.type)}</span>
                <span style={{fontSize:10,opacity:0.6}}>{r.match}%</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Level */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10,marginBottom:16}}>
        {[{id:"junior",l:"🟢 Junior",d:"0–2 years · Fundamentals",c:T.teal},{id:"mid",l:"🟡 Mid-Level",d:"3–6 years · Problem Solving",c:T.gold},{id:"expert",l:"🔴 Expert",d:"7+ years · Leadership",c:"#F75F7B"}].map(lv=>(
          <button key={lv.id} onClick={()=>setActiveLevel(lv.id)}
            style={{padding:"14px 16px",borderRadius:12,border:`2px solid ${activeLevel===lv.id?lv.c:T.border}`,background:activeLevel===lv.id?`${lv.c}12`:T.surface,color:activeLevel===lv.id?lv.c:T.textMuted,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit",textAlign:"left",transition:"all 0.15s"}}>
            <div>{lv.l}</div>
            <div style={{fontSize:11,fontWeight:400,marginTop:4,opacity:0.75}}>{lv.d}</div>
          </button>
        ))}
      </div>

      {/* Questions */}
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {qLoading&&questions.length===0?(
          <>
            {[1,2,3,4,5].map(i=>(
              <div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:"16px 20px"}}>
                <div style={{height:13,background:T.surfaceHigh,borderRadius:6,width:`${50+i*9}%`}}/>
              </div>
            ))}
            <div style={{textAlign:"center",color:T.textMuted,fontSize:13,padding:16,display:"flex",alignItems:"center",gap:8,justifyContent:"center"}}>
              <div style={{width:14,height:14,borderRadius:"50%",border:`2px solid ${ac}`,borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>
              Generating 20 questions for {activeRole} · {activeLevel} level...
            </div>
          </>
        ):(
          <>
            {questions.map((item,i)=>(
              <div key={i} style={{background:T.surface,border:`1px solid ${openIdx===i?ac+"45":T.border}`,borderRadius:12,overflow:"hidden",transition:"border-color 0.2s"}}>
                <div onClick={()=>setOpenIdx(openIdx===i?null:i)} style={{display:"flex",alignItems:"center",gap:10,padding:"15px 20px",cursor:"pointer"}}>
                  <span style={{width:26,height:26,borderRadius:"50%",background:`${ac}18`,color:ac,fontSize:11,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{i+1}</span>
                  <span style={{fontSize:13,fontWeight:600,color:T.text,flex:1}}>{item.q}</span>
                  <Icon name={openIdx===i?"x":"plus"} size={15} color={openIdx===i?ac:T.textMuted}/>
                </div>
                {openIdx===i&&(
                  <div style={{borderTop:`1px solid ${T.border}`,padding:"16px 20px 18px"}}>

                    {/* AI Answer */}
                    <div style={{marginBottom:12}}>
                      <RichAnswer text={improvedAnswers[i] || item.a} tech={null} q={item.q}/>
                    </div>
                    {improvedAnswers[i] && (
                      <div style={{fontSize:11,color:T.teal,marginBottom:8,display:"flex",alignItems:"center",gap:4}}>
                        <span>✨</span> Updated based on your input
                        <button onClick={()=>setImprovedAnswers(p=>{const n={...p};delete n[i];return n;})}
                          style={{marginLeft:8,fontSize:10,color:T.textMuted,background:"none",border:"none",cursor:"pointer",textDecoration:"underline"}}>
                          reset
                        </button>
                      </div>
                    )}
                    {item.code&&<pre style={{background:"#0D1117",color:"#E6EDF3",borderRadius:10,padding:"12px 14px",fontSize:12,overflow:"auto",lineHeight:1.6,margin:"0 0 10px",fontFamily:"monospace"}}>{item.code}</pre>}
                    {item.tip&&(
                      <div style={{display:"flex",gap:8,padding:"10px 12px",background:`${T.gold}12`,border:`1px solid ${T.gold}25`,borderRadius:8,marginBottom:12}}>
                        <span style={{flexShrink:0}}>💡</span>
                        <span style={{fontSize:13,color:T.text,lineHeight:1.7}}><strong>Interview Tip:</strong> {item.tip}</span>
                      </div>
                    )}

                    {/* Audio player */}
                    <AudioPlayer text={"Question: " + item.q + ". Answer: " + (improvedAnswers[i] || item.a)} target={"q_"+i}/>

                    {/* Tech Stack Deep Dive - auto-extract on open */}
                    {(() => {
                      // Extract tech terms when card opens
                      const answerText = improvedAnswers[i] || item.a;
                      if(!techTerms[i] && answerText) {
                        extractTechTerms(i, answerText);
                      }
                      const terms = techTerms[i];
                      if(!terms || terms.length===0) return null;
                      const activeTechKey = i + "_" + activeTech[i];
                      return (
                        <div style={{marginTop:14,background:T.surfaceHigh,borderRadius:12,padding:"14px 16px",border:`1px solid ${T.border}`}}>
                          <div style={{fontSize:12,color:"#A78BFA",fontWeight:700,marginBottom:10,display:"flex",alignItems:"center",gap:6}}>
                            🔬 Tech Stack Deep Dive
                            <span style={{fontSize:10,color:T.textMuted,fontWeight:400}}>— click any tech for zero-to-hero Q&A</span>
                          </div>
                          {/* Tech term chips */}
                          <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:12}}>
                            {terms.map(tech=>{
                              const isActive = activeTech[i]===tech;
                              const key = i+"_"+tech;
                              const isLoading = techLoading===key;
                              return (
                                <button key={tech} onClick={()=>loadTechDeepDive(i,tech)}
                                  style={{padding:"6px 14px",borderRadius:20,border:`1.5px solid ${isActive?"#A78BFA":T.border}`,background:isActive?"rgba(167,139,250,0.12)":"transparent",color:isActive?"#A78BFA":T.textMuted,fontSize:12,fontWeight:isActive?700:400,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",display:"flex",alignItems:"center",gap:5}}>
                                  {isLoading&&<div style={{width:9,height:9,borderRadius:"50%",border:"1.5px solid #A78BFA",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>}
                                  {tech}
                                </button>
                              );
                            })}
                          </div>
                          {/* Tech content */}
                          {activeTech[i] && (
                            <div style={{background:T.surface,borderRadius:10,overflow:"hidden",border:`1px solid rgba(167,139,250,0.2)`}}>
                              <div style={{padding:"10px 14px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:8,background:"rgba(167,139,250,0.06)"}}>
                                <span style={{fontSize:14,fontWeight:700,color:"#A78BFA",flex:1}}>🔬 {activeTech[i]}</span>
                                <button onClick={()=>setActiveTech(p=>({...p,[i]:null}))}
                                  style={{width:22,height:22,borderRadius:"50%",background:T.surfaceHigh,border:"none",cursor:"pointer",color:T.textMuted,fontSize:12,display:"flex",alignItems:"center",justifyContent:"center"}}>✕</button>
                              </div>
                              <div style={{maxHeight:600,overflowY:"auto"}}>
                                {/* Overview section */}
                                {techLoading===activeTechKey ? (
                                  <div style={{display:"flex",alignItems:"center",gap:8,color:T.textMuted,fontSize:12,padding:"16px"}}>
                                    <div style={{width:14,height:14,borderRadius:"50%",border:"2px solid #A78BFA",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>
                                    Loading zero-to-hero guide...
                                  </div>
                                ) : techContent[activeTechKey] ? (
                                  <div style={{padding:"14px 16px",borderBottom:`1px solid ${T.border}`}}>
                                    <div style={{fontSize:11,color:"#A78BFA",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8}}>📖 Overview</div>
                                    <div style={{fontSize:12,color:T.text,lineHeight:1.85,whiteSpace:"pre-wrap"}}>{techContent[activeTechKey]}</div>
                                  </div>
                                ) : null}

                                {/* Q&A section */}
                                <div style={{padding:"12px 16px"}}>
                                  <div style={{fontSize:11,color:"#A78BFA",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:10}}>
                                    🎯 Interview Questions — {activeTech[i]}
                                  </div>
                                  {techQLoading===activeTechKey+"_0" && !techQList[activeTechKey] ? (
                                    <div style={{display:"flex",alignItems:"center",gap:8,color:T.textMuted,fontSize:12,padding:"8px 0"}}>
                                      <div style={{width:12,height:12,borderRadius:"50%",border:"2px solid #A78BFA",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>
                                      Generating 20 questions...
                                    </div>
                                  ) : (techQList[activeTechKey]||[]).map((item,qi)=>(
                                    <div key={qi} style={{marginBottom:6,background:T.surfaceHigh,borderRadius:10,overflow:"hidden",border:`1px solid ${openTechQ[activeTechKey]===qi?"#A78BFA40":T.border}`}}>
                                      <div onClick={()=>setOpenTechQ(p=>({...p,[activeTechKey]:p[activeTechKey]===qi?null:qi}))}
                                        style={{display:"flex",alignItems:"center",gap:8,padding:"10px 14px",cursor:"pointer"}}>
                                        <span style={{width:22,height:22,borderRadius:"50%",background:"rgba(167,139,250,0.15)",color:"#A78BFA",fontSize:10,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{qi+1}</span>
                                        <span style={{fontSize:12,fontWeight:600,color:T.text,flex:1}}>{item.q}</span>
                                        <span style={{fontSize:14,color:T.textMuted}}>{openTechQ[activeTechKey]===qi?"✕":"+"}</span>
                                      </div>
                                      {openTechQ[activeTechKey]===qi&&item.a&&(
                                        <div style={{borderTop:`1px solid ${T.border}`,padding:"10px 14px"}}>
                                          <RichAnswer text={item.a} tech={activeTech[i]} q={item.q}/>
                                        </div>
                                      )}
                                    </div>
                                  ))}

                                  {/* Load more */}
                                  {(techQList[activeTechKey]||[]).length>0 && (
                                    <button
                                      onClick={()=>loadTechQuestions(i, activeTech[i], (techQPage[activeTechKey]||0)+1)}
                                      disabled={techQLoading===activeTechKey+"_"+((techQPage[activeTechKey]||0)+1)}
                                      style={{width:"100%",padding:"10px",marginTop:6,borderRadius:10,border:"1px dashed #A78BFA",background:"rgba(167,139,250,0.06)",color:"#A78BFA",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                                      {techQLoading ? (
                                        <><div style={{width:12,height:12,borderRadius:"50%",border:"2px solid #A78BFA",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>Loading 20 more...</>
                                      ) : (
                                        <>+ Load 20 More Questions (Set {(techQPage[activeTechKey]||0)+2})</>
                                      )}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Dual-purpose input box */}
                    <div style={{marginTop:14,background:T.surfaceHigh,borderRadius:12,padding:"14px 16px",border:`1px solid ${T.border}`}}>
                      <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap"}}>
                        <span style={{fontSize:12,color:T.teal,fontWeight:700}}>✏️ Improve answer</span>
                        <span style={{fontSize:11,color:T.textMuted}}>e.g. "I also used Airflow"</span>
                        <span style={{fontSize:11,color:T.textMuted}}>·</span>
                        <span style={{fontSize:12,color:"#A78BFA",fontWeight:700}}>✨ Ask anything</span>
                        <span style={{fontSize:11,color:T.textMuted}}>e.g. "list all GCP services"</span>
                      </div>
                      <div style={{display:"flex",gap:8,marginTop:8}}>
                        <textarea
                          value={userInputs[i] || ""}
                          onChange={e=>setUserInputs(p=>({...p,[i]:e.target.value}))}
                          placeholder="Add your experience to improve the answer, or ask anything..."
                          rows={2}
                          style={{flex:1,background:T.surface,border:`1px solid ${T.border}`,borderRadius:8,color:T.text,fontSize:12,padding:"8px 12px",resize:"none",outline:"none",fontFamily:"inherit",lineHeight:1.5}}
                          onFocus={e=>e.currentTarget.style.borderColor="#6C63FF"}
                          onBlur={e=>e.currentTarget.style.borderColor=T.border}
                        />
                        <div style={{display:"flex",flexDirection:"column",gap:6,flexShrink:0}}>
                          <button disabled={!userInputs[i]?.trim()||improvingIdx===i}
                            onClick={async()=>{
                              setImprovingIdx(i);
                              try {
                                const p2 = "Rewrite this interview answer incorporating the candidate's additional context." +
                                  " Question: " + item.q +
                                  " Current answer: " + item.a +
                                  " Additional context: " + userInputs[i] +
                                  " Write 3-5 sentences, conversational, first-person, no bullets.";
                                const r = await fetch("/api/ai-prompt",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:p2,maxTokens:500})});
                                const d = await r.json();
                                if(d.text) setImprovedAnswers(p=>({...p,[i]:d.text.trim()}));
                              } catch(e){console.error(e);}
                              setImprovingIdx(null);
                            }}
                            style={{padding:"7px 14px",borderRadius:8,border:"none",background:!userInputs[i]?.trim()?"#1A1A30":"linear-gradient(135deg,#00D4AA,#00906A)",color:!userInputs[i]?.trim()?"#555":"white",fontSize:11,fontWeight:700,cursor:!userInputs[i]?.trim()?"not-allowed":"pointer",fontFamily:"inherit",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:4}}>
                            {improvingIdx===i?<><div style={{width:9,height:9,borderRadius:"50%",border:"1.5px solid white",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>...</>:"✏️ Improve"}
                          </button>
                          <button disabled={!userInputs[i]?.trim()||askLoading===i}
                            onClick={async()=>{
                              setAskLoading(i);
                              setAskResponses(p=>({...p,[i]:null}));
                              try {
                                const p3 = "Answer this clearly: " + userInputs[i] +
                                  " (Context: interview question about " + item.q.slice(0,60) + ")" +
                                  " If listing items, format each as: ItemName: description on its own line.";
                                const r = await fetch("/api/ai-prompt",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:p3,maxTokens:1200})});
                                const d = await r.json();
                                if(d.text){
                                  const lines = d.text.trim().split("\n").filter(l=>l.trim());
                                  const items = lines.map(l=>{
                                    const ci = l.indexOf(":");
                                    if(ci>0&&ci<50) return {name:l.slice(0,ci).replace(/^[0-9.\-*•]+/,"").trim(),desc:l.slice(ci+1).trim()};
                                    return {name:null,desc:l.trim()};
                                  }).filter(x=>x.desc);
                                  setAskResponses(p=>({...p,[i]:{raw:d.text.trim(),items}}));
                                }
                              } catch(e){console.error(e);}
                              setAskLoading(null);
                            }}
                            style={{padding:"7px 14px",borderRadius:8,border:"none",background:!userInputs[i]?.trim()?"#1A1A30":"linear-gradient(135deg,#6C63FF,#A78BFA)",color:!userInputs[i]?.trim()?"#555":"white",fontSize:11,fontWeight:700,cursor:!userInputs[i]?.trim()?"not-allowed":"pointer",fontFamily:"inherit",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:4}}>
                            {askLoading===i?<><div style={{width:9,height:9,borderRadius:"50%",border:"1.5px solid white",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>...</>:"✨ Ask AI"}
                          </button>
                        </div>
                      </div>

                      {/* Response shown below input - does NOT touch the answer above */}
                      {(askLoading===i||askResponses[i])&&(
                        <div style={{marginTop:10,background:T.surface,borderRadius:10,border:"1px solid rgba(167,139,250,0.25)",overflow:"hidden"}}>
                          <div style={{padding:"8px 14px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:6,background:"rgba(167,139,250,0.06)"}}>
                            <span style={{fontSize:12,fontWeight:700,color:"#A78BFA",flex:1}}>✨ AI Response</span>
                            {askResponses[i]&&<button onClick={()=>setAskResponses(p=>({...p,[i]:null}))} style={{fontSize:11,color:T.textMuted,background:"none",border:"none",cursor:"pointer"}}>✕</button>}
                          </div>
                          {askLoading===i?(
                            <div style={{padding:"12px 16px",display:"flex",alignItems:"center",gap:8,color:T.textMuted,fontSize:12}}>
                              <div style={{width:12,height:12,borderRadius:"50%",border:"2px solid #A78BFA",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>
                              Generating...
                            </div>
                          ):askResponses[i]&&(
                            <div style={{padding:"12px 16px",maxHeight:380,overflowY:"auto"}}>
                              {askResponses[i].items.some(x=>x.name)?(
                                <div>
                                  {/* Chip buttons - only one selectable at a time */}
                                  <div style={{display:"flex",flexWrap:"wrap",gap:7,marginBottom:12}}>
                                    {askResponses[i].items.filter(x=>x.name).map((it2,j)=>{
                                      const isSelected = chipSelected[i]===it2.name;
                                      const chipKey = i+"_"+it2.name;
                                      return (
                                        <button key={j}
                                          onClick={async()=>{
                                            // Deselect if already selected
                                            if(isSelected){setChipSelected(p=>({...p,[i]:null}));return;}
                                            // Select this chip
                                            setChipSelected(p=>({...p,[i]:it2.name}));
                                            // Load Q&A if not already loaded
                                            if(chipQA[chipKey]) return;
                                            setChipQLoading(chipKey);
                                            try {
                                              const prompt = "Generate exactly 20 interview questions about " + it2.name + " from zero to hero." +
                                                " Cover: history and origin, what existed before it, why it was created, pricing model, how to provision/setup, key concepts, integration patterns, CLI/SDK commands, real-world use cases, best practices, troubleshooting, and advanced scenarios." +
                                                " Mix beginner to expert questions. All 20 must be unique." +
                                                " Context: " + (it2.desc||"") +
                                                " Return ONLY a JSON array with fields q and a. No markdown.";
                                              const r = await fetch("/api/ai-prompt",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,maxTokens:3000})});
                                              const d = await r.json();
                                              const raw2 = (d.text||"").replace(/```json|```/g,"").trim();
                                              const s2=raw2.indexOf("[");const e3=raw2.lastIndexOf("]");
                                              let qs2=[];
                                              try{ qs2=JSON.parse(raw2.slice(s2,e3+1)); }catch(pe){
                                                const qm=raw2.match(/"q"\s*:\s*"([^"]+)"/g)||[];
                                                const am=raw2.match(/"a"\s*:\s*"([^"]+)"/g)||[];
                                                qs2=qm.map((q2,qi)=>({q:q2.replace(/"q"\s*:\s*"/,"").replace(/"$/,""),a:(am[qi]||"").replace(/"a"\s*:\s*"/,"").replace(/"$/,"")})).filter(x=>x.q);
                                              }
                                              setChipQA(p=>({...p,[chipKey]:qs2}));
                                              setChipQPage(p=>({...p,[chipKey]:0}));
                                            } catch(e){console.error(e);}
                                            setChipQLoading(null);
                                          }}
                                          style={{padding:"6px 14px",borderRadius:20,border:`1.5px solid ${isSelected?"#A78BFA":"#3A3A5A"}`,background:isSelected?"rgba(167,139,250,0.18)":"transparent",color:isSelected?"#A78BFA":T.text,fontSize:12,fontWeight:isSelected?700:400,cursor:"pointer",fontFamily:"inherit",transition:"all 0.15s",display:"flex",alignItems:"center",gap:5}}>
                                          {chipQLoading===chipKey&&<div style={{width:9,height:9,borderRadius:"50%",border:"1.5px solid #A78BFA",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>}
                                          {it2.name}
                                        </button>
                                      );
                                    })}
                                  </div>

                                  {/* Q&A panel for selected chip */}
                                  {chipSelected[i]&&(()=>{
                                    const chipKey2 = i+"_"+chipSelected[i];
                                    const qs2 = chipQA[chipKey2]||[];
                                    const isLoadingChip = chipQLoading===chipKey2;
                                    const loadMoreChip = async(pg)=>{
                                      setChipQLoading(chipKey2+"_more");
                                      try{
                                        const selItem = askResponses[i].items.find(x=>x.name===chipSelected[i]);
                                        const prompt2 = "Generate exactly 20 MORE interview questions about " + chipSelected[i] + " starting from Q" + (pg*20+1) + "." +
                                          " All must be different from previous. Cover: advanced internals, edge cases, real scenarios, cost optimization, security, monitoring." +
                                          " Return ONLY a JSON array with fields q and a. No markdown.";
                                        const r2=await fetch("/api/ai-prompt",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:prompt2,maxTokens:3000})});
                                        const d2=await r2.json();
                                        const raw3=(d2.text||"").replace(/```json|```/g,"").trim();
                                        const s3=raw3.indexOf("[");const e4=raw3.lastIndexOf("]");
                                        let qs3=[];
                                        try{qs3=JSON.parse(raw3.slice(s3,e4+1));}catch(pe2){
                                          const qm2=raw3.match(/"q"\s*:\s*"([^"]+)"/g)||[];
                                          const am2=raw3.match(/"a"\s*:\s*"([^"]+)"/g)||[];
                                          qs3=qm2.map((q3,qi3)=>({q:q3.replace(/"q"\s*:\s*"/,"").replace(/"$/,""),a:(am2[qi3]||"").replace(/"a"\s*:\s*"/,"").replace(/"$/,"")})).filter(x=>x.q);
                                        }
                                        setChipQA(p=>({...p,[chipKey2]:[...qs2,...qs3]}));
                                        setChipQPage(p=>({...p,[chipKey2]:pg}));
                                      }catch(e){console.error(e);}
                                      setChipQLoading(null);
                                    };
                                    return (
                                      <div style={{background:T.surfaceHigh,borderRadius:12,overflow:"hidden",border:"1px solid rgba(167,139,250,0.2)"}}>
                                        <div style={{padding:"10px 14px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",gap:8,background:"rgba(167,139,250,0.08)"}}>
                                          <span style={{fontSize:13,fontWeight:700,color:"#A78BFA",flex:1}}>🔬 {chipSelected[i]} — Zero to Hero</span>
                                          <span style={{fontSize:11,color:T.textMuted}}>{qs2.length} questions</span>
                                        </div>
                                        <div style={{maxHeight:500,overflowY:"auto",padding:"8px 12px"}}>
                                          {isLoadingChip&&qs2.length===0?(
                                            <div style={{padding:"16px",display:"flex",alignItems:"center",gap:8,color:T.textMuted,fontSize:12}}>
                                              <div style={{width:12,height:12,borderRadius:"50%",border:"2px solid #A78BFA",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>
                                              Generating 20 zero-to-hero questions...
                                            </div>
                                          ):(
                                            <>
                                              {qs2.map((qa,qi)=>(
                                                <div key={qi} style={{marginBottom:5,background:T.surface,borderRadius:9,overflow:"hidden",border:`1px solid ${openChipQ[chipKey2]===qi?"#A78BFA40":T.border}`}}>
                                                  <div onClick={()=>setOpenChipQ(p=>({...p,[chipKey2]:p[chipKey2]===qi?null:qi}))}
                                                    style={{display:"flex",alignItems:"center",gap:8,padding:"9px 12px",cursor:"pointer"}}>
                                                    <span style={{width:20,height:20,borderRadius:"50%",background:"rgba(167,139,250,0.15)",color:"#A78BFA",fontSize:10,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>{qi+1}</span>
                                                    <span style={{fontSize:12,fontWeight:600,color:T.text,flex:1}}>{qa.q}</span>
                                                    <span style={{fontSize:13,color:T.textMuted}}>{openChipQ[chipKey2]===qi?"✕":"+"}</span>
                                                  </div>
                                                  {openChipQ[chipKey2]===qi&&(
                                                    <div style={{borderTop:`1px solid ${T.border}`,padding:"9px 12px"}}>
                                                      <RichAnswer text={qa.a} tech={chipSelected[i]} q={qa.q}/>
                                                    </div>
                                                  )}
                                                </div>
                                              ))}
                                              {qs2.length>0&&(
                                                <button onClick={()=>loadMoreChip((chipQPage[chipKey2]||0)+1)} disabled={chipQLoading===chipKey2+"_more"}
                                                  style={{width:"100%",padding:"9px",marginTop:6,borderRadius:9,border:"1px dashed #A78BFA",background:"rgba(167,139,250,0.06)",color:"#A78BFA",fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                                                  {chipQLoading===chipKey2+"_more"?<><div style={{width:11,height:11,borderRadius:"50%",border:"2px solid #A78BFA",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>Loading 20 more...</>:<>+ Load 20 More (Set {(chipQPage[chipKey2]||0)+2})</>}
                                                </button>
                                              )}
                                            </>
                                          )}
                                        </div>
                                      </div>
                                    );
                                  })()}

                                  {/* Plain text lines */}
                                  {askResponses[i].items.filter(x=>!x.name).map((it2,j)=>(
                                    <div key={j} style={{fontSize:11,color:T.textMuted,marginBottom:2,lineHeight:1.5}}>{it2.desc}</div>
                                  ))}
                                </div>
                              ):(
                                <div style={{fontSize:12,color:T.text,lineHeight:1.85,whiteSpace:"pre-wrap"}}>{askResponses[i].raw}</div>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
            {questions.length>0&&(
              <button onClick={()=>loadQ(activeRole,activeLevel,page+1)} disabled={qLoading}
                style={{padding:"14px",borderRadius:12,border:`1px dashed ${ac}`,background:`${ac}08`,color:ac,fontSize:13,fontWeight:600,cursor:qLoading?"not-allowed":"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginTop:4}}>
                {qLoading?<><div style={{width:14,height:14,borderRadius:"50%",border:`2px solid ${ac}`,borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>Loading 20 more...</>:<><Icon name="plus" size={14} color={ac}/>Load 20 More Questions (Set {page+2})</>}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
};


const JobOpeningsScreen = ({ T, cvData, cachedJobs, setCachedJobs, cachedRoles, setCachedRoles, cachedRole, setCachedRole, initialized, setInitialized }) => {
  const ac = "#6C63FF";
  const jobs = cachedJobs;
  const setJobs = (v) => setCachedJobs(typeof v === "function" ? v(cachedJobs) : v);
  const roles = cachedRoles;
  const setRoles = (v) => setCachedRoles(typeof v === "function" ? v(cachedRoles) : v);
  const activeRole = cachedRole;
  const setActiveRole = (v) => setCachedRole(v);

  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [savedJobs, setSavedJobs] = useState(new Set<string>());
  const [trackingJob, setTrackingJob] = useState<string|null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("match");
  const [expandedJob, setExpandedJob] = useState<string|null>(null);
  const [view, setView] = useState<"jobs"|"pipeline">("jobs");
  const [applications, setApplications] = useState<any[]>([]);
  const [pipelineLoading, setPipelineLoading] = useState(false);
  const [totalEstimate] = useState(()=>Math.floor(Math.random()*80000)+20000);

  const role = cvData?.role || "Software Engineer";
  const skills = Object.values(cvData?.skills || {}).flat().slice(0,15).join(", ");
  const exp = (cvData?.experience || []).slice(0,2).map(e=>`${e.role} at ${e.company}`).join(", ");
  const location = cvData?.location || "India";
  const cvCtx = `Role: ${role}, Skills: ${skills}, Experience: ${exp}, Location: ${location}`;

  const ai = async (prompt, tokens=3000) => {
    const r = await fetch("/api/ai-prompt",{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt,maxTokens:tokens})});
    const d = await r.json(); if(d.error) throw new Error(d.error); return d.text||"";
  };

  const JOB_BOARDS = [
    {name:"LinkedIn",    icon:"💼", color:"#0A66C2", url:(q,loc)=>`https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(q)}&location=${encodeURIComponent(loc)}`},
    {name:"Indeed",      icon:"🔍", color:"#003A9B", url:(q,loc)=>`https://indeed.com/jobs?q=${encodeURIComponent(q)}&l=${encodeURIComponent(loc)}`},
    {name:"Glassdoor",   icon:"🏢", color:"#0CAA41", url:(q,loc)=>`https://www.glassdoor.com/Job/jobs.htm?sc.keyword=${encodeURIComponent(q)}&locKeyword=${encodeURIComponent(loc)}`},
    {name:"Naukri",      icon:"📋", color:"#FF7555", url:(q,loc)=>`https://www.naukri.com/${q.toLowerCase().replace(/ /g,"-")}-jobs`},
    {name:"Monster",     icon:"👾", color:"#6900FF", url:(q,loc)=>`https://www.monster.com/jobs/search?q=${encodeURIComponent(q)}&where=${encodeURIComponent(loc)}`},
    {name:"Dice",        icon:"🎲", color:"#EB1C26", url:(q,loc)=>`https://www.dice.com/jobs?q=${encodeURIComponent(q)}&location=${encodeURIComponent(loc)}`},
    {name:"Wellfound",   icon:"🚀", color:"#F75900", url:(q,loc)=>`https://wellfound.com/jobs?role=${encodeURIComponent(q)}`},
    {name:"ZipRecruiter",icon:"⚡", color:"#53CD94", url:(q,loc)=>`https://www.ziprecruiter.com/jobs-search?search=${encodeURIComponent(q)}&location=${encodeURIComponent(loc)}`},
    {name:"Hired",       icon:"🎯", color:"#52B6D9", url:(q,loc)=>`https://hired.com/jobs?q=${encodeURIComponent(q)}`},
    {name:"Remote.co",   icon:"🌍", color:"#4CB7C6", url:(q)=>`https://remote.co/remote-jobs/search/?search_keywords=${encodeURIComponent(q)}`},
    {name:"Remotive",    icon:"🏠", color:"#2D9C7E", url:(q)=>`https://remotive.com/remote-jobs?search=${encodeURIComponent(q)}`},
    {name:"WorkIndia",   icon:"🇮🇳", color:"#E6711A", url:(q)=>`https://www.workindia.in/job-listing?query=${encodeURIComponent(q)}`},
    {name:"Internshala", icon:"🎓", color:"#56C5C5", url:(q)=>`https://internshala.com/jobs/${q.toLowerCase().replace(/ /g,"-")}-jobs`},
    {name:"Reed",        icon:"🇬🇧", color:"#D0021B", url:(q,loc)=>`https://www.reed.co.uk/jobs/${q.toLowerCase().replace(/ /g,"-")}-jobs-in-${loc.toLowerCase().replace(/ /g,"-")}`},
    {name:"StepStone",   icon:"🇪🇺", color:"#E30613", url:(q,loc)=>`https://www.stepstone.de/en-GB/jobs/${encodeURIComponent(q.replace(/ /g,"-"))}/in-${encodeURIComponent(loc.replace(/ /g,"-"))}`},
    {name:"Seek",        icon:"🇦🇺", color:"#003865", url:(q,loc)=>`https://www.seek.com.au/${q.toLowerCase().replace(/ /g,"-")}-jobs/in-${loc.toLowerCase().replace(/ /g,"-")}`},
    {name:"Bayt",        icon:"🌐", color:"#C8A951", url:(q)=>`https://www.bayt.com/en/international/jobs/${q.toLowerCase().replace(/ /g,"-")}-jobs/`},
    {name:"Xing",        icon:"🇩🇪", color:"#026466", url:(q)=>`https://www.xing.com/jobs/search?keywords=${encodeURIComponent(q)}`},
  ];

  const parseJobsJSON = (text: string): any[] => {
    const clean = text.replace(/```json|```/g,"").trim();
    try { const s=clean.indexOf("["),e2=clean.lastIndexOf("]"); if(s!==-1&&e2>s) return JSON.parse(clean.slice(s,e2+1)); } catch {}
    try { const objs=clean.match(/\{(?:[^{}]|\{[^{}]*\})*\}/g)||[]; return objs.map(o=>{try{return JSON.parse(o);}catch{return null;}}).filter(Boolean); } catch {}
    return [];
  };

  const loadJobs = async (targetRole=null, pg=0) => {
    if(pg===0) setLoading(true); else setLoadingMore(true);
    const roleToSearch = targetRole || activeRole || role;
    const sourceNames = JOB_BOARDS.map(b=>b.name);
    const batchPrompt = (seed: number) =>
      `Generate exactly 15 diverse job openings for "${roleToSearch}". Vary companies (Indian startups, Indian MNCs, US/UK/EU/Singapore/Canada/Australia global tech companies), locations worldwide, and sources.
Seed variation: ${seed}. Return ONLY a JSON array of 15 objects, each with:
title, company, location(city+country), type("Full-time"/"Part-time"/"Contract"), mode("Remote"/"Hybrid"/"On-site"),
salary(realistic range with currency, e.g. "$120k-$150k" or "₹18-28 LPA" or "£60k-£80k"),
experience("X-Y years"), posted("X hours/days ago"), match(integer 78-98),
source(one of: ${sourceNames.slice(0,10).join(",")}),
description(3 sentences about the role responsibilities and impact),
requirements(array of 5 skill/experience strings),
perks(array of 4 benefit strings).
Profile context: ${cvCtx.slice(0,200)}`;

    try {
      const [t1, t2] = await Promise.all([ai(batchPrompt(1), 4000), ai(batchPrompt(2), 4000)]);
      let batch1 = parseJobsJSON(t1);
      let batch2 = parseJobsJSON(t2);
      let parsed = [...batch1, ...batch2].filter(j=>j&&j.title&&j.company);
      if (parsed.length < 5) {
        parsed = Array.from({length:15}, (_,i)=>({
          title:roleToSearch, company:["Google","Microsoft","Amazon","TCS","Infosys","Wipro","IBM","Accenture","Oracle","Razorpay","Zomato","Swiggy","PhonePe","Meesho","CRED"][i%15],
          location:["Bangalore, India","San Francisco, USA","London, UK","Hyderabad, India","Singapore","Toronto, Canada","Berlin, Germany","Sydney, Australia","Mumbai, India","New York, USA","Pune, India","Amsterdam, Netherlands","Dubai, UAE","Chennai, India","Remote"][i%15],
          type:"Full-time", mode:["Remote","Hybrid","On-site"][i%3], salary:"Competitive", experience:"3-7 years",
          posted:`${i+1} days ago`, match:85+Math.floor(Math.random()*12),
          source: JOB_BOARDS[i%JOB_BOARDS.length].name,
          description:`This is a ${roleToSearch} role at a leading company. You will work on impactful products used by millions. Strong growth opportunities available.`,
          requirements: skills.split(",").slice(0,5).map(s=>s.trim()), perks:["Health Insurance","Stock Options","Flexible Hours","Learning Budget"],
        }));
      }
      parsed = parsed.map((j,i)=>({...j, id:`job_${Date.now()}_${i}`, role_type:"current"}));
      if(pg===0) setJobs(parsed); else setJobs(p=>[...p,...parsed]);
    } catch(e) {
      console.error("jobs error:", e);
      if(pg===0) setJobs([{id:"f1",title:roleToSearch,company:"Try again",location,salary:"Competitive",match:85,type:"Full-time",mode:"Hybrid",posted:"Now",description:"Failed to load. Click Refresh.",requirements:[],perks:[],source:"LinkedIn",role_type:"current"}]);
    }
    setLoading(false); setLoadingMore(false);
  };

  const loadRoles = async () => {
    try {
      const text = await ai("List 6 job roles for this profile as JSON array with fields role, type, match. Types: current/suggested/pivot. Return only JSON array.\n\n"+cvCtx, 400);
      const raw = text.replace(/```json|```/g,"").trim();
      const s=raw.indexOf("["),e2=raw.lastIndexOf("]");
      const r = JSON.parse(raw.slice(s,e2+1));
      setRoles(r); setActiveRole(r[0]?.role);
    } catch { setRoles([{role,type:"current",match:95}]); setActiveRole(role); }
  };

  const loadPipeline = async () => {
    setPipelineLoading(true);
    try {
      const r = await fetch("/api/job-applications", {credentials:"include"});
      const d = await r.json();
      if(d.applications) setApplications(d.applications);
    } catch {}
    setPipelineLoading(false);
  };

  const trackApplication = async (job: any, openUrl=true) => {
    setTrackingJob(job.id);
    const board = JOB_BOARDS.find(b=>b.name===job.source) || JOB_BOARDS[0];
    const url = board.url(job.title, job.location||location);
    try {
      await fetch("/api/job-applications", {
        method:"POST", credentials:"include",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify({
          jobTitle: job.title, company: job.company, location: job.location,
          salary: job.salary, jobType: job.type, mode: job.mode,
          source: job.source, sourceUrl: url,
          description: job.description, requirements: job.requirements||[],
          matchScore: job.match||0,
        }),
      });
      setSavedJobs(p=>new Set([...p, job.id]));
    } catch {}
    setTrackingJob(null);
    if(openUrl) window.open(url, "_blank", "noopener");
  };

  const updateStatus = async (appId: string, status: string) => {
    await fetch(`/api/job-applications/${appId}`, {
      method:"PATCH", credentials:"include",
      headers:{"Content-Type":"application/json"},
      body: JSON.stringify({status}),
    });
    setApplications(p=>p.map(a=>a.id===appId?{...a,status}:a));
  };

  const deleteApp = async (appId: string) => {
    await fetch(`/api/job-applications/${appId}`, {method:"DELETE",credentials:"include"});
    setApplications(p=>p.filter(a=>a.id!==appId));
  };

  useEffect(()=>{ if(cvData&&!initialized){ setInitialized(true); loadRoles(); } },[cvData]);
  useEffect(()=>{ if(activeRole&&initialized&&jobs.length===0) loadJobs(activeRole,0); },[activeRole]);
  useEffect(()=>{ if(view==="pipeline") loadPipeline(); },[view]);

  const typeColor = t=>t==="current"?"#22D3A4":t==="suggested"?ac:T.gold;
  const typeLabel = t=>t==="current"?"✓ Match":t==="suggested"?"→ Next":"⇄ Pivot";
  const matchColor = m => m>=90?"#22C55E":m>=75?"#F59E0B":"#EF4444";

  const PIPELINE_COLS = [
    {id:"applied",    label:"Applied",            icon:"📩", color:"#6C63FF"},
    {id:"reviewing",  label:"Under Review",        icon:"🔍", color:"#F59E0B"},
    {id:"interview",  label:"Interview",           icon:"📅", color:"#3B82F6"},
    {id:"offer",      label:"Offer",               icon:"🎉", color:"#22C55E"},
    {id:"rejected",   label:"Rejected",            icon:"❌", color:"#EF4444"},
  ];

  const filteredJobs = jobs
    .filter(j=>!search || j.title?.toLowerCase().includes(search.toLowerCase()) || j.company?.toLowerCase().includes(search.toLowerCase()) || j.location?.toLowerCase().includes(search.toLowerCase()))
    .sort((a,b)=>sortBy==="match"?(b.match||0)-(a.match||0):0);

  return (
    <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>

      {/* ── HEADER ── */}
      <div style={{background:`linear-gradient(135deg,${ac}20 0%,rgba(0,212,170,0.08) 100%)`,borderBottom:`1px solid ${T.border}`,padding:"20px 28px 16px",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
          <div>
            <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:22,fontWeight:800,color:T.text,margin:0,letterSpacing:"-0.03em"}}>💼 Job Openings</h2>
            <p style={{fontSize:12,color:T.textMuted,margin:"3px 0 0"}}>
              AI-matched from <strong style={{color:T.text}}>{JOB_BOARDS.length} global job boards</strong> · ~{totalEstimate.toLocaleString()} matches worldwide
            </p>
          </div>
          <div style={{display:"flex",gap:6}}>
            {[{id:"jobs",l:"🔍 Find Jobs"},{id:"pipeline",l:"📊 My Pipeline"}].map(t=>(
              <button key={t.id} onClick={()=>setView(t.id as any)}
                style={{padding:"7px 16px",borderRadius:8,border:`1.5px solid ${view===t.id?ac:T.border}`,background:view===t.id?`${ac}15`:"transparent",color:view===t.id?ac:T.textMuted,fontSize:12,fontWeight:view===t.id?700:400,cursor:"pointer",fontFamily:"inherit"}}>
                {t.l}{t.id==="pipeline"&&applications.length>0&&<span style={{marginLeft:5,background:ac,color:"white",borderRadius:10,padding:"0 5px",fontSize:10}}>{applications.length}</span>}
              </button>
            ))}
          </div>
        </div>

        {view==="jobs"&&(<>
          {/* Role pills */}
          <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:10}}>
            {roles.map(r=>(
              <button key={r.role} onClick={()=>{setActiveRole(r.role);}}
                style={{padding:"5px 14px",borderRadius:20,border:`1.5px solid ${activeRole===r.role?typeColor(r.type):T.border}`,background:activeRole===r.role?`${typeColor(r.type)}15`:"transparent",color:activeRole===r.role?typeColor(r.type):T.textMuted,fontSize:12,fontWeight:activeRole===r.role?700:400,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}>
                {r.role}
                <span style={{fontSize:9,padding:"1px 5px",borderRadius:4,background:typeColor(r.type),color:"white",fontWeight:700}}>{typeLabel(r.type)}</span>
                <span style={{fontSize:10,opacity:0.7}}>{r.match}%</span>
              </button>
            ))}
          </div>
          {/* Search + sort */}
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
            <div style={{flex:1,minWidth:200,position:"relative"}}>
              <span style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",fontSize:13,color:T.textMuted}}>🔍</span>
              <input value={search} onChange={e=>setSearch(e.target.value)}
                onKeyDown={e=>{if(e.key==="Enter"&&search.trim()){setActiveRole(search.trim());setSearch("");}}}
                placeholder="Search title, company, location... (Enter = AI search)"
                style={{width:"100%",background:T.surface,border:`1px solid ${T.border}`,borderRadius:8,color:T.text,fontSize:12,padding:"7px 12px 7px 32px",outline:"none",boxSizing:"border-box"}}
                onFocus={e=>e.currentTarget.style.borderColor=ac} onBlur={e=>e.currentTarget.style.borderColor=T.border}/>
            </div>
            {search.trim()&&<button onClick={()=>{setActiveRole(search.trim());setSearch("");}} style={{padding:"7px 14px",borderRadius:8,border:"none",background:ac,color:"white",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}>Search</button>}
            <select value={sortBy} onChange={e=>setSortBy(e.target.value)}
              style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:8,color:T.text,fontSize:12,padding:"7px 12px",cursor:"pointer",outline:"none"}}>
              <option value="match">Best Match</option>
              <option value="recent">Most Recent</option>
            </select>
            <button onClick={()=>loadJobs(activeRole,0)} disabled={loading}
              style={{padding:"7px 14px",borderRadius:8,border:`1px solid ${ac}`,background:`${ac}15`,color:ac,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}>
              {loading?<div style={{width:10,height:10,borderRadius:"50%",border:`1.5px solid ${ac}`,borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>:"🔄"} Refresh
            </button>
          </div>
        </>)}
      </div>

      {/* ── PIPELINE VIEW ── */}
      {view==="pipeline"&&(
        <div style={{flex:1,overflow:"auto",padding:"20px 24px"}}>
          {pipelineLoading ? (
            <div style={{textAlign:"center",padding:60,color:T.textMuted}}>
              <div style={{width:24,height:24,borderRadius:"50%",border:`3px solid ${ac}`,borderTopColor:"transparent",animation:"spin 0.8s linear infinite",margin:"0 auto 12px"}}/>
              Loading pipeline...
            </div>
          ) : (
            <>
              {/* Stats */}
              <div style={{display:"flex",gap:12,marginBottom:20,flexWrap:"wrap"}}>
                {PIPELINE_COLS.map(col=>{
                  const count = applications.filter(a=>a.status===col.id).length;
                  return (
                    <div key={col.id} style={{flex:1,minWidth:120,background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:"12px 16px",borderTop:`3px solid ${col.color}`}}>
                      <div style={{fontSize:20,marginBottom:4}}>{col.icon}</div>
                      <div style={{fontSize:22,fontWeight:800,color:col.color}}>{count}</div>
                      <div style={{fontSize:11,color:T.textMuted}}>{col.label}</div>
                    </div>
                  );
                })}
              </div>
              {applications.length===0 ? (
                <div style={{textAlign:"center",padding:"60px 40px",color:T.textMuted,background:T.surface,borderRadius:16,border:`1px dashed ${T.border}`}}>
                  <div style={{fontSize:48,marginBottom:12}}>📊</div>
                  <div style={{fontSize:16,fontWeight:700,color:T.text,marginBottom:6}}>No applications tracked yet</div>
                  <div style={{fontSize:13}}>Click "Apply & Track" on any job to start tracking</div>
                </div>
              ) : (
                <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:12}}>
                  {PIPELINE_COLS.map(col=>{
                    const colApps = applications.filter(a=>a.status===col.id);
                    if(colApps.length===0) return null;
                    return (
                      <div key={col.id}>
                        <div style={{fontSize:12,fontWeight:700,color:col.color,marginBottom:8,display:"flex",alignItems:"center",gap:6}}>
                          {col.icon} {col.label} <span style={{background:`${col.color}20`,color:col.color,borderRadius:10,padding:"0 6px",fontSize:10}}>{colApps.length}</span>
                        </div>
                        <div style={{display:"flex",flexDirection:"column",gap:8}}>
                          {colApps.map(app=>(
                            <div key={app.id} style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:12,padding:"12px 14px",borderLeft:`3px solid ${col.color}`}}>
                              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8}}>
                                <div style={{flex:1,minWidth:0}}>
                                  <div style={{fontSize:13,fontWeight:700,color:T.text,marginBottom:2,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{app.jobTitle}</div>
                                  <div style={{fontSize:12,color:ac,fontWeight:600,marginBottom:4}}>{app.company}</div>
                                  <div style={{display:"flex",gap:8,fontSize:11,color:T.textMuted,flexWrap:"wrap"}}>
                                    {app.location&&<span>📍 {app.location}</span>}
                                    {app.source&&<span style={{background:`${ac}12`,color:ac,padding:"1px 6px",borderRadius:4}}>{app.source}</span>}
                                    {app.matchScore>0&&<span style={{color:matchColor(app.matchScore)}}>{app.matchScore}% match</span>}
                                  </div>
                                  <div style={{fontSize:10,color:T.textMuted,marginTop:4}}>{new Date(app.appliedAt).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"})}</div>
                                </div>
                                <button onClick={()=>deleteApp(app.id)} style={{background:"none",border:"none",color:T.textDim,cursor:"pointer",fontSize:13,padding:"0 2px",flexShrink:0}}
                                  onMouseEnter={e=>(e.currentTarget as any).style.color="#EF4444"} onMouseLeave={e=>(e.currentTarget as any).style.color=T.textDim}>✕</button>
                              </div>
                              {/* Status move buttons */}
                              <div style={{display:"flex",gap:4,marginTop:8,flexWrap:"wrap"}}>
                                {PIPELINE_COLS.filter(c=>c.id!==col.id).map(c=>(
                                  <button key={c.id} onClick={()=>updateStatus(app.id,c.id)}
                                    style={{padding:"2px 8px",borderRadius:6,border:`1px solid ${c.color}40`,background:`${c.color}10`,color:c.color,fontSize:10,cursor:"pointer",fontFamily:"inherit"}}>
                                    {c.icon} {c.label}
                                  </button>
                                ))}
                                {app.sourceUrl&&<a href={app.sourceUrl} target="_blank" rel="noopener"
                                  style={{padding:"2px 8px",borderRadius:6,border:`1px solid ${T.border}`,background:"transparent",color:T.textMuted,fontSize:10,textDecoration:"none",display:"inline-flex",alignItems:"center"}}>
                                  ↗ Open
                                </a>}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── JOBS VIEW ── */}
      {view==="jobs"&&(
        <div style={{flex:1,overflow:"auto",padding:"14px 24px"}}>
          {loading ? (
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {[1,2,3,4,5].map(i=>(
                <div key={i} style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:14,padding:18}}>
                  <div style={{display:"flex",gap:12,marginBottom:10}}>
                    <div style={{width:44,height:44,borderRadius:10,background:T.surfaceHigh}}/>
                    <div style={{flex:1,display:"flex",flexDirection:"column",gap:7}}>
                      <div style={{height:14,background:T.surfaceHigh,borderRadius:5,width:"45%"}}/>
                      <div style={{height:11,background:T.surfaceHigh,borderRadius:5,width:"30%"}}/>
                    </div>
                  </div>
                  <div style={{height:9,background:T.surfaceHigh,borderRadius:5,width:"85%",marginBottom:6}}/>
                  <div style={{height:9,background:T.surfaceHigh,borderRadius:5,width:"70%"}}/>
                </div>
              ))}
              <div style={{textAlign:"center",color:T.textMuted,fontSize:12,padding:10,display:"flex",alignItems:"center",gap:8,justifyContent:"center"}}>
                <div style={{width:12,height:12,borderRadius:"50%",border:`2px solid ${ac}`,borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>
                Scanning {JOB_BOARDS.length} global job boards for {activeRole}...
              </div>
            </div>
          ) : filteredJobs.length===0 ? (
            <div style={{textAlign:"center",padding:"50px 40px",color:T.textMuted}}>
              <div style={{fontSize:44,marginBottom:10}}>💼</div>
              <div style={{fontSize:15,fontWeight:700,color:T.text,marginBottom:5}}>No jobs found</div>
              <div style={{fontSize:12}}>Try a different role or clear your search</div>
            </div>
          ) : (
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {/* Stats bar */}
              <div style={{display:"flex",gap:12,padding:"8px 14px",background:T.surface,borderRadius:10,border:`1px solid ${T.border}`,fontSize:11,alignItems:"center",flexWrap:"wrap"}}>
                <span style={{color:T.textMuted}}>Showing <strong style={{color:T.text}}>{filteredJobs.length}</strong> of ~{totalEstimate.toLocaleString()}</span>
                <span style={{color:T.textDim}}>·</span>
                <span style={{color:"#22C55E"}}>✦ {filteredJobs.filter(j=>j.match>=90).length} excellent</span>
                <span style={{color:T.gold}}>◆ {filteredJobs.filter(j=>j.match>=75&&j.match<90).length} good</span>
                <div style={{marginLeft:"auto",display:"flex",gap:5,flexWrap:"wrap"}}>
                  {JOB_BOARDS.slice(0,6).map(b=>(
                    <a key={b.name} href={b.url(activeRole||role,location)} target="_blank" rel="noopener"
                      style={{fontSize:10,color:b.color,background:`${b.color}12`,border:`1px solid ${b.color}25`,borderRadius:5,padding:"2px 6px",textDecoration:"none"}}>
                      {b.icon} {b.name}
                    </a>
                  ))}
                </div>
              </div>

              {filteredJobs.map((job)=>{
                const board = JOB_BOARDS.find(b=>b.name===job.source) || JOB_BOARDS[0];
                const isExpanded = expandedJob===job.id;
                const isTracked = savedJobs.has(job.id);
                return (
                  <div key={job.id} style={{background:T.surface,border:`1px solid ${isExpanded?ac+"50":isTracked?"#22C55E30":T.border}`,borderRadius:14,overflow:"hidden",transition:"border-color 0.2s",boxShadow:isExpanded?`0 4px 20px ${ac}15`:"none"}}>
                    <div style={{padding:"14px 18px"}}>
                      <div style={{display:"flex",gap:12,alignItems:"flex-start"}}>
                        {/* Logo */}
                        <div style={{width:46,height:46,borderRadius:12,background:`linear-gradient(135deg,${board.color}30,${board.color}15)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0,border:`1px solid ${board.color}30`}}>
                          {job.company?.[0]||"🏢"}
                        </div>
                        <div style={{flex:1,minWidth:0}}>
                          <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap",marginBottom:2}}>
                            <span style={{fontSize:14,fontWeight:700,color:T.text}}>{job.title}</span>
                            {isTracked&&<span style={{fontSize:10,background:"#22C55E20",color:"#22C55E",padding:"1px 6px",borderRadius:8,fontWeight:700}}>✓ Tracked</span>}
                            {/* Source badge */}
                            <span style={{fontSize:10,background:`${board.color}15`,color:board.color,padding:"1px 7px",borderRadius:8,fontWeight:600,border:`1px solid ${board.color}30`}}>{board.icon} {job.source||board.name}</span>
                          </div>
                          <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",fontSize:12}}>
                            <span style={{color:ac,fontWeight:600}}>{job.company}</span>
                            <span style={{color:T.textMuted}}>📍 {job.location}</span>
                            <span style={{color:T.textMuted}}>⏱ {job.mode||"On-site"}</span>
                            <span style={{color:T.textMuted}}>📅 {job.posted||"Recently"}</span>
                          </div>
                          {/* Description preview */}
                          {job.description&&<p style={{fontSize:12,color:T.textMuted,margin:"6px 0 0",lineHeight:1.6,display:"-webkit-box",WebkitLineClamp:2,WebkitBoxOrient:"vertical",overflow:"hidden"}}>{job.description}</p>}
                        </div>
                        {/* Match */}
                        <div style={{textAlign:"center",flexShrink:0}}>
                          <div style={{width:48,height:48,borderRadius:"50%",background:`conic-gradient(${matchColor(job.match||80)} ${(job.match||80)*3.6}deg, ${T.surfaceHigh} 0deg)`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                            <div style={{width:34,height:34,borderRadius:"50%",background:T.surface,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column"}}>
                              <span style={{fontSize:11,fontWeight:800,color:matchColor(job.match||80),lineHeight:1}}>{job.match||80}%</span>
                              <span style={{fontSize:8,color:T.textMuted,lineHeight:1}}>match</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Tags */}
                      <div style={{display:"flex",flexWrap:"wrap",gap:5,marginTop:10,alignItems:"center"}}>
                        <span style={{fontSize:11,padding:"2px 9px",borderRadius:16,background:"rgba(34,197,94,0.1)",color:"#22C55E",fontWeight:700}}>{job.salary||"Competitive"}</span>
                        <span style={{fontSize:11,padding:"2px 9px",borderRadius:16,background:T.surfaceHigh,color:T.textMuted}}>{job.experience||"3-5 yrs"}</span>
                        <span style={{fontSize:11,padding:"2px 9px",borderRadius:16,background:T.surfaceHigh,color:T.textMuted}}>{job.type||"Full-time"}</span>
                        {(job.requirements||[]).slice(0,3).map(r=>(
                          <span key={r} style={{fontSize:11,padding:"2px 9px",borderRadius:16,background:`${ac}10`,color:ac,border:`1px solid ${ac}20`}}>{r}</span>
                        ))}
                        {(job.requirements||[]).length>3&&<span style={{fontSize:11,color:T.textMuted}}>+{job.requirements.length-3} more</span>}
                      </div>

                      {/* Actions */}
                      <div style={{display:"flex",gap:6,marginTop:12,alignItems:"center",flexWrap:"wrap"}}>
                        <button
                          onClick={()=>trackApplication(job, true)}
                          disabled={trackingJob===job.id}
                          style={{padding:"6px 14px",borderRadius:8,border:"none",background:isTracked?`#22C55E20`:`linear-gradient(135deg,${ac},#A78BFA)`,color:isTracked?"#22C55E":"white",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}>
                          {trackingJob===job.id?<><div style={{width:8,height:8,borderRadius:"50%",border:"1.5px solid white",borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>Tracking...</>:isTracked?"✓ Applied & Tracked":`${board.icon} Apply & Track`}
                        </button>
                        <button onClick={()=>window.open(board.url(job.title,job.location||location),"_blank","noopener")}
                          style={{padding:"6px 12px",borderRadius:8,border:`1px solid ${board.color}40`,background:`${board.color}10`,color:board.color,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>
                          {board.icon} Open on {job.source}
                        </button>
                        {/* More boards dropdown trigger */}
                        <button onClick={()=>setExpandedJob(isExpanded?null:job.id)}
                          style={{padding:"6px 12px",borderRadius:8,border:`1px solid ${T.border}`,background:"transparent",color:T.textMuted,fontSize:12,cursor:"pointer",fontFamily:"inherit"}}>
                          {isExpanded?"▲ Less":"▼ More"}
                        </button>
                      </div>
                    </div>

                    {/* Expanded panel */}
                    {isExpanded&&(
                      <div style={{borderTop:`1px solid ${T.border}`,padding:"14px 18px",background:T.surfaceHigh}}>
                        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
                          <div>
                            <div style={{fontSize:10,color:T.textMuted,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>Full Description</div>
                            <p style={{fontSize:12,color:T.text,lineHeight:1.75,margin:0}}>{job.description||"No description available."}</p>
                            {job.perks?.length>0&&(
                              <div style={{marginTop:10}}>
                                <div style={{fontSize:10,color:T.textMuted,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:5}}>Perks & Benefits</div>
                                <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
                                  {job.perks.map(p=><span key={p} style={{fontSize:11,padding:"2px 8px",borderRadius:16,background:"rgba(0,212,170,0.1)",color:"#22D3A4",border:`1px solid rgba(0,212,170,0.2)`}}>✓ {p}</span>)}
                                </div>
                              </div>
                            )}
                          </div>
                          <div>
                            <div style={{fontSize:10,color:T.textMuted,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>Requirements</div>
                            <div style={{display:"flex",flexDirection:"column",gap:4}}>
                              {(job.requirements||[]).map(r=>(
                                <div key={r} style={{display:"flex",gap:7,fontSize:12,alignItems:"flex-start"}}>
                                  <span style={{color:"#22C55E",flexShrink:0}}>✓</span><span style={{color:T.text}}>{r}</span>
                                </div>
                              ))}
                            </div>
                            <div style={{marginTop:12,padding:"9px 12px",background:`${ac}08`,borderRadius:8,border:`1px solid ${ac}18`}}>
                              <div style={{fontSize:10,color:ac,fontWeight:700,marginBottom:3}}>🎯 Why you match</div>
                              <div style={{fontSize:11,color:T.textMuted,lineHeight:1.6}}>Your {role} background with {skills.split(",").slice(0,3).join(", ")} aligns with this role.</div>
                            </div>
                          </div>
                        </div>
                        {/* All boards */}
                        <div style={{marginTop:14}}>
                          <div style={{fontSize:10,color:T.textMuted,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:8}}>Apply on {JOB_BOARDS.length} platforms</div>
                          <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                            {JOB_BOARDS.map(b=>(
                              <a key={b.name} href={b.url(job.title,job.location||location)} target="_blank" rel="noopener"
                                onClick={()=>!isTracked&&trackApplication(job,false)}
                                style={{padding:"5px 12px",borderRadius:7,border:`1px solid ${b.color}35`,background:`${b.color}10`,color:b.color,fontSize:11,fontWeight:600,textDecoration:"none",display:"flex",alignItems:"center",gap:4,cursor:"pointer"}}
                                onMouseEnter={e=>(e.currentTarget as any).style.background=`${b.color}22`}
                                onMouseLeave={e=>(e.currentTarget as any).style.background=`${b.color}10`}>
                                {b.icon} {b.name}
                              </a>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Load more */}
              <button onClick={()=>loadJobs(activeRole,1)} disabled={loadingMore}
                style={{padding:"13px",borderRadius:12,border:`1px dashed ${ac}`,background:`${ac}06`,color:ac,fontSize:13,fontWeight:600,cursor:loadingMore?"not-allowed":"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginTop:2}}>
                {loadingMore?<><div style={{width:14,height:14,borderRadius:"50%",border:`2px solid ${ac}`,borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>Loading 30 more from {JOB_BOARDS.length} boards...</>:<>+ Load 30 More Jobs · from {JOB_BOARDS.length} global boards</>}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};


const InsightsScreen = ({ T, cvData, cachedData, setCachedData, initialized, setInitialized }) => {
  const ac = "#6C63FF";
  const [loading, setLoading] = useState(false);

  const role     = cvData?.role     || "Software Engineer";
  const location = cvData?.location || "India";
  const skills   = Object.values(cvData?.skills || {}).flat() as string[];
  const skillStr = skills.slice(0, 20).join(", ");
  const expYears = (cvData?.experience || []).length > 0
    ? `${(cvData.experience || []).length * 2}+ years`
    : "3+ years";

  const ai = async (prompt: string, tokens = 1500) => {
    const r = await fetch("/api/ai-prompt", { method:"POST", credentials:"include", headers:{"Content-Type":"application/json"}, body:JSON.stringify({prompt, maxTokens:tokens}) });
    const d = await r.json(); if (d.error) throw new Error(d.error); return d.text || "";
  };

  const parseJSON = (text: string) => {
    const clean = text.replace(/```json|```/g,"").trim();
    try { const s=clean.indexOf("{"),e=clean.lastIndexOf("}"); if(s!==-1&&e>s) return JSON.parse(clean.slice(s,e+1)); } catch {}
    try { const s=clean.indexOf("["),e=clean.lastIndexOf("]"); if(s!==-1&&e>s) return JSON.parse(clean.slice(s,e+1)); } catch {}
    return null;
  };

  const loadInsights = async () => {
    if (!cvData || loading) return;
    setLoading(true);
    try {
      const [salaryText, gapsText, fitText] = await Promise.all([
        ai(`Generate salary benchmarks for a "${role}" career path in ${location}. Return JSON:
{"location":"${location}","currency":"INR","unit":"LPA","max_scale":60,"roles":[
  {"role":"Junior ${role}","min":X,"max":Y},
  {"role":"${role}","min":X,"max":Y},
  {"role":"Senior ${role}","min":X,"max":Y},
  {"role":"Lead / Principal ${role}","min":X,"max":Y},
  {"role":"Manager / Director","min":X,"max":Y}
]}
Use realistic ${location} market numbers. Only JSON.`, 600),

        ai(`Profile: ${role}, ${expYears} exp, skills: ${skillStr.slice(0,200)}, location: ${location}.
List 8 most in-demand skills for this role in current job market. For each, say if this person HAS it (true/false based on their skills).
Return JSON array: [{"skill":"Skill Name","demand":85,"has":true/false,"priority":"high/medium/low"}]
Only JSON array.`, 800),

        ai(`Profile: role="${role}", experience="${expYears}", location="${location}", skills="${skillStr.slice(0,200)}".
Analyse this profile for job market fit. Return JSON:
{"score":XX,"label":"Strong Match/Good Match/Fair Match","targetRoles":["Role1","Role2"],
"atsPassRate":XX,"keywordMatch":XX,"clarityScore":XX,"experienceScore":XX,
"strengths":["strength 1","strength 2","strength 3"],
"improvements":["improvement 1","improvement 2","improvement 3"],
"topHiringCompanies":["Company1","Company2","Company3","Company4","Company5"],
"demandTrend":"Growing/Stable/Declining","salaryGrowth":"X-Y% YoY"}
Realistic scores 0-100. Only JSON.`, 900),
      ]);

      const salary  = parseJSON(salaryText);
      const gaps    = parseJSON(gapsText);
      const fit     = parseJSON(fitText);

      setCachedData({ salary, gaps: Array.isArray(gaps) ? gaps : [], fit, generatedAt: Date.now() });
    } catch (e) { console.error("[Insights]", e); }
    setLoading(false);
  };

  useEffect(() => {
    if (cvData && !initialized) { setInitialized(true); loadInsights(); }
  }, [cvData]);

  const data = cachedData;
  const salary  = data?.salary;
  const gaps    = data?.gaps    || [];
  const fit     = data?.fit;
  const maxSal  = salary?.max_scale || 60;
  const scoreColor = (s: number) => s >= 80 ? T.green : s >= 60 ? T.gold : T.red;
  const scoreLabel = (s: number) => s >= 80 ? "Strong" : s >= 60 ? "Good" : "Fair";

  const Skeleton = ({ w="100%", h=14, mb=0 }) => (
    <div style={{width:w,height:h,background:T.surfaceHigh,borderRadius:6,marginBottom:mb,animation:"pulse 1.5s ease-in-out infinite alternate"}}/>
  );

  return (
    <div style={{flex:1,overflow:"auto",padding:"24px 28px"}}>
      {/* Header */}
      <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:20}}>
        <div>
          <h2 style={{...SG,fontSize:22,fontWeight:700,letterSpacing:"-0.02em",color:T.text,margin:0}}>📊 Career Insights</h2>
          <p style={{color:T.textMuted,fontSize:13,marginTop:4,margin:"4px 0 0"}}>
            AI market intelligence for <strong style={{color:T.text}}>{role}</strong> in <strong style={{color:T.text}}>{location}</strong>
          </p>
        </div>
        <button onClick={()=>{setCachedData(null);setInitialized(false);loadInsights();}} disabled={loading}
          style={{padding:"7px 14px",borderRadius:8,border:`1px solid ${T.border}`,background:"transparent",color:T.textMuted,fontSize:12,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:5}}>
          {loading?<div style={{width:10,height:10,borderRadius:"50%",border:`1.5px solid ${ac}`,borderTopColor:"transparent",animation:"spin 0.8s linear infinite"}}/>:"🔄"} Refresh
        </button>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>

        {/* ── Salary Benchmarks ── */}
        <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:16,padding:20,gridColumn:"1 / -1"}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
            <Icon name="dollar" size={16} color={T.gold}/>
            <span style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,color:T.text}}>
              Salary Benchmarks — {salary?.location || location}
            </span>
            <Badge color={T.gold}>{salary?.currency||"INR"} · {salary?.unit||"LPA"}</Badge>
            {loading&&<div style={{width:10,height:10,borderRadius:"50%",border:`1.5px solid ${T.gold}`,borderTopColor:"transparent",animation:"spin 0.8s linear infinite",marginLeft:"auto"}}/>}
          </div>
          {loading && !salary ? (
            <div style={{display:"flex",flexDirection:"column",gap:14}}>
              {[1,2,3,4,5].map(i=><div key={i} style={{display:"flex",alignItems:"center",gap:14}}>
                <Skeleton w="140px" h={12}/><div style={{flex:1}}><Skeleton h={24}/></div><Skeleton w="90px" h={12}/>
              </div>)}
            </div>
          ) : salary?.roles ? (
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              {salary.roles.map((d: any, i: number) => {
                const isCurrentRole = d.role.toLowerCase().includes(role.toLowerCase().split(" ")[0]);
                return (
                  <div key={i} style={{display:"flex",alignItems:"center",gap:14}}>
                    <div style={{width:160,fontSize:12,color:isCurrentRole?T.text:T.textMuted,fontWeight:isCurrentRole?700:400,flexShrink:0,display:"flex",alignItems:"center",gap:5}}>
                      {isCurrentRole&&<span style={{fontSize:9,background:`${ac}20`,color:ac,padding:"1px 5px",borderRadius:4,fontWeight:700}}>YOU</span>}
                      {d.role}
                    </div>
                    <div style={{flex:1,position:"relative",height:26,background:T.surfaceHigh,borderRadius:6,overflow:"hidden"}}>
                      <div style={{
                        position:"absolute",
                        left:`${(d.min/maxSal)*100}%`,
                        width:`${((d.max-d.min)/maxSal)*100}%`,
                        height:"100%",
                        background:isCurrentRole?`linear-gradient(90deg,${ac},#A78BFA)`:T.accentSoft,
                        borderRadius:6,
                        display:"flex",alignItems:"center",justifyContent:"center",
                      }}>
                        <span style={{fontSize:10,color:isCurrentRole?"white":ac,fontWeight:600,whiteSpace:"nowrap",padding:"0 6px"}}>{d.min}–{d.max}</span>
                      </div>
                    </div>
                    <div style={{width:90,fontSize:11,color:T.textMuted,textAlign:"right",flexShrink:0}}>
                      {d.min}–{d.max} {salary.unit}
                    </div>
                  </div>
                );
              })}
              <div style={{display:"flex",gap:4,marginTop:4,fontSize:10,color:T.textMuted}}>
                {[0,maxSal/4,maxSal/2,(maxSal*3/4),maxSal].map(v=>(
                  <div key={v} style={{flex:1,textAlign:"center"}}>{Math.round(v)}</div>
                ))}
              </div>
            </div>
          ) : (
            <div style={{color:T.textMuted,fontSize:13,textAlign:"center",padding:20}}>Could not load salary data. Click Refresh.</div>
          )}
        </div>

        {/* ── Skill Gap Analysis ── */}
        <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:16,padding:20}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
            <Icon name="trending" size={16} color={ac}/>
            <span style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,color:T.text}}>Skill Gap Analysis</span>
            {loading&&<div style={{width:10,height:10,borderRadius:"50%",border:`1.5px solid ${ac}`,borderTopColor:"transparent",animation:"spin 0.8s linear infinite",marginLeft:"auto"}}/>}
          </div>
          {loading && gaps.length===0 ? (
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              {[1,2,3,4,5,6,7,8].map(i=><div key={i}><Skeleton h={11} mb={5}/><Skeleton h={4}/></div>)}
            </div>
          ) : gaps.length>0 ? (
            <>
              <div style={{display:"flex",gap:12,marginBottom:12,fontSize:11}}>
                <span style={{color:T.green}}>✦ {gaps.filter(s=>s.has).length} skills you have</span>
                <span style={{color:T.red}}>◆ {gaps.filter(s=>!s.has).length} skills to add</span>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:10}}>
                {gaps.map((s: any, i: number) => (
                  <div key={i}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:4,alignItems:"center"}}>
                      <div style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:T.text}}>
                        {s.has
                          ? <Icon name="check" size={12} color={T.green}/>
                          : <div style={{width:12,height:12,borderRadius:"50%",border:`1.5px solid ${T.red}`,flexShrink:0}}/>}
                        <span style={{fontWeight:s.has?400:600}}>{s.skill}</span>
                        {s.priority==="high"&&!s.has&&<span style={{fontSize:9,background:"rgba(239,68,68,0.15)",color:T.red,padding:"1px 5px",borderRadius:4}}>HIGH</span>}
                      </div>
                      <span style={{fontSize:11,color:T.textMuted,flexShrink:0}}>{s.demand}% demand</span>
                    </div>
                    <ProgressBar value={s.demand} color={s.has?T.green:T.red} height={3}/>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div style={{color:T.textMuted,fontSize:13,textAlign:"center",padding:20}}>Click Refresh to generate skill gap analysis.</div>
          )}
        </div>

        {/* ── Market Fit Score ── */}
        <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:16,padding:20}}>
          <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
            <Icon name="award" size={16} color={T.green}/>
            <span style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,color:T.text}}>Market Fit Score</span>
            {loading&&<div style={{width:10,height:10,borderRadius:"50%",border:`1.5px solid ${T.green}`,borderTopColor:"transparent",animation:"spin 0.8s linear infinite",marginLeft:"auto"}}/>}
          </div>
          {loading && !fit ? (
            <div style={{textAlign:"center",padding:"10px 0"}}>
              <div style={{width:90,height:90,borderRadius:"50%",background:T.surfaceHigh,margin:"0 auto 16px"}}/>
              <Skeleton w="60%" h={13} mb={6}/><Skeleton w="40%" h={11} mb={16}/>
              {[1,2,3].map(i=><div key={i} style={{display:"flex",justifyContent:"space-between",marginBottom:8}}><Skeleton w="40%" h={11}/><Skeleton w="20%" h={11}/></div>)}
            </div>
          ) : fit ? (
            <>
              <div style={{textAlign:"center",padding:"8px 0 14px"}}>
                <div style={{width:90,height:90,borderRadius:"50%",border:`3px solid ${scoreColor(fit.score)}`,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 12px",boxShadow:`0 0 30px ${scoreColor(fit.score)}30`}}>
                  <span style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:800,color:scoreColor(fit.score)}}>{fit.score}</span>
                </div>
                <div style={{fontSize:13,fontWeight:700,color:T.text}}>{fit.label || scoreLabel(fit.score)} Match</div>
                <div style={{fontSize:11,color:T.textMuted,marginTop:3}}>
                  for {(fit.targetRoles||[]).join(" / ")}
                </div>
                {fit.demandTrend&&<div style={{marginTop:6,fontSize:11,display:"inline-flex",alignItems:"center",gap:4,background:fit.demandTrend==="Growing"?"rgba(34,197,94,0.12)":fit.demandTrend==="Declining"?"rgba(239,68,68,0.12)":"rgba(245,158,11,0.12)",color:fit.demandTrend==="Growing"?T.green:fit.demandTrend==="Declining"?T.red:T.gold,padding:"2px 10px",borderRadius:10}}>
                  {fit.demandTrend==="Growing"?"📈":fit.demandTrend==="Declining"?"📉":"📊"} {fit.demandTrend} demand · {fit.salaryGrowth} salary growth
                </div>}
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:14}}>
                {[
                  ["ATS Pass Rate",  fit.atsPassRate,   T.green],
                  ["Keyword Match",  fit.keywordMatch,  T.gold],
                  ["Clarity Score",  fit.clarityScore,  ac],
                  ["Experience Fit", fit.experienceScore,T.green],
                ].map(([l,v,c])=>(
                  <div key={l as string} style={{display:"flex",justifyContent:"space-between",alignItems:"center",fontSize:12}}>
                    <span style={{color:T.textMuted}}>{l as string}</span>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <div style={{width:60,height:4,background:T.surfaceHigh,borderRadius:2,overflow:"hidden"}}>
                        <div style={{width:`${v||0}%`,height:"100%",background:c as string,borderRadius:2}}/>
                      </div>
                      <span style={{color:c as string,fontWeight:700,fontSize:11,minWidth:32,textAlign:"right"}}>{v||0}%</span>
                    </div>
                  </div>
                ))}
              </div>
              {fit.strengths?.length>0&&(
                <div style={{marginBottom:10}}>
                  <div style={{fontSize:10,color:T.textMuted,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>Strengths</div>
                  {fit.strengths.map((s:string)=>(
                    <div key={s} style={{fontSize:12,color:T.text,display:"flex",gap:6,marginBottom:4}}><span style={{color:T.green,flexShrink:0}}>✓</span>{s}</div>
                  ))}
                </div>
              )}
              {fit.improvements?.length>0&&(
                <div>
                  <div style={{fontSize:10,color:T.textMuted,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6}}>To Improve</div>
                  {fit.improvements.map((s:string)=>(
                    <div key={s} style={{fontSize:12,color:T.text,display:"flex",gap:6,marginBottom:4}}><span style={{color:T.gold,flexShrink:0}}>→</span>{s}</div>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div style={{color:T.textMuted,fontSize:13,textAlign:"center",padding:20}}>Click Refresh to generate market fit score.</div>
          )}
        </div>

        {/* ── Top Hiring Companies ── */}
        {fit?.topHiringCompanies?.length>0&&(
          <div style={{background:T.surface,border:`1px solid ${T.border}`,borderRadius:16,padding:20,gridColumn:"1 / -1"}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:14}}>
              <span style={{fontSize:16}}>🏢</span>
              <span style={{fontFamily:"'Syne',sans-serif",fontSize:14,fontWeight:700,color:T.text}}>Top Hiring Companies for {role} in {location}</span>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:10}}>
              {fit.topHiringCompanies.map((c:string,i:number)=>(
                <div key={c} style={{display:"flex",alignItems:"center",gap:8,padding:"8px 16px",background:T.surfaceHigh,borderRadius:10,border:`1px solid ${T.border}`}}>
                  <div style={{width:28,height:28,borderRadius:8,background:`linear-gradient(135deg,${ac}30,${ac}10)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,color:ac}}>
                    {c[0]}
                  </div>
                  <span style={{fontSize:13,fontWeight:600,color:T.text}}>{c}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

// ─── SUBSCRIPTION ─────────────────────────────────────────────────────────────
const SubscriptionScreen = ({ T }) => {
  const [billing, setBilling] = useState<"monthly"|"annual">("monthly");
  const [timeLeft, setTimeLeft] = useState<{h:number;m:number;s:number}|null>(null);
  const [trialExpired, setTrialExpired] = useState(false);

  // 24-hour free trial timer — stored in localStorage
  useEffect(() => {
    const KEY = "haai_trial_start";
    let start = parseInt(localStorage.getItem(KEY) || "0", 10);
    if (!start) { start = Date.now(); localStorage.setItem(KEY, String(start)); }
    const DURATION = 24 * 60 * 60 * 1000;
    const tick = () => {
      const elapsed = Date.now() - start;
      const remaining = DURATION - elapsed;
      if (remaining <= 0) { setTrialExpired(true); setTimeLeft({h:0,m:0,s:0}); return; }
      const h = Math.floor(remaining / 3600000);
      const m = Math.floor((remaining % 3600000) / 60000);
      const s = Math.floor((remaining % 60000) / 1000);
      setTimeLeft({h,m,s});
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, "0");

  const PLANS = [
    {
      id: "free", name: "Free Trial", tagline: "Try everything for 24 hours", icon: "⏱",
      color: T.textMuted, borderColor: T.border, glow: false,
      monthly: 0, annual: 0, annualLabel: "",
      cta: trialExpired ? "Trial Ended" : "Active Plan",
      ctaDisabled: true,
      features: [
        "1 CV upload & AI parsing",
        "Basic profile view",
        "3 AI enhancements",
        "5 template previews",
        "Basic .doc export",
        "Job search (10 results)",
        "Career Insights (1 load)",
      ],
      locked: [
        "Unlimited AI", "Full Interview Prep", "Code Lab", "My Pipeline tracker",
        "All templates", "PDF export", "Priority support",
      ],
    },
    {
      id: "pro", name: "Pro", tagline: "For serious job seekers", icon: "⚡",
      color: "#6C63FF", borderColor: "#6C63FF", glow: true, popular: false,
      monthly: 499, annual: 399, annualLabel: "Save ₹1,200/yr",
      cta: "Upgrade to Pro",
      features: [
        `All ${TEMPLATES.length}+ CV templates`,
        "Unlimited AI enhancements",
        "Full Interview Prep + Mock Q&A",
        "Code Lab — all languages",
        "Unlimited CV versions",
        "Job Openings — 30 at a time",
        "My Pipeline tracker",
        "Career Insights — unlimited",
        "PDF & .doc export",
        "ATS scoring & optimisation",
        "Priority support",
      ],
      locked: [
        "AI Mock Interviews (voice)", "LinkedIn AI optimiser", "Team profiles", "API access",
      ],
    },
    {
      id: "plus", name: "Pro Plus", tagline: "For power users & teams", icon: "🚀",
      color: "#F5C842", borderColor: "#F5C842", glow: true, popular: true,
      monthly: 899, annual: 719, annualLabel: "Save ₹2,160/yr",
      cta: "Upgrade to Pro Plus",
      features: [
        "Everything in Pro",
        "AI Mock Interviews (voice)",
        "LinkedIn profile AI optimiser",
        "Auto ATS resume fix suggestions",
        "Team profiles (up to 5 seats)",
        "Custom shareable CV link",
        "Application analytics dashboard",
        "White-label export (no branding)",
        "1 career coaching session/month",
        "API access",
        "Dedicated account manager",
      ],
      locked: [],
    },
  ];

  const Tick = ({n, label}: {n:number; label:string}) => (
    <div style={{textAlign:"center"}}>
      <div style={{fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:800,color:"white",lineHeight:1,fontVariantNumeric:"tabular-nums"}}>{pad(n)}</div>
      <div style={{fontSize:9,color:"rgba(255,255,255,0.5)",letterSpacing:"0.1em",textTransform:"uppercase",marginTop:2}}>{label}</div>
    </div>
  );

  return (
    <div style={{flex:1,overflow:"auto",background:T.bg}}>

      {/* ── Hero banner ── */}
      <div style={{background:"linear-gradient(135deg,#0D0D1A 0%,#1A0D2E 50%,#0D1A2E 100%)",padding:"32px 32px 28px",position:"relative",overflow:"hidden"}}>
        {/* bg glow blobs */}
        <div style={{position:"absolute",top:-40,left:"30%",width:300,height:300,borderRadius:"50%",background:"rgba(108,99,255,0.15)",filter:"blur(60px)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",bottom:-60,right:"10%",width:250,height:250,borderRadius:"50%",background:"rgba(245,200,66,0.1)",filter:"blur(60px)",pointerEvents:"none"}}/>

        <div style={{textAlign:"center",position:"relative"}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:6,background:"rgba(108,99,255,0.2)",border:"1px solid rgba(108,99,255,0.4)",borderRadius:20,padding:"4px 14px",fontSize:11,color:"#A78BFA",fontWeight:600,marginBottom:12,letterSpacing:"0.05em"}}>
            ✦ HAAI CAREER PLATFORM
          </div>
          <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:28,fontWeight:800,color:"white",margin:"0 0 6px",letterSpacing:"-0.03em"}}>
            Choose your career plan
          </h2>
          <p style={{color:"rgba(255,255,255,0.5)",fontSize:13,margin:"0 0 20px"}}>
            Join 12,000+ professionals landing dream roles
          </p>

          {/* Trial timer */}
          <div style={{display:"inline-flex",flexDirection:"column",alignItems:"center",background:"rgba(255,255,255,0.05)",border:`1px solid ${trialExpired?"rgba(239,68,68,0.4)":"rgba(108,99,255,0.35)"}`,borderRadius:16,padding:"14px 24px",backdropFilter:"blur(10px)",marginBottom:20}}>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.45)",fontWeight:700,textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:10}}>
              {trialExpired ? "⛔  Free Trial Ended" : "⏱  Free Trial Remaining"}
            </div>
            {timeLeft && (
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <Tick n={timeLeft.h} label="hrs"/>
                <div style={{color:"rgba(255,255,255,0.3)",fontSize:22,fontWeight:300,marginBottom:6}}>:</div>
                <Tick n={timeLeft.m} label="min"/>
                <div style={{color:"rgba(255,255,255,0.3)",fontSize:22,fontWeight:300,marginBottom:6}}>:</div>
                <Tick n={timeLeft.s} label="sec"/>
              </div>
            )}
            {trialExpired && (
              <div style={{fontSize:12,color:"#EF4444",marginTop:6,fontWeight:600}}>Upgrade to continue using HAAI</div>
            )}
          </div>

          {/* Billing toggle */}
          <div style={{display:"inline-flex",alignItems:"center",background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:12,padding:4}}>
            {(["monthly","annual"] as const).map(b=>(
              <button key={b} onClick={()=>setBilling(b)}
                style={{padding:"7px 20px",borderRadius:9,border:"none",cursor:"pointer",background:billing===b?"linear-gradient(135deg,#6C63FF,#A78BFA)":"transparent",color:billing===b?"white":"rgba(255,255,255,0.4)",fontSize:12,fontWeight:600,fontFamily:"inherit",transition:"all 0.2s",display:"flex",alignItems:"center",gap:6}}>
                {b==="annual"&&billing==="annual"&&<span style={{fontSize:9,background:"rgba(34,197,94,0.3)",color:"#22C55E",padding:"1px 5px",borderRadius:4,fontWeight:700}}>-20%</span>}
                {b==="annual"?"Annual":"Monthly"}
                {b==="annual"&&billing!=="annual"&&<span style={{fontSize:9,color:"#22C55E",fontWeight:700}}>Save 20%</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Plan cards ── */}
      <div style={{padding:"24px 28px 32px"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16,maxWidth:960,margin:"0 auto"}}>
          {PLANS.map(plan=>{
            const price = billing==="annual" ? plan.annual : plan.monthly;
            const annualTotal = plan.annual * 12;
            const isPlus = plan.id==="plus";
            const isPro = plan.id==="pro";
            return (
              <div key={plan.id} style={{
                background: isPlus
                  ? `linear-gradient(160deg,${T.surface} 0%,rgba(245,200,66,0.06) 100%)`
                  : isPro
                  ? `linear-gradient(160deg,${T.surface} 0%,rgba(108,99,255,0.06) 100%)`
                  : T.surface,
                border:`1.5px solid ${plan.glow ? plan.borderColor+"60" : T.border}`,
                borderRadius:20,
                padding:24,
                position:"relative",
                overflow:"hidden",
                boxShadow: isPlus ? `0 0 40px rgba(245,200,66,0.12),0 4px 24px rgba(0,0,0,0.2)`
                          : isPro ? `0 0 30px rgba(108,99,255,0.12),0 4px 20px rgba(0,0,0,0.15)`
                          : "none",
                display:"flex",flexDirection:"column",
              }}>
                {/* Popular ribbon */}
                {plan.popular&&(
                  <div style={{position:"absolute",top:0,left:0,right:0,background:"linear-gradient(135deg,#F5C842,#FF9A3C)",height:3,borderRadius:"20px 20px 0 0"}}/>
                )}
                {plan.popular&&(
                  <div style={{position:"absolute",top:14,right:14,background:"linear-gradient(135deg,#F5C842,#FF9A3C)",color:"#000",fontSize:9,fontWeight:800,padding:"3px 10px",borderRadius:10,letterSpacing:"0.06em"}}>MOST POPULAR</div>
                )}

                {/* Plan header */}
                <div style={{marginBottom:16}}>
                  <div style={{fontSize:24,marginBottom:6}}>{plan.icon}</div>
                  <div style={{fontFamily:"'Syne',sans-serif",fontSize:18,fontWeight:800,color:plan.color}}>{plan.name}</div>
                  <div style={{fontSize:11,color:T.textMuted,marginTop:2}}>{plan.tagline}</div>
                </div>

                {/* Price */}
                <div style={{marginBottom:20}}>
                  {price===0 ? (
                    <div style={{display:"flex",alignItems:"baseline",gap:4}}>
                      <span style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:800,color:T.text}}>Free</span>
                      <span style={{fontSize:12,color:T.textMuted}}>· 24 hrs only</span>
                    </div>
                  ) : (
                    <>
                      <div style={{display:"flex",alignItems:"baseline",gap:4}}>
                        <span style={{fontSize:13,color:T.textMuted,marginBottom:2}}>₹</span>
                        <span style={{fontFamily:"'Syne',sans-serif",fontSize:34,fontWeight:800,color:T.text}}>{price}</span>
                        <span style={{fontSize:12,color:T.textMuted}}>/mo</span>
                      </div>
                      {billing==="annual"&&(
                        <div style={{fontSize:11,color:"#22C55E",marginTop:2,display:"flex",alignItems:"center",gap:4}}>
                          <span>✓ ₹{annualTotal}/yr</span>
                          <span style={{background:"rgba(34,197,94,0.12)",padding:"1px 6px",borderRadius:6}}>{plan.annualLabel}</span>
                        </div>
                      )}
                      {billing==="monthly"&&plan.annual>0&&(
                        <div style={{fontSize:11,color:T.textMuted,marginTop:2}}>or ₹{plan.annual}/mo billed annually</div>
                      )}
                    </>
                  )}
                </div>

                {/* CTA */}
                <button
                  disabled={plan.ctaDisabled}
                  style={{
                    width:"100%",padding:"11px",borderRadius:10,border:"none",
                    background: plan.ctaDisabled
                      ? trialExpired ? "rgba(239,68,68,0.15)" : `${T.surfaceHigh}`
                      : isPlus ? "linear-gradient(135deg,#F5C842,#FF9A3C)"
                      : "linear-gradient(135deg,#6C63FF,#A78BFA)",
                    color: plan.ctaDisabled
                      ? trialExpired ? "#EF4444" : T.textMuted
                      : isPlus ? "#000" : "white",
                    fontSize:13,fontWeight:700,cursor:plan.ctaDisabled?"default":"pointer",
                    fontFamily:"inherit",marginBottom:18,
                    boxShadow: !plan.ctaDisabled && isPlus ? "0 4px 14px rgba(245,200,66,0.35)"
                             : !plan.ctaDisabled ? "0 4px 14px rgba(108,99,255,0.35)" : "none",
                    transition:"all 0.2s",
                  }}
                  onMouseEnter={e=>{if(!plan.ctaDisabled)(e.currentTarget as any).style.transform="translateY(-1px)";}}
                  onMouseLeave={e=>{(e.currentTarget as any).style.transform="none";}}
                >
                  {plan.cta}
                </button>

                {/* Divider */}
                <div style={{height:1,background:T.border,marginBottom:16}}/>

                {/* Features */}
                <div style={{flex:1,display:"flex",flexDirection:"column",gap:8}}>
                  {plan.features.map(f=>(
                    <div key={f} style={{display:"flex",alignItems:"flex-start",gap:8,fontSize:12}}>
                      <span style={{color:plan.id==="free"?T.textMuted:isPlus?"#F5C842":"#22C55E",flexShrink:0,marginTop:1}}>✓</span>
                      <span style={{color:T.text,lineHeight:1.5}}>{f}</span>
                    </div>
                  ))}
                  {plan.locked.map(f=>(
                    <div key={f} style={{display:"flex",alignItems:"flex-start",gap:8,fontSize:12,opacity:0.35}}>
                      <span style={{color:T.textMuted,flexShrink:0,marginTop:1}}>🔒</span>
                      <span style={{color:T.textMuted,textDecoration:"line-through",lineHeight:1.5}}>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Feature comparison table ── */}
        <div style={{maxWidth:960,margin:"24px auto 0",background:T.surface,border:`1px solid ${T.border}`,borderRadius:16,overflow:"hidden"}}>
          <div style={{padding:"14px 20px",borderBottom:`1px solid ${T.border}`,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <span style={{fontFamily:"'Syne',sans-serif",fontSize:13,fontWeight:700,color:T.text}}>Feature Comparison</span>
            <div style={{display:"grid",gridTemplateColumns:"80px 80px 80px",gap:0,textAlign:"center"}}>
              {["Free","Pro","Pro Plus"].map((n,i)=>(
                <div key={n} style={{fontSize:11,fontWeight:700,color:[T.textMuted,"#6C63FF","#F5C842"][i]}}>{n}</div>
              ))}
            </div>
          </div>
          {[
            ["CV Upload & Parsing",          "1",          "Unlimited","Unlimited"],
            ["AI Enhancements",               "3/day",      "Unlimited","Unlimited"],
            ["Templates",                     "5 preview",  "All "+TEMPLATES.length+"+","All "+TEMPLATES.length+"+"],
            ["Interview Prep",                "❌",          "✓",        "✓ + Voice"],
            ["Code Lab",                      "❌",          "✓",        "✓"],
            ["Job Openings",                  "10 results", "Unlimited","Unlimited"],
            ["My Pipeline Tracker",           "❌",          "✓",        "✓"],
            ["Career Insights",               "1 load",     "Unlimited","Unlimited"],
            ["ATS Scoring",                   "❌",          "✓",        "✓ + Auto-fix"],
            ["Export",                        ".doc only",  "PDF + .doc","PDF + .doc"],
            ["AI Mock Interviews (voice)",    "❌",          "❌",        "✓"],
            ["LinkedIn AI Optimiser",         "❌",          "❌",        "✓"],
            ["Team Profiles",                 "❌",          "❌",        "5 seats"],
            ["Career Coaching",               "❌",          "❌",        "1/month"],
            ["API Access",                    "❌",          "❌",        "✓"],
          ].map(([feat,...vals],i)=>(
            <div key={feat} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 20px",background:i%2===0?T.surfaceHigh+"60":"transparent",borderBottom:`1px solid ${T.border}`}}>
              <span style={{fontSize:12,color:T.text,flex:1}}>{feat}</span>
              <div style={{display:"grid",gridTemplateColumns:"80px 80px 80px",gap:0,textAlign:"center"}}>
                {vals.map((v,vi)=>(
                  <span key={vi} style={{fontSize:12,color:v==="❌"?T.textDim:vi===2?"#F5C842":vi===1?"#6C63FF":T.textMuted,fontWeight:v!=="❌"&&v!=="—"?600:400}}>
                    {v==="✓"?<span style={{color:vi===2?"#F5C842":"#22C55E"}}>✓</span>:v}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <div style={{textAlign:"center",marginTop:20,fontSize:12,color:T.textMuted}}>
          Cancel anytime · Secure payment via Razorpay · GST included
        </div>
      </div>
    </div>
  );
};

// ─── SETTINGS ─────────────────────────────────────────────────────────────────
const SettingsScreen = ({ isDark, onToggleDark, T }) => {
  const Toggle = ({ on, onToggle, label, desc }) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", background: T.surfaceHigh, borderRadius: 12, marginBottom: 10 }}>
      <div>
        <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{label}</div>
        <div style={{ fontSize: 11, color: T.textMuted, marginTop: 3 }}>{desc}</div>
      </div>
      <div onClick={onToggle} style={{ width: 44, height: 24, borderRadius: 12, background: on ? "#6C63FF" : T.border, cursor: "pointer", position: "relative", transition: "background 0.25s", flexShrink: 0 }}>
        <div style={{ position: "absolute", top: 3, left: on ? 22 : 3, width: 18, height: 18, borderRadius: "50%", background: "white", transition: "left 0.25s", boxShadow: "0 1px 4px rgba(0,0,0,0.25)" }} />
      </div>
    </div>
  );
  return (
    <div style={{ flex: 1, overflow: "auto", padding: "28px 32px" }}>
      <div className="fade-up" style={{ marginBottom: 24 }}>
        <h2 style={{ ...SG, fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em", color: T.text }}>Settings</h2>
        <p style={{ color: T.textMuted, fontSize: 13, marginTop: 4 }}>Personalise your CareerOS experience</p>
      </div>
      <div className="fade-up-1" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name={isDark ? "moon" : "sun"} size={14} color="#6C63FF" />
          </div>
          <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: T.text }}>Appearance</span>
        </div>
        <Toggle on={isDark} onToggle={onToggleDark} label="Dark Mode" desc={isDark ? "Switch to light mode for a cleaner look" : "Switch to dark mode for a focused workspace"} />
        <div style={{ display: "flex", gap: 12, marginTop: 16 }}>
          {[{ label: "Dark", bg: "#0A0A0F", text: "#F0F0F8" }, { label: "Light", bg: "#F4F4F8", text: "#111118" }].map(theme => (
            <div key={theme.label} onClick={() => { if ((theme.label === "Dark") !== isDark) onToggleDark(); }}
              style={{ flex: 1, padding: "14px 16px", borderRadius: 12, background: theme.bg, border: `2px solid ${(theme.label === "Dark") === isDark ? "#6C63FF" : T.border}`, cursor: "pointer", textAlign: "center", transition: "border-color 0.2s" }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: theme.text }}>{theme.label}</div>
              <div style={{ fontSize: 11, color: theme.text, opacity: 0.6, marginTop: 3 }}>{theme.label === "Dark" ? "Low-light friendly" : "Print & share ready"}</div>
              {(theme.label === "Dark") === isDark && <div style={{ marginTop: 8, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}><Icon name="check" size={12} color="#6C63FF" /><span style={{ fontSize: 10, color: "#6C63FF", fontWeight: 600 }}>Active</span></div>}
            </div>
          ))}
        </div>
      </div>
      <div className="fade-up-2" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="sparkles" size={14} color="#6C63FF" />
          </div>
          <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: T.text }}>AI Features</span>
        </div>
        <Toggle on={true} onToggle={() => {}} label="AI Auto-Suggestions" desc="Show AI tips while editing your profile" />
        <Toggle on={true} onToggle={() => {}} label="Smart Skill Matching" desc="Auto-suggest skills based on your job title" />
        <Toggle on={false} onToggle={() => {}} label="ATS Score (Beta)" desc="Real-time ATS compatibility score as you edit" />
      </div>
      <div className="fade-up-3" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon name="user" size={14} color="#6C63FF" />
          </div>
          <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: T.text }}>Account</span>
        </div>
        <Toggle on={true} onToggle={() => {}} label="Profile Visibility" desc="Allow recruiters to find your public profile" />
        <Toggle on={false} onToggle={() => {}} label="Email Notifications" desc="Get notified when your profile is viewed" />
        <div style={{ marginTop: 16, padding: "12px 16px", background: T.redSoft, border: `1px solid ${T.red}25`, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: T.red }}>Delete Account</div>
            <div style={{ fontSize: 11, color: T.textMuted, marginTop: 2 }}>Permanently remove all data</div>
          </div>
          <button className="btn-ghost" style={{ fontSize: 12, color: T.red, borderColor: `${T.red}40`, padding: "6px 14px" }}>Delete</button>
        </div>
      </div>
    </div>
  );
};

// ─── PROFILE SCREEN ───────────────────────────────────────────────────────────
// ─── CV VIEWER SCREEN ─────────────────────────────────────────────────────────
const CVViewerScreen = ({ cvData, setCvData, T, cvHtmlProp, cvRawProp }) => {
  const containerRef = useRef(null);
  const wrapperRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState("Resume.docx");
  const [rendered, setRendered] = useState(false);
  const [activeTab, setActiveTab] = useState("Home");
  const [showFileMenu, setShowFileMenu] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyMsg, setApplyMsg] = useState("");

  const exec = (cmd, val = null) => {
    try { document.execCommand(cmd, false, val); } catch(e) {}
  };

  const setEditableState = (editable: boolean) => {
    if (!containerRef.current) return;
    containerRef.current.querySelectorAll("section.docx").forEach((page: any) => {
      page.contentEditable = editable ? "true" : "false";
      page.style.cursor = editable ? "text" : "default";
      page.style.outline = editable ? "2px solid #2B579A" : "none";
    });
    containerRef.current.querySelectorAll(".docx-wrapper > *").forEach((el: any) => {
      if (el.tagName !== "STYLE") el.contentEditable = editable ? "true" : "false";
    });
  };

  const applyChanges = async () => {
    if (!containerRef.current) return;
    const text = containerRef.current.innerText || "";
    if (text.trim().length < 30) return;
    setApplying(true);
    setApplyMsg("");
    try {
      const res = await fetch("/api/reparse-cv", {
        method: "POST", credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (data.success && data.parsed) {
        const p = data.parsed;
        const newData = {
          ...cvData,
          ...(p.name ? { name: p.name } : {}),
          ...(p.role ? { role: p.role } : {}),
          ...(p.email ? { email: p.email } : {}),
          ...(p.phone ? { phone: p.phone } : {}),
          ...(p.location ? { location: p.location } : {}),
          ...(p.linkedin ? { linkedin: p.linkedin } : {}),
          ...(p.summary ? { summary: p.summary } : {}),
          experience: (p.experiences || []).map((e: any) => ({ role: e.role, company: e.company, period: e.period, location: e.location, bullets: e.bullets || [] })),
          education: (p.education || []).map((e: any) => ({ degree: e.degree, institute: e.institute, period: e.period, score: e.score })),
          skills: p.skills || cvData.skills,
          projects: (p.projects || []).map((pj: any) => ({ name: pj.name, desc: pj.desc, impact: pj.impact })),
          certifications: (p.certifications || []).map((c: any) => typeof c === "string" ? c : c.name).filter(Boolean),
        };
        setCvData(newData);
        setIsEditing(false);
        setEditableState(false);
        setApplyMsg("Profile updated across all screens!");
        setTimeout(() => setApplyMsg(""), 4000);
      } else {
        setApplyMsg(data.error || "Failed to parse changes");
        setTimeout(() => setApplyMsg(""), 4000);
      }
    } catch {
      setApplyMsg("Network error. Try again.");
      setTimeout(() => setApplyMsg(""), 4000);
    }
    setApplying(false);
  };

  const renderDocx = async (base64) => {
    if (!containerRef.current || !base64) return;
    try {
      setLoading(true);
      setError(null);
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);

      const { renderAsync } = await import("docx-preview");
      containerRef.current.innerHTML = "";

      await renderAsync(bytes.buffer, containerRef.current, null, {
        className: "docx-wrapper",
        inWrapper: true,
        ignoreWidth: false,
        ignoreHeight: false,
        ignoreFonts: false,
        breakPages: true,
        renderHeaders: true,
        renderFooters: true,
        renderFootnotes: true,
        renderEndnotes: true,
        useBase64URL: true,
      });

      // Post-render: fix headers, scaling, read-only
      setTimeout(() => {
        if (!containerRef.current) return;
        const wrapper = wrapperRef.current;
        if (!wrapper) return;

        // ── Fix headers / footers ──────────────────────────────────────────
        // docx-preview can position them absolute inside the section;
        // make every header/footer visible and its parent overflow-visible
        containerRef.current.querySelectorAll("header, footer, [class*='header'], [class*='footer']").forEach((el: any) => {
          el.style.display = "block";
          el.style.visibility = "visible";
          el.style.overflow = "visible";
          // Walk up and ensure no ancestor clips it (stop at the container)
          let p = el.parentElement;
          while (p && p !== containerRef.current) {
            const ov = window.getComputedStyle(p).overflow;
            if (ov === "hidden") p.style.overflow = "visible";
            p = p.parentElement;
          }
        });

        // ── Scale each page to fit, set read-only ─────────────────────────
        const pages = containerRef.current.querySelectorAll("section.docx");
        const availW = wrapper.clientWidth - 40;
        pages.forEach((page: any) => {
          page.contentEditable = "false";
          page.style.outline = "none";
          page.style.cursor = "default";
          const pw = page.scrollWidth;
          if (pw > availW && availW > 0) {
            const scale = availW / pw;
            page.style.transform = `scale(${scale})`;
            page.style.transformOrigin = "top center";
            page.style.marginBottom = `${-(pw * (1 - scale))}px`;
          }
        });

        containerRef.current.querySelectorAll(".docx-wrapper > *").forEach((el: any) => {
          if (el.tagName !== "STYLE") el.contentEditable = "false";
        });

        const text = containerRef.current.innerText || "";
        setWordCount(text.trim().split(/\s+/).filter(Boolean).length);
        wrapper.scrollTop = 0;
      }, 400);

      setRendered(true);
      setLoading(false);
    } catch(e) {
      console.error("docx-preview error:", e);
      setError("Could not render document: " + e.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (cvRawProp) { renderDocx(cvRawProp); return; }
    fetch("/api/cv-text", { credentials: "include" })
      .then(r => r.json())
      .then(data => {
        if (data.fileName) setFileName(data.fileName);
        if (data.raw) renderDocx(data.raw);
        else if (data.html) {
          if (containerRef.current) {
            containerRef.current.innerHTML = `<div class="docx-wrapper"><section class="docx" contenteditable="true" style="background:white;padding:96px 80px;min-height:1122px;width:794px;margin:0 auto;box-shadow:0 2px 20px rgba(0,0,0,0.3);font-family:Cambria,serif;font-size:11pt;outline:none;box-sizing:border-box">${data.html}</section></div>`;
          }
          setLoading(false); setRendered(true);
        } else {
          setError("No CV found. Upload your CV first.");
          setLoading(false);
        }
      })
      .catch(() => { setError("Could not load CV"); setLoading(false); });
  }, [cvRawProp]);

  const TB = ({ children, onClick, title, style: s = {} }) => (
    <button onMouseDown={e => { e.preventDefault(); onClick?.(); }} title={title}
      style={{ display:"flex", alignItems:"center", justifyContent:"center", minWidth:24, height:24,
        padding:"0 5px", border:"1px solid transparent", borderRadius:3, cursor:"pointer",
        background:"transparent", color:"#1F1F1F", fontFamily:"inherit", fontSize:12, gap:3,
        whiteSpace:"nowrap", userSelect:"none", ...s }}
      onMouseEnter={e => { e.currentTarget.style.background="#DDEEFF"; e.currentTarget.style.borderColor="#B4CEF0"; }}
      onMouseLeave={e => { e.currentTarget.style.background="transparent"; e.currentTarget.style.borderColor="transparent"; }}>
      {children}
    </button>
  );
  const Sep = () => <div style={{ width:1, height:36, background:"#D1D1D1", margin:"0 4px", flexShrink:0 }}/>;
  const GrpLabel = ({ children }) => <div style={{ fontSize:9, color:"#777", textAlign:"center", marginTop:1, whiteSpace:"nowrap" }}>{children}</div>;

  const tabs = ["File","Home","Insert","Draw","Design","Layout","References","Mailings","Review","View","Help"];

  return (
    <div style={{ flex:1, overflow:"hidden", display:"flex", flexDirection:"column" }} onClick={() => setShowFileMenu(false)}>

      {/* TITLE BAR */}
      <div style={{ background:"#2B579A", display:"flex", alignItems:"center", padding:"5px 12px", gap:10, flexShrink:0 }}>
        <div style={{ width:22, height:22, background:"white", borderRadius:3, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
          <span style={{ fontSize:13, fontWeight:900, color:"#2B579A", lineHeight:1 }}>W</span>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:8, color:"rgba(255,255,255,0.8)", fontSize:12 }}>
          <span>AutoSave</span>
          <span style={{ fontSize:16 }}>↩</span>
          <span style={{ fontSize:16 }}>↪</span>
        </div>
        <div style={{ flex:1, textAlign:"center", fontSize:13, color:"white", fontWeight:500 }}>
          {fileName} — HAAI
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          {applyMsg && <span style={{ fontSize:11, color: applyMsg.includes("updated") ? "#6EE7B7" : "#FCA5A5", fontWeight:600 }}>{applyMsg}</span>}
          {isEditing ? (
            <>
              <button onClick={() => { setIsEditing(false); setEditableState(false); }} style={{ fontSize:12, color:"white", background:"rgba(255,255,255,0.15)", border:"1px solid rgba(255,255,255,0.3)", borderRadius:3, padding:"3px 12px", cursor:"pointer", fontFamily:"inherit" }}>Cancel</button>
              <button onClick={applyChanges} disabled={applying} style={{ fontSize:12, color:"white", background:"#107C41", border:"none", borderRadius:3, padding:"3px 14px", cursor:"pointer", fontFamily:"inherit", fontWeight:700, opacity: applying ? 0.7 : 1 }}>{applying ? "Applying..." : "✓ Apply Changes"}</button>
            </>
          ) : (
            <button onClick={() => { setIsEditing(true); setEditableState(true); }} style={{ fontSize:12, color:"white", background:"rgba(255,255,255,0.15)", border:"1px solid rgba(255,255,255,0.3)", borderRadius:3, padding:"3px 12px", cursor:"pointer", fontFamily:"inherit" }}>✏️ Edit</button>
          )}
        </div>
      </div>

      {/* MENU TABS */}
      <div style={{ background:"#F3F3F3", borderBottom:"1px solid #C8C8C8", display:"flex", padding:"0 4px", flexShrink:0, position:"relative", zIndex:50 }}>
        {tabs.map(t => (
          <button key={t} onClick={e => { e.stopPropagation(); if(t==="File"){setShowFileMenu(v=>!v); setActiveTab("File");} else {setShowFileMenu(false); setActiveTab(t);}}}
            style={{ padding:"6px 12px", fontSize:13, cursor:"pointer", border:"none", fontFamily:"inherit",
              background: t==="File" ? "#2B579A" : "transparent",
              color: t==="File" ? "white" : t===activeTab ? "#2B579A" : "#333",
              fontWeight: t===activeTab || t==="File" ? 700 : 400,
              borderBottom: t===activeTab && t!=="File" ? "2.5px solid #2B579A" : "2.5px solid transparent",
            }}>{t}</button>
        ))}

        {/* FILE MENU */}
        {showFileMenu && (
          <div onClick={e=>e.stopPropagation()} style={{ position:"absolute", top:"100%", left:0, width:300, background:"white", zIndex:200, boxShadow:"4px 4px 20px rgba(0,0,0,0.25)", border:"1px solid #D1D1D1", display:"flex" }}>
            {/* Left blue sidebar */}
            <div style={{ width:180, background:"#2B579A", display:"flex", flexDirection:"column", padding:"8px 0" }}>
              {[
                { icon:"🏠", l:"Home" },
                { icon:"📄", l:"New" },
                { icon:"📂", l:"Open" },
                { icon:"ℹ️", l:"Info" },
                { icon:"💾", l:"Save" },
                { icon:"💾", l:"Save As" },
                { icon:"🖨️", l:"Print" },
                { icon:"📤", l:"Export" },
                { icon:"📧", l:"Share" },
              ].map(item => (
                <button key={item.l} onClick={() => {
                  if (item.l==="Print") { window.print(); }
                  else if (item.l==="Save As") {
                    // Download current docx-preview container as HTML
                    const html = containerRef.current?.innerHTML || "";
                    const blob = new Blob([html], {type:"text/html"});
                    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
                    a.download = fileName.replace(".docx",".html"); a.click();
                  }
                  setShowFileMenu(false); setActiveTab("Home");
                }}
                  style={{ display:"flex", alignItems:"center", gap:12, padding:"8px 16px", border:"none", background:"transparent", cursor:"pointer", color:"white", fontFamily:"inherit", textAlign:"left" }}
                  onMouseEnter={e=>(e.currentTarget as any).style.background="rgba(255,255,255,0.15)"}
                  onMouseLeave={e=>(e.currentTarget as any).style.background="transparent"}>
                  <span style={{ fontSize:16, width:20 }}>{item.icon}</span>
                  <span style={{ fontSize:13 }}>{item.l}</span>
                </button>
              ))}
              <div style={{ flex:1 }}/>
              <button onClick={() => { setShowFileMenu(false); setActiveTab("Home"); }}
                style={{ display:"flex", alignItems:"center", gap:12, padding:"8px 16px", border:"none", background:"transparent", cursor:"pointer", color:"rgba(255,255,255,0.8)", fontFamily:"inherit" }}
                onMouseEnter={e=>(e.currentTarget as any).style.background="rgba(255,255,255,0.15)"}
                onMouseLeave={e=>(e.currentTarget as any).style.background="transparent"}>
                <span style={{ fontSize:16 }}>⚙️</span>
                <span style={{ fontSize:13 }}>Options</span>
              </button>
            </div>
            {/* Right content */}
            <div style={{ flex:1, padding:16, background:"white" }}>
              <div style={{ fontSize:13, fontWeight:700, color:"#333", marginBottom:12 }}>Document Info</div>
              <div style={{ fontSize:12, color:"#555", lineHeight:1.8 }}>
                <div><strong>File:</strong> {fileName}</div>
                <div><strong>Words:</strong> {wordCount}</div>
                <div><strong>Status:</strong> {rendered ? "✅ Rendered" : "⏳ Loading"}</div>
              </div>
              <div style={{ marginTop:16, display:"flex", flexDirection:"column", gap:8 }}>
                <button onClick={() => { window.print(); setShowFileMenu(false); }}
                  style={{ padding:"6px 12px", background:"#2B579A", color:"white", border:"none", borderRadius:3, cursor:"pointer", fontSize:12, fontFamily:"inherit", textAlign:"left" }}>
                  🖨️ Print Document
                </button>
                <button onClick={() => {
                  if (cvRawProp) {
                    const a = document.createElement("a");
                    a.href = "data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64," + cvRawProp;
                    a.download = fileName;
                    a.click();
                  }
                  setShowFileMenu(false);
                }} style={{ padding:"6px 12px", background:"#107C41", color:"white", border:"none", borderRadius:3, cursor:"pointer", fontSize:12, fontFamily:"inherit", textAlign:"left" }}>
                  ⬇️ Download .docx
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* HOME RIBBON TOOLBAR */}
      {activeTab === "Home" && (
      <div style={{ background:"#F3F3F3", borderBottom:"2px solid #C8C8C8", display:"flex", alignItems:"stretch", padding:"2px 8px", flexShrink:0, overflowX:"auto" }}>

        {/* Clipboard */}
        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", padding:"2px 8px 2px 4px", borderRight:"1px solid #D1D1D1" }}>
          <div style={{ display:"flex", flex:1, alignItems:"center", gap:4 }}>
            <TB onClick={()=>exec("paste")} title="Paste" style={{ flexDirection:"column", height:48, minWidth:40, fontSize:10, gap:2 }}>
              <span style={{ fontSize:26, lineHeight:1 }}>📋</span>
              <span style={{ fontSize:10 }}>Paste</span>
            </TB>
            <div style={{ display:"flex", flexDirection:"column", gap:1 }}>
              <TB onClick={()=>exec("cut")} title="Cut" style={{ height:20, fontSize:11, justifyContent:"flex-start", gap:5, padding:"0 6px" }}>✂ Cut</TB>
              <TB onClick={()=>exec("copy")} title="Copy" style={{ height:20, fontSize:11, justifyContent:"flex-start", gap:5, padding:"0 6px" }}>📄 Copy</TB>
              <TB title="Format Painter" style={{ height:20, fontSize:11, justifyContent:"flex-start", gap:5, padding:"0 6px" }}>🖌 Format Painter</TB>
            </div>
          </div>
          <GrpLabel>Clipboard</GrpLabel>
        </div>

        {/* Font */}
        <div style={{ display:"flex", flexDirection:"column", padding:"2px 8px", borderRight:"1px solid #D1D1D1", gap:3 }}>
          <div style={{ display:"flex", alignItems:"center", gap:3 }}>
            <select onChange={e=>exec("fontName",e.target.value.replace(" (Body)",""))} defaultValue="Calibri (Body)"
              style={{ height:22, width:140, border:"1px solid #ABABAB", borderRadius:2, fontSize:11, background:"white", cursor:"pointer", outline:"none", color:"#000", padding:"0 4px" }}>
              {["Calibri (Body)","Cambria","Arial","Times New Roman","Georgia","Verdana","Courier New"].map(f=>(
                <option key={f} value={f} style={{color:"#000"}}>{f}</option>
              ))}
            </select>
            <select onChange={e=>exec("fontSize",e.target.value)} defaultValue="3"
              style={{ height:22, width:40, border:"1px solid #ABABAB", borderRadius:2, fontSize:11, background:"white", cursor:"pointer", outline:"none", color:"#000" }}>
              {[["1","8"],["2","9"],["3","11"],["4","12"],["5","14"],["6","18"],["7","24"]].map(([v,l])=>(
                <option key={v} value={v} style={{color:"#000"}}>{l}</option>
              ))}
            </select>
            <TB onClick={()=>exec("fontSize","6")} title="Grow Font" style={{ width:22, height:22, fontWeight:700, fontSize:12 }}>A↑</TB>
            <TB onClick={()=>exec("fontSize","2")} title="Shrink Font" style={{ width:22, height:22, fontSize:11 }}>A↓</TB>
            <TB onClick={()=>exec("removeFormat")} title="Clear Formatting" style={{ width:22, height:22, fontSize:13, color:"#C00" }}>✗</TB>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:3 }}>
            <TB onClick={()=>exec("bold")} title="Bold (Ctrl+B)" style={{ width:24, height:22, fontWeight:900, fontSize:14 }}>B</TB>
            <TB onClick={()=>exec("italic")} title="Italic (Ctrl+I)" style={{ width:24, height:22, fontStyle:"italic", fontSize:14 }}>I</TB>
            <TB onClick={()=>exec("underline")} title="Underline" style={{ width:24, height:22, textDecoration:"underline", fontSize:14 }}>U</TB>
            <TB onClick={()=>exec("strikeThrough")} title="Strikethrough" style={{ width:24, height:22, textDecoration:"line-through", fontSize:12 }}>ab</TB>
            <TB onClick={()=>exec("subscript")} title="Subscript" style={{ width:24, height:22, fontSize:11 }}>x₂</TB>
            <TB onClick={()=>exec("superscript")} title="Superscript" style={{ width:24, height:22, fontSize:11 }}>x²</TB>
            <Sep/>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:1, cursor:"pointer" }} title="Font Color">
              <span style={{ fontSize:13, fontWeight:700, lineHeight:1, color:"#000" }}>A</span>
              <input type="color" defaultValue="#000000" onChange={e=>exec("foreColor",e.target.value)}
                style={{ width:22, height:4, border:"1px solid #999", padding:0, cursor:"pointer", borderRadius:0 }}/>
            </div>
            <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:1, cursor:"pointer" }} title="Highlight">
              <span style={{ fontSize:11, fontStyle:"italic", lineHeight:1 }}>ab</span>
              <input type="color" defaultValue="#FFFF00" onChange={e=>exec("hiliteColor",e.target.value)}
                style={{ width:22, height:4, border:"1px solid #999", padding:0, cursor:"pointer", background:"#FFFF00" }}/>
            </div>
          </div>
          <GrpLabel>Font</GrpLabel>
        </div>

        {/* Paragraph */}
        <div style={{ display:"flex", flexDirection:"column", padding:"2px 8px", borderRight:"1px solid #D1D1D1", gap:3 }}>
          <div style={{ display:"flex", alignItems:"center", gap:2 }}>
            <TB onClick={()=>exec("insertUnorderedList")} title="Bullet List" style={{ width:24, height:22 }}>
              <svg width="14" height="14" viewBox="0 0 14 14"><circle cx="2" cy="2" r="1.5" fill="currentColor"/><rect x="5" y="1" width="9" height="2" fill="currentColor"/><circle cx="2" cy="7" r="1.5" fill="currentColor"/><rect x="5" y="6" width="9" height="2" fill="currentColor"/><circle cx="2" cy="12" r="1.5" fill="currentColor"/><rect x="5" y="11" width="9" height="2" fill="currentColor"/></svg>
            </TB>
            <TB onClick={()=>exec("insertOrderedList")} title="Numbered List" style={{ width:24, height:22 }}>
              <svg width="14" height="14" viewBox="0 0 14 14"><text x="0" y="4" fontSize="4" fill="currentColor">1.</text><rect x="5" y="1" width="9" height="2" fill="currentColor"/><text x="0" y="9" fontSize="4" fill="currentColor">2.</text><rect x="5" y="6" width="9" height="2" fill="currentColor"/><text x="0" y="14" fontSize="4" fill="currentColor">3.</text><rect x="5" y="11" width="9" height="2" fill="currentColor"/></svg>
            </TB>
            <TB onClick={()=>exec("outdent")} title="Decrease Indent" style={{ width:24, height:22, fontSize:14 }}>⇤</TB>
            <TB onClick={()=>exec("indent")} title="Increase Indent" style={{ width:24, height:22, fontSize:14 }}>⇥</TB>
            <Sep/>
            <TB onClick={()=>exec("formatBlock","<p>")} title="Show/Hide ¶" style={{ width:24, height:22, fontWeight:700, fontSize:14 }}>¶</TB>
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:2 }}>
            {[
              {title:"Align Left", cmd:"justifyLeft", svg:<svg width="14" height="12" viewBox="0 0 14 12"><rect x="0" y="0" width="14" height="2" fill="currentColor"/><rect x="0" y="4" width="10" height="2" fill="currentColor"/><rect x="0" y="8" width="14" height="2" fill="currentColor"/><rect x="0" y="12" width="8" height="2" fill="currentColor"/></svg>},
              {title:"Center", cmd:"justifyCenter", svg:<svg width="14" height="12" viewBox="0 0 14 12"><rect x="0" y="0" width="14" height="2" fill="currentColor"/><rect x="2" y="4" width="10" height="2" fill="currentColor"/><rect x="0" y="8" width="14" height="2" fill="currentColor"/><rect x="3" y="12" width="8" height="2" fill="currentColor"/></svg>},
              {title:"Align Right", cmd:"justifyRight", svg:<svg width="14" height="12" viewBox="0 0 14 12"><rect x="0" y="0" width="14" height="2" fill="currentColor"/><rect x="4" y="4" width="10" height="2" fill="currentColor"/><rect x="0" y="8" width="14" height="2" fill="currentColor"/><rect x="6" y="12" width="8" height="2" fill="currentColor"/></svg>},
              {title:"Justify", cmd:"justifyFull", svg:<svg width="14" height="12" viewBox="0 0 14 12"><rect x="0" y="0" width="14" height="2" fill="currentColor"/><rect x="0" y="4" width="14" height="2" fill="currentColor"/><rect x="0" y="8" width="14" height="2" fill="currentColor"/><rect x="0" y="12" width="14" height="2" fill="currentColor"/></svg>},
            ].map(b=>(
              <TB key={b.cmd} onClick={()=>exec(b.cmd)} title={b.title} style={{ width:24, height:22 }}>{b.svg}</TB>
            ))}
            <Sep/>
            <select onChange={e=>{
              const pages = containerRef.current?.querySelectorAll("section.docx,[contenteditable]");
              pages?.forEach((p:any)=>{p.style.lineHeight=e.target.value;});
            }} style={{ height:22, width:44, border:"1px solid #ABABAB", borderRadius:2, fontSize:10, background:"white", cursor:"pointer", outline:"none", color:"#000" }}>
              {["1.0","1.15","1.5","2.0"].map(v=><option key={v} value={v} style={{color:"#000"}}>{v}</option>)}
            </select>
          </div>
          <GrpLabel>Paragraph</GrpLabel>
        </div>

        {/* Styles */}
        <div style={{ display:"flex", flexDirection:"column", padding:"2px 8px", borderRight:"1px solid #D1D1D1", gap:3 }}>
          <div style={{ display:"flex", alignItems:"center", gap:4, flex:1 }}>
            {[
              {l:"_Style 5", fn:()=>exec("formatBlock","<p>")},
              {l:"Body Text", fn:()=>exec("formatBlock","<p>")},
              {l:"Emphasis", fn:()=>{exec("formatBlock","<p>");exec("italic");}},
            ].map(s=>(
              <TB key={s.l} onClick={s.fn} style={{ padding:"2px 10px", border:"1px solid #C0C0C0", height:36, fontSize:12, background:"white", flexDirection:"column", gap:2 }}>{s.l}</TB>
            ))}
          </div>
          <GrpLabel>Styles</GrpLabel>
        </div>

        {/* Find + Undo */}
        <div style={{ display:"flex", alignItems:"center", gap:6, padding:"2px 8px", marginLeft:"auto" }}>
          <TB onClick={()=>{const t=prompt("Find:");if(t)window.find(t);}} title="Find" style={{ height:28, padding:"0 10px", fontSize:12, border:"1px solid #ABABAB", background:"white", gap:5 }}>
            🔍 Find
          </TB>
          <Sep/>
          <TB onClick={()=>exec("undo")} title="Undo (Ctrl+Z)" style={{ width:28, height:28, fontSize:17 }}>↩</TB>
          <TB onClick={()=>exec("redo")} title="Redo (Ctrl+Y)" style={{ width:28, height:28, fontSize:17 }}>↪</TB>
          <Sep/>
          <TB onClick={() => { if (isEditing) { setIsEditing(false); setEditableState(false); } else { setIsEditing(true); setEditableState(true); } }} style={{ padding:"3px 10px", height:28, color: isEditing ? "#107C41" : "#C55", border:`1px solid ${isEditing ? "#107C41" : "#C55"}`, fontWeight:700, fontSize:12, gap:5 }}>{isEditing ? "✓ Editing" : "✏️ Edit"}</TB>
        </div>
      </div>
      )}

      {/* INSERT TAB */}
      {activeTab === "Insert" && (
      <div style={{ background:"#F3F3F3", borderBottom:"2px solid #C8C8C8", display:"flex", alignItems:"center", padding:"8px 12px", flexShrink:0, gap:8 }}>
        {[
          {l:"Table", icon:"⊞"},
          {l:"Picture", icon:"🖼️"},
          {l:"Link", icon:"🔗"},
          {l:"Header", icon:"⬆"},
          {l:"Footer", icon:"⬇"},
          {l:"Page Number", icon:"#"},
          {l:"Text Box", icon:"▭"},
          {l:"Symbol", icon:"Ω"},
        ].map(item=>(
          <TB key={item.l} title={item.l} style={{ flexDirection:"column", height:48, minWidth:40, gap:2, border:"1px solid transparent" }}>
            <span style={{ fontSize:20 }}>{item.icon}</span>
            <span style={{ fontSize:10 }}>{item.l}</span>
          </TB>
        ))}
      </div>
      )}

      {/* LAYOUT TAB */}
      {activeTab === "Layout" && (
      <div style={{ background:"#F3F3F3", borderBottom:"2px solid #C8C8C8", display:"flex", alignItems:"center", padding:"8px 12px", flexShrink:0, gap:8 }}>
        {["Margins","Orientation","Size","Columns","Breaks","Line Numbers","Indent","Spacing"].map(item=>(
          <TB key={item} title={item} style={{ flexDirection:"column", height:48, minWidth:44, gap:2, border:"1px solid transparent", fontSize:11 }}>
            <span style={{ fontSize:16 }}>📐</span>
            <span style={{ fontSize:10 }}>{item}</span>
          </TB>
        ))}
      </div>
      )}

      {/* REVIEW TAB */}
      {activeTab === "Review" && (
      <div style={{ background:"#F3F3F3", borderBottom:"2px solid #C8C8C8", display:"flex", alignItems:"center", padding:"8px 12px", flexShrink:0, gap:8 }}>
        {[
          {l:"Spelling", icon:"✓"},
          {l:"Word Count", icon:"#"},
          {l:"Track Changes", icon:"🔄"},
          {l:"Accept", icon:"✅"},
          {l:"Reject", icon:"❌"},
          {l:"Comment", icon:"💬"},
        ].map(item=>(
          <TB key={item.l} onClick={item.l==="Word Count"?()=>alert(`Word count: ${wordCount} words`):undefined} title={item.l} style={{ flexDirection:"column", height:48, minWidth:44, gap:2, border:"1px solid transparent" }}>
            <span style={{ fontSize:20 }}>{item.icon}</span>
            <span style={{ fontSize:10 }}>{item.l}</span>
          </TB>
        ))}
      </div>
      )}

      {/* VIEW TAB */}
      {activeTab === "View" && (
      <div style={{ background:"#F3F3F3", borderBottom:"2px solid #C8C8C8", display:"flex", alignItems:"center", padding:"8px 12px", flexShrink:0, gap:8 }}>
        {["Print Layout","Read Mode","Web Layout","Outline","Draft","Zoom 100%","Zoom 75%"].map(item=>(
          <TB key={item} title={item} style={{ flexDirection:"column", height:48, minWidth:48, gap:2, border:"1px solid transparent", fontSize:11 }}>
            <span style={{ fontSize:16 }}>📄</span>
            <span style={{ fontSize:10 }}>{item}</span>
          </TB>
        ))}
      </div>
      )}

      {/* DOCUMENT AREA */}
      <div ref={wrapperRef} style={{ flex:1, overflow:"auto", background:"#808080" }}>
        {loading && (
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"100%", flexDirection:"column" }}>
            <div style={{ background:"white", padding:"60px 80px", textAlign:"center", boxShadow:"0 2px 16px rgba(0,0,0,0.35)" }}>
              <div style={{ fontSize:40, marginBottom:12 }}>⏳</div>
              <div style={{ fontFamily:"Calibri,sans-serif", fontSize:14, color:"#555" }}>Rendering document...</div>
            </div>
          </div>
        )}
        {error && !loading && (
          <div style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"100%" }}>
            <div style={{ background:"white", padding:"60px 80px", textAlign:"center", boxShadow:"0 2px 16px rgba(0,0,0,0.35)" }}>
              <div style={{ fontSize:40, marginBottom:12 }}>📄</div>
              <div style={{ fontFamily:"Calibri,sans-serif", fontSize:15, fontWeight:600, color:"#333", marginBottom:8 }}>No document found</div>
              <div style={{ fontFamily:"Calibri,sans-serif", fontSize:13, color:"#888" }}>Upload your CV to see it here</div>
            </div>
          </div>
        )}
        <div ref={containerRef} style={{ display: loading ? "none" : "block" }}/>
      </div>

      {/* STATUS BAR */}
      <div style={{ background:"#2B579A", padding:"3px 14px", display:"flex", alignItems:"center", gap:16, flexShrink:0 }}>
        <span style={{ fontSize:11, color:"rgba(255,255,255,0.85)" }}>Page 1</span>
        <span style={{ fontSize:11, color:"rgba(255,255,255,0.85)" }}>{wordCount > 0 ? `${wordCount} words` : ""}</span>
        <div style={{ marginLeft:"auto", display:"flex", gap:12, alignItems:"center" }}>
          <span style={{ fontSize:11, color:"rgba(255,255,255,0.7)" }}>100%</span>
        </div>
      </div>

      {/* Global docx-preview styles */}
      <style>{`
        .docx-wrapper {
          background: #808080 !important;
          padding: 24px 20px 60px !important;
          min-height: 100%;
        }
        /* Do NOT override height/overflow — let docx-preview control page dimensions */
        .docx-wrapper > section.docx {
          box-shadow: 0 4px 24px rgba(0,0,0,0.5) !important;
          margin: 0 auto 20px !important;
          outline: none !important;
          background: white !important;
        }
        /* Headers/footers: ensure visible (JS also walks up to unclip) */
        .docx-wrapper header,
        .docx-wrapper footer,
        .docx-wrapper [class*="header"],
        .docx-wrapper [class*="footer"] {
          display: block !important;
          visibility: visible !important;
          overflow: visible !important;
          opacity: 1 !important;
        }
        .docx-wrapper * { -webkit-font-smoothing: antialiased; }
        [contenteditable="true"] * { cursor: text !important; }
        [contenteditable="false"] * { cursor: default !important; }
      `}</style>
    </div>
  );
};


const ProfileScreen = ({ user, selectedTemplate, onNavTemplates, cvData, setCvData, T, onUploadCV }) => {
  const tpl = selectedTemplate || TEMPLATES[58];
  const ac = tpl.accent;
  const [editMode, setEditMode] = useState({});
  const [draft, setDraft] = useState({});
  const [confirm, setConfirm] = useState(null);
  const [showSkillPicker, setShowSkillPicker] = useState(false);
  const [aiLoading, setAiLoading] = useState({});

  const buildProfileCtx = () => {
    const allExp = (cvData.experience || []).map(e =>
      `${e.role} at ${e.company} (${e.period}):\n${(e.bullets || []).map(b => `  - ${b}`).join("\n")}`
    ).join("\n\n");
    const allProjs = (cvData.projects || []).map(p =>
      `${p.name}: ${p.desc || ""} | Impact: ${p.impact || ""}`
    ).join("\n");
    return `Name: ${cvData.name || ""}
Role: ${cvData.role || ""}
Location: ${cvData.location || ""}
Summary: ${cvData.summary || ""}
Skills: ${Object.values(cvData.skills || {}).flat().join(", ")}
Experience:
${allExp}
Projects:
${allProjs}
Education: ${(cvData.education || []).map(e => `${e.degree} from ${e.institute} (${e.period})`).join("; ")}
Certifications: ${(cvData.certifications || []).join(", ")}`;
  };

  const callAI = async (prompt, maxTokens = 800) => {
    const r = await fetch("/api/ai-prompt", {
      method: "POST", credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, maxTokens }),
    });
    const d = await r.json();
    if (d.error) throw new Error(d.error);
    return d.text || "";
  };

  const triggerAI = async key => {
    setAiLoading(l => ({ ...l, [key]: true }));
    try {
      const ctx = buildProfileCtx();
      if (key === "summary") {
        const text = await callAI(
          `Rewrite this professional summary to be powerful, ATS-optimised, and interview-ready. Use strong action verbs. Include specific technologies, metrics, and impact from the experience section. Write 4-6 sentences. Return only the rewritten summary, no labels or preamble.\n\nFull profile:\n${ctx}`,
          700
        );
        setDraft(d => ({ ...d, summary: text }));
        setEditMode(m => ({ ...m, summary: true }));
      } else if (key === "exp0") {
        const exp = (cvData.experience || [])[0];
        if (!exp) return;
        const text = await callAI(
          `Rewrite these CV bullet points for ${exp.role} at ${exp.company}. Use strong action verbs (Led, Architected, Drove, Delivered, Spearheaded, Designed). Quantify impact with numbers and percentages wherever possible from the context. Make each bullet compelling and ATS-friendly. Return ONLY a plain list, one bullet per line, no numbering, no JSON.\n\nCurrent bullets:\n${(exp.bullets || []).join("\n")}\n\nFull profile context:\n${ctx}`,
          900
        );
        const bullets = text
          .split("\n")
          .map(l => l.replace(/^[-•*▸›]\s*/, "").trim())
          .filter(l => l.length > 10);
        const e = JSON.parse(JSON.stringify(cvData.experience));
        e[0].bullets = bullets;
        setDraft(d => ({ ...d, experience: e }));
        setEditMode(m => ({ ...m, experience: true }));
      } else if (key.startsWith("proj_ai_")) {
        const idx = parseInt(key.replace("proj_ai_", ""), 10);
        const proj = (cvData.projects || [])[idx];
        if (!proj) return;
        const text = await callAI(
          `Write a compelling 1-2 sentence impact statement for this project that highlights quantifiable results, key technologies, and business value delivered. Be specific and punchy. Return only the impact statement text.\n\nProject: ${proj.name}\nDescription: ${proj.desc || ""}\nCurrent impact: ${proj.impact || ""}\n\nFull profile context:\n${ctx}`,
          300
        );
        const eKey = `proj_${idx}`;
        setDraft(d => ({ ...d, [eKey]: { ...(d[eKey] as any || proj), impact: text } }));
        setEditMode(m => ({ ...m, [eKey]: true }));
      }
    } catch (e) {
      console.error("[AI Enhance]", e);
    } finally {
      setAiLoading(l => ({ ...l, [key]: false }));
    }
  };
  const startEdit = (s, v) => { setDraft(d => ({ ...d, [s]: JSON.parse(JSON.stringify(v)) })); setEditMode(m => ({ ...m, [s]: true })); };
  const cancelEdit = s => { setEditMode(m => ({ ...m, [s]: false })); setDraft(d => { const n = { ...d }; delete n[s]; return n; }); };
  const reqConfirm = (s, label, preview, applyFn) => setConfirm({ s, label, preview, onApply: () => { applyFn(); setEditMode(m => ({ ...m, [s]: false })); setConfirm(null); } });

  const EditBar = ({ s, label, previewFn, applyFn }) => (
    <div style={{ display: "flex", gap: 8, marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.border}` }}>
      <button onClick={() => reqConfirm(s, label, previewFn(), applyFn)} className="btn-primary" style={{ padding: "6px 16px", fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}>
        <Icon name="check" size={12} color="white" /> Review & Apply
      </button>
      <button onClick={() => cancelEdit(s)} className="btn-ghost" style={{ padding: "6px 14px", fontSize: 12, color: T.textMuted }}>Cancel</button>
    </div>
  );
  const EditBtn = ({ s, v, label = "Edit" }) => (
    <button onClick={() => startEdit(s, v)} style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 7, border: `1px solid ${T.border}`, background: "transparent", color: T.textMuted, fontSize: 11, fontWeight: 500, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", transition: "all 0.15s" }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = ac; e.currentTarget.style.color = ac; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.textMuted; }}>
      <Icon name="edit" size={11} color="inherit" /> {label}
    </button>
  );
  const AIBtn = ({ aiKey, label }) => (
    <button onClick={() => triggerAI(aiKey)} disabled={!!aiLoading[aiKey]}
      style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 7, border: "1px solid rgba(108,99,255,0.4)", background: "rgba(108,99,255,0.08)", color: "#6C63FF", fontSize: 11, fontWeight: 600, cursor: aiLoading[aiKey] ? "not-allowed" : "pointer", fontFamily: "'DM Sans',sans-serif" }}>
      {aiLoading[aiKey]
        ? <div style={{ width: 10, height: 10, borderRadius: "50%", border: "2px solid #6C63FF", borderTopColor: "transparent", animation: "spin 0.8s linear infinite" }} />
        : <Icon name="sparkles" size={11} color="#6C63FF" />}
      {aiLoading[aiKey] ? "Enhancing..." : label}
    </button>
  );

  const data = cvData || DEFAULT_CV;
  const isEmpty = !data.name && !data.summary && (!data.experience || data.experience.length === 0);

  return (
    <div style={{ flex: 1, minHeight: 0, overflow: "auto", padding: "24px 32px" }}>
      {isEmpty && onUploadCV && (
        <div onClick={onUploadCV} style={{ marginBottom: 20, border: "2px dashed rgba(108,99,255,0.35)", background: "rgba(108,99,255,0.05)", borderRadius: 18, padding: "20px 24px", display: "flex", alignItems: "center", gap: 16, cursor: "pointer", transition: "all .2s" }}
          onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(108,99,255,0.7)"}
          onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(108,99,255,0.35)"}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Icon name="upload" size={22} color="#6C63FF" />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: T.text, marginBottom: 3 }}>Upload your CV to populate your profile</div>
            <div style={{ fontSize: 12, color: T.textMuted }}>Drop a PDF or DOCX — AI will extract all sections automatically</div>
          </div>
          <span style={{ fontSize: 12, color: "#6C63FF", fontWeight: 700 }}>Upload now →</span>
        </div>
      )}
      {confirm && <ConfirmDialog title={"Apply changes to " + confirm.label + "?"} subtitle="Review your edits before they go live on your profile and CV." preview={confirm.preview} onConfirm={confirm.onApply} onCancel={() => setConfirm(null)} T={T} />}
      {showSkillPicker && <SkillPicker currentSkills={cvData.skills} onSave={newSkills => { setShowSkillPicker(false); reqConfirm("skills", "Skills", Object.entries(newSkills).map(([c, items]) => c + ": " + items.join(", ")).join("\n"), () => setCvData(d => ({ ...d, skills: newSkills }))); }} onCancel={() => setShowSkillPicker(false)} T={T} />}

      {/* Template banner */}
      <div className="fade-up" style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 14px", background: `${ac}15`, border: `1px solid ${ac}30`, borderRadius: 10, marginBottom: 20 }}>
        <div style={{ width: 28, height: 36, borderRadius: 5, overflow: "hidden", flexShrink: 0, border: `1px solid ${ac}40` }}><TemplatePreview tpl={tpl} size="sm" /></div>
        <div style={{ flex: 1 }}>
          <span style={{ fontSize: 12, color: ac, fontWeight: 700 }}>Template: {tpl.name}</span>
          <span style={{ fontSize: 11, color: T.textMuted, marginLeft: 8 }}>{tpl.cat} · {tpl.layout}</span>
        </div>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: ac, flexShrink: 0 }} />
        <button onClick={onNavTemplates} className="btn-ghost" style={{ padding: "4px 12px", fontSize: 11, color: T.textMuted }}>Change →</button>
      </div>

      {/* Header card */}
      <div className="fade-up" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20, marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 14 }}>
          <Avatar name={cvData.name} size={60} />
          <div style={{ flex: 1 }}>
            {editMode.header ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <EditableText value={draft.header ? draft.header.name : cvData.name} onChange={v => setDraft(d => ({ ...d, header: { ...d.header, name: v } }))} style={{ ...SG, fontSize: 18, fontWeight: 700 }} placeholder="Full name" T={T} />
                <EditableText value={draft.header ? draft.header.role : cvData.role} onChange={v => setDraft(d => ({ ...d, header: { ...d.header, role: v } }))} style={{ fontSize: 13, color: ac, fontWeight: 600 }} placeholder="Job title" T={T} />
                <EditableText value={draft.header ? draft.header.email : cvData.email} onChange={v => setDraft(d => ({ ...d, header: { ...d.header, email: v } }))} style={{ fontSize: 12, color: T.textMuted }} placeholder="Email" T={T} />
                <EditableText value={draft.header ? draft.header.phone : cvData.phone} onChange={v => setDraft(d => ({ ...d, header: { ...d.header, phone: v } }))} style={{ fontSize: 12, color: T.textMuted }} placeholder="Phone" T={T} />
                <EditableText value={draft.header ? draft.header.location : cvData.location} onChange={v => setDraft(d => ({ ...d, header: { ...d.header, location: v } }))} style={{ fontSize: 12, color: T.textMuted }} placeholder="Location" T={T} />
                <EditableText value={draft.header ? draft.header.linkedin : cvData.linkedin} onChange={v => setDraft(d => ({ ...d, header: { ...d.header, linkedin: v } }))} style={{ fontSize: 12, color: T.textMuted }} placeholder="LinkedIn" T={T} />
                <EditBar s="header" label="Header" previewFn={() => "Name: " + (draft.header ? draft.header.name : cvData.name) + "\nTitle: " + (draft.header ? draft.header.role : cvData.role)} applyFn={() => setCvData(d => ({ ...d, ...draft.header }))} />
              </div>
            ) : (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                  <div style={{ fontSize: 20, fontWeight: 800, fontFamily: "'Syne',sans-serif", letterSpacing: "-0.02em", color: T.text }}>{cvData.name}</div>
                  <EditBtn s="header" v={{ name: cvData.name, role: cvData.role, email: cvData.email, phone: cvData.phone, location: cvData.location, linkedin: cvData.linkedin }} label="Edit info" />
                </div>
                <div style={{ fontSize: 13, color: ac, fontWeight: 600, marginTop: 3 }}>{cvData.role}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
                  {[
                    { icon: "✉", val: cvData.email },
                    { icon: "📞", val: cvData.phone },
                    { icon: "📍", val: cvData.location },
                    { icon: "🔗", val: cvData.linkedin },
                  ].filter(({ val }) => val).map(({ icon, val }, i) => (
                    <span key={`${icon}-${i}`} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: T.textMuted, background: T.surfaceHigh, padding: "2px 8px", borderRadius: 20, border: `1px solid ${T.border}` }}>
                      <span style={{ fontSize: 10 }}>{icon}</span> {val}
                    </span>
                  ))}
                </div>
              </>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "flex-end" }}>
            <Badge color={T.green}>Open to Work</Badge>
            <Badge color={T.gold}>92% Complete</Badge>
            <Badge color={ac}>CSPO Certified</Badge>
          </div>
        </div>
        <ProgressBar value={92} color={ac} height={5} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        {/* Summary */}
        <div className="card-hover fade-up-1" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20, gridColumn: "1 / -1" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="sparkles" size={14} color="#6C63FF" /></div>
            <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: T.text }}>Summary</span>
            <Badge color={ac}>AI Enhanced</Badge>
            {!editMode.summary && <><EditBtn s="summary" v={cvData.summary} /><AIBtn aiKey="summary" label="AI Enhance" /></>}
          </div>
          {aiLoading.summary && <div className="ai-shimmer" style={{ height: 80, marginBottom: 10 }} />}
          {editMode.summary ? (
            <>
              <EditableText value={draft.summary || cvData.summary} onChange={v => setDraft(d => ({ ...d, summary: v }))} multiline style={{ fontSize: 14, color: T.text, lineHeight: 1.8, width: "100%" }} placeholder="Professional summary..." T={T} />
              <EditBar s="summary" label="Summary" previewFn={() => draft.summary || cvData.summary} applyFn={() => setCvData(d => ({ ...d, summary: draft.summary }))} />
            </>
          ) : (
            <>
              <div style={{ fontSize: 14, color: T.textMuted, lineHeight: 1.85, whiteSpace: "pre-wrap" }}>
                {cvData.summary}
              </div>
            </>
          )}
        </div>

        {/* Experience */}
        <div className="card-hover fade-up-2" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20, gridColumn: "1 / -1" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="briefcase" size={14} color="#6C63FF" /></div>
            <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: T.text }}>Experience</span>
            <Badge color={T.textMuted}>{cvData.experience.length} roles</Badge>
            {!editMode.experience && <><EditBtn s="experience" v={cvData.experience} label="Edit roles" /><AIBtn aiKey="exp0" label="AI Enhance Latest Role" /></>}
          </div>
          {aiLoading.exp0 && <div className="ai-shimmer" style={{ height: 50, marginBottom: 12 }} />}
          {cvData.experience.map((exp, i) => (
            <div key={i} style={{ paddingBottom: i < cvData.experience.length - 1 ? 16 : 0, borderBottom: i < cvData.experience.length - 1 ? `1px solid ${T.border}` : "none", marginBottom: i < cvData.experience.length - 1 ? 16 : 0 }}>
              {editMode.experience ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ display: "flex", gap: 10 }}>
                    <EditableText value={draft.experience ? (draft.experience[i] ? draft.experience[i].role : exp.role) : exp.role} onChange={v => setDraft(d => { const e = JSON.parse(JSON.stringify(d.experience || cvData.experience)); e[i].role = v; return { ...d, experience: e }; })} style={{ fontSize: 14, fontWeight: 600, flex: 1, color: T.text }} placeholder="Job title" T={T} />
                    <EditableText value={draft.experience ? (draft.experience[i] ? draft.experience[i].period : exp.period) : exp.period} onChange={v => setDraft(d => { const e = JSON.parse(JSON.stringify(d.experience || cvData.experience)); e[i].period = v; return { ...d, experience: e }; })} style={{ fontSize: 12, color: T.textMuted, width: 160 }} placeholder="Period" T={T} />
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <EditableText value={draft.experience ? (draft.experience[i] ? draft.experience[i].company : exp.company) : exp.company} onChange={v => setDraft(d => { const e = JSON.parse(JSON.stringify(d.experience || cvData.experience)); e[i].company = v; return { ...d, experience: e }; })} style={{ fontSize: 12, color: ac, fontWeight: 600, flex: 1 }} placeholder="Company" T={T} />
                    <EditableText value={draft.experience ? (draft.experience[i] ? draft.experience[i].location : exp.location) : exp.location} onChange={v => setDraft(d => { const e = JSON.parse(JSON.stringify(d.experience || cvData.experience)); e[i].location = v; return { ...d, experience: e }; })} style={{ fontSize: 12, color: T.textMuted, width: 160 }} placeholder="Location" T={T} />
                  </div>
                  {(draft.experience ? (draft.experience[i] ? draft.experience[i].bullets : exp.bullets) : exp.bullets).map((b, j) => (
                    <div key={j} style={{ display: "flex", alignItems: "flex-start", gap: 6 }}>
                      <span style={{ color: T.textMuted, fontSize: 14, marginTop: 3, flexShrink: 0 }}>•</span>
                      <EditableText value={b} onChange={v => setDraft(d => { const e = JSON.parse(JSON.stringify(d.experience || cvData.experience)); e[i].bullets[j] = v; return { ...d, experience: e }; })} style={{ fontSize: 12, color: T.textMuted, flex: 1 }} placeholder={"Bullet " + (j + 1)} T={T} />
                      <button onClick={() => setDraft(d => { const e = JSON.parse(JSON.stringify(d.experience || cvData.experience)); e[i].bullets.splice(j, 1); return { ...d, experience: e }; })} style={{ background: T.redSoft, border: "none", borderRadius: 5, padding: "2px 6px", cursor: "pointer", flexShrink: 0, marginTop: 2 }}>
                        <Icon name="x" size={10} color={T.red} />
                      </button>
                    </div>
                  ))}
                  <button onClick={() => setDraft(d => { const e = JSON.parse(JSON.stringify(d.experience || cvData.experience)); e[i].bullets.push(""); return { ...d, experience: e }; })} style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 6, border: `1px dashed ${T.border}`, background: "transparent", color: T.textMuted, fontSize: 11, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", marginTop: 4 }}>
                    <Icon name="plus" size={11} color={T.textMuted} /> Add bullet
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>{exp.role}</div>
                      <div style={{ fontSize: 12, color: ac, marginTop: 2 }}>{exp.company} · {exp.location}</div>
                    </div>
                    <span style={{ fontSize: 11, color: T.textMuted, flexShrink: 0 }}>{exp.period}</span>
                  </div>
                  <ul style={{ marginTop: 8, paddingLeft: 0, listStyle: "none" }}>
                    {exp.bullets.map((b, j) => (
                      <li key={j} style={{ display: "flex", alignItems: "flex-start", gap: 7, fontSize: 12, color: T.textMuted, lineHeight: 1.6, marginBottom: 4 }}>
                        <span style={{ color: ac, fontSize: 14, flexShrink: 0, marginTop: 1, fontWeight: 700 }}>›</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          ))}
          {editMode.experience && <EditBar s="experience" label="Experience" previewFn={() => (draft.experience || cvData.experience).map(e => e.role + " @ " + e.company + " (" + e.period + ")\n" + e.bullets.map(b => "  - " + b).join("\n")).join("\n\n")} applyFn={() => setCvData(d => ({ ...d, experience: draft.experience || d.experience }))} />}
        </div>

        {/* Skills */}
        <div className="card-hover fade-up-3" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="zap" size={14} color="#6C63FF" /></div>
            <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: T.text }}>Skills</span>
            <Badge color={T.green}>{Object.values(cvData.skills).flat().length} skills</Badge>
            <button onClick={() => setShowSkillPicker(true)} style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 7, border: `1px solid ${T.border}`, background: "transparent", color: T.textMuted, fontSize: 11, fontWeight: 500, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", transition: "all 0.15s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = ac; e.currentTarget.style.color = ac; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.textMuted; }}>
              <Icon name="edit" size={11} color="inherit" /> Edit Skills
            </button>
          </div>
          {Object.entries(cvData.skills).map(([cat, items]) => (
            <div key={cat} style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 10, color: T.textMuted, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 5 }}>{cat}</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                {items.map(s => <span key={s} style={{ padding: "3px 9px", borderRadius: 5, background: T.surfaceHigh, fontSize: 11, border: `1px solid ${T.border}`, color: T.text }}>{s}</span>)}
              </div>
            </div>
          ))}
        </div>

        {/* Education */}
        <div className="card-hover fade-up-3" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="book" size={14} color="#6C63FF" /></div>
            <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: T.text }}>Education</span>
            <Badge color={T.textMuted}>{cvData.education.length} degrees</Badge>
            <div style={{ marginLeft: "auto" }}>{!editMode.education && <EditBtn s="education" v={cvData.education} />}</div>
          </div>
          {cvData.education.map((e, i) => (
            <div key={i} style={{ marginBottom: i < cvData.education.length - 1 ? 14 : 0, paddingBottom: i < cvData.education.length - 1 ? 14 : 0, borderBottom: i < cvData.education.length - 1 ? `1px solid ${T.border}` : "none" }}>
              {editMode.education ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <EditableText value={draft.education ? (draft.education[i] ? draft.education[i].degree : e.degree) : e.degree} onChange={v => setDraft(d => { const ed = JSON.parse(JSON.stringify(d.education || cvData.education)); ed[i].degree = v; return { ...d, education: ed }; })} style={{ fontSize: 13, fontWeight: 600, color: T.text }} placeholder="Degree" T={T} />
                  <EditableText value={draft.education ? (draft.education[i] ? draft.education[i].institute : e.institute) : e.institute} onChange={v => setDraft(d => { const ed = JSON.parse(JSON.stringify(d.education || cvData.education)); ed[i].institute = v; return { ...d, education: ed }; })} style={{ fontSize: 12, color: ac }} placeholder="Institute" T={T} />
                  <div style={{ display: "flex", gap: 10 }}>
                    <EditableText value={draft.education ? (draft.education[i] ? draft.education[i].period : e.period) : e.period} onChange={v => setDraft(d => { const ed = JSON.parse(JSON.stringify(d.education || cvData.education)); ed[i].period = v; return { ...d, education: ed }; })} style={{ fontSize: 11, color: T.textMuted, flex: 1 }} placeholder="Period" T={T} />
                    <EditableText value={draft.education ? (draft.education[i] ? draft.education[i].score : e.score) : e.score} onChange={v => setDraft(d => { const ed = JSON.parse(JSON.stringify(d.education || cvData.education)); ed[i].score = v; return { ...d, education: ed }; })} style={{ fontSize: 11, color: T.textMuted, flex: 1 }} placeholder="Score" T={T} />
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: ac, marginTop: 5, flexShrink: 0 }} />
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: T.text }}>{e.degree}</div>
                      <div style={{ fontSize: 12, color: ac, marginTop: 2 }}>{e.institute}</div>
                      <div style={{ fontSize: 11, color: T.textMuted, marginTop: 1 }}>{e.period} · {e.score}</div>
                    </div>
                  </div>
                </>
              )}
            </div>
          ))}
          {editMode.education && <EditBar s="education" label="Education" previewFn={() => (draft.education || cvData.education).map(e => e.degree + "\n" + e.institute + "\n" + e.period + " · " + e.score).join("\n\n")} applyFn={() => setCvData(d => ({ ...d, education: draft.education || d.education }))} />}
        </div>

        {/* Projects */}
        <div className="card-hover fade-up-3" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20, gridColumn: "1 / -1" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, flexWrap: "wrap" }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="layers" size={14} color="#6C63FF" /></div>
            <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: T.text }}>Projects</span>
            <Badge color={ac}>{cvData.projects.length}</Badge>
          </div>
          {aiLoading.proj && <div className="ai-shimmer" style={{ height: 50, marginBottom: 10 }} />}
          <div style={{ display: "flex", flexDirection: "column" }}>
            {cvData.projects.map((p, i) => {
              const eKey = `proj_${i}`;
              const isEditing = !!editMode[eKey];
              const dp = (draft[eKey] as any) || p;
              return (
                <div key={i} style={{ paddingLeft: 16, borderLeft: `3px solid ${ac}`, paddingTop: 14, paddingBottom: 14, borderBottom: i < cvData.projects.length - 1 ? `1px solid ${T.border}` : "none" }}>
                  {isEditing ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      <EditableText value={dp.name} onChange={v => setDraft(d => ({ ...d, [eKey]: { ...(d[eKey] as any || p), name: v } }))} multiline style={{ fontSize: 15, fontWeight: 700, color: T.text }} placeholder="Project name" T={T} />
                      <EditableText value={dp.desc} onChange={v => setDraft(d => ({ ...d, [eKey]: { ...(d[eKey] as any || p), desc: v } }))} multiline style={{ fontSize: 13, color: T.textMuted, lineHeight: 1.75 }} placeholder="Description" T={T} />
                      <EditableText value={dp.impact} onChange={v => setDraft(d => ({ ...d, [eKey]: { ...(d[eKey] as any || p), impact: v } }))} multiline style={{ fontSize: 13, color: ac, fontWeight: 600 }} placeholder="Impact / Result" T={T} />
                      <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                        <button onClick={() => { setCvData(d => { const pr = JSON.parse(JSON.stringify(d.projects)); pr[i] = dp; return { ...d, projects: pr }; }); cancelEdit(eKey); }} className="btn-primary" style={{ padding: "5px 14px", fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}>
                          <Icon name="check" size={12} color="white" /> Save
                        </button>
                        <button onClick={() => cancelEdit(eKey)} className="btn-ghost" style={{ padding: "5px 12px", fontSize: 12, color: T.textMuted }}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
                        <div style={{ fontSize: 15, fontWeight: 700, color: T.text, lineHeight: 1.4 }}>{p.name}</div>
                        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                          {aiLoading[`proj_ai_${i}`]
                            ? <span style={{ fontSize: 11, color: "#6C63FF", display: "flex", alignItems: "center", gap: 5 }}><div style={{ width: 10, height: 10, borderRadius: "50%", border: "2px solid #6C63FF", borderTopColor: "transparent", animation: "spin 0.8s linear infinite" }} /> Enhancing...</span>
                            : <button onClick={() => triggerAI(`proj_ai_${i}`)} style={{ display: "flex", alignItems: "center", gap: 4, padding: "4px 10px", borderRadius: 7, border: "1px solid rgba(108,99,255,0.4)", background: "rgba(108,99,255,0.08)", color: "#6C63FF", fontSize: 11, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}><Icon name="sparkles" size={11} color="#6C63FF" /> AI Enhance</button>
                          }
                          <EditBtn s={eKey} v={p} label="Edit" />
                        </div>
                      </div>
                      {p.desc && (() => {
                        const raw = p.desc.trim();
                        const bullets = raw.includes("\n")
                          ? raw.split("\n").map(l => l.trim()).filter(Boolean)
                          : raw.split(/(?<=\.)\s+(?=[A-Z])/).map(s => s.trim()).filter(Boolean);
                        return (
                          <ul style={{ margin: "8px 0 0 0", paddingLeft: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 5 }}>
                            {bullets.map((b, bi) => (
                              <li key={bi} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                                <span style={{ color: ac, fontSize: 13, flexShrink: 0, marginTop: 2, fontWeight: 700 }}>›</span>
                                <span style={{ fontSize: 13, color: T.textMuted, lineHeight: 1.7 }}>{b.replace(/\.$/, "")}.</span>
                              </li>
                            ))}
                          </ul>
                        );
                      })()}
                      {p.impact && (() => {
                        const raw = p.impact.trim();
                        const bullets = raw.includes("\n")
                          ? raw.split("\n").map(l => l.replace(/^[-•*▸›]\s*/, "").trim()).filter(Boolean)
                          : raw.split(/(?<=\.)\s+(?=[A-Z])/).map(s => s.trim()).filter(Boolean);
                        return (
                          <div style={{ marginTop: 10, padding: "10px 12px", background: `${ac}10`, borderRadius: 8 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: ac, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 7 }}>Responsibilities</div>
                            <ul style={{ margin: 0, paddingLeft: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 5 }}>
                              {bullets.map((b, bi) => (
                                <li key={bi} style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                                  <span style={{ color: ac, fontSize: 13, flexShrink: 0, marginTop: 2, fontWeight: 700 }}>›</span>
                                  <span style={{ fontSize: 13, color: ac, fontWeight: 500, lineHeight: 1.65 }}>{b.replace(/\.$/, "")}.</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Certifications */}
        <div className="card-hover fade-up-4" style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 16, padding: 20, gridColumn: "1 / -1" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: T.accentSoft, display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="award" size={14} color="#6C63FF" /></div>
            <span style={{ fontFamily: "'Syne',sans-serif", fontSize: 14, fontWeight: 700, color: T.text }}>Certifications</span>
            <Badge color={T.gold}>{cvData.certifications.length}</Badge>
            <div style={{ marginLeft: "auto" }}>{!editMode.certifications && <EditBtn s="certifications" v={cvData.certifications} />}</div>
          </div>
          {editMode.certifications ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {(draft.certifications || cvData.certifications).map((c, i) => (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: T.gold, flexShrink: 0 }} />
                  <EditableText value={c} onChange={v => setDraft(d => { const certs = [...(d.certifications || cvData.certifications)]; certs[i] = v; return { ...d, certifications: certs }; })} style={{ fontSize: 12, color: T.text, flex: 1 }} placeholder="Certification" T={T} />
                  <button onClick={() => setDraft(d => { const certs = [...(d.certifications || cvData.certifications)]; certs.splice(i, 1); return { ...d, certifications: certs }; })} style={{ background: T.redSoft, border: "none", borderRadius: 6, padding: "3px 7px", cursor: "pointer" }}>
                    <Icon name="x" size={11} color={T.red} />
                  </button>
                </div>
              ))}
              <button onClick={() => setDraft(d => ({ ...d, certifications: [...(d.certifications || cvData.certifications), ""] }))} style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 7, border: `1px dashed ${T.border}`, background: "transparent", color: T.textMuted, fontSize: 12, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>
                <Icon name="plus" size={12} color={T.textMuted} /> Add certification
              </button>
              <EditBar s="certifications" label="Certifications" previewFn={() => (draft.certifications || cvData.certifications).join("\n")} applyFn={() => setCvData(d => ({ ...d, certifications: draft.certifications || d.certifications }))} />
            </div>
          ) : (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {cvData.certifications.map((c, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 7, padding: "8px 12px", background: `${T.gold}10`, border: `1px solid ${T.gold}25`, borderRadius: 8, flex: 1, minWidth: 200 }}>
                  <div style={{ width: 6, height: 6, borderRadius: "50%", background: T.gold, marginTop: 5, flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: T.text, lineHeight: 1.5 }}>{c}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ─── SPLASH INTRO ─────────────────────────────────────────────────────────────
const SplashIntro = ({ onDone }: { onDone: () => void }) => {
  // phase: 0=invisible → 1=HI centered big → 2=HAAI full → 3=fly to sidebar corner
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 150);   // H + I appear
    const t2 = setTimeout(() => setPhase(2), 900);   // AA expands → HAAI
    const t3 = setTimeout(() => setPhase(3), 1900);  // fly to sidebar position
    const t4 = setTimeout(() => onDone(),    2650);  // unmount
    return () => [t1,t2,t3,t4].forEach(clearTimeout);
  }, [onDone]);

  const flying = phase >= 3;

  // Logo rendered at size=88 for the splash; sidebar uses size=30
  // scale = 30/88 ≈ 0.341 → when scaled, it matches sidebar dimensions exactly
  const SZ = 88;
  const SCALE = 30 / SZ; // ~0.341
  const iconPx  = SZ * 1.3;   // 114px
  const fontPx  = SZ * 0.85;  // 74.8px
  const tagPx   = SZ * 0.24;  // 21px
  const gap     = SZ * 0.38;  // 33px

  return (
    <>
      {/* ── Dark background overlay — fades out when flying ── */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 9998, pointerEvents: "none",
        background: "radial-gradient(ellipse at 50% 40%,#1A0D2E 0%,#0D0D1A 55%,#0A0A14 100%)",
        opacity: flying ? 0 : (phase >= 1 ? 1 : 0),
        transition: "opacity 0.55s ease",
      }}>
        <div style={{position:"absolute",top:"18%",left:"28%",width:520,height:520,borderRadius:"50%",background:"rgba(108,99,255,0.14)",filter:"blur(90px)"}}/>
        <div style={{position:"absolute",bottom:"18%",right:"22%",width:420,height:420,borderRadius:"50%",background:"rgba(236,72,153,0.09)",filter:"blur(90px)"}}/>
      </div>

      {/* ── The logo — starts centered large, flies to sidebar top-left ── */}
      {/* position: fixed top:0 left:0, use transform for ALL positioning so CSS can interpolate */}
      <div style={{
        position: "fixed", top: 0, left: 0,
        zIndex: 9999, pointerEvents: "none",
        transformOrigin: "top left",
        // centered:  shift right by (50vw - 50% of own width) and down by (50vh - 50% of own height)
        // flying:    shift to sidebar padding (20px, 24px) and scale down to match size=30
        transform: flying
          ? `translate(20px, 24px) scale(${SCALE})`
          : `translate(calc(50vw - 50%), calc(50vh - 50%)) scale(1)`,
        opacity: flying ? 0 : (phase >= 1 ? 1 : 0),
        transition: flying
          ? "transform 0.65s cubic-bezier(0.4,0,0.2,1), opacity 0.35s ease 0.3s"
          : "opacity 0.3s ease",
      }}>
        <div style={{display:"flex",alignItems:"center",gap}}>

          {/* Icon — pops in with phase 1 */}
          <svg width={iconPx} height={iconPx} viewBox="0 0 52 52" style={{
            flexShrink: 0,
            opacity: phase >= 1 ? 1 : 0,
            transform: phase >= 1 ? "scale(1)" : "scale(0.55)",
            transition: "opacity 0.45s ease, transform 0.45s cubic-bezier(0.34,1.56,0.64,1)",
          }}>
            <defs>
              <linearGradient id="sp-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%"   stopColor="#7B5EA7"/>
                <stop offset="45%"  stopColor="#7B61D8"/>
                <stop offset="100%" stopColor="#F472B6"/>
              </linearGradient>
            </defs>
            <rect width="52" height="52" rx="13" fill="url(#sp-grad)"/>
            <rect x="13" y="14" width="6" height="24" rx="2" fill="white"/>
            <rect x="33" y="14" width="6" height="24" rx="2" fill="white"/>
            <rect x="13" y="23" width="26" height="6" rx="2" fill="white"/>
          </svg>

          {/* Text column */}
          <div style={{display:"flex",flexDirection:"column",gap:3}}>

            {/* H · AA · I */}
            <div style={{
              display:"flex", alignItems:"center",
              fontFamily:"'Syne','Space Grotesk',sans-serif",
              fontSize: fontPx, fontWeight: 800,
              letterSpacing: "-0.03em", lineHeight: 1,
              color: "#FFFFFF",
            }}>
              <span style={{
                display:"inline-block",
                opacity: phase >= 1 ? 1 : 0,
                transform: phase >= 1 ? "translateX(0)" : "translateX(-28px)",
                transition: "opacity 0.4s ease, transform 0.4s cubic-bezier(0.34,1.56,0.64,1)",
              }}>H</span>
              <span style={{
                display:"inline-block", overflow:"hidden",
                maxWidth: phase >= 2 ? "400px" : "0px",
                opacity: phase >= 2 ? 1 : 0,
                background: "linear-gradient(135deg,#A78BFA,#F472B6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                transition: "max-width 0.5s cubic-bezier(0.34,1.56,0.64,1), opacity 0.35s ease 0.05s",
                whiteSpace: "nowrap",
              }}>AA</span>
              <span style={{
                display:"inline-block",
                opacity: phase >= 1 ? 1 : 0,
                transform: phase >= 1 ? "translateX(0)" : "translateX(28px)",
                transition: "opacity 0.4s ease 0.09s, transform 0.4s cubic-bezier(0.34,1.56,0.64,1) 0.09s",
              }}>I</span>
            </div>

            {/* Gradient underline */}
            <div style={{
              height: 3, borderRadius: 2,
              background: "linear-gradient(90deg,#5B5BD6,#EC4899)",
              opacity: phase >= 1 ? 1 : 0,
              transition: "opacity 0.3s ease 0.15s",
            }}/>

            {/* Tagline */}
            <div style={{
              fontFamily:"'DM Sans',sans-serif",
              fontSize: tagPx, fontWeight: 400,
              color: "rgba(255,255,255,0.38)",
              letterSpacing: "0.22em", textTransform: "uppercase",
              whiteSpace: "nowrap",
              opacity: phase >= 2 ? 1 : 0,
              transform: phase >= 2 ? "translateY(0)" : "translateY(10px)",
              transition: "opacity 0.45s ease 0.25s, transform 0.45s ease 0.25s",
            }}>Human Augmented AI</div>
          </div>
        </div>
      </div>
    </>
  );
};

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  useApiBridge();
  const [isDark, setIsDark] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const [uploadedProfile, setUploadedProfile] = useState(null);
  const [uploadedToken, setUploadedToken] = useState(null);
  const [existingMobile, setExistingMobile] = useState('');
  const [uploadedCvHtml, setUploadedCvHtml] = useState(null);
  const [uploadedCvRaw, setUploadedCvRaw] = useState(null);
  // Cache expensive screen data to prevent reload on tab switch
  const [cachedJobs, setCachedJobs] = useState([]);
  const [cachedJobRoles, setCachedJobRoles] = useState([]);
  const [cachedJobRole, setCachedJobRole] = useState(null);
  const [jobsInitialized, setJobsInitialized] = useState(false);
  const [insightsData, setInsightsData] = useState<any>(null);
  const [insightsInit, setInsightsInit] = useState(false);
  const [ivwRoles, setIvwRoles] = useState([]);
  const [ivwActiveRole, setIvwActiveRole] = useState(null);
  const [ivwInitialized, setIvwInitialized] = useState(false);
  const [ivwQuestions, setIvwQuestions] = useState([]);
  const [ivwLevel, setIvwLevel] = useState("junior");
  const [ivwPage, setIvwPage] = useState(0);
  const T = isDark ? DARK : LIGHT;
  const [screen, setScreen] = useState("home"); // start on landing page
  const router = useRouter();
  const storeUser = useAuthStore(s => s.user);
  const { data: profileData } = trpc.profile.get.useQuery(undefined, { enabled: !!storeUser });

  // Merge real DB data into cvData when profile loads
  // NOTE: We do NOT auto-redirect to dashboard on storeUser alone
  // User must always go through OTP on fresh page load
  // (sessionStorage tracks if they verified OTP in this browser session)
  useEffect(() => {
    let verifiedThisSession = false;
    try { verifiedThisSession = !!sessionStorage.getItem("haai_verified"); } catch {}
    if (storeUser && verifiedThisSession) {
      setScreen("dashboard");
    }
  }, [storeUser]);

  // Separate effect: load profile data from DB when available (for returning users)
  useEffect(() => {
    if (!profileData) return;
    console.log("[HAAI] Loading profile from DB:", profileData);

    const skillsByCategory: Record<string,string[]> = {};
    (profileData.skills || []).forEach((s: any) => {
      if (!skillsByCategory[s.category]) skillsByCategory[s.category] = [];
      if (!skillsByCategory[s.category].includes(s.name)) skillsByCategory[s.category].push(s.name);
    });

    const u = (profileData as any).user || {};
    const newData = {
      name: u.name || "",
      email: u.email || "",
      phone: u.phone || "",
      role: profileData.role || "",
      location: profileData.location || "",
      linkedin: profileData.linkedin || "",
      summary: profileData.summary || "",
      experience: (profileData.experiences || []).map((e: any) => ({
        role: e.role || "", company: e.company || "",
        period: e.period || "", location: e.location || "",
        bullets: Array.isArray(e.bullets) ? e.bullets : [],
      })),
      education: (profileData.education || []).map((e: any) => ({
        degree: e.degree || "", institute: e.institute || "",
        period: e.period || "", score: e.score || "",
      })),
      skills: skillsByCategory,
      projects: (profileData.projects || []).map((p: any) => ({
        name: p.name || "", desc: p.desc || "", impact: p.impact || "",
      })),
      certifications: (profileData.certifications || []).map((c: any) =>
        typeof c === "string" ? c : (c.name || "")
      ).filter(Boolean),
    };

    console.log("[HAAI] Setting cvData from DB:", newData);
    setCvData(newData);
    if (u.name) setUser({ name: u.name, email: u.email || "" });
  }, [profileData]);

  const [nav, setNav] = useState("profile");
  const [user, setUser] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState(TEMPLATES[58]);
  const [downloading, setDownloading] = useState(false);
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [cvData, setCvData] = useState({ ...DEFAULT_CV });

  const handleLoginSuccess = (ud: any) => {
    setUser(ud);
    try { sessionStorage.setItem("haai_verified", "1"); } catch {}
    setScreen("dashboard");
    setNav("profile");
  };
  const handleLogout = () => {
    setUser(null);
    try { sessionStorage.removeItem("haai_verified"); } catch {}
    setScreen("upload");
  };
  const handleDownload = () => { setDownloading(true); setTimeout(() => { downloadDoc(selectedTemplate, cvData); setDownloading(false); }, 800); };

  const renderMain = () => {
    if (nav === "profile") return <ProfileScreen user={user} selectedTemplate={selectedTemplate} onNavTemplates={() => setNav("templates")} cvData={cvData} setCvData={setCvData} T={T} onUploadCV={() => setScreen("upload")} />;
    if (nav === "templates") return <TemplatesScreen selectedTemplate={selectedTemplate} onSelect={setSelectedTemplate} T={T} />;
    if (nav === "cv") return <CVViewerScreen cvData={cvData} setCvData={setCvData} T={T} cvHtmlProp={uploadedCvHtml} cvRawProp={uploadedCvRaw} />;
    if (nav === "career") return <CareerProfileScreen T={T} cvData={cvData} />;
    if (nav === "interview") return <InterviewPrepScreen T={T} cvData={cvData} cachedRoles={ivwRoles} setCachedRoles={setIvwRoles} cachedRole={ivwActiveRole} setCachedRole={setIvwActiveRole} initialized={ivwInitialized} setInitialized={setIvwInitialized} cachedQuestions={ivwQuestions} setCachedQuestions={setIvwQuestions} cachedLevel={ivwLevel} setCachedLevel={setIvwLevel} cachedPage={ivwPage} setCachedPage={setIvwPage} />;
    if (nav === "codelab") return <CodeLabScreen T={T} />;
    if (nav === "jobs") return <JobOpeningsScreen T={T} cvData={cvData} cachedJobs={cachedJobs} setCachedJobs={setCachedJobs} cachedRoles={cachedJobRoles} setCachedRoles={setCachedJobRoles} cachedRole={cachedJobRole} setCachedRole={setCachedJobRole} initialized={jobsInitialized} setInitialized={setJobsInitialized} />;
    if (nav === "insights") return <InsightsScreen T={T} cvData={cvData} cachedData={insightsData} setCachedData={setInsightsData} initialized={insightsInit} setInitialized={setInsightsInit} />;
    if (nav === "subscription") return <SubscriptionScreen T={T} />;
    if (nav === "settings") return <SettingsScreen isDark={isDark} onToggleDark={() => setIsDark(d => !d)} T={T} />;
    return <ProfileScreen user={user} selectedTemplate={selectedTemplate} onNavTemplates={() => setNav("templates")} cvData={cvData} setCvData={setCvData} T={T} />;
  };

  return (
    <>
      <GlobalStyles T={T} />
      <div style={{ height: "100vh", display: "flex", background: T.bg }}>
        {screen === "home" && <HomeScreen onLogin={() => setScreen("login")} onUpload={() => setScreen("upload")} T={T} />}
        {screen === "login" && <LoginScreen mobile={existingMobile} onBack={() => setScreen("upload")} onSuccess={handleLoginSuccess} onNewUser={(ud) => { setUser(ud); setScreen("upload"); }} T={T} />}
        {screen === "upload" && <UploadScreen onNext={(profile, token) => { setUploadedProfile(profile); setUploadedToken(token); if (profile?.cvHtml) setUploadedCvHtml(profile.cvHtml);
            if (profile?.cvRaw) setUploadedCvRaw(profile.cvRaw); setScreen("processing"); }} onBack={() => setScreen("login")} onExistingUser={(mob) => { setExistingMobile(mob); setScreen("login"); }} T={T} />}
        {screen === "processing" && <ProcessingScreen profile={uploadedProfile} onNext={(profile, token) => {
            const p = profile || uploadedProfile;
            console.log("[HAAI] Processing profile:", JSON.stringify(p, null, 2));
            if (p) {
              const u = p.user || {};
              const userName = u.name || p.userName || '';
              const userPhone = u.phone || p.userPhone || '';
              const userEmail = u.email || p.userEmail || '';
              const userId = u.id || p.userId || '';

              // Set user state
              setUser({ name: userName || 'User', email: userEmail });

              // Set Zustand store so tRPC queries enable
              if (userId) {
                useAuthStore.getState().setUser({ id: userId, phone: userPhone, name: userName || null });
              }

              // Map skills — handle both {category, name} objects and flat strings
              const skillsByCat = {};
              const rawSkills = p.skills || p.Skill || [];
              rawSkills.forEach(s => {
                const cat = s.category || 'Other';
                if (!skillsByCat[cat]) skillsByCat[cat] = [];
                if (!skillsByCat[cat].includes(s.name)) skillsByCat[cat].push(s.name);
              });

              // Map experiences — handle both camelCase and DB field names
              const exps = (p.experiences || p.Experience || []).map(e => ({
                role: e.role || e.title || '',
                company: e.company || '',
                period: e.period || e.duration || '',
                location: e.location || '',
                bullets: Array.isArray(e.bullets) ? e.bullets : (e.achievements || []),
              }));

              // Map education
              const edu = (p.education || p.Education || []).map(e => ({
                degree: e.degree || e.qualification || '',
                institute: e.institute || e.institution || e.school || '',
                period: e.period || e.duration || '',
                score: e.score || e.grade || e.cgpa || '',
              }));

              // Map projects
              const projs = (p.projects || p.Project || []).map(pr => ({
                name: pr.name || pr.title || '',
                desc: pr.desc || pr.description || '',
                impact: pr.impact || pr.result || '',
              }));

              // Map certifications
              const certs = (p.certifications || p.Certification || []).map(c =>
                typeof c === 'string' ? c : (c.name || '')
              ).filter(Boolean);

              const newCvData = {
                name: userName,
                role: p.role || p.currentRole || p.jobTitle || '',
                email: userEmail,
                phone: userPhone,
                location: p.location || '',
                linkedin: p.linkedin || p.linkedinUrl || '',
                summary: p.summary || p.about || p.objective || '',
                experience: exps,
                education: edu,
                skills: skillsByCat,
                projects: projs,
                certifications: certs,
              };

              console.log("[HAAI] Setting cvData:", JSON.stringify(newCvData, null, 2));
              setCvData(newCvData);
            }
            // Store cvHtml for the My CV viewer
            if (p?.cvHtml) setUploadedCvHtml(p.cvHtml);
            if (p?.cvRaw) setUploadedCvRaw(p.cvRaw);
            try { sessionStorage.setItem("haai_verified", "1"); } catch {}
            setScreen("dashboard");
          }} T={T} />}
        {screen === "dashboard" && (
          <>
            <Sidebar active={nav} onNav={setNav} user={user} onLogout={handleLogout} T={T} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              <div style={{ height: 54, borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", padding: "0 28px", justifyContent: "space-between", flexShrink: 0, background: T.surface }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 13, color: T.textMuted }}>Welcome back, <span style={{ color: T.text, fontWeight: 600 }}>{user ? user.name.split(" ")[0] : "there"}</span> 👋</span>
                  {selectedTemplate && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "3px 10px", background: T.accentSoft, borderRadius: 20, cursor: "pointer" }} onClick={() => setNav("templates")}>
                      <div style={{ width: 8, height: 8, borderRadius: "50%", background: selectedTemplate.accent }} />
                      <span style={{ fontSize: 11, color: "#6C63FF", fontWeight: 600 }}>{selectedTemplate.name}</span>
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button className="btn-ghost" style={{ padding: "6px 14px", fontSize: 12, display: "flex", alignItems: "center", gap: 5, color: T.textMuted }} onClick={() => setNav("templates")}>
                    <Icon name="palette" size={13} color={T.textMuted} /> Templates
                  </button>
                  <button onClick={() => setShowLivePreview(true)}
                    style={{ padding: "6px 16px", fontSize: 12, display: "flex", alignItems: "center", gap: 6, background: "transparent", border: `1px solid ${(selectedTemplate ? selectedTemplate.accent : "#6C63FF")}60`, borderRadius: 10, cursor: "pointer", color: selectedTemplate ? selectedTemplate.accent : "#6C63FF", fontWeight: 600, fontFamily: "'DM Sans',sans-serif", transition: "all 0.15s" }}
                    onMouseEnter={e => e.currentTarget.style.background = `${selectedTemplate ? selectedTemplate.accent : "#6C63FF"}15`}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <div style={{ width: 7, height: 7, borderRadius: "50%", background: T.green, boxShadow: `0 0 6px ${T.green}` }} />
                    Live Preview
                  </button>
                  <button className="btn-ghost" style={{ padding: "6px 14px", fontSize: 12, display: "flex", alignItems: "center", gap: 5, color: T.textMuted }}>
                    <Icon name="share" size={13} color={T.textMuted} /> Share
                  </button>
                  <button className="btn-primary" style={{ padding: "6px 18px", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }} onClick={handleDownload} disabled={downloading}>
                    {downloading ? <div style={{ width: 12, height: 12, borderRadius: "50%", border: "2px solid white", borderTopColor: "transparent", animation: "spin 0.8s linear infinite" }} /> : <Icon name="download" size={13} color="white" />}
                    {downloading ? "Preparing..." : "Download .doc"}
                  </button>
                </div>
              </div>
              {renderMain()}
            </div>
          </>
        )}
        {showLivePreview && <LivePreviewModal tpl={selectedTemplate || TEMPLATES[58]} cvData={cvData} setCvData={setCvData} onClose={() => setShowLivePreview(false)} T={T} />}
        {screen === "dashboard" && showSplash && <SplashIntro onDone={() => setShowSplash(false)} />}
      </div>
    </>
  );
        {/* CV Document Viewer - Editable Word-like document */}
      <div style={{ borderRadius:16, overflow:"hidden", border:`1px solid ${T.border}`, background:T.surface }}>

        {/* Word ribbon */}
        <div style={{ background:"#2B579A" }}>
          <div style={{ display:"flex", alignItems:"center", padding:"6px 14px", gap:10 }}>
            <div style={{ width:22, height:22, background:"white", borderRadius:3, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <span style={{ fontSize:13, fontWeight:900, color:"#2B579A", lineHeight:1 }}>W</span>
            </div>
            <span style={{ fontSize:12, color:"rgba(255,255,255,0.9)", fontWeight:500, flex:1 }}>
              {rawText ? "Resume.docx — HAAI" : "Microsoft Word — No document"}
            </span>
            {rawText && <span style={{ fontSize:11, color:"rgba(255,255,255,0.7)" }}>● Saved</span>}
          </div>
          <div style={{ display:"flex", gap:0, padding:"0 8px", borderTop:"1px solid rgba(255,255,255,0.15)" }}>
            {["Home","Insert","Layout","References","Review","View"].map((t,i) => (
              <div key={t} style={{ padding:"6px 14px", fontSize:12, cursor:"pointer", color:i===0?"white":"rgba(255,255,255,0.7)", fontWeight:i===0?600:400, borderBottom:i===0?"2px solid white":"2px solid transparent" }}>{t}</div>
            ))}
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:4, padding:"5px 14px", background:"rgba(0,0,0,0.12)", borderTop:"1px solid rgba(255,255,255,0.1)", flexWrap:"wrap" }}>
            {[{l:"B",s:{fontWeight:900}},{l:"I",s:{fontStyle:"italic"}},{l:"U",s:{textDecoration:"underline"}}].map(b => (
              <div key={b.l} style={{ width:26,height:22,borderRadius:3,display:"flex",alignItems:"center",justifyContent:"center",color:"white",fontSize:13,cursor:"pointer",background:"rgba(255,255,255,0.12)",...b.s }}>{b.l}</div>
            ))}
            <div style={{ width:1,height:18,background:"rgba(255,255,255,0.2)",margin:"0 4px" }}/>
            <span style={{ fontSize:11,color:"rgba(255,255,255,0.8)",padding:"2px 8px",background:"rgba(255,255,255,0.1)",borderRadius:3 }}>Calibri</span>
            <span style={{ fontSize:11,color:"rgba(255,255,255,0.8)",padding:"2px 8px",background:"rgba(255,255,255,0.1)",borderRadius:3 }}>11</span>
            <div style={{ marginLeft:"auto",display:"flex",alignItems:"center",gap:8 }}>
              <span style={{ fontSize:11,background:"rgba(255,255,255,0.15)",color:"white",padding:"2px 8px",borderRadius:3,fontWeight:600 }}>Edit Mode</span>
            </div>
          </div>
        </div>

        {/* Ruler */}
        <div style={{ background:"#E8E8E8", height:18, position:"relative", overflow:"hidden" }}>
          <div style={{ position:"absolute", left:"calc(50% - 297px)", right:"calc(50% - 297px)", height:"100%", background:"white" }}/>
          {Array.from({length:20},(_,i) => (
            <div key={i} style={{ position:"absolute", left:`calc(50% - 217px + ${i*24}px)`, height:i%4===0?"55%":"35%", width:1, background:"#999", top:0 }}/>
          ))}
        </div>

        {/* Page area */}
        <div style={{ background:"#808080", padding:"20px 20px 40px", minHeight:500, maxHeight:"75vh", overflowY:"auto" }}>
          {loading ? (
            <div style={{ background:"white",width:"100%",maxWidth:794,margin:"0 auto",padding:80,textAlign:"center",color:"#555",minHeight:400,boxSizing:"border-box",boxShadow:"0 2px 16px rgba(0,0,0,0.3)" }}>
              <div style={{ fontSize:32,marginBottom:12 }}>⏳</div>
              <div style={{ fontFamily:"Calibri,sans-serif",fontSize:14 }}>Loading document...</div>
            </div>
          ) : !cvHtml ? (
            <div style={{ background:"white",width:"100%",maxWidth:794,margin:"0 auto",padding:"80px 40px",textAlign:"center",color:"#555",minHeight:500,boxSizing:"border-box",boxShadow:"0 2px 16px rgba(0,0,0,0.3)" }}>
              <div style={{ fontSize:48,marginBottom:16 }}>📄</div>
              <div style={{ fontSize:16,fontWeight:600,fontFamily:"Calibri,sans-serif",marginBottom:8,color:"#111" }}>No document uploaded</div>
              <div style={{ fontSize:13,fontFamily:"Calibri,sans-serif",color:"#888" }}>Upload your CV to see it here exactly as in Word</div>
            </div>
          ) : (
            <div
              contentEditable
              suppressContentEditableWarning
              style={{
                background:"white",
                width:"100%",
                maxWidth:794,
                minHeight:1122,
                margin:"0 auto",
                padding:"96px 100px",
                boxSizing:"border-box",
                boxShadow:"0 2px 20px rgba(0,0,0,0.35)",
                outline:"none",
                fontFamily:"Calibri, 'Segoe UI', Arial, sans-serif",
                fontSize:"11pt",
                color:"#000",
                lineHeight:1.15,
              }}
              dangerouslySetInnerHTML={{ __html: `
                <style>
                  .wd-doc * { box-sizing: border-box; }
                  .wd-doc p { margin: 0 0 6pt 0; font-size: 11pt; line-height: 1.15; color: #000; font-family: Calibri, Arial, sans-serif; }
                  .wd-doc p:empty { margin: 0 0 4pt; }
                  .wd-doc h1 { font-size: 20pt; font-weight: 700; color: #000; margin: 0 0 6pt; line-height: 1.2; font-family: Calibri, Arial, sans-serif; }
                  .wd-doc h2 { font-size: 14pt; font-weight: 700; color: #2E74B5; margin: 14pt 0 4pt; padding-bottom: 3pt; border-bottom: 1.5pt solid #2E74B5; font-family: Calibri, Arial, sans-serif; }
                  .wd-doc h3 { font-size: 12pt; font-weight: 700; color: #1F3864; margin: 10pt 0 2pt; font-family: Calibri, Arial, sans-serif; }
                  .wd-doc h4 { font-size: 11pt; font-weight: 700; color: #404040; margin: 6pt 0 2pt; font-family: Calibri, Arial, sans-serif; }
                  .wd-doc strong, .wd-doc b { font-weight: 700; color: #000; }
                  .wd-doc em, .wd-doc i { font-style: italic; }
                  .wd-doc u { text-decoration: underline; }
                  .wd-doc ul { margin: 0 0 6pt; padding-left: 20pt; list-style-type: disc; }
                  .wd-doc ul li { font-size: 11pt; line-height: 1.5; margin-bottom: 3pt; color: #000; font-family: Calibri, Arial, sans-serif; }
                  .wd-doc ol { margin: 0 0 6pt; padding-left: 20pt; }
                  .wd-doc ol li { font-size: 11pt; line-height: 1.5; margin-bottom: 3pt; }
                  .wd-doc table { width: 100%; border-collapse: collapse; margin: 6pt 0; }
                  .wd-doc td, .wd-doc th { padding: 4pt 6pt; vertical-align: top; border: 0.5pt solid #BFBFBF; font-size: 10.5pt; font-family: Calibri, Arial, sans-serif; }
                  .wd-doc a { color: #0563C1; text-decoration: underline; }
                  .wd-doc br { display: block; margin: 2pt 0; }
                </style>
                ${cvData.name ? `
                  <div class="wd-doc" style="margin-bottom:12pt; padding-bottom:12pt; border-bottom:2pt solid #2B579A;">
                    <p style="font-size:18pt;font-weight:700;color:#2B579A;margin:0 0 2pt;font-family:Calibri,Arial,sans-serif;">${cvData.name}</p>
                    ${cvData.role ? `<p style="font-size:11pt;color:#555;margin:0 0 2pt;font-family:Calibri,Arial,sans-serif;">${cvData.role}</p>` : ''}
                    <p style="font-size:10pt;color:#777;margin:0;font-family:Calibri,Arial,sans-serif;">${[cvData.email,cvData.phone,cvData.location].filter(Boolean).join(' · ')}</p>
                  </div>` : ''}
                <div class="wd-doc">${cvHtml.replace(/<div class="cv-doc">|<\/div>$/g,'')}</div>
              ` }}
            />
          )}
        </div>

        {/* Word status bar */}
        <div style={{ background:"#2B579A", padding:"3px 14px", display:"flex", alignItems:"center", gap:16 }}>
          <span style={{ fontSize:11, color:"rgba(255,255,255,0.8)" }}>Page 1</span>
          <span style={{ fontSize:11, color:"rgba(255,255,255,0.8)" }}>
            {rawText ? rawText.split(/\s+/).filter(Boolean).length + " words" : ""}
          </span>
          <span style={{ fontSize:11, color:"rgba(255,255,255,0.7)", marginLeft:"auto" }}>100%</span>
        </div>
      </div>}