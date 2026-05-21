import React, { useState } from 'react';
import { 
  UserContext, 
  ABTestConfig, 
  MetricSimulation, 
  AuditResult, 
  TimeOfDay, 
  WeatherCondition, 
  Region, 
  CustomerType 
} from '../types';
import { STRATEGY_STEPS } from '../data';
import { 
  Calculator, 
  Sparkles, 
  Play, 
  RefreshCw, 
  CheckCircle2, 
  ExternalLink, 
  Sliders, 
  TrendingUp, 
  Flame, 
  Compass, 
  Eye, 
  Copy, 
  Check, 
  CheckSquare, 
  Square 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StrategyPanelProps {
  userContext: UserContext;
  setUserContext: React.Dispatch<React.SetStateAction<UserContext>>;
  abConfig: ABTestConfig;
  setAbConfig: React.Dispatch<React.SetStateAction<ABTestConfig>>;
  metricSim: MetricSimulation;
  setMetricSim: React.Dispatch<React.SetStateAction<MetricSimulation>>;
}

export default function StrategyPanel({
  userContext,
  setUserContext,
  abConfig,
  setAbConfig,
  metricSim,
  setMetricSim
}: StrategyPanelProps) {
  // Local active tab within Strategy Panel
  const [activeTab, setActiveTab] = useState<'roi' | 'personalization' | 'abtest' | 'ai' | 'roadmap'>('roi');

  // Input state for Gemini AI Audit
  const [copyInput, setCopyInput] = useState<string>(
    "Grab a quick bite at our restaurant. We have premium chicken, hot hashbrowns, and freshly-brewed coffee ready for checkout."
  );
  const [targetTone, setTargetTone] = useState<string>('Warm & Hospitable ("My Pleasure")');
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [auditLoading, setAuditLoading] = useState<boolean>(false);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [copiedText, setCopiedText] = useState<boolean>(false);

  // A/B test simulation running state
  const [isSimulatingAB, setIsSimulatingAB] = useState<boolean>(false);
  const [abResults, setAbResults] = useState<{
    variantAConv: number;
    variantBConv: number;
    conversionsA: number;
    conversionsB: number;
    sampleSize: number;
    pvalue: number;
    winner: string;
    confidence: number;
  } | null>(null);

  // Roadmap checkmarks persisted locally
  const [completedTasks, setCompletedTasks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('cfa_completed_tasks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleTask = (task: string) => {
    const updated = completedTasks.includes(task)
      ? completedTasks.filter(t => t !== task)
      : [...completedTasks, task];
    setCompletedTasks(updated);
    localStorage.setItem('cfa_completed_tasks', JSON.stringify(updated));
  };

  // Calculations for ROI Lift
  const { visitors, baseConvRate, targetConvRate, baseAOV, targetAOV } = metricSim;
  const baseMonthlyOrders = Math.round(visitors * (baseConvRate / 100));
  const targetMonthlyOrders = Math.round(visitors * (targetConvRate / 100));
  const extraOrders = Math.max(0, targetMonthlyOrders - baseMonthlyOrders);

  const baseMonthlyRevenue = baseMonthlyOrders * baseAOV;
  const targetMonthlyRevenue = targetMonthlyOrders * targetAOV;
  const monthlyRevenueLift = Math.max(0, targetMonthlyRevenue - baseMonthlyRevenue);
  const annualRevenueLift = monthlyRevenueLift * 12;

  // Run server-side copy optimizer using Gemini
  const handleCopyAudit = async () => {
    setAuditLoading(true);
    setAuditError(null);
    setAuditResult(null);

    const clientContextLine = `User Context filter: ${userContext.timeOfDay} time, ${userContext.weather} weather, ${userContext.region} area. Segment: ${userContext.customerType}.`;

    try {
      const response = await fetch('/api/strategy/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          copy: copyInput,
          tone: targetTone,
          context: clientContextLine
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || errorData.details || "Server error auditing copy.");
      }

      const data = await response.json();
      setAuditResult(data);
    } catch (err: any) {
      console.error(err);
      setAuditError(err.message || 'Unable to connect to Gemini API. Please make sure the server is online and secrets are configured.');
    } finally {
      setAuditLoading(false);
    }
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  // Run A/B test split-run simulator
  const runABSimulation = () => {
    setIsSimulatingAB(true);
    setAbResults(null);

    setTimeout(() => {
      // Simulate 10000 visitors split 50/50
      const sampleSize = 5000;
      
      // Seed base probabilities based on selected CTA
      let probabilityA = 0.021; // Baseline
      if (abConfig.heroCTA === 'order_now') probabilityA = 0.023;
      if (abConfig.heroCTA === 'reserve_now') probabilityA = 0.019;

      // Variant B gets optimizer lift if checkout is single_step
      let probabilityB = probabilityA * 1.35; // 35% lift
      if (abConfig.checkoutFlow === 'single_step') {
        probabilityB *= 1.15; // single step adds another 15% lift
      }
      if (abConfig.socialProofText === 'orders_today') {
        probabilityB *= 1.08; // high intent adds 8% lift
      }

      // Sample binomial outcomes
      let conversionsA = 0;
      let conversionsB = 0;
      for (let i = 0; i < sampleSize; i++) {
        if (Math.random() < probabilityA) conversionsA++;
        if (Math.random() < probabilityB) conversionsB++;
      }

      const variantAConv = Number(((conversionsA / sampleSize) * 100).toFixed(2));
      const variantBConv = Number(((conversionsB / sampleSize) * 100).toFixed(2));

      // Quick approximation of confidence intervals & significance
      // standard error
      const seA = Math.sqrt((probabilityA * (1 - probabilityA)) / sampleSize);
      const seB = Math.sqrt((probabilityB * (1 - probabilityB)) / sampleSize);
      const zscore = (probabilityB - probabilityA) / Math.sqrt(seA*seA + seB*seB);
      
      // Confidence score maps to standard normal CDF
      let confidence = 50;
      if (zscore > 0) {
        confidence = Math.min(100, Math.round(50 + 50 * Math.tanh(zscore / Math.sqrt(2))));
      } else {
        confidence = Math.max(0, Math.round(50 + 50 * Math.tanh(zscore / Math.sqrt(2))));
      }

      setAbResults({
        variantAConv,
        variantBConv,
        conversionsA,
        conversionsB,
        sampleSize,
        pvalue: Math.max(0.001, Number((1 - (confidence / 100)).toFixed(3))),
        winner: variantBConv > variantAConv ? "Variant B (Optimized Stack)" : "Variant A (Control Baseline)",
        confidence
      });
      setIsSimulatingAB(false);
    }, 1200);
  };

  return (
    <div id="cfa-strategy-panel-root" className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden flex flex-col h-full">
      
      {/* Panel Sticky Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white px-6 py-5 flex items-center justify-between border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="bg-red-500 text-white p-2.5 rounded-2xl shadow-lg ring-4 ring-red-500/10">
            <Sliders className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-xs uppercase font-semibold text-red-400 tracking-widest font-mono">Interactive Plan</span>
            <h2 className="text-xl font-bold font-sans tracking-tight">CRO Strategy Playbook</h2>
          </div>
        </div>
        <div className="bg-slate-800 border border-slate-700 px-3 py-1.5 rounded-full text-xs font-mono text-slate-300 flex items-center gap-2">
          <span>Simulation Mode:</span>
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <strong className="text-white">ACTIVE</strong>
        </div>
      </div>

      {/* Tabs list (Sticky subheader) */}
      <div className="bg-slate-50 p-2 border-b border-slate-100 flex gap-1 overflow-x-auto scrollbar-none">
        {[
          { id: 'roi', label: 'ROI Calculator', icon: Calculator },
          { id: 'personalization', label: 'Personalization Engine', icon: Compass },
          { id: 'abtest', label: 'A/B Test Lab', icon: FlaskIcon },
          { id: 'ai', label: 'AI Copy Architect', icon: Sparkles },
          { id: 'roadmap', label: 'Implementation Roadmap', icon: CheckSquare }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`tab-btn-${tab.id}`}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                isActive 
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/15'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panel Content Area */}
      <div className="p-6 overflow-y-auto flex-1 bg-slate-50/30">
        <AnimatePresence mode="wait">
          {activeTab === 'roi' && (
            <motion.div
              key="roi-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
            >
              <div className="border border-slate-100 bg-white p-5 rounded-2xl shadow-sm">
                <h3 className="font-sans font-semibold text-slate-800 text-base mb-2 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  Monthly Business Conversion Forecast
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed mb-6">
                  Estimate the real commercial impact of implementing the conversion funnel model (1.2% base conversion versus target 2.5% or custom levels).
                </p>

                {/* Grid Inputs */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <label className="text-[10px] uppercase font-mono font-bold text-slate-500 block mb-1">Monthly Traffic</label>
                    <input 
                      type="number"
                      value={visitors}
                      step="5000"
                      onChange={e => setMetricSim({ ...metricSim, visitors: parseInt(e.target.value) || 0 })}
                      className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-800 focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 col-span-2 grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] uppercase font-mono font-bold text-slate-500 block mb-1">Base CR (%)</label>
                      <input 
                        type="number"
                        step="0.1"
                        value={baseConvRate}
                        onChange={e => setMetricSim({ ...metricSim, baseConvRate: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-mono font-bold text-slate-500 block mb-1">Target CR (%)</label>
                      <input 
                        type="number"
                        step="0.1"
                        value={targetConvRate}
                        onChange={e => setMetricSim({ ...metricSim, targetConvRate: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 col-span-2 grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] uppercase font-mono font-bold text-slate-500 block mb-1">Base AOV ($)</label>
                      <input 
                        type="number"
                        step="0.5"
                        value={baseAOV}
                        onChange={e => setMetricSim({ ...metricSim, baseAOV: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-800 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-mono font-bold text-slate-500 block mb-1">Target AOV ($)</label>
                      <input 
                        type="number"
                        step="0.5"
                        value={targetAOV}
                        onChange={e => setMetricSim({ ...metricSim, targetAOV: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-800 focus:outline-none"
                      />
                    </div>
                  </div>

                </div>
              </div>

              {/* Outputs cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-5 rounded-2xl shadow-md space-y-2">
                  <span className="text-[10px] tracking-wider uppercase font-mono font-bold text-red-100">Additional Monthly Orders</span>
                  <div className="text-3xl font-extrabold font-mono text-white">
                    +{extraOrders.toLocaleString()} <span className="text-sm font-normal text-red-200">orders</span>
                  </div>
                  <p className="text-[11px] text-red-100 leading-relaxed">
                    Based on lifting checkout conversions from <strong className="text-white">{baseConvRate}%</strong> to <strong className="text-white">{targetConvRate}%</strong>.
                  </p>
                </div>

                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white p-5 rounded-2xl shadow-md space-y-2">
                  <span className="text-[10px] tracking-wider uppercase font-mono font-bold text-emerald-100">Estimated Monthly Revenue Lift</span>
                  <div className="text-3xl font-extrabold font-mono text-white">
                    +${monthlyRevenueLift.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <p className="text-[11px] text-emerald-100 leading-relaxed">
                    Includes average order ticket increase from <strong className="text-white">${baseAOV}</strong> to <strong className="text-white">${targetAOV}</strong>.
                  </p>
                </div>

                <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-5 rounded-2xl shadow-md space-y-2">
                  <span className="text-[10px] tracking-wider uppercase font-mono font-bold text-red-400">Projected Annual revenue Lift</span>
                  <div className="text-3xl font-extrabold font-mono text-white text-red-500">
                    +${annualRevenueLift.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Calculated over 12 billing loops at constant strategy implementation efficacy.
                  </p>
                </div>

              </div>

              {/* Custom SVG bar visualization */}
              <div className="border border-slate-100 bg-white p-5 rounded-2xl shadow-sm">
                <h4 className="text-xs uppercase tracking-wider font-mono font-bold text-slate-500 mb-4 block">Visual Revenue Impact Comparison</h4>
                <div className="h-44 flex items-end justify-around gap-6 pt-4 border-b border-slate-100">
                  
                  {/* Baseline col */}
                  <div className="flex flex-col items-center w-1/3 group">
                    <div className="text-xs font-semibold text-slate-500 mb-1 font-mono">${Math.round(baseMonthlyRevenue).toLocaleString()}</div>
                    <div className="w-full bg-slate-200 rounded-t-xl transition-all duration-300 group-hover:bg-slate-300" style={{ height: `${Math.max(15, (baseMonthlyRevenue / Math.max(1, targetMonthlyRevenue)) * 120)}px` }}></div>
                    <div className="text-xs font-bold text-slate-700 mt-2">Baseline (Current)</div>
                  </div>

                  {/* Targeted col */}
                  <div className="flex flex-col items-center w-1/3 group">
                    <div className="text-xs font-mono font-semibold text-emerald-600 mb-1">${Math.round(targetMonthlyRevenue).toLocaleString()}</div>
                    <div className="w-full bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-xl transition-all duration-300 group-hover:brightness-105" style={{ height: '120px' }}></div>
                    <div className="text-xs font-bold text-emerald-700 mt-2">Optimized Funnel</div>
                  </div>

                </div>
                <div className="mt-4 bg-slate-50 p-3 rounded-lg text-xs font-mono text-slate-600 flex items-center gap-3">
                  <Flame className="w-4 h-4 text-orange-500 flex-shrink-0 animate-bounce" />
                  <span>
                    <strong>Impact Recommendation:</strong> Implementing streamlined checkout fields and personalized LTO specials yields a massive <strong>+{( ((targetMonthlyRevenue - baseMonthlyRevenue) / Math.max(1, baseMonthlyRevenue)) * 100 ).toFixed(1)}%</strong> sales lift.
                  </span>
                </div>
              </div>

            </motion.div>
          )}

          {activeTab === 'personalization' && (
            <motion.div
              key="personalization-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
            >
              <div className="border border-slate-100 bg-white p-5 rounded-2xl shadow-sm">
                <h3 className="font-sans font-semibold text-slate-800 text-base mb-2 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-red-500" />
                  Context-Aware Content Settings
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  The strategy recommends triggering different menu spotlight configurations, calorie highlights, and local special promotions based on real-time environmental APIs like weather, time check, and user location bounds. Toggle the conditions below and watch the <strong>Live Website Mockup</strong> section adapt instantly!
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Condition 1: Time of Day */}
                <div className="bg-white p-4 border border-slate-100 rounded-2xl shadow-sm space-y-3">
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block tracking-widest">⏰ Dynamic Time of Day</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['breakfast', 'lunch', 'dinner'] as TimeOfDay[]).map(time => (
                      <button
                        key={time}
                        id={`btn-time-${time}`}
                        onClick={() => setUserContext({ ...userContext, timeOfDay: time })}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize transition-all ${
                          userContext.timeOfDay === time 
                            ? 'bg-red-500 text-white border-red-500 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {userContext.timeOfDay === 'breakfast' && "Morning hours spotlight fresh biscuits, warm egg sandwiches, hashbrowns (6:00 - 10:30 AM)."}
                    {userContext.timeOfDay === 'lunch' && "Midday shift highlights golden nuggets, original chicken sandwich, Cobb Salad for nutritious bites."}
                    {userContext.timeOfDay === 'dinner' && "Dinner options highlight combo meals, family buckets, cooling milkshakes, and paired sides."}
                  </p>
                </div>

                {/* Condition 2: Weather */}
                <div className="bg-white p-4 border border-slate-100 rounded-2xl shadow-sm space-y-3">
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block tracking-widest">🌤️ Weather Trigger</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['hot', 'cold', 'raining'] as WeatherCondition[]).map(weatherCond => (
                      <button
                        key={weatherCond}
                        id={`btn-weather-${weatherCond}`}
                        onClick={() => setUserContext({ ...userContext, weather: weatherCond })}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize transition-all ${
                          userContext.weather === weatherCond 
                            ? 'bg-red-500 text-white border-red-500 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {weatherCond}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {userContext.weather === 'hot' && "High-temp days prompt refreshing iced fruit lemonades, frosted beverages, cold sweet teas."}
                    {userContext.weather === 'cold' && "Cold temperatures drive high-margin warm premium chicken biscuits, seasoned spicy strips."}
                    {userContext.weather === 'raining' && "Rainy weather shifts recommendations to delivery partnerships or quick order pickup drive-thru slots."}
                  </p>
                </div>

                {/* Condition 3: Region */}
                <div className="bg-white p-4 border border-slate-100 rounded-2xl shadow-sm space-y-3">
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block tracking-widest">📍 Location Territory</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['southeast', 'northeast', 'westcoast'] as Region[]).map(item => (
                      <button
                        key={item}
                        id={`btn-region-${item}`}
                        onClick={() => setUserContext({ ...userContext, region: item })}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize transition-all ${
                          userContext.region === item 
                            ? 'bg-red-500 text-white border-red-500 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {item === 'westcoast' ? 'West Coast' : item}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Offers local localized flavor variations. Southeast spotlight premium iced sweet teas. West Coast highlights allergy filters.
                  </p>
                </div>

                {/* Condition 4: Customer Segmentation */}
                <div className="bg-white p-4 border border-slate-100 rounded-2xl shadow-sm space-y-3">
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block tracking-widest">👤 Lifecycle Segment</span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['new', 'returning', 'loyalty'] as CustomerType[]).map(cust => (
                      <button
                        key={cust}
                        id={`btn-cust-${cust}`}
                        onClick={() => setUserContext({ ...userContext, customerType: cust })}
                        className={`py-2 px-3 rounded-xl border text-xs font-bold capitalize transition-all ${
                          userContext.customerType === cust 
                            ? 'bg-red-500 text-white border-red-500 shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {cust}
                      </button>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {userContext.customerType === 'new' && "Shows standard 1-click prompt to register or search near stores for first timers."}
                    {userContext.customerType === 'returning' && "Shows list of standard items they historically browsed to capture intent."}
                    {userContext.customerType === 'loyalty' && "Spotlights active rewards balance (e.g. 520 pts) and quick 1-click repeat order."}
                  </p>
                </div>

              </div>

              {/* Status bar highlighting link between strategy & sandboxed UI */}
              <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-slate-800">Sandbox Component Connection:</h4>
                  <p className="text-[11px] text-slate-600 leading-relaxed mt-1">
                    Your dynamic settings are connected via standard React states directly to the live Chick-fil-A landing page mockup in the adjacent tab. Observe the Hero banner, the recommended products tray, and the checkout workflow customize instantly to optimize conversion context.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'abtest' && (
            <motion.div
              key="abtest-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
            >
              <div className="border border-slate-100 bg-white p-5 rounded-2xl shadow-sm">
                <h3 className="font-sans font-semibold text-slate-800 text-base mb-2 flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-red-500" />
                  A/B Testing Simulator Lab
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Run simulated binomial testing splits with randomizer engines to check conversion significance. Choose which structural strategy variations to test.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Param 1: Hero CTA */}
                <div className="bg-white p-4 border border-slate-100 rounded-2xl shadow-sm space-y-2">
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block tracking-widest">🎯 Variant B: Hero CTA</span>
                  <select 
                    value={abConfig.heroCTA}
                    onChange={e => setAbConfig({ ...abConfig, heroCTA: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none"
                  >
                    <option value="order_now">"Order Now" (Action-oriented)</option>
                    <option value="start_order">"Start Order" (Assumes progress)</option>
                    <option value="reserve_now">"Reserve Pickup" (High urgency)</option>
                  </select>
                </div>

                {/* Param 2: Checkout Form Flow */}
                <div className="bg-white p-4 border border-slate-100 rounded-2xl shadow-sm space-y-2">
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block tracking-widest">🛒 Variant B: Checkout Flow</span>
                  <select 
                    value={abConfig.checkoutFlow}
                    onChange={e => setAbConfig({ ...abConfig, checkoutFlow: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none"
                  >
                    <option value="single_step">Single-page Checkout (≤ 5 fields)</option>
                    <option value="multi_step">Multi-step Accordion Checkout</option>
                  </select>
                </div>

                {/* Param 3: Social Proof Highlight */}
                <div className="bg-white p-4 border border-slate-100 rounded-2xl shadow-sm space-y-2">
                  <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block tracking-widest">⭐ Variant B: Trust Signal</span>
                  <select 
                    value={abConfig.socialProofText}
                    onChange={e => setAbConfig({ ...abConfig, socialProofText: e.target.value as any })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:outline-none"
                  >
                    <option value="orders_today">"500+ orders today" (Real-time speed)</option>
                    <option value="customers_served">"Million+ Served Locally" (Brand trust)</option>
                    <option value="reviews_rating">"⭐ 4.9 out of 5 from 12k guests" (UGC proof)</option>
                  </select>
                </div>

              </div>

              {/* Action test simulator button */}
              <div className="text-center">
                <button
                  id="btn-run-ab-sim"
                  onClick={runABSimulation}
                  disabled={isSimulatingAB}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2.5 rounded-full text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 mx-auto transition-all disabled:opacity-50"
                >
                  {isSimulatingAB ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Splitting Traffic & Sampling...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      Execute A/B Simulation
                    </>
                  )}
                </button>
              </div>

              {/* Simulation Result Output */}
              {abResults && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-700 rounded-2xl p-6 text-white space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-700 pb-3">
                    <span className="text-xs font-mono text-red-400 tracking-wider font-bold">Split Sample Size: {abResults.sampleSize * 2} (5,000 / variant)</span>
                    <span className="bg-red-500/10 border border-red-500/20 text-red-400 px-2.5 py-0.5 rounded-full text-[10px] font-mono">
                      p-value: {abResults.pvalue}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-800/50 p-3 rounded-xl border border-slate-700">
                      <span className="text-[10px] uppercase font-mono text-slate-400">Variant A (Control Baseline)</span>
                      <div className="text-2xl font-bold font-mono mt-1 text-slate-300">{abResults.variantAConv}%</div>
                      <span className="text-[10px] text-slate-500 font-mono">{abResults.conversionsA} purchases / 5k visitors</span>
                    </div>
                    <div className="bg-red-900/10 p-3 rounded-xl border border-red-500/20">
                      <span className="text-[10px] uppercase font-mono text-red-300">Variant B (Optimized Funnel)</span>
                      <div className="text-2xl font-bold font-mono mt-1 text-red-500">{abResults.variantBConv}%</div>
                      <span className="text-[10px] text-red-400/80 font-mono">{abResults.conversionsB} purchases / 5k visitors</span>
                    </div>
                  </div>

                  <div className="bg-slate-800/80 p-3 rounded-xl flex items-center justify-between text-xs">
                    <div>
                      <span>Statistically Significant Outcome: </span>
                      <strong className="text-emerald-400">{abResults.confidence}% Confidence</strong>
                    </div>
                    <span className="text-slate-300 font-bold font-sans">
                      🏆 {abResults.winner} wins {((abResults.variantBConv - abResults.variantAConv)/abResults.variantAConv * 100).toFixed(0)}% Lift!
                    </span>
                  </div>
                </motion.div>
              )}

            </motion.div>
          )}

          {activeTab === 'ai' && (
            <motion.div
              key="ai-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
            >
              <div className="border border-slate-100 bg-white p-5 rounded-2xl shadow-sm space-y-2">
                <h3 className="font-sans font-semibold text-slate-800 text-base mb-1 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-red-500" />
                  Gemini AI Copywriter & CRO Auditor
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Type or paste any website copy (e.g. competitor's menu item description, general welcome pitch, or email headline) and let Gemini optimize it into highly converting, appetizing tone congruent with the Chick-fil-A hospitality standards.
                </p>
              </div>

              <div className="space-y-4">
                {/* Copy Input */}
                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-mono font-bold text-slate-500">Source Copy to Analyze</label>
                  <textarea
                    rows={3}
                    value={copyInput}
                    onChange={e => setCopyInput(e.target.value)}
                    placeholder="We sell premium crispy chicken sandwiches with pickles..."
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-800 focus:outline-none focus:border-red-500 shadow-inner"
                  />
                </div>

                {/* Grid Params */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] uppercase font-mono font-bold text-slate-500 block mb-1">Target Tone Profile</label>
                    <select
                      value={targetTone}
                      onChange={e => setTargetTone(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-xs text-slate-700 font-bold focus:outline-none"
                    >
                      <option value='Warm & Hospitable ("My Pleasure")'>Warm & Hospitable ("My Pleasure")</option>
                      <option value="LTO Urgency (Limited Time Offer countdown)">LTO Urgency (Limited-time countdown)</option>
                      <option value="Source-Transparency (Organic farm quality)">Source-Transparency (Quality sourcing)</option>
                      <option value="Nutritious & Fresh (Allegen-free highlight)">Nutritious & Fresh (Allergen-conscious)</option>
                    </select>
                  </div>

                  <div className="flex items-end shadow-sm rounded-xl">
                    <button
                      id="btn-trigger-ai-audit"
                      onClick={handleCopyAudit}
                      disabled={auditLoading || !copyInput.trim()}
                      className="w-full bg-slate-900 border border-slate-800 hover:bg-slate-800 text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all disabled:opacity-50"
                    >
                      {auditLoading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          Analyzing copywriting conversion...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-red-400" />
                          Optimize with Gemini AI
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Error handling */}
                {auditError && (
                  <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl text-xs flex items-start gap-2 leading-relaxed">
                    <span className="font-bold flex-shrink-0">⚠️ Error:</span>
                    <span>{auditError}</span>
                  </div>
                )}

                {/* Audit response markup */}
                {auditResult && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white border border-slate-100 rounded-2xl shadow-lg p-5 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-slate-50 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-sans font-bold text-slate-800 text-xs sm:text-sm">Audit Findings</span>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-mono font-bold ${
                          auditResult.score > 80 ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-orange-600'
                        }`}>
                          Conversion Score: {auditResult.score}/100
                        </span>
                      </div>
                      <button 
                        onClick={() => handleCopyText(auditResult.optimizedCopy)}
                        className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-50 transition-all flex items-center gap-1 text-[11px]"
                      >
                        {copiedText ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                            <span className="text-emerald-500 font-bold font-sans">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Rewrite</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1">CRO Critique</span>
                        <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-50">
                          {auditResult.evaluation}
                        </p>
                      </div>

                      <div>
                        <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1">Optimized Brand copy</span>
                        <p className="text-xs sm:text-sm text-slate-800 font-semibold leading-relaxed border-l-4 border-red-500 pl-3">
                          "{auditResult.optimizedCopy}"
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        <div>
                          <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1">Recommended SEO keywords</span>
                          <div className="flex flex-wrap gap-1.5">
                            {auditResult.seoSuggestions.map((tag, idx) => (
                              <span key={idx} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md text-[10px] font-mono">
                                #{tag.replace(/\s+/g, '').toLowerCase()}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] uppercase font-mono font-bold text-slate-400 block mb-1">Testing Hypothesis</span>
                          <p className="text-[11px] text-slate-500 leading-normal">
                            {auditResult.abTestHypothesis}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'roadmap' && (
            <motion.div
              key="roadmap-tab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-6"
            >
              <div className="border border-slate-100 bg-white p-5 rounded-2xl shadow-sm">
                <h3 className="font-sans font-semibold text-slate-800 text-base mb-2 flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-red-500" />
                  Execution Strategy Milestone Tracker
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Track project sprints over a 12-month horizon as compiled in Section 8. Interactivity is synchronized to localStorage to persist your brand's digital engineering tasks.
                </p>
              </div>

              <div className="space-y-4">
                {STRATEGY_STEPS.map((phase, idx) => {
                  const phaseCompletedCount = phase.items.filter(item => completedTasks.includes(item)).length;
                  const percentComplete = Math.round((phaseCompletedCount / phase.items.length) * 100);

                  return (
                    <div key={idx} className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm space-y-3">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-xs sm:text-sm text-slate-800 font-sans">{phase.phase}</h4>
                        <span className="text-[10px] font-mono bg-red-50 border border-red-50 text-red-600 px-2 px-1 py-0.5 rounded-full font-bold">
                          {percentComplete}% Complete
                        </span>
                      </div>

                      {/* Progress bar */}
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                        <div 
                          className="bg-red-500 h-full transition-all duration-300"
                          style={{ width: `${percentComplete}%` }}
                        ></div>
                      </div>

                      {/* Task checklist */}
                      <div className="space-y-1.5">
                        {phase.items.map((task, itemIdx) => {
                          const isDone = completedTasks.includes(task);
                          return (
                            <button
                              key={itemIdx}
                              onClick={() => toggleTask(task)}
                              className="w-full text-left flex items-start gap-2 py-1 px-1.5 hover:bg-slate-50/50 rounded-lg transition-all"
                            >
                              {isDone ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                              ) : (
                                <div className="w-4 h-4 border-2 border-slate-300 rounded-md mt-0.5 flex-shrink-0"></div>
                              )}
                              <span className={`text-xs ${isDone ? 'line-through text-slate-400' : 'text-slate-600'}`}>
                                {task}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}

// Temporary internal component icon fallback
function FlaskIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M6 3h12" />
      <path d="M12 3v12" />
      <path d="M13.2 11h-2.4" />
      <path d="M19 13.5v5.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5.5a2 2 0 0 1 .4-1.2l3-4.3C8.8 4.7 9.5 4 10.4 4h3.2c.9 0 1.6.7 1.9 1.5l3 4.3a2 2 0 0 1 .4 1.2Z" />
    </svg>
  );
}
