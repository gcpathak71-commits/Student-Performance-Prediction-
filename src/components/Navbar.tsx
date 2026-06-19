import { Cpu, HelpCircle, HardDrive, GraduationCap } from "lucide-react";

interface NavbarProps {
  currentStep: "predict" | "result";
  onTabChange?: (step: "predict" | "result") => void;
  hasResult: boolean;
}

export default function Navbar({ currentStep, onTabChange, hasResult }: NavbarProps) {
  return (
    <header 
      className="fixed top-0 left-0 right-0 z-50 px-4 py-3 bg-[rgba(15,23,42,0.65)] backdrop-blur-xl border-b border-indigo-500/10 transition-all duration-300"
      id="fixed-navbar"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand Logo & Title */}
        <div className="flex items-center space-x-3 group">
          <div className="p-2 bg-indigo-500/10 rounded-xl border border-indigo-500/20 group-hover:bg-indigo-500/20 transition-all duration-300">
            <Cpu className="w-5 h-5 text-indigo-400 group-hover:scale-110 transition-transform duration-300" />
          </div>
          <div>
            <div className="flex items-center">
              <span className="font-display font-bold text-lg tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-400 bg-clip-text text-transparent">
                Student Performance Detector
              </span>
            </div>
            <p className="text-[10px] text-slate-400/80 font-sans tracking-wide">
              Neural Network Academic Forecaster
            </p>
          </div>
        </div>

        {/* Route Highlighting & Dynamic Tab Switcher */}
        <nav className="flex items-center space-x-1 bg-slate-950/40 p-1 rounded-xl border border-slate-800/60">
          <button
            id="nav-btn-predict"
            onClick={() => onTabChange?.("predict")}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium tracking-wide transition-all duration-300 flex items-center space-x-2 ${
              currentStep === "predict"
                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border-t border-white/10"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Forecaster</span>
          </button>
          
          <button
            id="nav-btn-result"
            onClick={() => {
              if (hasResult) {
                onTabChange?.("result");
              }
            }}
            disabled={!hasResult}
            className={`px-4 py-1.5 rounded-lg text-xs font-medium tracking-wide transition-all duration-300 flex items-center space-x-2 ${
              !hasResult 
                ? "opacity-40 cursor-not-allowed text-slate-600" 
                : currentStep === "result"
                  ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border-t border-white/10"
                  : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>Grade Result</span>
          </button>
        </nav>

        {/* Model Status Indicators */}
        <div className="hidden md:flex items-center space-x-4 text-xs font-mono">
          <div className="flex items-center space-x-2 px-2.5 py-1 rounded bg-slate-900 border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-emerald-400 text-[11px] font-medium">Model: DNN</span>
          </div>
          <div className="text-[11px] text-slate-400/80">
            SMOTE Balanced
          </div>
        </div>
      </div>
    </header>
  );
}
