import { useState } from 'react';
import { ShieldAlert, MapPin, Camera, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

const CitizenPortal = () => {
  const [step, setStep] = useState(1);
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [isHazard, setIsHazard] = useState(false);
  const [address, setAddress] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [complaintId, setComplaintId] = useState('');

  const handleCategorySelect = (selected: string) => {
    setCategory(selected);
    if (selected === 'Sparking Equipment') {
      setIsHazard(true);
    } else {
      setIsHazard(false);
    }
    setStep(2);
  };

  const submitComplaint = async () => {
    if (otp !== '123456') {
      setError('Invalid OTP. Please use the demo OTP: 123456');
      return;
    }

    setLoading(true);
    setError('');

    // Generate random coordinates near Kalyanpur, Kanpur
    const coordinates = [
      80.2870 + (Math.random() - 0.5) * 0.01, // longitude
      26.4950 + (Math.random() - 0.5) * 0.01  // latitude
    ];

    try {
      const res = await fetch('http://localhost:5000/api/complaints', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          citizenId: '60c72b2f9b1d8b2bad000003', // Dummy citizen MongoDB ObjectId
          category,
          description: description || `Reported ${category} outage.`,
          coordinates,
          address: address || 'Kalyanpur, Kanpur',
          isHazard
        })
      });

      const data = await res.json();
      if (res.ok) {
        setComplaintId(data.complaint.complaintId);
        setStep(6); // Success screen
      } else {
        setError(data.error || 'Failed to submit complaint. Make sure backend is running.');
      }
    } catch (err: any) {
      setError(`Failed to connect to server: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCategory('');
    setDescription('');
    setIsHazard(false);
    setAddress('');
    setOtp('');
    setError('');
    setComplaintId('');
    setStep(1);
  };

  return (
    <div className="max-w-md mx-auto p-4 pt-10">
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel rounded-3xl p-6 relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-yellow-400 to-cyan-500 shadow-[0_0_15px_rgba(234,179,8,0.8)]" />
        
        <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-glow-yellow">
          <ShieldAlert className="text-yellow-400" /> Report Outage
        </h2>

        {/* Wizard Progress */}
        <div className="flex gap-2 mb-8">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className={`h-2 flex-1 rounded-full ${step >= i ? 'bg-yellow-400 shadow-[0_0_10px_rgba(234,179,8,0.6)]' : 'bg-slate-800'}`} />
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white">What is the problem?</h3>
            {['Complete Power Outage', 'Voltage Fluctuation', 'Sparking Equipment'].map(issue => (
              <button 
                key={issue}
                onClick={() => handleCategorySelect(issue)}
                className="w-full text-left p-4 rounded-xl glass-card transition-all hover:border-yellow-500/50 hover:bg-slate-800/40 text-slate-200"
              >
                {issue}
              </button>
            ))}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white">Describe the problem</h3>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide details about the issue (e.g. transformer sparks, cut wires, duration of outage...)"
              className="w-full bg-slate-900/50 border border-slate-700 focus:border-yellow-500 rounded-xl p-4 text-slate-100 outline-none h-28"
            />
            
            <label className="flex items-center gap-3 p-3 bg-red-950/20 border border-red-500/20 rounded-xl cursor-pointer">
              <input
                type="checkbox"
                checked={isHazard}
                onChange={(e) => setIsHazard(e.target.checked)}
                className="w-5 h-5 rounded border-slate-700 text-yellow-500 focus:ring-yellow-550"
              />
              <div>
                <p className="text-sm font-bold text-red-400">Is this a hazard?</p>
                <p className="text-xs text-slate-400">Select if there are sparking wires or other safety risks.</p>
              </div>
            </label>

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl border border-slate-700">Back</button>
              <button onClick={() => setStep(3)} className="btn-electric flex-1 justify-center">Next</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white">Where is the problem?</h3>
            <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
              <div className="h-40 bg-slate-800 rounded-lg flex items-center justify-center mb-4 relative overflow-hidden">
                <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]" />
                <MapPin className="text-red-400 w-8 h-8 relative z-10 animate-bounce" />
              </div>
              
              <input 
                type="text" 
                placeholder="Enter nearby Landmark/Address" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-slate-900/50 border border-slate-700 focus:border-yellow-500 rounded-xl p-3 text-slate-100 outline-none mb-4"
              />

              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl border border-slate-700">Back</button>
                <button onClick={() => setStep(4)} className="btn-electric flex-1 justify-center">
                  Confirm Location
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4 text-center">
             <h3 className="text-lg font-medium text-white">Add Evidence</h3>
             <div className="p-8 border-2 border-dashed border-slate-700 rounded-xl bg-slate-800/30">
               <Camera className="w-12 h-12 text-slate-500 mx-auto mb-4" />
               <p className="text-sm text-slate-400 mb-4">Upload a photo from a SAFE distance.</p>
               <button onClick={() => setStep(5)} className="px-6 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm text-white">Select Image (Skip)</button>
             </div>
             <button onClick={() => setStep(3)} className="text-slate-400 hover:text-slate-300 text-sm">Back to location</button>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white">Verify Identity</h3>
            <p className="text-sm text-slate-400">Demo OTP: <strong className="text-yellow-400">123456</strong></p>
            <input 
              type="text" 
              placeholder="Enter OTP" 
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              className="w-full bg-slate-900/50 border border-slate-700 focus:border-yellow-500 rounded-xl p-4 text-center text-xl tracking-widest outline-none shadow-inner text-slate-100" 
            />

            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-950/20 border border-red-500/20 text-red-400 rounded-xl text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => setStep(4)} className="px-6 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl border border-slate-700">Back</button>
              <button 
                onClick={submitComplaint} 
                disabled={loading}
                className="btn-electric flex-1 justify-center flex items-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>Submitting <Loader2 className="w-4 h-4 animate-spin" /></>
                ) : 'Submit Complaint'}
              </button>
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="text-center py-8">
            <CheckCircle className="w-20 h-20 text-green-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
            <h3 className="text-2xl font-bold mb-2 text-white">Complaint Submitted</h3>
            <p className="text-slate-400 mb-2">Thank you! Your report has been successfully recorded.</p>
            <p className="text-yellow-400 font-mono font-bold text-lg mb-6">ID: {complaintId}</p>
            <button onClick={resetForm} className="text-yellow-400 hover:text-yellow-300 text-glow-yellow">File Another Complaint</button>
          </div>
        )}

      </motion.div>
    </div>
  );
};

export default CitizenPortal;
