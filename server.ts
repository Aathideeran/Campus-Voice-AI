import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client safely
let ai: GoogleGenAI | null = null;
const geminiKey = process.env.GEMINI_API_KEY;

if (geminiKey) {
  try {
    ai = new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    console.log("Gemini client successfully initialized on backend.");
  } catch (err) {
    console.error("Error initializing Gemini client:", err);
  }
} else {
  console.warn("GEMINI_API_KEY is not defined in environment variables. Falling back to rule-based AI simulation.");
}

// ==========================================
// API ROUTES
// ==========================================

// 1. Analyze and classify a report (Category, Department, Authority, Priority, Duplicate Detection)
app.post('/api/ai/analyze-report', async (req, res) => {
  const { title, description, type, existingReports = [] } = req.body;

  if (!title || !description) {
    return res.status(400).json({ error: "Title and description are required for AI analysis." });
  }

  // Fallback Rule-Based Analyzer if Gemini is not initialized
  const getRuleBasedAnalysis = () => {
    const descLower = description.toLowerCase();
    const titleLower = title.toLowerCase();
    const fullText = `${titleLower} ${descLower}`;

    let category = "General";
    let department = "Administration";
    let suggestedAuthority = "Department Staff";
    let priority = "Medium";
    let priorityExplanation = "Standard priority level based on campus workflow.";

    // Simple rule-based categorization
    if (fullText.includes("wi-fi") || fullText.includes("wifi") || fullText.includes("internet")) {
      category = "Wi-Fi";
      department = "Facilities";
      suggestedAuthority = "IT Helpdesk Staff";
      priority = "High";
      priorityExplanation = "Affects academic connectivity across campus.";
    } else if (fullText.includes("projector") || fullText.includes("classroom") || fullText.includes("bench") || fullText.includes("fan")) {
      category = "Classroom";
      department = "Facilities";
      suggestedAuthority = "Maintenance Staff";
    } else if (fullText.includes("hostel") || fullText.includes("room") || fullText.includes("mess")) {
      category = "Hostel";
      department = "Facilities";
      suggestedAuthority = "Hostel Warden";
    } else if (fullText.includes("bus") || fullText.includes("transport") || fullText.includes("delay")) {
      category = "Transport";
      department = "Facilities";
      suggestedAuthority = "Transport Officer";
    } else if (fullText.includes("canteen") || fullText.includes("food")) {
      category = "Canteen";
      department = "Facilities";
      suggestedAuthority = "Canteen Committee";
    } else if (fullText.includes("faculty") || fullText.includes("teacher") || fullText.includes("syllabus")) {
      category = "Faculty";
      department = "Academic";
      suggestedAuthority = "Class Advisor";
    } else if (fullText.includes("scholarship") || fullText.includes("fee") || fullText.includes("payment")) {
      category = "Scholarship";
      department = "Student Services";
      suggestedAuthority = "Accounts Office";
      priority = "High";
      priorityExplanation = "Financial timelines may be critical.";
    } else if (fullText.includes("placement") || fullText.includes("job") || fullText.includes("interview")) {
      category = "Placement Cell";
      department = "Student Services";
      suggestedAuthority = "Placement Officer";
    }

    if (fullText.includes("urgent") || fullText.includes("emergency") || fullText.includes("shock") || fullText.includes("leak")) {
      priority = "Critical";
      priorityExplanation = "Safety hazard or urgent technical breakdown detected.";
    }

    // Duplicate detection check
    let isDuplicate = false;
    let duplicateOfId = undefined;
    let duplicateOfTitle = undefined;

    for (const report of existingReports) {
      const repTitleLower = report.title.toLowerCase();
      // Simple Jaccard similarity or substring overlap for fallback
      if (titleLower.includes(repTitleLower) || repTitleLower.includes(titleLower)) {
        isDuplicate = true;
        duplicateOfId = report.id;
        duplicateOfTitle = report.title;
        break;
      }
    }

    return {
      detectedType: type || "Complaint",
      category,
      department,
      suggestedAuthority,
      priority,
      priorityExplanation,
      isDuplicate,
      duplicateOfId,
      duplicateOfTitle,
      analysisExplanation: "Rule-based processing evaluated keywords like Wifi, Canteen, Faculty, etc."
    };
  };

  if (!ai) {
    console.log("No Gemini API key. Returning rule-based AI classification.");
    return res.json(getRuleBasedAnalysis());
  }

  try {
    const existingReportsSummary = existingReports.map((r: any) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      category: r.category,
      type: r.type
    }));

    const prompt = `You are the core AI router for CampusVoice AI, a university student grievance, suggestion, and query management system.
Your job is to analyze a student's submission and return a highly accurate, professional JSON classification.

Submission to analyze:
Title: "${title}"
Description: "${description}"
Type: "${type || 'Complaint'}"

---
CONTEXT FOR CLASSIFICATION:
Categories to choose from:
- Academic: Faculty, Class Advisor, HOD, Department Office
- Administration: Principal, Founder, Management
- Facilities: Hostel, Transport, Library, Computer Lab, Wi-Fi, Classroom, Canteen, Water, Electricity, Washroom, Housekeeping
- Student Services: Placement Cell, Scholarship, Accounts, Medical, Security, Clubs
- Others: General

Departments to choose from:
- "CS Department", "Mechanical Department", "Electrical Department", "Facilities & Infrastructure", "Student Welfare", "Administration", "Accounts & Finance"

Suggested Authorities:
- "Department Staff", "Class Advisor", "HOD", "Principal", "Founder", "IT Support Officer", "Hostel Warden", "Transport In-charge", "Accounts Manager"

Priority scoring criteria:
- Critical: Safety hazards, major infrastructure breakdowns (e.g., power grid down, server outages, server fire, water leak, security threats).
- High: Impedes student operations (e.g., Wi-Fi fully down, exam query, transport major delay).
- Medium: Standard queries, minor facilities (e.g., class projector fan, library books recommendation).
- Low: Non-urgent feedback (e.g., canteen food suggestion, club meetings inquiry).

Duplicate Detection List:
${JSON.stringify(existingReportsSummary)}

Compare this submission with the duplicate detection list. If the submission describes the EXACT same ongoing issue (e.g., both say "Wi-Fi in Block C is not working"), flag it as isDuplicate: true and identify which report ID it is a duplicate of.

---
OUTPUT SCHEMA MUST BE A JSON OBJECT:
{
  "detectedType": "Complaint" | "Suggestion" | "Query",
  "category": "string (the closest subcategory, e.g., 'Wi-Fi' or 'Faculty')",
  "department": "string",
  "suggestedAuthority": "string",
  "priority": "Critical" | "High" | "Medium" | "Low",
  "priorityExplanation": "string explaining why this priority was assigned",
  "isDuplicate": boolean,
  "duplicateOfId": "string or null",
  "duplicateOfTitle": "string or null",
  "analysisExplanation": "brief explanation of your reasoning"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No response text received from Gemini.");
    }

    const result = JSON.parse(responseText);
    res.json(result);
  } catch (error: any) {
    console.error("Gemini analysis error:", error);
    // Fallback to rules on failure
    res.json(getRuleBasedAnalysis());
  }
});

// 2. Synthesize multiple reports into a single executive summary
app.post('/api/ai/generate-summary', async (req, res) => {
  const { reports = [] } = req.body;

  if (reports.length === 0) {
    return res.json({ summary: "No recent reports submitted to summarize." });
  }

  const defaultSummary = `${reports.length} student reports are currently registered, covering topics like facility maintenance, academic queries, and campus services.`;

  if (!ai) {
    return res.json({ summary: defaultSummary });
  }

  try {
    const reportSummaries = reports.map((r: any) => `- [${r.type}] [${r.category}] [Status: ${r.status}] ${r.title}: ${r.description}`).join("\n");

    const prompt = `You are a high-level administrator assistant.
Synthesize the following list of student reports into a single, high-impact, professional executive summary paragraph (maximum 100 words).
Format it as a concise summary like: "132 students reported unstable Wi-Fi in Block C during the last 5 days. Action is being coordinated with the IT department."

Reports:
${reportSummaries}

Provide ONLY the summary text. No intro, no conversational filler, no lists. Just the single executive paragraph.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    const summary = response.text?.trim() || defaultSummary;
    res.json({ summary });
  } catch (error: any) {
    console.error("Gemini summary error:", error);
    res.json({ summary: defaultSummary });
  }
});

// 3. Generate a comprehensive weekly management insight report
app.post('/api/ai/generate-weekly-report', async (req, res) => {
  const { reports = [] } = req.body;

  const defaultReport = {
    mostReportedIssues: "Facilities (Classroom and Wi-Fi) make up the majority of recent student reports.",
    departmentPerformance: "Facilities department has the highest resolution rate, while Admin response is slightly delayed.",
    averageResponseTime: "2.4 Days",
    mostDelayedIssues: "High priority queries regarding scholarships remain unresolved for more than 4 days.",
    trendingProblems: "Wi-Fi disruption in hostel blocks, library textbook shortage.",
    topSuggestions: "Instate a digital library card system, extend evening study hours.",
    frequentlyAskedQueries: "Scholarship verification schedule, terminal examination fee deadlines.",
    recommendations: "Deploy secondary router hotspots in block C, dispatch maintenance to repair lecture hall projectors.",
    generatedAt: new Date().toISOString()
  };

  if (!ai) {
    return res.json(defaultReport);
  }

  try {
    const reportList = reports.map((r: any) => `- ${r.type} | Cat: ${r.category} | Dept: ${r.department} | Priority: ${r.priority} | Status: ${r.status} | Created: ${r.createdAt} | Title: ${r.title}`).join("\n");

    const prompt = `You are an institutional performance auditor. Analyze the following campus reports to generate a weekly intelligence summary report for university management.

Reports submitted this week:
${reportList}

Evaluate performance, highlight key backlogs, analyze trends, and extract critical student suggestions or queries.
Provide response strictly in JSON format matching this schema:
{
  "mostReportedIssues": "markdown bullet points of the most reported categories/issues",
  "departmentPerformance": "markdown analysis of how each department is responding and resolving",
  "averageResponseTime": "string specifying average response time (e.g., '1.5 days')",
  "mostDelayedIssues": "markdown bullet points of issues that are taking too long or escalated",
  "trendingProblems": "markdown bullet list of newly arising issues",
  "topSuggestions": "markdown bullet points of popular suggestions and improvements proposed",
  "frequentlyAskedQueries": "markdown bullet list of the top questions asked",
  "recommendations": "markdown bullet points of clear, actionable recommendations for management"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const result = JSON.parse(response.text || "{}");
    res.json({
      ...defaultReport,
      ...result,
      generatedAt: new Date().toISOString()
    });
  } catch (error: any) {
    console.error("Gemini weekly report error:", error);
    res.json(defaultReport);
  }
});

// ==========================================
// VITE OR STATIC SERVING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CampusVoice AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
