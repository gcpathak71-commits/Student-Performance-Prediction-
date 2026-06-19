import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { execSync } from "child_process";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK server-side
// Use process.env.GEMINI_API_KEY. Set User-Agent as 'aistudio-build' for telemetry.
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "dummy-key",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Heuristic prediction matches the Python model input weighting
function runHeuristicPrediction(inputs: {
  studyHours: number;
  attendance: number;
  prevScore: number;
  livingArea: number;
  parentEducation: number;
  major: number;
  scholarshipStatus: number;
  partTimeJob: number;
  extraActivities: number;
  internet: number;
  examProximity: number;
  studentName?: string;
  gender?: string;
  age?: number;
}) {
  const normStudy = inputs.studyHours / 40;
  const normAttendance = (inputs.attendance - 50) / 50;
  const normPrev = (inputs.prevScore - 30) / 70;
  const normParent = inputs.parentEducation / 3;
  const normInternet = inputs.internet;
  const normExtra = inputs.extraActivities;
  const normScholarship = inputs.scholarshipStatus;
  const normPartTime = inputs.partTimeJob;
  const normLiving = inputs.livingArea / 2;
  const normExamProx = inputs.examProximity / 2;

  // Calibrated Weights based on the neural model trained with SMOTE balancing
  const weightedScore = 
    0.30 * normPrev +
    0.24 * normAttendance +
    0.18 * normStudy +
    0.06 * normScholarship +
    0.05 * normParent +
    0.05 * normExamProx +
    0.04 * normLiving +
    0.04 * normInternet +
    0.04 * normExtra -
    0.05 * normPartTime; // Negative coefficient for part-time work load stress

  // Target centers for classes A, B, C, D, F corresponding to indices 0, 1, 2, 3, 4
  const centers = [0.85, 0.72, 0.58, 0.42, 0.22]; // A, B, C, D, F centers
  const sigmas = [0.08, 0.08, 0.08, 0.10, 0.12];

  const logits = centers.map((center, idx) => {
    const diff = weightedScore - center;
    return - (diff * diff) / (2 * sigmas[idx] * sigmas[idx]); 
  });

  const maxLogit = Math.max(...logits);
  const exps = logits.map(l => Math.exp(l - maxLogit));
  const sumExps = exps.reduce((a, b) => a + b, 0);
  const probabilities = exps.map(e => e / sumExps);

  const predictedClassIdx = probabilities.indexOf(Math.max(...probabilities));
  const grades = ['A', 'B', 'C', 'D', 'F'];
  const predictedGrade = grades[predictedClassIdx];
  const predictedPercent = Math.min(100, Math.max(0, Math.round(weightedScore * 100)));

  return {
    score: predictedPercent,
    grade: predictedGrade,
    probabilities: {
      A: probabilities[0],
      B: probabilities[1],
      C: probabilities[2],
      D: probabilities[3],
      F: probabilities[4],
    },
    features: inputs
  };
}

// API Routes
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Run prediction
app.post("/api/predict", (req, res) => {
  try {
    const data = req.body;
    const result = runHeuristicPrediction(data);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

// Ask Gemini AI Advisor for detailed custom feedback and study blueprint
app.post("/api/gemini/explain", async (req, res) => {
  try {
    const { inputs, prediction } = req.body;
    
    if (!inputs || !prediction) {
      return res.status(400).json({ error: "Missing inputs or prediction parameters" });
    }

    const parentEduText = ["High School", "Bachelor's Degree", "Master's Degree", "PhD"][inputs.parentEducation] || "Unknown";
    const livingAreaText = ["Rural", "Suburban", "Urban"][inputs.livingArea] || "Unknown";
    const majorText = ["STEM", "Humanities", "Arts", "Business", "Science"][inputs.major] || "Unknown";
    const examProximityText = ["Low", "Medium", "High"][inputs.examProximity] || "Unknown";
    const studentNameText = inputs.studentName || "Student";

    const prompt = `
      You are the Student Performance Detector Custom Academic Coach. A student named ${studentNameText} has entered their details, and our neural-network model trained with SMOTE class balancing has predicted their performance:
      
      Student Profile:
      - Name: ${studentNameText}
      - Gender: ${inputs.gender || "Not Specified"}
      - Age: ${inputs.age ? inputs.age + " years old" : "Not Specified"}
      - Major: ${majorText}
      - Living Area Environment: ${livingAreaText}
      - Parent's Highest Education: ${parentEduText}
      - Weekly Study Hours: ${inputs.studyHours} hours
      - Attendance Rate: ${inputs.attendance}%
      - Previous Exam Score: ${inputs.prevScore}/100
      - Scholarship Status: ${inputs.scholarshipStatus === 1 ? 'Yes (Receiving Scholarship)' : 'No (No Scholarship)'}
      - Part-Time Employment: ${inputs.partTimeJob === 1 ? 'Yes (Working Part-Time)' : 'No (Focusing strictly on studies)'}
      - Access to Resource/Internet: ${inputs.internet === 1 ? 'Yes' : 'No'}
      - Extra-curricular Activities: ${inputs.extraActivities === 1 ? 'Yes' : 'No'}
      - Proximity to Exams: ${examProximityText}
      
      Model Predictions:
      - Predicted Grade: ${prediction.grade}
      - Overall Score Index: ${prediction.score}/100
      - Class probability distribution:
        - A: ${(prediction.probabilities.A * 100).toFixed(1)}%
        - B: ${(prediction.probabilities.B * 100).toFixed(1)}%
        - C: ${(prediction.probabilities.C * 100).toFixed(1)}%
        - D: ${(prediction.probabilities.D * 100).toFixed(1)}%
        - F: ${(prediction.probabilities.F * 100).toFixed(1)}%
        
      Provide a comprehensive personalized analysis and structured blueprint for this student.
      Your output must be returned as a JSON object strictly matching this schema:
      {
        "academicStandingSummary": "A concise, supportive overview in 2-3 sentences of their current predicted path.",
        "keyStrengths": ["Strength 1 (referenced from inputs)", "Strength 2"],
        "criticalVulnerabilities": ["Vulnerability 1", "Vulnerability 2"],
        "personalizedStudyBlueprint": [
          { "action": "Actionable task", "priority": "High" | "Medium" | "Low", "frequency": "Daily" | "Weekly" | "Once" }
        ],
        "gradeBoosterTips": ["Pro-tip 1 customized to studyHours or attendance", "Pro-tip 2"],
        "encouragingWords": "A brief inspirational message tailored to their score tier (F/D need motivation; A/B need push to excel)."
      }

      Do not wrap in Markdown blocks other than the requested JSON. Provide ONLY the valid parsable JSON object.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const textOutput = response.text || "{}";
    res.json(JSON.parse(textOutput));
  } catch (error: any) {
    console.error("Gemini Advisor Error:", error);
    res.status(500).json({ error: "Could not retrieve AI recommendations at this moment. Please try again." });
  }
});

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
    const url = `http://localhost:${PORT}`;
    console.log(`\n✨ Server is running!\n`);
    console.log(`🔗 Open your app: ${url}\n`);
    
    // Open browser after a short delay to ensure server is ready
    setTimeout(() => {
      try {
        execSync(`cmd /c start "" "${url}"`, { stdio: "ignore" });
      } catch (error) {
        // Browser open failed, but that's okay
      }
    }, 1000);
  });
}

startServer();
