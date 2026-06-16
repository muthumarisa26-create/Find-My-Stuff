import { useListMatches, getListMatchesQueryKey, useClaimMatch } from "@workspace/api-client-react";
import { Zap, AlertCircle, CheckCircle2, ChevronRight } from "lucide-react";
import { PageTransition, StatusBadge, AiSpinner } from "../components/shared";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";

export default function Matches() {
  const { data: matches, isLoading } = useListMatches({
    query: { queryKey: getListMatchesQueryKey() }
  });
  const claimMatch = useClaimMatch();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleClaim = (id: number) => {
    claimMatch.mutate(
      { id },
      {
        onSuccess: () => {
          toast({ title: "Match Claimed", description: "You have successfully claimed this item." });
          queryClient.invalidateQueries({ queryKey: getListMatchesQueryKey() });
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to claim match.", variant: "destructive" });
        }
      }
    );
  };

  return (
    <PageTransition className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Zap className="w-8 h-8 text-cyan-400" />
          AI Match Results
        </h1>
        <p className="text-slate-400">Our system is constantly scanning reports to find your lost items.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Context & Stats */}
        <div className="space-y-6">
          <div className="glass-panel rounded-2xl p-6 border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.1)]">
            <h3 className="text-sm font-semibold text-blue-400 uppercase tracking-wider mb-4">Active Search</h3>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 rounded-xl bg-slate-800 flex items-center justify-center text-3xl">💻</div>
              <div>
                <h4 className="text-white font-bold text-lg">MacBook Pro</h4>
                <p className="text-slate-400 text-sm">Lost 2 days ago</p>
              </div>
            </div>
            <div className="pt-4 border-t border-white/5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-400">Status</span>
                <span className="text-amber-400 flex items-center gap-2">Scanning <AiSpinner /></span>
              </div>
            </div>
          </div>

          <div className="ai-panel rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-purple-400" />
              Match Summary
            </h3>
            <div className="space-y-4">
              <div className="bg-slate-900/50 rounded-lg p-3 flex justify-between items-center">
                <span className="text-sm text-slate-400">Potential Matches</span>
                <span className="text-white font-bold text-lg">{matches?.length || 0}</span>
              </div>
              <div className="bg-slate-900/50 rounded-lg p-3 flex justify-between items-center">
                <span className="text-sm text-slate-400">Highest Confidence</span>
                <span className="text-emerald-400 font-bold text-lg">
                  {matches?.length ? Math.round(Math.max(...matches.map(m => m.confidence)) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Ranked Matches */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-xl font-bold text-white mb-4">Ranked Candidates</h2>
          
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass-panel rounded-2xl p-6">
                <Skeleton className="h-6 w-1/3 bg-slate-800 mb-4" />
                <Skeleton className="h-2 w-full bg-slate-800 rounded-full" />
              </div>
            ))
          ) : matches?.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center">
              <Zap className="w-12 h-12 text-slate-600 mx-auto mb-4" />
              <h3 className="text-white font-semibold text-lg mb-2">No matches yet</h3>
              <p className="text-slate-400">We'll keep scanning new items as they are reported.</p>
            </div>
          ) : matches?.sort((a,b) => b.confidence - a.confidence).map((match, idx) => (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              key={match.id} 
              className="glass-panel rounded-2xl p-6 floating-card border border-white/5 relative overflow-hidden group"
            >
              {idx === 0 && (
                <div className="absolute top-0 right-0 px-3 py-1 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-xs font-bold rounded-bl-lg">
                  Best Match
                </div>
              )}
              
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">
                      {match.foundItem.name}
                    </h3>
                    <StatusBadge status={match.status} />
                  </div>
                  <p className="text-slate-400 text-sm mb-4">{match.foundItem.description}</p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {match.matchFeatures.map((feature, i) => (
                      <span key={i} className="px-2 py-1 rounded bg-white/5 text-slate-300 text-xs flex items-center gap-1 border border-white/10">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {feature}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="sm:w-48 shrink-0 flex flex-col justify-between border-t sm:border-t-0 sm:border-l border-white/10 pt-4 sm:pt-0 sm:pl-6">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-400">Confidence</span>
                      <span className="text-white font-bold">{Math.round(match.confidence * 100)}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${match.confidence * 100}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-blue-500 to-cyan-400" 
                      />
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => handleClaim(match.id)}
                    disabled={match.status === 'claimed' || claimMatch.isPending}
                    className="mt-4 w-full bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white font-semibold py-2 rounded-lg flex items-center justify-center gap-2 transition-all border border-white/10"
                  >
                    {match.status === 'claimed' ? 'Claimed' : 'Claim Item'}
                    {match.status !== 'claimed' && <ChevronRight className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}