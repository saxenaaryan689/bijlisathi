import { useEffect, useState } from 'react';
import { Wrench, Navigation } from 'lucide-react';
import { motion } from 'framer-motion';

interface Technician {
  _id: string;
  name: string;
  phone: string;
  skills: string[];
  availability: 'AVAILABLE' | 'ON_DUTY' | 'OFF_DUTY';
  location: { coordinates: [number, number] };
  currentTaskId?: string;
}

export const TechniciansList = () => {
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTechnicians = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/technicians');
        if (!response.ok) throw new Error('API Error');
        const data = await response.json();
        setTechnicians(data.length ? data : getMockTechnicians());
      } catch (error) {
        console.error('Failed to fetch technicians, using mock data', error);
        setTechnicians(getMockTechnicians());
      } finally {
        setLoading(false);
      }
    };

    const getMockTechnicians = (): Technician[] => [
      { _id: '1', name: 'Ramesh Kumar', phone: '+91 98765 43210', skills: ['HV Line', 'Transformer'], availability: 'ON_DUTY', location: { coordinates: [0, 0] }, currentTaskId: 'EVT-001' },
      { _id: '2', name: 'Suresh Singh', phone: '+91 98765 43211', skills: ['Residential', 'Smart Meter'], availability: 'AVAILABLE', location: { coordinates: [0, 0] } },
      { _id: '3', name: 'Amit Sharma', phone: '+91 98765 43212', skills: ['Emergency Response'], availability: 'ON_DUTY', location: { coordinates: [0, 0] }, currentTaskId: 'BS-CMP-9013' },
      { _id: '4', name: 'Vikram Patel', phone: '+91 98765 43213', skills: ['Underground Cables'], availability: 'OFF_DUTY', location: { coordinates: [0, 0] } },
    ];

    fetchTechnicians();
    const interval = setInterval(fetchTechnicians, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="text-slate-400 p-8 flex justify-center">Loading field forces...</div>;
  }

  return (
    <div className="glass-panel rounded-2xl overflow-hidden">
      <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900 sticky top-0 z-10">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <Wrench className="text-green-400" />
            Field Technicians
          </h2>
          <p className="text-slate-400 text-sm mt-1">Manage and track active repair crews</p>
        </div>
        <div className="flex gap-2">
          <span className="bg-green-500/10 border border-green-500/30 text-green-400 py-1 px-4 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(74,222,128,0.2)]">
            {technicians.filter(t => t.availability === 'AVAILABLE').length} Available
          </span>
          <span className="bg-blue-500/10 border border-blue-500/30 text-blue-400 py-1 px-4 rounded-full text-sm font-bold shadow-[0_0_15px_rgba(59,130,246,0.2)]">
            {technicians.filter(t => t.availability === 'ON_DUTY').length} On Duty
          </span>
        </div>
      </div>
      
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {technicians.map((tech, i) => (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1, duration: 0.3 }}
            key={tech._id} 
            className="glass-card rounded-xl p-5 flex gap-4 group"
          >
            <div className={`p-4 rounded-full h-16 w-16 flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 group-hover:shadow-[0_0_20px_currentColor] ${
              tech.availability === 'AVAILABLE' ? 'bg-green-900/20 text-green-400 border border-green-500/50' :
              tech.availability === 'ON_DUTY' ? 'bg-blue-900/20 text-blue-400 border border-blue-500/50' :
              'bg-slate-800 text-slate-500 border border-slate-700/50'
            }`}>
              <Wrench size={32} />
            </div>
            
            <div className="flex-1">
              <div className="flex justify-between items-start mb-1">
                <h3 className="text-lg font-bold text-slate-200">{tech.name}</h3>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                  tech.availability === 'AVAILABLE' ? 'bg-green-900/40 text-green-400' :
                  tech.availability === 'ON_DUTY' ? 'bg-blue-900/40 text-blue-400' :
                  'bg-slate-800 text-slate-400'
                }`}>
                  {tech.availability}
                </span>
              </div>
              
              <div className="text-slate-500 text-sm mb-3">
                {tech.phone}
              </div>
              
              <div className="flex flex-wrap gap-1 mb-4">
                {tech.skills.map((skill, idx) => (
                  <span key={idx} className="bg-slate-800 text-slate-300 text-[10px] px-2 py-1 rounded uppercase font-semibold">
                    {skill}
                  </span>
                ))}
              </div>
              
              {tech.availability === 'ON_DUTY' && (
                <div className="glass-panel p-3 rounded-lg text-sm flex items-center justify-between">
                  <div className="flex items-center gap-2 text-slate-300">
                    <Navigation className="w-4 h-4 text-blue-400 animate-pulse" />
                    <span>En Route / Working</span>
                  </div>
                  <span className="text-xs font-mono text-cyan-400 drop-shadow-sm">{tech.currentTaskId}</span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {technicians.length === 0 && (
          <div className="col-span-full p-8 text-center text-slate-500">
            No technicians registered.
          </div>
        )}
      </div>
    </div>
  );
};
