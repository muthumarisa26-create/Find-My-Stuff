import { useState } from "react";
import { useCreateItem } from "@workspace/api-client-react";
import { useLocation } from "wouter";
import { Camera, Upload, CheckCircle2, ChevronRight, Loader2 } from "lucide-react";
import { PageTransition, AiSpinner } from "../components/shared";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function Report() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    reportType: "lost" as "lost"|"found",
    name: "",
    category: "",
    location: "",
    description: "",
  });
  
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const createItem = useCreateItem({
    mutation: {
      onSuccess: () => {
        toast({ title: "Report submitted", description: "Your item has been logged in our system." });
        setLocation("/");
      },
      onError: () => {
        toast({ title: "Error", description: "Could not submit report.", variant: "destructive" });
      }
    }
  });

  const simulateAiScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setScanComplete(true);
    }, 2500);
  };

  const submit = () => {
    createItem.mutate({
      data: {
        ...formData,
        emoji: formData.category === "electronics" ? "💻" : formData.category === "keys" ? "🔑" : "📦"
      }
    });
  };

  return (
    <PageTransition className="max-w-2xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Report an Item</h1>
        <div className="flex items-center gap-2 text-sm">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium ${
                step === s ? "bg-blue-600 text-white glow-btn-primary" : 
                step > s ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : 
                "bg-slate-800 text-slate-500"
              }`}>
                {step > s ? <CheckCircle2 className="w-4 h-4" /> : s}
              </div>
              {s < 4 && <div className={`w-8 h-px ${step > s ? "bg-emerald-500/30" : "bg-slate-800"}`} />}
            </div>
          ))}
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-6 md:p-8">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div>
                <h2 className="text-xl font-semibold text-white mb-4">What are you reporting?</h2>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => setFormData({...formData, reportType: "lost"})}
                    className={`p-4 rounded-xl border text-center transition-all ${
                      formData.reportType === "lost" 
                        ? "border-blue-500 bg-blue-500/10 text-white shadow-[0_0_15px_rgba(59,130,246,0.2)]" 
                        : "border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    I lost something
                  </button>
                  <button 
                    onClick={() => setFormData({...formData, reportType: "found"})}
                    className={`p-4 rounded-xl border text-center transition-all ${
                      formData.reportType === "found" 
                        ? "border-emerald-500 bg-emerald-500/10 text-white shadow-[0_0_15px_rgba(16,185,129,0.2)]" 
                        : "border-slate-800 bg-slate-900/50 text-slate-400 hover:border-slate-700"
                    }`}
                  >
                    I found something
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Item Name</label>
                  <input 
                    type="text" 
                    className="w-full bg-slate-900/50 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    placeholder="e.g. Apple AirPods Pro"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Category</label>
                    <select 
                      className="w-full bg-slate-900/50 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      value={formData.category}
                      onChange={e => setFormData({...formData, category: e.target.value})}
                    >
                      <option value="">Select...</option>
                      <option value="electronics">Electronics</option>
                      <option value="keys">Keys</option>
                      <option value="wallet">Wallet</option>
                      <option value="clothing">Clothing</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-300 mb-1">Location</label>
                    <input 
                      type="text" 
                      className="w-full bg-slate-900/50 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                      placeholder="e.g. Library 2nd Floor"
                      value={formData.location}
                      onChange={e => setFormData({...formData, location: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                  <textarea 
                    className="w-full bg-slate-900/50 border border-slate-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 h-24 resize-none"
                    placeholder="Any distinguishing features?"
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                <button 
                  disabled={!formData.name || !formData.category || !formData.location}
                  onClick={() => setStep(2)}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:hover:bg-blue-600 text-white font-semibold px-6 py-2.5 rounded-full flex items-center gap-2 glow-btn-primary"
                >
                  Next Step <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6 text-center"
            >
              <h2 className="text-xl font-semibold text-white mb-2">Upload a Photo</h2>
              <p className="text-slate-400 text-sm mb-6">Our AI works best with clear, well-lit photos.</p>
              
              <div className="border-2 border-dashed border-slate-700 hover:border-blue-500/50 bg-slate-900/50 rounded-2xl p-12 transition-colors cursor-pointer group">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-blue-500/20 group-hover:text-blue-400 transition-colors">
                  <Camera className="w-8 h-8" />
                </div>
                <p className="text-white font-medium mb-1">Click to upload or drag & drop</p>
                <p className="text-slate-500 text-sm">JPG, PNG up to 10MB</p>
              </div>

              <div className="pt-4 flex justify-between">
                <button onClick={() => setStep(1)} className="text-slate-400 hover:text-white px-4 py-2 font-medium">Back</button>
                <button 
                  onClick={() => { setStep(3); simulateAiScan(); }}
                  className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-2.5 rounded-full flex items-center gap-2 glow-btn-primary"
                >
                  Analyze Image <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-8 text-center"
            >
              {!scanComplete ? (
                <div className="py-12 flex flex-col items-center justify-center space-y-6">
                  <div className="relative">
                    <div className="absolute inset-0 bg-blue-500 rounded-full blur-xl opacity-20 animate-pulse" />
                    <div className="w-20 h-20 bg-slate-900 rounded-full border border-blue-500/30 flex items-center justify-center relative z-10">
                      <Loader2 className="w-8 h-8 text-blue-400 animate-spin" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2 flex items-center justify-center gap-2">
                      Analyzing with AI <AiSpinner />
                    </h3>
                    <p className="text-slate-400">Extracting features and identifying item...</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="w-20 h-20 bg-emerald-500/10 rounded-full border border-emerald-500/30 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400" />
                  </div>
                  
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2">Analysis Complete</h3>
                    <p className="text-slate-400 mb-6">Our AI has extracted the following features.</p>
                  </div>

                  <div className="ai-panel rounded-xl p-6 text-left max-w-sm mx-auto">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center border-b border-white/5 pb-2">
                        <span className="text-slate-400 text-sm">Primary Category</span>
                        <span className="text-white font-medium capitalize">{formData.category || "Electronics"}</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-2">
                        <span className="text-slate-400 text-sm">Color</span>
                        <span className="text-white font-medium">White</span>
                      </div>
                      <div className="flex justify-between items-center pb-2">
                        <span className="text-slate-400 text-sm">Brand Detected</span>
                        <span className="text-white font-medium">Apple</span>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-white/5">
                      <p className="text-xs text-slate-500 mb-2">Generated Tags</p>
                      <div className="flex flex-wrap gap-2">
                        {["earbuds", "case", "wireless", "small"].map(t => (
                          <span key={t} className="px-2 py-1 rounded bg-blue-500/20 text-blue-300 text-xs border border-blue-500/30">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4">
                    <button 
                      onClick={() => setStep(4)}
                      className="bg-blue-600 hover:bg-blue-500 text-white font-semibold w-full py-3 rounded-full glow-btn-primary"
                    >
                      Confirm & Review
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-white mb-2">Ready to Submit</h2>
                <p className="text-slate-400">Review your report details before submitting.</p>
              </div>

              <div className="bg-slate-900/50 rounded-xl p-6 border border-slate-800 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs text-slate-500 mb-1">Type</span>
                    <span className="text-white font-medium capitalize">{formData.reportType} Item</span>
                  </div>
                  <div>
                    <span className="block text-xs text-slate-500 mb-1">Name</span>
                    <span className="text-white font-medium">{formData.name}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-slate-500 mb-1">Location</span>
                    <span className="text-white font-medium">{formData.location}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-slate-500 mb-1">Category</span>
                    <span className="text-white font-medium capitalize">{formData.category}</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-slate-800">
                  <span className="block text-xs text-slate-500 mb-1">Description</span>
                  <span className="text-white text-sm">{formData.description || "No description provided."}</span>
                </div>
              </div>

              <div className="pt-4 flex justify-between">
                <button onClick={() => setStep(3)} className="text-slate-400 hover:text-white px-4 py-2 font-medium">Back</button>
                <button 
                  onClick={submit}
                  disabled={createItem.isPending}
                  className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold px-8 py-3 rounded-full flex items-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all hover:scale-105 disabled:opacity-50"
                >
                  {createItem.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
                  Submit Report
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}