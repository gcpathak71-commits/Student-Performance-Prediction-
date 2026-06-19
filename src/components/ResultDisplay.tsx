import { useEffect, useState } from "react";
import { PredictionInputs, PredictionResult } from "../types";
import { 
  CheckCircle, ArrowLeft, RotateCcw, Brain, TrendingUp, Clock, BookOpen
} from "lucide-react";
import { motion } from "motion/react";

interface ResultDisplayProps {
  prediction: PredictionResult;
  onReset: () => void;
  onNavigateHome: () => void;
}

export default function ResultDisplay({ prediction, onReset, onNavigateHome }: ResultDisplayProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  // Animate the score wheel on mount
  useEffect(() => {
    let start = 0;
    const end = prediction.score;
    if (start === end) {
      setAnimatedScore(end);
      return;
    }
    const duration = 1200; // ms
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setAnimatedScore(end);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [prediction.score]);



  const getScoreTheme = () => {
    if (prediction.score >= 85) return { text: "Outstanding Status", color: "from-indigo-500 to-sky-400", border: "border-indigo-500/20" };
    if (prediction.score >= 70) return { text: "Above Average", color: "from-indigo-500 to-emerald-400", border: "border-emerald-500/20" };
    if (prediction.score >= 50) return { text: "Satisfactory / Average", color: "from-amber-400 to-orange-500", border: "border-amber-500/20" };
    return { text: "Requires Intensive Focus", color: "from-red-500 to-pink-500", border: "border-red-500/20" };
  };

  const scoreTheme = getScoreTheme();

  // Preset fallbacks for instant recommendations based on score tiers
  const getStaticRecommendations = () => {
    if (prediction.score >= 85) {
      return {
        title: "Advanced Mastery Blueprint",
        bulletPoints: [
          "Engage in student mentor programs or study clusters to solidify top-tier knowledge.",
          "Target PhD/academic research publications or project extensions in specialized majors.",
          "Perform Mock peer examinations weekly to sustain peak previous exam scores."
        ],
        strengths: "Excellent exam core base and diligent lecture attendance ratios.",
        attendanceImpact: "Sustaining >90% attendance preserves high predictive grade status.",
        studyEfficiency: "Excellent ratio. Output shows highly optimized studying hours."
      };
    } else if (prediction.score >= 68) {
      return {
        title: "Strategic Booster Blueprint",
        bulletPoints: [
          "Increase study blocks by 3 hours weekly using spaced-repetition schedules.",
          "Attend targeted office hours to resolve complex topics in secondary matrices.",
          "Optimize exam pacing by practicing previous papers under strict timing conditions."
        ],
        strengths: "Solid conceptual foundation. Consistent efforts are paying off.",
        attendanceImpact: "Marginal boost possible. Try to bring lecture metrics up to 92%.",
        studyEfficiency: "Average output. You are working hard, but study techniques can be smarter."
      };
    } else {
      return {
        title: "Intensive Academic Turnaround Plan",
        bulletPoints: [
          "Engage clinical learning tutors immediately and establish fixed 15-hour weekly study quotas.",
          "Compulsorily raise attendance variables to at least 85% to halt content-deficit regression.",
          "Formulate high-frequency study checklists and practice basic core questions daily."
        ],
        strengths: "Resilient core capabilities. Focus is required to bridge target gaps.",
        attendanceImpact: "Attendance is highly critical. Academic outcomes degrade heavily below 75%.",
        studyEfficiency: "Unoptimized. Consider pomodoro cycles to maximize return on active study time."
      };
    }
  };

  const presets = getStaticRecommendations();

  // SVG calculations for glowing circular ring
  const sqSize = 180;
  const strokeWidth = 10;
  const radius = (sqSize - strokeWidth) / 2;
  const viewBox = `0 0 ${sqSize} ${sqSize}`;
  const dashArray = radius * Math.PI * 2;
  const dashOffset = dashArray - (dashArray * animatedScore) / 100;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 pt-24 pb-16 text-white" id="results-page">
      {/* Upper Navigation Row */}
      <div className="flex items-center justify-between mb-8">
        <button
          onClick={onReset}
          className="flex items-center space-x-2 text-xs font-mono text-slate-400 hover:text-indigo-300 transition-colors duration-200"
          id="back-btn"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Edit Student Indicators</span>
        </button>
        <span className="text-xs text-slate-500 font-mono">Prediction Instance Secured</span>
      </div>

      {/* Main Results Partition */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        
        {/* Left Column: Grade Ring & Score Display (Takes 5 slots) */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          <div 
            className="p-8 rounded-3xl bg-slate-900/40 backdrop-blur-xl border border-indigo-500/10 shadow-2xl flex flex-col items-center justify-center text-center relative overflow-hidden"
            id="grade-ring-container"
          >
            {/* Background ambient light */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 -z-10" />

            <span className="text-[10px] font-mono tracking-wider text-indigo-400 uppercase mb-4 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/10">
              Neural Forward Propagation Out
            </span>

            {/* Glowing circular progress ring */}
            <div className="relative mb-6 flex items-center justify-center">
              <svg width={sqSize} height={sqSize} viewBox={viewBox} className="transform -rotate-95">
                <defs>
                  <linearGradient id="scoreGlow" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366f1" />
                    <stop offset="50%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#0ea5e9" />
                  </linearGradient>
                </defs>
                {/* Background Ring */}
                <circle
                  className="stroke-slate-950"
                  cx={sqSize / 2}
                  cy={sqSize / 2}
                  r={radius}
                  strokeWidth={`${strokeWidth}px`}
                  fill="none"
                />
                {/* Foreground Glowing Ring */}
                <circle
                  cx={sqSize / 2}
                  cy={sqSize / 2}
                  r={radius}
                  strokeWidth={`${strokeWidth}px`}
                  className="transition-all duration-1000 ease-out"
                  stroke="url(#scoreGlow)"
                  fill="none"
                  style={{
                    strokeDasharray: dashArray,
                    strokeDashoffset: dashOffset,
                    strokeLinecap: "round",
                  }}
                />
              </svg>

              {/* Centered Large Stats */}
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-sm font-mono text-slate-400 font-medium">Predicted Index</span>
                <span className="text-4xl font-display font-extrabold bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent">
                  {animatedScore}%
                </span>
                <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded mt-0.5 font-bold">
                  Class Balanced
                </span>
              </div>
            </div>

            {/* Predicted Grade Indicator */}
            <div className="mb-4">
              <div className="text-xs text-slate-400/80 mb-1">Target End-Of-Term Grade</div>
              <div className="flex items-center justify-center space-x-3">
                <span className="text-5xl font-display font-black text-transparent bg-gradient-to-r from-indigo-300 via-purple-300 to-sky-300 bg-clip-text">
                  Grade {prediction.grade}
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 font-sans max-w-sm mb-6 leading-relaxed">
              Subject has been predicted with **{scoreTheme.text}** index rating. Feature priority weights are aligned with DNN heuristics.
            </p>

            {/* Model Class probability distribution bar graph */}
            <div className="w-full text-left space-y-2 border-t border-indigo-500/10 pt-5">
              <h5 className="text-[11px] font-mono text-indigo-300 uppercase font-bold mb-2 tracking-wider">
                Synaptic Class Probabilities (Softmax Out)
              </h5>
              {Object.entries(prediction.probabilities).map(([gr, prob]) => (
                <div key={gr} className="space-y-0.5">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="font-bold text-slate-300">Grade {gr} Probability</span>
                    <span className="text-indigo-400 font-semibold">{(prob * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-950 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-1000"
                      style={{ width: `${prob * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Predict Again & Bottom Actions */}
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={onReset}
              id="predict-again-btn"
              className="py-3 px-4 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 text-indigo-300 font-display font-medium text-xs tracking-wider uppercase hover:bg-indigo-600/20 transition-all duration-300 flex items-center justify-center space-x-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Predict Again</span>
            </button>
            <button
              onClick={onNavigateHome}
              id="back-home-btn"
              className="py-3 px-4 rounded-2xl bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700 font-display font-medium text-xs tracking-wider uppercase transition-all duration-300 flex items-center justify-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Home Panel</span>
            </button>
          </div>
        </div>

        {/* Right Column: Performance Analysis & AI Coaching Section (Takes 7 slots) */}
        <div className="lg:col-span-7 flex flex-col space-y-6">
          
          {/* 3-Column performance analysis cards (Strength, Attendance Impact, Study Efficiency) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="analysis-cards">
            {/* Card 1: Strength */}
            <div className="p-5 rounded-2xl bg-slate-900/40 backdrop-blur-xl border border-indigo-500/10">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 flex items-center justify-center mb-3">
                <Brain className="w-4 h-4 text-indigo-400" />
              </div>
              <h5 className="text-xs font-bold text-slate-200 uppercase mb-1">Key Strength</h5>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                {presets.strengths}
              </p>
            </div>

            {/* Card 2: Attendance Impact */}
            <div className="p-5 rounded-2xl bg-slate-900/40 backdrop-blur-xl border border-indigo-500/10">
              <div className="w-8 h-8 rounded-lg bg-pink-500/10 flex items-center justify-center mb-3">
                <Clock className="w-4 h-4 text-pink-400" />
              </div>
              <h5 className="text-xs font-bold text-slate-200 uppercase mb-1">Attendance Area</h5>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                {presets.attendanceImpact}
              </p>
            </div>

            {/* Card 3: Study Efficiency */}
            <div className="p-5 rounded-2xl bg-slate-900/40 backdrop-blur-xl border border-indigo-500/10">
              <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center mb-3">
                <TrendingUp className="w-4 h-4 text-sky-400" />
              </div>
              <h5 className="text-xs font-bold text-slate-200 uppercase mb-1">Study Efficiency</h5>
              <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                {presets.studyEfficiency}
              </p>
            </div>
          </div>

          {/* Dynamic Recommendations / Action Blueprint Card */}
          <div className="p-6 md:p-8 rounded-3xl bg-slate-900/40 backdrop-blur-xl border border-indigo-500/10 shadow-xl space-y-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-36 h-36 bg-purple-500/5 rounded-full blur-3xl -z-10" />

            <div className="flex items-center justify-between border-b border-indigo-500/10 pb-4">
              <div className="flex items-center space-x-2.5">
                <BookOpen className="w-5 h-5 text-indigo-400" />
                <h4 className="font-display font-medium text-slate-100">
                  Core Recommendation Blueprint
                </h4>
              </div>
              <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest bg-purple-500/10 px-2 py-0.5 rounded font-bold">
                {presets.title}
              </span>
            </div>

            <div className="space-y-3.5">
              {presets.bulletPoints.map((item, idx) => (
                <div key={idx} className="flex items-start space-x-3">
                  <div className="p-1 mt-0.5 bg-emerald-500/10 rounded border border-emerald-500/20">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {item}
                  </p>
                </div>
              ))}
            </div>


          </div>
        </div>
      </div>
    </div>
  );
}
