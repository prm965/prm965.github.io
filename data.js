/* =====================================================================
   SITE CONTENT — edit this file to update the website.
   - Keep the quotes " " and commas , exactly as they are.
   - To add a new project, copy one { ... } block in "work", paste it, and change the text.
   - Leave a link or image as "" if there is none.
   ===================================================================== */

window.SITE = {
  name: "Itsaree Pokajaroenwajana",
  mark: "Its",
  location: "Bangkok, Thailand",
  github: "https://github.com/prm965",
  linkedin: "",                 // paste your LinkedIn URL here
  cv: "assets/cv.pdf",
  photo: "assets/profile.jpg",

  // Email is split in two so spam bots can't read it from the page source.
  emailUser: "itsaree.poka",
  emailDomain: "gmail.com",

  status: "Open to 4–5-month internships · Data · BA · DS",

  hero: {
    before: "I turn messy data into",
    words: ["decisions", "savings", "dashboards", "apps"],   // the rotating words
    after: "people use.",
    sub: "I build models, dashboards and small apps that people on the ground actually use, from an SCG Chemicals production line to award-winning prototypes."
  },

  /* Cursor-tracking character in the hero.
     The image is one long strip of frames side by side (see README → "Hero character").
     frames: total frames in the strip · idle: the frame looking at the camera
     blink: frames used for blinking (or [] for none) · frameWidth/frameHeight: size of ONE frame in px */
  character: {
    src: "assets/hero/sprite.webp",
    frames: 33,
    idle: 15,
    blink: [31, 32],
    frameWidth: 400,
    frameHeight: 440
  },

  stats: [
    { value: "13%",  label: "actual energy reduction on the highest-volume line" },
    { value: "637k", label: "THB in annual savings, validated in production" },
    { value: "12",   label: "projects and prototypes on this page" },
    { value: "Winner", label: "SCG x TU Possibilities Space 2025" }
  ],

  /* Filter buttons above the project grid. "id" must match each project's "category". */
  categories: [
    { id: "ml",      label: "Analytics & ML" },
    { id: "apps",    label: "Dashboards & apps" },
    { id: "ba",      label: "Business analysis & governance" },
    { id: "product", label: "Product & hackathons" }
  ],

  /* =================== PROJECTS ===================
     slug     : short id used in the link, e.g. prm965.github.io/#work/energy-optimization
     featured : true = big card at the top
     cover    : 3D cover scene (see diorama.js). type = line | candles | dashboard | tablet | schema | gauge | map | web | people | device | chat | chain
                color = pink | blue | cream | charcoal (only used by the flat fallback drawing)
     image    : optional real image, e.g. "assets/projects/imsuk.jpg" (replaces the drawing)
     sections : the case-study text shown when someone opens the project
  */
  work: [
    {
      slug: "energy-optimization",
      featured: true,
      category: "ml",
      title: "Energy optimization of the extrusion process",
      org: "SCG Chemicals (Thai Polyethylene Co., Ltd.)",
      date: "Jun – Jul 2026",
      role: "Data Analytics & Digital Transformation Intern",
      summary: "Machine-learning setpoints that cut energy use 13% on the highest-volume PE line, approved for ongoing use.",
      tools: ["Python", "XGBoost", "Random Forest"],
      cover: { type: "line", color: "pink" },
      image: "",
      stats: [
        { value: "~1M", label: "sensor records" },
        { value: "17%", label: "projected savings" },
        { value: "13%", label: "actual savings" },
        { value: "637k", label: "THB / year" }
      ],
      sections: [
        { h: "The challenge", p: "The extrusion unit is the largest energy consumer on the highest-volume PE line. The goal was to minimize specific energy consumption (ESP) for the line's top grade, about 50% of its output, without compromising product quality." },
        { h: "Data", p: "Cleaned and resampled ~1M second-level sensor records to minute level, separated controllable inputs from process outcomes, and selected features using correlation analysis." },
        { h: "Modelling", p: "Built and compared XGBoost and Random Forest regression models, evaluated with R², MAE, MAPE, bias and within-tolerance accuracy against engineer-defined thresholds. Iterated from a full-data model to segmented models (7 groupings tested) to a single unified model usable for new production cycles." },
        { h: "Recommendation", p: "Recommended machine setpoints with standard deviation, projecting 17% energy savings (857k THB/year)." },
        { h: "Validation in real production", p: "The setpoints passed all lab quality tests and forming standards and achieved 13% actual savings (637k THB/year). I analyzed production logs to explain the 4% gap and wrote recommendations to close it." }
      ],
      result: "The grade owner approved the setpoints for ongoing use.",
      links: []
    },
    {
      slug: "executive-dashboard",
      featured: true,
      category: "apps",
      title: "Daily executive dashboard for the department manager",
      org: "SCG Chemicals (Thai Polyethylene Co., Ltd.)",
      date: "Jun – Jul 2026",
      role: "Data Analytics & Digital Transformation Intern",
      summary: "Five databases consolidated into one Power BI view the manager uses at the start and end of every day.",
      tools: ["Power BI", "DAX", "Power Query", "Power Automate"],
      cover: { type: "dashboard", color: "blue" },
      image: "",
      stats: [
        { value: "5", label: "databases combined" },
        { value: "7", label: "dashboard sections" },
        { value: "2×", label: "daily refresh" }
      ],
      sections: [
        { h: "What it covers", p: "One Power BI dashboard with 7 sections: safety, high-risk work, production, environment, sales and P/L, plant performance, and daily activities." },
        { h: "How it works", p: "Built the data model and YTD/MTD DAX measures with twice-daily refresh, and automated monthly file retrieval from email with Power Automate." }
      ],
      result: "Delivered a working first version used by the department manager for start- and end-of-day reviews, with remaining data sources documented for handover.",
      links: []
    },
    {
      slug: "readiness-checklist-app",
      featured: true,
      category: "apps",
      title: "Post-production equipment readiness checklist app",
      org: "SCG Chemicals (Thai Polyethylene Co., Ltd.)",
      date: "Jun – Jul 2026",
      role: "Data Analytics & Digital Transformation Intern",
      summary: "A tablet app that replaced a paper-and-LINE-photo checklist, with real-time validation and instant alerts.",
      tools: ["Power Apps", "SharePoint Lists"],
      cover: { type: "tablet", color: "cream" },
      image: "",
      stats: [
        { value: "8–15", label: "operators in the pilot" }
      ],
      sections: [
        { h: "Before", p: "Equipment readiness was checked on paper, with photos sent over LINE." },
        { h: "Requirements", p: "Gathered requirements with lead operators and designed a sequential, conditional entry flow." },
        { h: "The app", p: "A tablet app with real-time range validation that sends instant email alerts and escalates uncertain readings to the lead operator. Records are centralized in a searchable repository." }
      ],
      result: "Piloted with 8–15 operators; the flow eliminated skipped and out-of-order entries.",
      links: []
    },
    {
      slug: "kgi-algo-trading",
      category: "ml",
      badge: "Precision Trader Award · 5,000 THB",
      title: "Algorithmic trading strategy",
      org: "KGI Algo Trading Bootcamp & Competition 2026",
      date: "2026",
      role: "Solo competitor (entry name: khunmommaem)",
      summary: "A solo algorithmic trading strategy that closed every round-trip trade in profit and passed all four of the competition's risk criteria.",
      tools: ["Algorithmic trading", "Backtesting", "Risk management"],
      cover: { type: "candles", color: "blue" },
      image: "",
      stats: [
        { value: "100%", label: "win rate" },
        { value: "13", label: "round-trip trades" },
        { value: "+0.58%", label: "excess return vs benchmark" },
        { value: "15 / 95", label: "TU entries passing all criteria" }
      ],
      sections: [
        { h: "The competition", p: "I competed solo, trading live with my own algorithmic strategy. To qualify for any award, a portfolio had to pass four common criteria: maximum drawdown below 1.5× the benchmark's, at least 5 round-trip trades, a minimum average portfolio exposure, and a minimum expected payoff. 15 of 95 TU entries passed." },
        { h: "Result", p: "My strategy won all 13 of its round-trip trades (100% win rate) with an expected payoff of 1,411.10 and a maximum drawdown of 4.26%, beating the benchmark by 0.58%." }
      ],
      result: "Precision Trader Award (5,000 THB), ranked first in the award table by win rate and expected payoff.",
      links: []
    },
    {
      slug: "data-governance-dermatology",
      category: "ba",
      title: "Data governance for AI-ready dermatology",
      org: "Thammasat University Hospital, Skin Center",
      date: "2026",
      role: "Data Steward for metadata",
      summary: "Governance maturity assessment, OMOP CDM data model, AI governance policy and a CKAN catalog demo.",
      tools: ["OMOP CDM", "CKAN", "RBAC", "PDPA"],
      cover: { type: "schema", color: "charcoal" },
      image: "",
      stats: [ { value: "6", label: "governance domains assessed" } ],
      sections: [
        { h: "What we delivered", p: "Assessed governance maturity across 6 domains and delivered an OMOP CDM data model, an AI governance policy (RBAC, PDPA) and a CKAN catalog demo." },
        { h: "My role", p: "Data Steward for metadata." }
      ],
      result: "",
      links: [ { label: "Read the full text", url: "https://bit.ly/3V59qQr" } ]
    },
    {
      slug: "hospital-adequacy-index",
      category: "ba",
      title: "Hospital Adequacy Index",
      org: "Business Analytics capstone",
      date: "2025",
      role: "",
      summary: "An index and interactive simulation to assess hospital readiness for Thailand's aging population.",
      tools: ["Business analytics", "Simulation"],
      cover: { type: "gauge", color: "blue" },
      image: "",
      stats: [],
      sections: [
        { h: "What we built", p: "An index and an interactive simulation to assess how ready hospitals are for Thailand's aging population." }
      ],
      result: "",
      links: [ { label: "View the presentation", url: "https://bit.ly/314Half" } ]
    },
    {
      slug: "bangkok-airbnb",
      category: "ml",
      title: "Bangkok Airbnb analysis",
      org: "Inside Airbnb data, 2012–2024",
      date: "2025",
      role: "",
      summary: "What drives user trust and platform growth in Bangkok's Airbnb market.",
      tools: ["Python", "EDA", "Data storytelling"],
      cover: { type: "map", color: "pink" },
      image: "",
      stats: [ { value: "2012–2024", label: "years of listings" } ],
      sections: [
        { h: "The question", p: "Analyzed Inside Airbnb data from 2012 to 2024 to identify the drivers of user trust and platform growth in Bangkok." }
      ],
      result: "",
      links: [ { label: "Watch the presentation", url: "https://www.youtube.com/watch?v=eafeW__NC4E" } ]
    },
    {
      slug: "imsuk",
      category: "product",
      title: "imSUK",
      org: "Full Stack Development",
      date: "2025",
      role: "",
      summary: "A web app selling surplus food from local stores as \"mystery boxes\".",
      tools: ["Django", "Bootstrap"],
      cover: { type: "web", color: "cream" },
      image: "",
      stats: [],
      sections: [
        { h: "The product", p: "A Django–Bootstrap web app that sells surplus food from local stores as \"mystery boxes\", with login and cashless payment." }
      ],
      result: "",
      links: [ { label: "View code on GitHub", url: "https://github.com/prm965/dsi202_2025" } ]
    },
    {
      slug: "gasshield",
      category: "product",
      badge: "Winner · 10,000 THB",
      title: "GasShield",
      org: "SCG x TU Possibilities Space 2025",
      date: "2025",
      role: "Concept, pitch, UX/UI",
      summary: "An automatic LPG shut-off device and app for restaurants, shaped by interviews with 3 food businesses.",
      tools: ["Concept", "Pitch", "UX/UI"],
      cover: { type: "device", color: "pink" },
      image: "",
      stats: [ { value: "3", label: "food businesses interviewed" } ],
      sections: [
        { h: "The idea", p: "An automatic LPG shut-off device and companion app for restaurants." },
        { h: "How we shaped it", p: "The concept was shaped by interviews with 3 food businesses. I worked on the concept, pitch and UX/UI." }
      ],
      result: "Winner, with a 10,000 THB prize.",
      links: [ { label: "View the pitch deck", url: "https://bit.ly/GasShieldPD" } ]
    },
    {
      slug: "samun",
      category: "product",
      badge: "Top 10 · Thai Pharmacy Track",
      title: "SAMUN",
      org: "DTAM Digital Health & AI Hackathon 2026",
      date: "2026",
      role: "Researcher, data analyst",
      summary: "A multi-agent LINE OA herbal-medicine assistant with herb–drug interaction checks and OCR label verification.",
      tools: ["Multi-agent AI", "LINE OA", "OCR"],
      cover: { type: "chat", color: "blue" },
      image: "",
      stats: [],
      sections: [
        { h: "The idea", p: "A multi-agent LINE Official Account that acts as an herbal-medicine assistant, checking herb–drug interactions and verifying labels with OCR." },
        { h: "My role", p: "Researcher and data analyst." }
      ],
      result: "Top 10 in the Thai Pharmacy Track.",
      links: []
    },
    {
      slug: "loadlock",
      category: "product",
      badge: "Honorable Mention · 5,000 THB",
      title: "LoadLock",
      org: "CUBS Blockathon 2024",
      date: "2024",
      role: "Researcher",
      summary: "Tamper-proof blockchain records of weigh-station and camera data for overweight-truck enforcement.",
      tools: ["Blockchain", "Research"],
      cover: { type: "chain", color: "charcoal" },
      image: "",
      stats: [],
      sections: [
        { h: "The idea", p: "Store weigh-station and camera data as tamper-proof blockchain records to support enforcement against overweight trucks." },
        { h: "My role", p: "Researcher." }
      ],
      result: "Honorable Mention, with a 5,000 THB prize.",
      links: [ { label: "View the pitch deck", url: "https://bit.ly/LoadLockPD" } ]
    },
    {
      slug: "tugether",
      category: "product",
      title: "TUgether",
      org: "Social Innovation",
      date: "2024",
      role: "",
      summary: "A university platform for academic collaboration, student engagement and emotional support.",
      tools: ["Service design", "Research"],
      cover: { type: "people", color: "cream" },
      image: "",
      stats: [],
      sections: [
        { h: "The idea", p: "Designed a university platform for academic collaboration, student engagement and emotional support." }
      ],
      result: "",
      links: [ { label: "Read the full text", url: "https://bit.ly/TUgether_SE" } ]
    }
  ],

  // Shorter list under the project grid
  moreAwards: [
    { award: "Top 50 Semi-Finalist", event: "JUMP Thailand 2025", text: "ครัวปัญญ์ไทย. Concept, pitch, UX/UI.", link: "https://bit.ly/KRUBPD" },
    { award: "Top 40 Finalist", event: "Learn Lab 2025", text: "AMooRange, a Mutelu app with horoscope calendar, compatibility analysis, local marketplace and AI chatbot. Data analyst, researcher, UX/UI.", link: "https://bit.ly/AMooRangePD" },
    { award: "Top 35 Finalist", event: "88 InnovBiz 2023", text: "InvEV, an app connecting EV drivers with charging-station hosts. Pitch, research, UX/UI.", link: "https://bit.ly/InvEVPD" },
    { award: "", event: "Feminist AI Hackathon 2024", text: "EqualSafe, AI image matching to find and block leaked intimate videos and connect victims to support. Pitch, research, graphics.", link: "https://bit.ly/EqualSafe" }
  ],

  about: [
    "I'm a Data Science student at Thammasat University (GPA 3.85) who likes the moment data turns into something people change their work around.",
    "At SCG Chemicals I processed ~1M sensor records, validated predictive models against engineer-defined thresholds and live production results, and worked with operators and management on a Power BI dashboard and a Power Apps checklist. Outside class I pitch at hackathons, where I usually take research, data and UX/UI."
  ],

  education: [
    { school: "Thammasat University", detail: "B.Sc. Data Science and Innovation, College of Interdisciplinary Studies · GPA 3.85", date: "Aug 2023 – May 2027 (expected)" },
    { school: "Rajini School", detail: "AI-Math-Science Major", date: "Graduated Feb 2023" }
  ],

  skills: [
    { group: "Data analysis & visualization", items: ["EDA", "Data cleaning", "Statistical analysis", "Dashboard design", "Data storytelling", "Tableau", "Looker Studio", "Grafana"] },
    { group: "Microsoft Power Platform", items: ["Power BI (DAX)", "Power Query", "Power Apps", "Power Automate", "SharePoint Lists"] },
    { group: "Programming & databases", items: ["Python", "Pandas", "NumPy", "Matplotlib", "Seaborn", "Scikit-learn", "SQL", "Java", "MySQL", "PostgreSQL", "MongoDB", "Azure"] },
    { group: "Machine learning", items: ["Regression", "XGBoost", "Random Forest", "R² / MAE / MAPE", "Feature engineering", "Time-series sensor data"] },
    { group: "Business analysis & data governance", items: ["Requirements gathering", "Stakeholder interviews", "Process digitization", "Cost-savings analysis", "Readiness assessment", "OMOP CDM", "CKAN", "Metadata", "RBAC", "PDPA"] },
    { group: "Tools", items: ["VS Code", "GitHub", "Excel", "PowerPoint", "Google Workspace", "Notion", "Figma", "Adobe PS / AI / XD", "HTML/CSS", "Django", "Flask", "Tailwind CSS"] },
    { group: "Languages", items: ["Thai (native)", "English"] }
  ],

  leadership: [
    { role: "Head of Recruitment & HRIS", org: "Cheer Club Thammasat", date: "Sep 2024 – Present", text: "Managed recruitment and the HRIS; analyzed HR data to support club decisions." },
    { role: "Community & Activity Coordination Subcommittee", org: "TU Student Union, Rangsit", date: "Sep 2025 – May 2026", text: "Coordinated with student communities on project planning and engagement." },
    { role: "Core Team (Registration)", org: "75th Thammasat–Chulalongkorn Traditional Football Match", date: "", text: "Managed signage and event zones; solved issues live at the command center." },
    { role: "Core Team & VP of CIS", org: "TU Freshy Games", date: "Oct – Nov 2023", text: "Coordinated first-year students from three faculties across all campuses." },
    { role: "Student Advisor", org: "AI-Math-Sci Major, Rajini School", date: "2022", text: "Advised students on majors and university admissions." }
  ]
};
