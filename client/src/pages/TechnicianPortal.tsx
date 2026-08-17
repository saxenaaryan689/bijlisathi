import { useState, useEffect } from 'react';
import { MapPin, Navigation, AlertTriangle, CheckCircle, Wrench, Loader2, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

interface ITask {
  _id: string;
  eventId: string;
  title: string;
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL';
  affectedArea: string;
  status: 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
}

interface ITech {
  name: string;
  technicianId: string;
  availability: string;
  completedTasks: number;
}

const TechnicianPortal = () => {
  const [workflowState, setWorkflowState] = useState<'EN_ROUTE' | 'ON_SITE' | 'REPAIRING' | 'RESOLVED'>('EN_ROUTE');
  const [activeTask, setActiveTask] = useState<ITask | null>(null);
  const [tech, setTech] = useState<ITech | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchActiveTask = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('http://localhost:5000/api/technicians/TECH-001/active-task');
      const data = await res.json();
      if (res.ok) {
        setTech(data.technician);
        if (data.activeTask) {
          setActiveTask(data.activeTask);
          // Set local workflow state based on task status
          if (data.activeTask.status === 'ASSIGNED') {
            setWorkflowState('EN_ROUTE');
          } else if (data.activeTask.status === 'IN_PROGRESS') {
            setWorkflowState('ON_SITE'); // or let user resume
          } else if (data.activeTask.status === 'RESOLVED') {
            setWorkflowState('RESOLVED');
          }
        } else {
          setActiveTask(null);
        }
      } else {
        setError(data.error || 'Failed to fetch technician data.');
      }
    } catch (err: any) {
      setError(`Failed to connect to server: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveTask();
  }, []);

  const updateTaskStatus = async (nextState: 'ON_SITE' | 'REPAIRING' | 'RESOLVED') => {
    if (!activeTask) return;
    
    setActionLoading(true);
    let apiStatus = '';
    if (nextState === 'ON_SITE') apiStatus = 'IN_PROGRESS';
    else if (nextState === 'REPAIRING') apiStatus = 'IN_PROGRESS';
    else if (nextState === 'RESOLVED') apiStatus = 'RESOLVED';

    try {
      const res = await fetch(`http://localhost:5000/api/outages/${activeTask._id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: apiStatus })
      });
      
      const data = await res.json();
      if (res.ok) {
        setWorkflowState(nextState);
        if (nextState === 'RESOLVED') {
          setActiveTask(null); // Clear active task since it is resolved
          // Refresh tech details to show updated completed tasks count
          setTimeout(fetchActiveTask, 1000);
        }
      } else {
        alert(`Error: ${data.error || 'Failed to update workflow step'}`);
      }
    } catch (err: any) {
      alert(`Network error: ${err.message}`);
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 pt-8">
      <div className="flex justify-between items-center mb-8 glass-panel p-4 rounded-2xl">
        <div>
          <h1 className="text-2xl font-bold text-white text-glow-yellow">My Mission</h1>
          <p className="text-yellow-400/80">
            Technician: {tech?.name || 'Ravi Kumar'} ({tech?.technicianId || 'TECH-001'})
          </p>
          {tech && (
            <p className="text-xs text-slate-400">Completed Tasks: {tech.completedTasks}</p>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={fetchActiveTask}
            title="Refresh Task"
            className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-all"
          >
            <RefreshCw className={`w-4 h-4 text-slate-350 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <div className="px-4 py-2 bg-yellow-500/20 text-yellow-400 border border-yellow-500/50 rounded-full font-bold text-sm flex items-center gap-2 shadow-[0_0_15px_rgba(234,179,8,0.3)]">
            <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
            {activeTask ? 'ON DUTY' : 'AVAILABLE'}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="glass-panel p-12 text-center rounded-3xl flex flex-col items-center justify-center gap-4">
          <Loader2 className="w-12 h-12 text-yellow-400 animate-spin" />
          <p className="text-slate-300 font-medium">Fetching assigned missions...</p>
        </div>
      ) : error ? (
        <div className="glass-panel p-8 text-center rounded-3xl border border-red-500/20 bg-red-500/5">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <p className="text-red-400 font-medium mb-4">{error}</p>
          <button 
            onClick={fetchActiveTask}
            className="px-6 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl border border-slate-750 text-sm text-slate-200"
          >
            Retry Connection
          </button>
        </div>
      ) : !activeTask ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass-panel rounded-3xl p-12 text-center"
        >
          <CheckCircle className="w-24 h-24 text-green-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(34,197,94,0.8)]" />
          <h2 className="text-3xl font-bold text-white mb-4">No Active Missions</h2>
          <p className="text-slate-400 mb-8 max-w-md mx-auto">
            You currently have no outages assigned to you. Go to the <span className="text-yellow-400 font-bold">Demo Mode</span> page to auto-dispatch an event or wait for complaints to cluster!
          </p>
          <button 
            onClick={fetchActiveTask}
            className="btn-electric mx-auto"
          >
            Check for Tasks
          </button>
        </motion.div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel border border-slate-700/50 rounded-3xl overflow-hidden shadow-2xl relative"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-yellow-500 shadow-[0_0_15px_rgba(239,68,68,0.8)]" />
          <div className="bg-red-900/10 border-b border-red-900/30 p-6 flex items-start gap-4">
            <div className="bg-red-500/20 p-3 rounded-full border border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.3)]">
              <AlertTriangle className="text-red-400 w-8 h-8 animate-pulse" />
            </div>
            <div className="flex-1">
              <div className="flex gap-2 items-center mb-1 flex-wrap">
                <span className="px-2 py-1 bg-red-500/20 text-red-400 border border-red-500/50 text-xs font-bold rounded shadow-[0_0_10px_rgba(239,68,68,0.4)]">
                  {activeTask.priority} PRIORITY
                </span>
                <span className="text-slate-400 text-sm font-mono">Event #{activeTask.eventId}</span>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">{activeTask.title}</h2>
              <p className="text-slate-350">{activeTask.affectedArea}</p>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-slate-300 bg-slate-800/30 p-3 rounded-xl border border-slate-700/50">
                <MapPin className="text-cyan-400 w-5 h-5" />
                <span>Sector 45 Main Substation</span>
              </div>
              
              {workflowState === 'EN_ROUTE' && (
                <div className="flex items-center gap-3 text-slate-300 bg-blue-900/20 p-3 rounded-xl border border-blue-500/30">
                  <Navigation className="text-blue-400 w-5 h-5 animate-pulse" />
                  <span>Navigating... 3.2 km away (Est. 8 mins)</span>
                </div>
              )}
              
              <div className="pt-4 border-t border-slate-700/50">
                <h3 className="font-bold text-white mb-4 text-glow-cyan">Action Workflow</h3>
                <div className="space-y-3">
                  <button 
                    disabled={workflowState !== 'EN_ROUTE' || actionLoading}
                    onClick={() => updateTaskStatus('ON_SITE')}
                    className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                      workflowState === 'EN_ROUTE' && !actionLoading
                        ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_15px_rgba(34,211,238,0.5)] cursor-pointer hover:scale-105' 
                        : 'bg-slate-800/50 text-slate-500 border border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    {actionLoading && workflowState === 'EN_ROUTE' ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <MapPin className="w-5 h-5" /> Arrived On Site
                      </>
                    )}
                  </button>

                  <button 
                    disabled={workflowState !== 'ON_SITE' || actionLoading}
                    onClick={() => updateTaskStatus('REPAIRING')}
                    className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                      workflowState === 'ON_SITE' && !actionLoading
                        ? 'bg-yellow-500 hover:bg-yellow-400 text-slate-900 shadow-[0_0_20px_rgba(234,179,8,0.5)] cursor-pointer hover:scale-105' 
                        : 'bg-slate-800/50 text-slate-500 border border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    {actionLoading && workflowState === 'ON_SITE' ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <Wrench className="w-5 h-5" /> Start Repair Work
                      </>
                    )}
                  </button>

                  <button 
                    disabled={workflowState !== 'REPAIRING' || actionLoading}
                    onClick={() => updateTaskStatus('RESOLVED')}
                    className={`w-full py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                      workflowState === 'REPAIRING' && !actionLoading
                        ? 'bg-green-500 hover:bg-green-400 text-slate-900 shadow-[0_0_20px_rgba(34,197,94,0.5)] cursor-pointer hover:scale-105' 
                        : 'bg-slate-800/50 text-slate-500 border border-slate-700 cursor-not-allowed'
                    }`}
                  >
                    {actionLoading && workflowState === 'REPAIRING' ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                      <>
                        <CheckCircle className="w-5 h-5" /> Mark as Resolved
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="glass-card rounded-2xl overflow-hidden relative min-h-[300px] flex items-center justify-center border-cyan-500/30">
              {/* Dynamic Map/Visual Placeholder based on state */}
              {workflowState === 'EN_ROUTE' && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 to-transparent" />
                  <div className="text-center relative z-10 animate-float">
                    <Navigation className="w-16 h-16 text-cyan-400 mx-auto mb-4 drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
                    <p className="text-cyan-400 font-bold tracking-widest uppercase">Routing to Location</p>
                  </div>
                </>
              )}
              
              {workflowState === 'ON_SITE' && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-br from-yellow-900/20 to-transparent" />
                  <div className="text-center relative z-10 animate-float">
                    <MapPin className="w-16 h-16 text-yellow-400 mx-auto mb-4 drop-shadow-[0_0_10px_rgba(234,179,8,0.8)] animate-bounce" />
                    <p className="text-yellow-400 font-bold tracking-widest uppercase">Technician On Site</p>
                  </div>
                </>
              )}
              
              {workflowState === 'REPAIRING' && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-br from-red-900/20 to-transparent" />
                  <div className="text-center relative z-10">
                    <Wrench className="w-16 h-16 text-red-400 mx-auto mb-4 drop-shadow-[0_0_10px_rgba(239,68,68,0.8)] animate-pulse" />
                    <p className="text-red-400 font-bold tracking-widest uppercase">Repairs in Progress</p>
                    <p className="text-red-450 text-sm mt-2 font-semibold">DANGER: LIVE ELECTRICAL WORK</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default TechnicianPortal;
