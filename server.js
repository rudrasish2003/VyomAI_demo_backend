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
let latestSystemPrompt =
  "You are a helpful AI assistant. Provide clear, concise, and friendly responses.";

// ================= /chat =================
app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    const response = await llm.invoke([
      { role: "system", content: latestSystemPrompt },
      { role: "user", content: message },
    ]);

    res.json({
      user: message,
      assistant: response.content,
      systemPrompt: latestSystemPrompt, // helpful for debugging
    });
  } catch (error) {
    console.error("Error in /chat:", error);
    res.status(500).json({ error: error.message });
  }
});

// ================= /generatePrompt =================
// ================= /generatePrompt =================
app.post("/generatePrompt", async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    // 1. Extract content
    const extractionPrompt = `
Extract key information from the following webpage: ${url}.
Summarize in clear, structured text with company details, offerings, and any relevant highlights.
    `;
    const response = await llm.invoke([{ role: "user", content: extractionPrompt }]);
    const extractedData = response.content;

    // 2. Build dynamic system prompt
    latestSystemPrompt = `
You are an AI assistant. Use the following extracted context from the website:
---
${extractedData}
---
Answer questions clearly, concisely, and stay strictly within the context above.
    `;

    // 3. Patch the Vapi assistant so voice chat uses new prompt too
    await axios.patch(
      `https://api.vapi.ai/assistant/${process.env.VAPI_CHATBOT_ID}`,
      {
        model: {
          provider: "openai",
          model: "gpt-4o",
          messages: [{ role: "system", content: latestSystemPrompt }],
        },
        name: "VyomAi",
        firstMessage: "Hi, this is VyomAi. How can I help you today?",
        firstMessageMode: "assistant-speaks-first",
        voice: { provider: "vapi", voiceId: "Neha" }, // you can make this dynamic
        transcriber: { provider: "deepgram", language: "en" },
      },
      { headers: { Authorization: `Bearer ${process.env.VAPI_API_KEY}` } }
    );

    res.json({
      success: true,
      prompt: latestSystemPrompt,
    });
  } catch (error) {
    console.error("Error in /generatePrompt:", error.response?.data || error.message);
    res.status(500).json({ error: "Failed to generate prompt" });
  }
});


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
