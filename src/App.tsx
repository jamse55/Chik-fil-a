import React, { useState } from 'react';
import { UserContext, ABTestConfig, MetricSimulation } from './types';
import StrategyPanel from './components/StrategyPanel';
import WebsiteSandbox from './components/WebsiteSandbox';
import { 
  SparkleIcon, 
  MapPin, 
  Clock, 
  Activity, 
  Maximize2, 
  Grid, 
  BookOpen, 
  Smartphone, 
  Monitor, 
  TrendingUp, 
  Flame, 
  CheckCircle2 
} from 'lucide-react';

export default function App() {
  // Global Shared States for Context-awareness
  const [userContext, setUserContext] = useState<UserContext>({
    timeOfDay: 'lunch',
    weather: 'hot',
    region: 'southeast',
    customerType: 'new'
  });

  // Shared States for A/B testing
  const [abConfig, setAbConfig] = useState<ABTestConfig>({
    heroCTA: 'order_now',
    checkoutFlow: 'single_step',
    socialProofText: 'orders_today'
  });

  // Shared Metric Simulation (ROI Calculator inputs)
  const [metricSim, setMetricSim] = useState<MetricSimulation>({
    visitors: 50000,
    baseConvRate: 1.2,
    targetConvRate: 2.5,
    baseAOV: 10.50,
    targetAOV: 13.75
  });

  // Sandbox Live Feedbacks
  const [sessionConversions, setSessionConversions] = useState<number>(0);
  const [mobileDeviceView, setMobileDeviceView] = useState<boolean>(false);

  // Triggered when a mock checkout finishes successfully on the sandbox page
  const handleSimulateConversion = () => {
    setSessionConversions(prev => prev + 1);
    
    // Dynamically increase the Target Conversion rate by a subtle premium 
    // to model reinforcement training in real-time!
    setMetricSim(prev => {
      const extraLift = 0.1; 
      const nextTarget = Number(Math.min(10, prev.targetConvRate + extraLift).toFixed(2));
      return {
        ...prev,
        targetConvRate: nextTarget
      };
    });
  };

  return (
    <div id="cfa-strategy-hub-shell" className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800">
      
      {/* Top Main Suite Branding Header */}
      <header className="bg-slate-900 text-white px-6 py-4 flex flex-col sm:flex-row items-center justify-between border-b border-slate-800 shrink-0 shadow-lg">
        <div className="flex items-center gap-3 text-center sm:text-left select-none mb-3 sm:mb-0">
          <div className="bg-[#D62300] p-2 rounded-xl text-white font-serif font-black text-xl shadow-md border border-red-500/15">
            CFA
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight font-sans text-white flex items-center gap-1.5 justify-center sm:justify-start">
              <span>Chick-fil-A® CRO Strategy Hub</span>
              <span className="bg-red-500/20 border border-red-500/30 text-red-400 text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded-full inline-block">
                Full-Stack Suite
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">Interactive Conversion Optimization & Live Experience Sandbox</p>
          </div>
        </div>

        {/* Global session statistics */}
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-1.5 flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-400" />
            <span className="text-slate-300">Live Conversions Recount:</span>
            <strong className="text-emerald-400 text-sm">{sessionConversions}</strong>
          </div>
          
          <div className="hidden sm:block text-right">
            <span className="text-[10px] text-slate-500 block">LOCAL ENGINE TIME</span>
            <span className="text-slate-300 font-bold">2026-05-21 • UTC</span>
          </div>
        </div>
      </header>

      {/* Main Splitscreen Workspace */}
      <main className="flex-1 p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
        
        {/* Left column: Strategic Plan & Copy Auditing & Analytics forecasting */}
        <section className="col-span-1 lg:col-span-5 flex flex-col h-[calc(100vh-140px)] min-h-[500px]">
          <StrategyPanel 
            userContext={userContext}
            setUserContext={setUserContext}
            abConfig={abConfig}
            setAbConfig={setAbConfig}
            metricSim={metricSim}
            setMetricSim={setMetricSim}
          />
        </section>

        {/* Right column: Sandbox Landing Page Live Preview */}
        <section className="col-span-1 lg:col-span-7 flex flex-col h-[calc(100vh-140px)] min-h-[500px] space-y-3">
          
          {/* Sandbox Frame Head Controls */}
          <div className="bg-white rounded-2xl border border-slate-200/60 p-3.5 flex items-center justify-between shadow-sm shrink-0">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
              <Smartphone className={`w-4 h-4 ${mobileDeviceView ? 'text-red-500' : 'text-slate-400'}`} />
              <span>Sandbox Mode:</span>
              <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md text-[11px] font-bold">
                {mobileDeviceView ? "Mobile-First Frame" : "Adaptive Desktop Display"}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setMobileDeviceView(false)}
                className={`p-1.5 rounded-lg border text-xs transition-all flex items-center gap-1 font-semibold ${
                  !mobileDeviceView 
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-white text-slate-600 border-slate-150 hover:bg-slate-50'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span className="hidden sm:inline-block">Desktop</span>
              </button>
              
              <button
                onClick={() => setMobileDeviceView(true)}
                className={`p-1.5 rounded-lg border text-xs transition-all flex items-center gap-1 font-semibold ${
                  mobileDeviceView 
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-white text-slate-600 border-slate-150 hover:bg-slate-50'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span className="hidden sm:inline-block">Mobile</span>
              </button>
            </div>
          </div>

          {/* Interactive Landing Page Body */}
          <div className="flex-1 min-h-0 bg-slate-200 rounded-3xl p-2 md:p-4 shadow-inner overflow-hidden flex justify-center">
            <div className={`transition-all duration-300 h-full overflow-hidden shrink-0 ${
              mobileDeviceView 
                ? 'w-full max-w-[400px] ring-12 ring-slate-950 rounded-[40px] shadow-2xl relative bg-white' 
                : 'w-full bg-white rounded-2xl shadow'
            }`}>
              {/* If mobile format, add phone speaker indent decoration for amazing realism */}
              {mobileDeviceView && (
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 bg-slate-950 rounded-b-xl z-50 flex items-center justify-center">
                  <div className="w-12 h-1 bg-slate-800 rounded-full"></div>
                </div>
              )}
              
              {/* Unified responsive website sandbox */}
              <div className="h-full overflow-hidden">
                <WebsiteSandbox 
                  userContext={userContext}
                  abConfig={abConfig}
                  onSimulateConversion={handleSimulateConversion}
                />
              </div>
            </div>
          </div>

        </section>

      </main>

    </div>
  );
}
