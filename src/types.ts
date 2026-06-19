export interface PredictionInputs {
  studentName?: string;
  gender?: string;
  studyHours: number;
  attendance: number;
  prevScore: number;
  livingArea: number; // 0: Rural, 1: Suburban, 2: Urban
  parentEducation: number; // 0: High School, 1: Bachelor, 2: Master, 3: PhD
  major: number; // 0: STEM, 1: Humanities, 2: Arts, 3: Business, 4: Science
  scholarshipStatus: number; // 0: No, 1: Yes
  partTimeJob: number; // 0: No, 1: Yes
  extraActivities: number; // 0: No, 1: Yes
  internet: number; // 0: No, 1: Yes
  examProximity: number; // 0: Low, 1: Medium, 2: High
}

export interface PredictionResult {
  score: number;
  grade: string;
  probabilities: {
    A: number;
    B: number;
    C: number;
    D: number;
    F: number;
  };
  features: PredictionInputs;
}

export interface AICoachResponse {
  academicStandingSummary: string;
  keyStrengths: string[];
  criticalVulnerabilities: string[];
  personalizedStudyBlueprint: Array<{
    action: string;
    priority: 'High' | 'Medium' | 'Low';
    frequency: 'Daily' | 'Weekly' | 'Once';
  }>;
  gradeBoosterTips: string[];
  encouragingWords: string;
}
