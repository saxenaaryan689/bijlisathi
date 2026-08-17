import { useEffect, useState } from 'react';
import { AlertTriangle, Users, MapPin, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

interface OutageEvent {
  _id: string;
  eventId: string;
  title: string;
  priority: 'CRITICAL' | 'HIGH' | 'NORMAL';
  location: { coordinates: [number, number] };
  affectedArea: string;
  complaintCount: number;
  affectedCustomers: number;
  status: string;
  createdAt: string;
}

export const OutageEventsList = () => {
  const [outages, setOutages] = useState<OutageEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOutages = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/outages');
        if (!response.ok) throw new Error('API Error');
        const data = await response.json();
        setOutages(data.length ? data : getMockOutages());
      } catch (error) {
        console.error('Failed to fetch outages, using mock data', error);
        setOutages(getMockOutages());
      } finally {
        setLoading(false);
      }
    };

    const getMockOutages = (): OutageEvent[] => [
      { _id: '1', eventId: 'EVT-001', title: 'Sector 45 Grid Failure', priority: 'CRITICAL', location: { coordinates: [0, 0] }, affectedArea: 'Sector 45 & 46', complaintCount: 147, affectedCustomers: 2500, status: 'OPEN', createdAt: new Date().toISOString() },
      { _id: '2', eventId: 'EVT-002', title: 'Transformer Overload', priority: 'HIGH', location: { coordinates: [0, 0] }, affectedArea: 'MG Road', complaintCount: 34, affectedCustomers: 450, status: 'IN_PROGRESS', createdAt: new Date(Date.now() - 3600000).toISOString() },
      { _id: '3', eventId: 'EVT-003', title: 'Scheduled Maintenance', priority: 'NORMAL', location: { coordinates: [0, 0] }, affectedArea: 'Phase 3', complaintCount: 2, affectedCustomers: 120, status: 'ASSIGNED', createdAt: new Date(Date.now() - 7200000).toISOString() },
    ];

    fetchOutages();
    const interval = setInterval(fetchOutages, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="text-slate-400 p-8 flex justify-center">Loading smart clusters...</div>;
  }

  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900 sticky top-0 z-10">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Zap className="text-yellow-400" />
            Smart Outage Clusters
          </h2>
          <p className="text-slate-400 text-sm mt-1">AI-grouped complaints into actionable outage events</p>
        </div>
        <span className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 py-1 px-4 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(234,179,8,0.2)]">
          {outages.length} Active Events
        </span>
      </div>
      
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {outages.map((outage, i) => (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1, duration: 0.4 }}
            key={outage._id} 
            className={`glass-card rounded-xl p-5 relative overflow-hidden ${outage.priority === 'CRITICAL' ? 'border-red-500/50 shadow-[0_0_20px_rgba(239,68,68,0.2)]' : ''}`}
          >
            {/* Animated Critical Pulse Background */}
            {outage.priority === 'CRITICAL' && (
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-red-500/20 rounded-full blur-3xl animate-pulse" />
            )}
            
            <div className="flex justify-between items-start mb-4 relative z-10">
              <span className={`px-2 py-1 rounded text-xs font-bold ${
                outage.priority === 'CRITICAL' ? 'bg-red-900/40 text-red-400 border border-red-800/50' :
                outage.priority === 'HIGH' ? 'bg-orange-900/40 text-orange-400 border border-orange-800/50' :
                'bg-blue-900/40 text-blue-400 border border-blue-800/50'
              }`}>
                {outage.priority}
              </span>
              <span className="text-xs font-mono text-slate-500">{outage.eventId}</span>
            </div>
            
            <h3 className="text-lg font-bold text-slate-200 mb-2">{outage.title}</h3>
            
            <div className="space-y-3 mt-4">
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <MapPin className="w-4 h-4 text-slate-500" />
                <span>{outage.affectedArea}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <AlertTriangle className="w-4 h-4 text-slate-500" />
                <span>{outage.complaintCount} Clustered Complaints</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-400">
                <Users className="w-4 h-4 text-slate-500" />
                <span>Est. {outage.affectedCustomers} Customers Affected</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800 flex justify-between items-center">
              <span className="text-xs font-medium uppercase text-slate-500">Status</span>
              <span className={`text-sm font-bold ${
                outage.status === 'OPEN' ? 'text-red-400' :
                outage.status === 'ASSIGNED' ? 'text-blue-400' :
                outage.status === 'IN_PROGRESS' ? 'text-yellow-400' :
                'text-green-400'
              }`}>
                {outage.status}
              </span>
            </div>
          </motion.div>
        ))}
        {outages.length === 0 && (
          <div className="col-span-full p-8 text-center text-slate-500">
            No active outages reported.
          </div>
        )}
      </div>
    </div>
  );
};
