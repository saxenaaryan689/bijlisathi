import { useEffect, useState } from 'react';
import { AlertCircle, Clock, MapPin, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

interface Complaint {
  _id: string;
  complaintId: string;
  category: string;
  description: string;
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL';
  status: string;
  address: string;
  createdAt: string;
  aiAnalysis?: {
    score: number;
    reason: string;
  };
}

export const ComplaintsList = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/complaints');
        if (!response.ok) throw new Error('API Error');
        const data = await response.json();
        setComplaints(data.length ? data : getMockComplaints());
      } catch (error) {
        console.error('Failed to fetch complaints, using mock data', error);
        setComplaints(getMockComplaints());
      } finally {
        setLoading(false);
      }
    };

    const getMockComplaints = (): Complaint[] => [
      { _id: '1', complaintId: 'BS-CMP-9012', category: 'Power Outage', description: 'Complete blackout in entire sector', priority: 'CRITICAL', status: 'SUBMITTED', address: 'Sector 45, Cyber Hub', createdAt: new Date().toISOString(), aiAnalysis: { score: 98, reason: 'High density area, immediate action required' } },
      { _id: '2', complaintId: 'BS-CMP-9013', category: 'Sparking Wire', description: 'Sparks coming from the main transformer', priority: 'HIGH', status: 'IN_PROGRESS', address: 'MG Road, near Metro', createdAt: new Date(Date.now() - 3600000).toISOString(), aiAnalysis: { score: 85, reason: 'Fire hazard' } },
      { _id: '3', complaintId: 'BS-CMP-9014', category: 'Voltage Fluctuation', description: 'Appliances getting damaged due to voltage drop', priority: 'NORMAL', status: 'ASSIGNED', address: 'Phase 3, Block B', createdAt: new Date(Date.now() - 7200000).toISOString() },
    ];

    fetchComplaints();
    // Poll every 10 seconds for live updates
    const interval = setInterval(fetchComplaints, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="text-slate-400 p-8 flex justify-center">Loading live complaints...</div>;
  }

  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="p-6 border-b border-slate-800 flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2 text-glow-cyan">
          <AlertCircle className="text-cyan-400" />
          Live Complaints Feed
        </h2>
        <span className="bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 py-1 px-4 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(34,211,238,0.2)]">
          {complaints.length} Total
        </span>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-950/50 text-slate-400 text-sm">
              <th className="p-4 font-medium">ID</th>
              <th className="p-4 font-medium">Category & Details</th>
              <th className="p-4 font-medium">Location</th>
              <th className="p-4 font-medium">AI Priority</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Time</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {complaints.map((c, i) => (
              <motion.tr 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
                key={c._id} 
                className="hover:bg-slate-800/40 transition-colors group cursor-pointer"
              >
                <td className="p-4 text-sm font-mono text-slate-400">{c.complaintId}</td>
                <td className="p-4">
                  <p className="text-sm font-medium text-slate-200">{c.category}</p>
                  <p className="text-xs text-slate-500 truncate max-w-xs">{c.description}</p>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-1 text-sm text-slate-300">
                    <MapPin className="w-4 h-4 text-slate-500" />
                    <span className="truncate max-w-[150px]">{c.address || 'Unknown'}</span>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      c.priority === 'CRITICAL' ? 'bg-red-900/40 text-red-400 border border-red-800/50' :
                      c.priority === 'HIGH' ? 'bg-orange-900/40 text-orange-400 border border-orange-800/50' :
                      'bg-slate-800 text-slate-300'
                    }`}>
                      {c.priority}
                    </span>
                    {c.aiAnalysis && (
                      <div className="group relative cursor-help">
                        <Zap className="w-4 h-4 text-yellow-500" />
                        <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 hidden group-hover:block w-48 p-2 bg-slate-800 text-xs text-slate-200 rounded shadow-xl z-10">
                          AI Score: {c.aiAnalysis.score}<br/>
                          Reason: {c.aiAnalysis.reason}
                        </div>
                      </div>
                    )}
                  </div>
                </td>
                <td className="p-4">
                  <span className="text-xs font-medium uppercase text-slate-400">{c.status}</span>
                </td>
                <td className="p-4 text-sm text-slate-400 flex items-center gap-1 group-hover:text-cyan-400 transition-colors">
                  <Clock className="w-4 h-4" />
                  {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </td>
              </motion.tr>
            ))}
            {complaints.length === 0 && (
              <tr>
                <td colSpan={6} className="p-8 text-center text-slate-500">
                  No complaints found in the system.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
