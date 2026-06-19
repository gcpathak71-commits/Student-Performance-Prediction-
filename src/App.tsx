import { useState } from "react";
import NeuralBackground from "./components/NeuralBackground";
import Navbar from "./components/Navbar";
import PredictorForm from "./components/PredictorForm";
import ResultDisplay from "./components/ResultDisplay";
import { PredictionInputs, PredictionResult } from "./types";
import { AnimatePresence, motion } from "motion/react";
import { Sparkles, AlertCircle } from "lucide-react";

export default function App() {
  const [currentStep, setCurrentStep] = useState<"predict" | "result">("predict");
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Send input data to Express backend to execute neural weight calculation
  const handleCalculatePrediction = async (inputs: PredictionInputs) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(inputs),
      });

      if (!response.ok) {
        throw new Error("Local model simulation response returned with errors.");
      }

      const result: PredictionResult = await response.json();
      setPrediction(result);
      // Give a highly premium feeling delay to simulate neural network weight calculation
      setTimeout(() => {
        setIsLoading(false);
        setCurrentStep("result");
      }, 750);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to establish handshake with neural predictor service.");
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setCurrentStep("predict");
  };

  const handleNavigateHome = () => {
    setPrediction(null);
    setCurrentStep("predict");
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 font-sans transition-all duration-500 overflow-x-hidden select-none">
      {/* 28-Node Glowing Canvas Particles Overlay */}
      <NeuralBackground />

      {/* Global Header */}
      <Navbar 
        currentStep={currentStep} 
        onTabChange={(tab) => setCurrentStep(tab)} 
        hasResult={prediction !== null} 
      />

      {/* Error notification banner */}
      {error && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4">
          <div className="p-4 bg-red-950/80 backdrop-blur border border-red-500/20 text-red-200 text-xs rounded-2xl shadow-xl flex items-center space-x-3">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            <div className="flex-1">
              <span className="font-bold">System Warning:</span> {error}
            </div>
            <button 
              onClick={() => setError(null)} 
              className="text-red-400/80 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main Screen Layout transitions */}
      <main className="relative z-10 w-full min-h-screen flex items-center justify-center">
        <AnimatePresence mode="wait">
          {currentStep === "predict" ? (
            <motion.div
              key="predict-screen"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="w-full"
            >
              <PredictorForm onPredict={handleCalculatePrediction} isLoading={isLoading} />
            </motion.div>
          ) : (
            prediction && (
              <motion.div
                key="result-screen"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="w-full"
              >
                <ResultDisplay 
                  prediction={prediction} 
                  onReset={handleReset}
                  onNavigateHome={handleNavigateHome} 
                />
              </motion.div>
            )
          )}
        </AnimatePresence>
      </main>

      {/* Footer copyright */}
      <footer className="w-full py-6 border-t border-slate-900 bg-slate-950/20 text-center relative z-10 mt-12 text-[11px] text-slate-500/80 font-mono tracking-wider">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-2">
          <span>STUDENT PERFORMANCE DETECTOR • LICENSED RESEARCH UTILITY v2.4</span>
          <span>IMPACT WEIGHT CONVERGENCE DETERMINISTIC MATRIX</span>
        </div>
      </footer>
    </div>
  );
}
