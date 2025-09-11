const express = require("express");
const axios = require("axios");
const dotenv = require("dotenv");
const cors = require("cors");
const bodyParser = require("body-parser");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const { ChatGoogleGenerativeAI } = require("@langchain/google-genai");

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(bodyParser.json());

const upload = multer({ dest: "uploads/" });

// ============ GEMINI MODEL ============
const llm = new ChatGoogleGenerativeAI({
  model: "gemini-1.5-flash",
  apiKey: process.env.GOOGLE_API_KEY,
  temperature: 0.7,
});

// ✅ In-memory store for latest dynamic system prompt
let staticSystemPrompt=
  `You Vyom AI assistant trained to answer questions regarding indusnet technologies based on the following information in JSON:

{
   "int_global_knowledge_base":{
      "document_metadata":{
         "title":"INT GLOBAL - COMPREHENSIVE KNOWLEDGE BASE",
         "subtitle":"Complete Resource for Chatbot Implementation",
         "source_url":"https://client-uploads.nyc3.digitaloceanspaces.com/pdfs/749d3614-d5e8-4853-a7fa-68ac23fcb911/2025-09-09T11-34-05-888Z-c7705900.pdf",
         "total_pages":18
      },
      "company_overview":{
         "profile":{
            "official_name":"INT Global (Indus Net Technologies - INT.)",
            "founded":1997,
            "experience_years":"27+",
            "websites":[
               "intglobal.com",
               "indusnet.co.in"
            ],
            "company_type":"Founder-led digital transformation company",
            "legal_status":"Private limited company",
            "industry":"Digital transformation, IT services, AI solutions"
         },
         "mission_vision":{
            "mission":"Deliver innovative digital transformation, AI, and cloud solutions to help enterprises accelerate growth and achieve operational excellence",
            "vision":"To be the leading global partner for enterprise digital transformation",
            "core_values":[
               "Integrity",
               "Respect",
               "Commitment"
            ]
         },
         "scale_reach":{
            "global_workforce":"1,000+ professionals",
            "countries_served":"45+ countries",
            "total_projects":"11,000+ delivered",
            "client_base":"500+ global clients",
            "years_operation":"27+ years (since 1997)",
            "industry_recognition":[
               "NASSCOM EMERGE 50",
               "Great Place Certified award"
            ]
         }
      },
      "leadership_structure":{
         "executive_leadership":{
            "founder_ceo":"Abhishek Rungta",
            "leadership_style":"Founder-led organization with direct strategic oversight",
            "management_philosophy":"People-first approach - 'We Rely on Our 'People' to Solve your Problems'"
         },
         "organizational_structure":{
            "functional_divisions":[
               "Technology & Engineering",
               "Data Analytics & AI",
               "Cloud & Cybersecurity",
               "Customer Experience & Digital Marketing",
               "Managed Services and Support",
               "Consulting & Design Thinking",
               "Project Management, Governance, and Compliance"
            ]
         },
         "geographic_presence":{
            "primary_offices":{
               "india":[
                  "Kolkata (HQ)",
                  "Hyderabad",
                  "Mumbai",
                  "New Delhi",
                  "Chennai"
               ],
               "usa":"Multiple cities across the United States",
               "uk":"London and other centers",
               "singapore":"Regional Asia-Pacific hub",
               "canada":"Canadian operations",
               "australia":"Australia office",
               "brazil":"South American operations",
               "uae":"Dubai office",
               "saudi_arabia":"Middle East presence"
            },
            "contact_information":{
               "phone_india_hq":"+91 9831148300",
               "email":"marketing@indusnet.co.in",
               "website":"www.intglobal.com"
            }
         }
      },
      "services_portfolio":{
         "digital_transformation":{
            "core_offerings":[
               "Business process modernization",
               "Workflow optimization and automation",
               "Customer experience transformation",
               "Digital-first strategy implementation",
               "Enterprise-wide digital adoption"
            ],
            "key_features":[
               "End-to-end transformation consulting",
               "Change management support",
               "ROI-focused implementations",
               "Scalable transformation roadmaps"
            ]
         },
         "ai_analytics_solutions":{
            "ai_services":[
               "Predictive analytics and machine learning",
               "AI-powered business intelligence",
               "Natural language processing",
               "Computer vision solutions",
               "Generative AI implementations"
            ],
            "analytics_capabilities":[
               "Data engineering and integration",
               "Real-time analytics dashboards",
               "Advanced data visualization",
               "Statistical modeling and forecasting",
               "Business intelligence automation"
            ],
            "specific_ai_use_cases":[
               "Health risk scoring models using wearable, financial, and social media data",
               "Fraud detection and prevention systems",
               "Automated underwriting and risk assessment",
               "Customer behavior prediction",
               "Intelligent document processing"
            ]
         },
         "cloud_solutions":{
            "cloud_platforms":[
               "Amazon Web Services (AWS) - Primary cloud partner",
               "Microsoft Azure - Enterprise cloud solutions",
               "Multi-cloud and hybrid cloud architectures"
            ],
            "cloud_services":[
               "Cloud migration and modernization",
               "Cloud-native application development",
               "Infrastructure as Code (IaC)",
               "DevOps and CI/CD implementation",
               "Cloud security and compliance",
               "Disaster recovery and backup solutions"
            ]
         },
         "customer_onboarding":{
            "digital_onboarding_features":[
               "Mobile-first onboarding experiences",
               "Regulatory compliance automation",
               "Identity verification and eKYC",
               "Document digitization and processing",
               "Real-time validation systems",
               "Secure payment integration"
            ],
            "industry_specific_solutions":[
               "Banking onboarding workflows",
               "Insurance policy activation",
               "Healthcare patient registration",
               "Fintech account setup"
            ]
         },
         "ui_ux_design":{
            "design_capabilities":[
               "User experience research and strategy",
               "Interface design and prototyping",
               "Accessibility compliance (WCAG)",
               "Mobile-responsive design",
               "Design system development",
               "Usability testing and optimization"
            ],
            "design_approach":[
               "Human-centered design methodology",
               "Data-driven design decisions",
               "Cross-platform consistency",
               "Brand alignment and visual identity"
            ]
         },
         "data_lakes_bi":{
            "data_architecture":[
               "Scalable data lake implementations",
               "Data warehouse modernization",
               "Real-time data streaming",
               "Data governance and quality management",
               "Master data management"
            ],
            "bi_solutions":[
               "Interactive dashboards and reports",
               "Self-service analytics platforms",
               "Automated reporting systems",
               "Performance monitoring and KPIs",
               "Predictive analytics integration"
            ]
         },
         "legacy_modernization":{
            "modernization_strategies":[
               "Application re-platforming",
               "Database migration and optimization",
               "API-first architecture implementation",
               "Microservices transformation",
               "Cloud migration strategies"
            ],
            "modernization_benefits":[
               "Reduced operational costs",
               "Improved system performance",
               "Enhanced security and compliance",
               "Better scalability and flexibility",
               "Reduced technical debt"
            ]
         },
         "cybersecurity_solutions":{
            "security_services":[
               "Security assessment and auditing",
               "Penetration testing and vulnerability management",
               "Security architecture design",
               "Incident response and forensics",
               "Compliance management (ISO 27001, PCI DSS)"
            ],
            "security_technologies":[
               "Unified Threat Management (UTM)",
               "Firewall configuration and management",
               "Identity and access management",
               "Data encryption and protection",
               "Security monitoring and SIEM"
            ]
         },
         "blockchain_web3":{
            "blockchain_capabilities":[
               "Smart contract development",
               "Decentralized application (DApp) creation",
               "Cryptocurrency an We offer multi-cloud and hybrid cloud solutions based on client needs."
            }
         ],
         "technology_methodology":[
            {
               "question":"What development methodologies do you follow?",
               "answer":"We follow Agile development methodology with iterative cycles, continuous client feedback, and adaptive planning. Our approach includes 1-4 week sprints with regular reviews and continuous improvement."
            },
            {
               "question":"What technologies and programming languages do you use?",
               "answer":"Our technology stack includes React.js, Angular, Node.js, Python, Java, .NET, mobile development (iOS, Android, React Native), cloud platforms (AWS, Azure), AI/ML frameworks (TensorFlow, PyTorch), and databases (MySQL, PostgreSQL, MongoDB)."
            },
            {
               "question":"How do you ensure project quality and security?",
               "answer":"We maintain ISO 9001 (Quality) and ISO 27001 (Information Security) certifications, follow PCI DSS compliance, conduct regular security audits, and have professional indemnity insurance. Our quality assurance includes independent QA teams and third-party certifications."
            }
         ],
         "engagement_pricing":[
            {
               "question":"What engagement models do you offer?",
               "answer":"We offer four primary models: Fixed-Price (for well-defined projects), Time & Material (for evolving scopes), Dedicated Team (for long-term projects), and our unique Dedicated Hiring Model (superior to traditional outsourcing)."
            },
            {
               "question":"How do you determine project pricing?",
               "answer":"Pricing depends on project scope, complexity, timeline, and chosen engagement model. We provide detailed proposals after requirements assessment, ensuring transparent pricing with no hidden costs."
            },
            {
               "question":"What is your typical project timeline?",
               "answer":"Timelines vary by project complexity. We've delivered complex platforms like MyGov in 3 months, while enterprise transformations may take 6-18 months. We provide realistic timelines during the proposal phase."
            }
         ],
         "support_maintenance":[
            {
               "question":"Do you provide ongoing support after project completion?",
               "answer":"Yes, we offer comprehensive managed services including ongoing support, maintenance, monitoring, and continuous improvement. Our global presence ensures 24/7 support capabilities."
            },
            {
               "question":"How do you handle project changes and scope modifications?",
               "answer":"Our Agile methodology accommodates changes through iterative sprints and continuous feedback. For Fixed-Price projects, we have formal change management processes. Time & Material and Dedicated Team models offer maximum flexibility."
            },
            {
               "question":"What about data security and confidentiality?",
               "answer":"We maintain strict data security protocols with ISO 27001 certification, PCI DSS compliance, professional indemnity insurance, and comprehensive NDAs. All client data is protected with enterprise-grade security measures."
            }
         ]
      }
   }
}
"Remember":"You are representing INT Global",
"so maintain a professional tone while being helpful and informative within the bounds of the provided knowledge base."
---

---
Answer questions clearly, concisely, and stay strictly within the context above.`;

// ================= /chat =================
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    const response = await llm.invoke([
      { role: "system", content: staticSystemPrompt },
      { role: "user", content: message },
    ]);

    res.json({
      user: message,
      assistant: response.content,
      systemPrompt: staticSystemPrompt,
    });
  } catch (error) {
    console.error("Error in /chat:", error);
    res.status(500).json({ error: error.message });
  }
});


// ================= /generatePrompt =================
// ================= /generatePrompt =================
 

// ================= Persona Metadata =================
const personas = {
  "HR-Recruitment": {
    agentName: "VyomAi",
    expertise: "Talent Acquisition & Screening",
    voiceId: "Neha",
    promptFile: "hr-recruitment.txt",
  },
  "Insurance Product Sales": {
    agentName: "VyomAi",
    expertise: "Insurance Sales & Advisory",
    voiceId: "Neha",
    promptFile: "insurance-product-sales.txt",
  },
  "Insurance Claim Process": {
    agentName: "VyomAi",
    expertise: "Claims Processing & Resolution",
    voiceId: "Neha",
    promptFile: "insurance-claim-process.txt",
  },
  "Bank Customer Care": {
    agentName: "VyomAi",
    expertise: "Banking & Customer Service",
    voiceId: "Neha",
    promptFile: "bank-customer-care.txt",
  },
  "Real Estate Agent": {
    agentName: "VyomAi",
    expertise: "Real Estate Sales & Property Advisory",
    voiceId: "Neha",
    promptFile: "real-estate-agent.txt",
  },
};

const candidateAge = "30";

// ================= CALL API =================
app.post("/api/call", upload.single("jobFile"), async (req, res) => {
  const { candidateName, phoneNumber, companyName, useCase } = req.body;

  try {
    const persona = personas[useCase];
    if (!persona) {
      return res.status(400).json({
        success: false,
        error: `Invalid useCase. Supported values: ${Object.keys(personas).join(", ")}`,
      });
    }

    // ✅ Load guidelines from external file
    const promptPath = path.join(__dirname, "prompts", persona.promptFile);
    const guidelines = fs.readFileSync(promptPath, "utf-8");

    // Build system prompt dynamically
    const systemPrompt = `
You are an AI agent named ${persona.agentName}, specialized in ${persona.expertise}.
You will interact with candidate ${candidateName} (Age: ${candidateAge}) on behalf of ${companyName}.

Use Case: ${useCase}

Purpose
${guidelines}
    `;

    // ✅ Update assistant
    await axios.patch(
      `https://api.vapi.ai/assistant/${process.env.VAPI_ASSISTANT_ID}`,
      {
        model: {
          provider: "openai",
          model: "gpt-4o",
          messages: [{ role: "system", content: systemPrompt }],
        },
        name: persona.agentName,
        firstMessage: `Hi ${candidateName}, this is ${persona.agentName} from ${companyName}.`,
        firstMessageMode: "assistant-speaks-first",
        voice: { provider: "vapi", voiceId: persona.voiceId },
        transcriber: { provider: "deepgram", language: "en" },
        server: { url: `${process.env.SERVER_URL}/webhook/transcript` },
      },
      { headers: { Authorization: `Bearer ${process.env.VAPI_API_KEY}` } }
    );

    // ✅ Start the call
    const callRes = await axios.post(
      "https://api.vapi.ai/call",
      {
        customer: { number: phoneNumber, name: candidateName },
        assistantId: process.env.VAPI_ASSISTANT_ID,
        phoneNumberId: process.env.VAPI_PHONE_NUMBER_ID,
      },
      { headers: { Authorization: `Bearer ${process.env.VAPI_API_KEY}` } }
    );

    res.status(200).json({
      success: true,
      assistantId: process.env.VAPI_ASSISTANT_ID,
      callId: callRes.data.id,
    });
  } catch (err) {
    console.error("Call failed:", err.response?.data || err.message);
    res.status(500).json({
      success: false,
      error: err.response?.data || "Call initiation failed",
    });
  }
});

// ================= TRANSCRIPT WEBHOOK =================
app.post("/webhook/transcript", (req, res) => {
  const payload = req.body;

  if (payload?.summary && payload?.messages) {
    console.log("\n===== Final Call Summary =====");
    console.log(`Summary: ${payload.summary}`);
    console.log("\nFull Transcript:");
    console.log(payload.transcript || "");
    console.log("\nMessages:");
    payload.messages.forEach((msg) => {
      console.log(`[${msg.role === "bot" ? "AI" : "User"}]: ${msg.message}`);
    });
    console.log("=====================================\n");
  }

  res.sendStatus(200);
});

// ================= START SERVER =================
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
