import { Play, Database, Zap, MapPin, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import Particles from "react-tsparticles";
import { loadSlim } from "@tsparticles/slim";
import { useCallback, useState } from 'react';

const DemoMode = () => {
  const particlesInit = useCallback(async (engine: any) => {
    await loadSlim(engine);
  }, []);

  const [loading, setLoading] = useState<boolean[]>([false, false, false, false]);
  const [status, setStatus] = useState<string[]>(['', '', '', '']);
  const [success, setSuccess] = useState<boolean[]>([false, false, false, false]);
  const [fullDemoLoading, setFullDemoLoading] = useState(false);

  const executeStep = async (index: number) => {
    setLoading(prev => { const n = [...prev]; n[index] = true; return n; });
    setStatus(prev => { const n = [...prev]; n[index] = ''; return n; });
    setSuccess(prev => { const n = [...prev]; n[index] = false; return n; });

    const endpoints = [
      '/api/demo/simulate-reports',
      '/api/demo/run-clustering',
      '/api/demo/auto-dispatch',
      '/api/demo/resolve-event'
    ];

    try {
      const res = await fetch(`http://localhost:5000${endpoints[index]}`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setSuccess(prev => { const n = [...prev]; n[index] = true; return n; });
        setStatus(prev => { const n = [...prev]; n[index] = data.message || 'Success!'; return n; });
        return true;
      } else {
        setStatus(prev => { const n = [...prev]; n[index] = data.error || res.statusText || 'Error'; return n; });
        return false;
      }
    } catch (err: any) {
      setStatus(prev => { const n = [...prev]; n[index] = `Connection failed: ${err.message}`; return n; });
      return false;
    } finally {
      setLoading(prev => { const n = [...prev]; n[index] = false; return n; });
    }
  };

  const runFullDemo = async () => {
    setFullDemoLoading(true);
    for (let i = 0; i < 4; i++) {
      const ok = await executeStep(i);
      if (!ok) break; // Stop sequence on failure
      // Wait a short duration between steps for visual separation
      await new Promise(r => setTimeout(r, 1000));
    }
    setFullDemoLoading(false);
  };

  const steps = [
    { title: '1. Simulate 100 Citizen Reports', desc: 'Creates multiple complaints around Kalyanpur.', icon: Database, color: 'text-blue-400' },
    { title: '2. Run AI Clustering', desc: 'Groups complaints into Event #BS-EVT-1024.', icon: MapPin, color: 'text-purple-400' },
    { title: '3. Auto Dispatch Technician', desc: 'Assigns Ravi Kumar (TECH-001) to the event.', icon: Zap, color: 'text-yellow-400' },
    { title: '4. Simulate Repair Workflow', desc: 'Transitions status from ASSIGNED -> RESOLVED.', icon: Play, color: 'text-green-400' },
  ];

  return (
    <div className="relative min-h-screen">
      {/* Particle Background */}
      <Particles
        id="tsparticles"
        init={particlesInit}
        options={{
          background: { color: { value: "transparent" } },
          fpsLimit: 60,
          interactivity: {
            events: {
              onHover: { enable: true, mode: "grab" },
              resize: true,
            },
            modes: { grab: { distance: 200, links: { opacity: 0.5 } } },
          },
          particles: {
            color: { value: ["#eab308", "#22d3ee"] },
            links: { color: "#334155", distance: 150, enable: true, opacity: 0.3, width: 1 },
            move: { direction: "none", enable: true, outModes: { default: "bounce" }, random: false, speed: 1, straight: false },
            number: { density: { enable: true, area: 800 }, value: 80 },
            opacity: { value: 0.5 },
            shape: { type: "circle" },
            size: { value: { min: 1, max: 3 } },
          },
          detectRetina: true,
        }}
        className="absolute inset-0 z-0 pointer-events-auto"
      />

      <div className="relative z-10 max-w-4xl mx-auto p-4 pt-10 pb-20">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-cyan-400 mb-2 drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]">
          Hackathon Demo Controls
        </h1>
        <p className="text-slate-300 mb-8 font-medium">Execute the full BijliSathi workflow simulation.</p>

        <div className="grid gap-4">
          {steps.map((step, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`glass-card border p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 group transition-colors shadow-xl ${
                success[i] ? 'border-green-500/30 bg-green-500/5' : status[i] ? 'border-red-500/30 bg-red-500/5' : 'border-slate-700/50 hover:border-yellow-500/55'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 shrink-0">
                  <step.icon className={`w-6 h-6 ${step.color}`} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-1">{step.title}</h3>
                  <p className="text-slate-400 mb-2">{step.desc}</p>
                  
                  {status[i] && (
                    <div className={`flex items-center gap-1.5 text-sm font-medium ${success[i] ? 'text-green-400' : 'text-red-400'}`}>
                      {success[i] ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                      <span>{status[i]}</span>
                    </div>
                  )}
                </div>
              </div>
              <button 
                onClick={() => executeStep(i)}
                disabled={loading[i] || fullDemoLoading}
                className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl border border-slate-700 transition-all flex items-center justify-center gap-2 group-hover:border-yellow-500/50 group-hover:text-yellow-400 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                {loading[i] ? (
                  <>
                    Executing <Loader2 className="w-4 h-4 animate-spin" />
                  </>
                ) : success[i] ? (
                  <>
                    Success <CheckCircle2 className="w-4 h-4 text-green-400" />
                  </>
                ) : (
                  <>
                    Execute <Play className="w-4 h-4" />
                  </>
                )}
              </button>
            </motion.div>
          ))}

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-8 p-10 bg-gradient-to-br from-yellow-900/20 via-slate-900/50 to-cyan-900/20 backdrop-blur-xl border border-yellow-500/30 rounded-3xl text-center shadow-[0_0_30px_rgba(234,179,8,0.1)] relative overflow-hidden group"
          >
            <div className="absolute inset-0 bg-yellow-500/5 blur-3xl group-hover:bg-yellow-500/10 transition-colors" />
            <h2 className="text-3xl font-extrabold text-white mb-4 relative z-10 text-glow-yellow">RUN FULL BIJLISATHI DEMO</h2>
            <p className="text-slate-300 mb-8 max-w-xl mx-auto relative z-10">
              Executes the complete pipeline: 100+ complaints → Geospatial clustering → AI prioritization → Smart dispatch → Live tracking → Faster resolution.
            </p>
            <button 
              onClick={runFullDemo}
              disabled={fullDemoLoading}
              className="btn-electric mx-auto relative z-10 text-xl px-12 py-5 flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {fullDemoLoading ? (
                <>
                  Running Pipeline <Loader2 className="w-6 h-6 animate-spin" />
                </>
              ) : (
                "Start Full Demo Sequence"
              )}
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default DemoMode;
