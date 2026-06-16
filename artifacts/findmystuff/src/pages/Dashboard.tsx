import { useGetDashboardStats, useGetRecentActivity, useListItems, getGetDashboardStatsQueryKey, getGetRecentActivityQueryKey, getListItemsQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { ArrowRight, PackageSearch, PackageCheck, Zap, Clock, Activity, Search } from "lucide-react";
import { PageTransition, StatusBadge } from "../components/shared";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats({
    query: { queryKey: getGetDashboardStatsQueryKey() }
  });
  
  const { data: activity, isLoading: activityLoading } = useGetRecentActivity({ limit: 5 }, {
    query: { queryKey: getGetRecentActivityQueryKey({ limit: 5 }) }
  });
  
  const { data: items, isLoading: itemsLoading } = useListItems({ status: "found" }, {
    query: { queryKey: getListItemsQueryKey({ status: "found" }) }
  });

  return (
    <PageTransition className="space-y-8 pb-12">
      <section className="glass-panel rounded-3xl p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-blue-500/10 blur-[100px] rounded-full pointer-events-none" />
        
        <div className="relative z-10 max-w-2xl">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4">
            <span className="text-white">Find what's lost. </span>
            <br className="hidden md:block" />
            <span className="text-gradient-hero">Intelligently.</span>
          </h1>
          <p className="text-lg text-slate-400 mb-8 max-w-xl">
            Upload photos of lost or found items. Our AI matches them instantly using image recognition and smart tagging.
          </p>
          
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/report" className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-full flex items-center gap-2 glow-btn-primary">
              <PackageSearch className="w-5 h-5" />
              Report an Item
            </Link>
            <Link href="/browse" className="bg-white/10 hover:bg-white/15 text-white border border-white/10 font-semibold px-6 py-3 rounded-full flex items-center gap-2 transition-colors">
              <Search className="w-5 h-5" />
              Browse Registry
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Items", value: stats?.totalItems, icon: PackageSearch, color: "text-blue-400" },
          { label: "Items Reunited", value: stats?.itemsReunited, icon: PackageCheck, color: "text-emerald-400" },
          { label: "Active AI Matches", value: stats?.activeMatches, icon: Zap, color: "text-cyan-400" },
          { label: "Avg Resolution (Days)", value: stats?.avgResolutionDays, icon: Clock, color: "text-purple-400" },
        ].map((stat, i) => (
          <div key={i} className="glass-panel rounded-2xl p-6 floating-card">
            <div className="flex items-start justify-between mb-4">
              <div className={`p-3 rounded-xl bg-white/5 ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
            </div>
            <p className="text-slate-400 text-sm font-medium">{stat.label}</p>
            <h3 className="text-3xl font-bold text-white mt-1">
              {statsLoading ? <Skeleton className="h-9 w-20 bg-slate-800" /> : stat.value}
            </h3>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <PackageCheck className="w-6 h-6 text-blue-400" />
              Recently Found
            </h2>
            <Link href="/browse" className="text-sm font-medium text-blue-400 hover:text-blue-300 flex items-center gap-1">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {itemsLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="glass-panel rounded-2xl p-6 h-32 flex flex-col justify-between">
                  <Skeleton className="h-6 w-3/4 bg-slate-800" />
                  <Skeleton className="h-4 w-1/2 bg-slate-800" />
                </div>
              ))
            ) : items?.slice(0, 4).map(item => (
              <div key={item.id} className="glass-panel rounded-2xl p-6 floating-card flex flex-col justify-between group cursor-pointer">
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-3xl" aria-hidden="true">{item.emoji}</span>
                    <StatusBadge status={item.status} />
                  </div>
                  <h3 className="font-semibold text-white text-lg group-hover:text-blue-400 transition-colors">{item.name}</h3>
                  <p className="text-slate-400 text-sm line-clamp-1 mt-1">{item.description}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {item.aiTags?.slice(0, 2).map((tag, i) => (
                    <span key={i} className="px-2 py-1 rounded bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Activity className="w-6 h-6 text-purple-400" />
            Live Activity
          </h2>
          
          <div className="glass-panel rounded-2xl p-6 space-y-6">
            {activityLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex gap-4">
                  <Skeleton className="w-2 h-2 rounded-full mt-2 bg-slate-800" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-full bg-slate-800" />
                    <Skeleton className="h-3 w-20 bg-slate-800" />
                  </div>
                </div>
              ))
            ) : activity?.length === 0 ? (
              <p className="text-slate-400 text-center py-4">No recent activity</p>
            ) : activity?.map((item, i) => (
              <div key={item.id} className="flex gap-4 relative">
                {i !== activity.length - 1 && (
                  <div className="absolute top-6 bottom-0 left-[3px] w-px bg-slate-800 -mb-6" />
                )}
                <div className={`w-2 h-2 rounded-full mt-2 shrink-0 z-10 ${
                  item.type === 'matched' ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]' :
                  item.type === 'found' ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]' :
                  item.type === 'scanning' ? 'bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.6)]' :
                  'bg-slate-500'
                }`} />
                <div>
                  <p className="text-sm text-slate-200">
                    {item.text}
                    {item.itemName && <span className="font-semibold text-white ml-1">{item.itemName}</span>}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{item.timeAgo}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageTransition>
  );
}