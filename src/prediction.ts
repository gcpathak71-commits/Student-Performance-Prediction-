import { PredictionInputs, PredictionResult } from "./types";

export function runHeuristicPrediction(inputs: PredictionInputs): PredictionResult {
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

  const weightedScore =
    0.3 * normPrev +
    0.24 * normAttendance +
    0.18 * normStudy +
    0.06 * normScholarship +
    0.05 * normParent +
    0.05 * normExamProx +
    0.04 * normLiving +
    0.04 * normInternet +
    0.04 * normExtra -
    0.05 * normPartTime;

  const centers = [0.85, 0.72, 0.58, 0.42, 0.22];
  const sigmas = [0.08, 0.08, 0.08, 0.1, 0.12];

  const logits = centers.map((center, idx) => {
    const diff = weightedScore - center;
    return -(diff * diff) / (2 * sigmas[idx] * sigmas[idx]);
  });

  const maxLogit = Math.max(...logits);
  const exps = logits.map((logit) => Math.exp(logit - maxLogit));
  const sumExps = exps.reduce((sum, value) => sum + value, 0);
  const probabilities = exps.map((value) => value / sumExps);

  const predictedClassIdx = probabilities.indexOf(Math.max(...probabilities));
  const grades = ["A", "B", "C", "D", "F"];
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
    features: inputs,
  };
}
