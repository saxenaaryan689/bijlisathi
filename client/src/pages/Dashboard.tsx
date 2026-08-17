import { Activity, AlertTriangle, Users, Map as MapIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

import { ComplaintsList } from '../components/dashboard/ComplaintsList';
import { LiveMap } from '../components/dashboard/LiveMap';
import { OutageEventsList } from '../components/dashboard/OutageEventsList';
import { TechniciansList } from '../components/dashboard/TechniciansList';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  
  const tabs = ['Overview', 'Live Map', 'Complaints', 'Outage Events', 'Technicians'];
  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden bg-transparent">
      {/* Sidebar */}
      <div className="w-64 glass-panel border-r border-slate-700/50 p-4 flex flex-col gap-2 rounded-tr-3xl">
        <h2 className="text-xs font-bold text-cyan-500 uppercase tracking-wider mb-2 drop-shadow-md">Operations</h2>
        {tabs.map((item) => (
          <button 
            key={item} 
            onClick={() => setActiveTab(item)}
            className={`text-left p-3 rounded-lg text-sm transition-colors ${activeTab === item ? 'bg-cyan-900/30 text-cyan-400 border border-cyan-800/50' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}
          >
            {item}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 p-8 overflow-y-auto bg-transparent relative">
        {/* Subtle background grid effect */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03] pointer-events-none z-0" />
        
        <div className="flex justify-between items-center mb-8 relative z-10">
          <h1 className="text-3xl font-bold text-white text-glow-cyan">Command Center</h1>
          <div className="flex items-center gap-2 px-4 py-2 glass-panel rounded-full">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse drop-shadow-[0_0_8px_rgba(74,222,128,0.8)]" />
            <span className="text-sm font-medium text-slate-200">System Normal</span>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 relative z-10">
          {[
            { label: 'Active Outages', value: '24', icon: Activity, color: 'text-cyan-400', bg: 'bg-cyan-900/20' },
            { label: 'Open Complaints', value: '183', icon: Users, color: 'text-blue-400', bg: 'bg-blue-900/20' },
            { label: 'Critical Hazards', value: '7', icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-900/20' },
            { label: 'Avg Response', value: '14m', icon: MapIcon, color: 'text-green-400', bg: 'bg-green-900/20' },
          ].map((kpi, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15, type: 'spring', stiffness: 100 }}
              whileHover={{ y: -5, scale: 1.02 }}
              className="glass-card rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.12)] group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-xl ${kpi.bg}`}>
                  <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                </div>
              </div>
              <h3 className="text-3xl font-bold text-white mb-1 group-hover:scale-105 transition-transform origin-left">{kpi.value}</h3>
              <p className="text-slate-400 text-sm font-medium">{kpi.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Main layout area */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="relative z-10"
        >
          {activeTab === 'Overview' && (
            <div className="grid grid-cols-3 gap-6">
              <div className="col-span-2 glass-panel rounded-3xl min-h-[500px] flex items-center justify-center relative overflow-hidden group border-cyan-500/30 shadow-[0_0_40px_rgba(34,211,238,0.1)]">
                 <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/20 via-transparent to-blue-900/20 pointer-events-none" />
                 
                 {/* Animated grid background */}
                 <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.05)_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)]" />

                 {/* Central Animated Node */}
                 <div className="relative z-10 flex flex-col items-center justify-center">
                   <motion.div 
                     animate={{ rotate: 360 }}
                     transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                     className="w-48 h-48 rounded-full border border-cyan-500/30 border-dashed absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                   />
                   <motion.div 
                     animate={{ rotate: -360 }}
                     transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                     className="w-32 h-32 rounded-full border border-blue-500/40 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
                   />
                   
                   <motion.div 
                     animate={{ scale: [1, 1.1, 1] }}
                     transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                     className="w-20 h-20 rounded-full bg-cyan-900/50 border border-cyan-400/50 flex items-center justify-center shadow-[0_0_30px_rgba(34,211,238,0.4)] relative z-20 backdrop-blur-md"
                   >
                     <MapIcon className="w-10 h-10 text-cyan-400" />
                   </motion.div>
                   
                   <motion.div
                     initial={{ opacity: 0, y: 20 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ delay: 0.8 }}
                     className="mt-24 text-center"
                   >
                     <h2 className="text-xl font-bold text-white tracking-widest text-glow-cyan uppercase mb-2">Network Grid Stable</h2>
                     <p className="text-cyan-400/70 text-sm font-mono tracking-wider">MONITORING 14,204 NODES</p>
                   </motion.div>
                 </div>
              </div>
              
              <div className="col-span-1 glass-panel rounded-2xl p-6">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-white">
                  <Activity className="text-cyan-400 w-5 h-5 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]" /> Activity Feed
                </h3>
              <div className="space-y-4">
                {[
                  { time: '2 min ago', text: 'New critical hazard reported in Kalyanpur', type: 'critical' },
                  { time: '5 min ago', text: '147 complaints clustered into Event #BS1024', type: 'info' },
                  { time: '7 min ago', text: 'Technician TECH-003 dispatched', type: 'success' },
                ].map((activity, i) => (
                  <div key={i} className="flex gap-4 items-start pb-4 border-b border-slate-800 last:border-0">
                    <div className={`w-2 h-2 mt-2 rounded-full ${activity.type === 'critical' ? 'bg-red-500' : activity.type === 'success' ? 'bg-green-500' : 'bg-blue-500'}`} />
                    <div>
                      <p className="text-sm text-slate-300">{activity.text}</p>
                      <p className="text-xs text-slate-500 mt-1">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Live Map' && <LiveMap />}
        {activeTab === 'Complaints' && <ComplaintsList />}
        {activeTab === 'Outage Events' && <OutageEventsList />}
          {activeTab === 'Technicians' && <TechniciansList />}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
