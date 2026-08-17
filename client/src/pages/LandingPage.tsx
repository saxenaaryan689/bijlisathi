
import { motion } from 'framer-motion';
import { Activity, ShieldAlert, Zap, ActivityIcon, Users, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="relative overflow-hidden">
      {/* Electric Background gradients */}
      <motion.div 
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
        transition={{ duration: 10, repeat: Infinity }}
        className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-yellow-500/20 blur-[120px] pointer-events-none" 
      />
      <motion.div 
        animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ duration: 12, repeat: Infinity, delay: 1 }}
        className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-cyan-500/20 blur-[120px] pointer-events-none" 
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32">
        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-yellow-300 to-cyan-400 drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]">
                The Smart Grid
              </span>
              <br />
              Intelligence Layer
            </h1>
            <p className="mt-4 text-xl md:text-2xl text-slate-400 max-w-3xl mx-auto">
              “Report Smart. Fix Fast. Stay Powered.”
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="mt-10 flex justify-center gap-6 flex-wrap"
          >
            <Link to="/citizen" className="btn-electric group">
              <ShieldAlert className="w-5 h-5 group-hover:animate-pulse" />
              Report an Outage
            </Link>
            <Link to="/dashboard" className="btn-secondary">
              <Activity className="w-5 h-5 text-cyan-400" />
              Operations Dashboard
            </Link>
            <Link to="/technician" className="btn-secondary">
              <Zap className="w-5 h-5 text-yellow-400" />
              Technician Login
            </Link>
          </motion.div>
        </div>

        {/* Floating cards section */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.4 }}
          className="mt-24 grid grid-cols-1 md:grid-cols-4 gap-6"
        >
          <motion.div 
            whileHover={{ y: -10 }}
            className="glass-card rounded-2xl p-6 text-center shadow-[0_0_30px_rgba(59,130,246,0.1)] group"
          >
            <Users className="w-10 h-10 text-cyan-400 mx-auto mb-4 group-hover:scale-110 transition-transform group-hover:drop-shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
            <h3 className="text-4xl font-extrabold text-white mb-2 group-hover:text-glow-cyan">147</h3>
            <p className="text-slate-400 font-medium tracking-wide uppercase text-sm">Citizen Reports</p>
          </motion.div>
          
          <motion.div 
            whileHover={{ y: -10 }}
            className="glass-card rounded-2xl p-6 text-center shadow-[0_0_30px_rgba(239,68,68,0.1)] border-red-500/30 group"
          >
            <ActivityIcon className="w-10 h-10 text-red-400 mx-auto mb-4 group-hover:scale-110 transition-transform group-hover:drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]" />
            <h3 className="text-4xl font-extrabold text-white mb-2 drop-shadow-[0_0_10px_rgba(239,68,68,0.5)]">1</h3>
            <p className="text-slate-400 font-medium tracking-wide uppercase text-sm">Outage Event</p>
          </motion.div>
          
          <motion.div 
            whileHover={{ y: -10 }}
            className="glass-card rounded-2xl p-6 text-center shadow-[0_0_30px_rgba(34,197,94,0.1)] group"
          >
            <Clock className="w-10 h-10 text-green-400 mx-auto mb-4 group-hover:scale-110 transition-transform group-hover:drop-shadow-[0_0_10px_rgba(34,197,94,0.8)]" />
            <h3 className="text-4xl font-extrabold text-white mb-2">12m</h3>
            <p className="text-slate-400 font-medium tracking-wide uppercase text-sm">Avg ETA</p>
          </motion.div>
          
          <motion.div 
            whileHover={{ y: -10 }}
            className="glass-card rounded-2xl p-6 text-center shadow-[0_0_30px_rgba(234,179,8,0.1)] border-yellow-500/30 group"
          >
            <Zap className="w-10 h-10 text-yellow-400 mx-auto mb-4 group-hover:scale-110 transition-transform group-hover:drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]" />
            <h3 className="text-4xl font-extrabold text-white mb-2 group-hover:text-glow-yellow">18</h3>
            <p className="text-slate-400 font-medium tracking-wide uppercase text-sm">Techs Available</p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};

export default LandingPage;
