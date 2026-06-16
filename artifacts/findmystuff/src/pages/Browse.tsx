import { useState } from "react";
import { useListItems, getListItemsQueryKey, ListItemsStatus } from "@workspace/api-client-react";
import { Search, Filter } from "lucide-react";
import { PageTransition, StatusBadge } from "../components/shared";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function Browse() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<ListItemsStatus | "all">("all");

  const { data: items, isLoading } = useListItems(
    { 
      search: search || undefined, 
      status: statusFilter !== "all" ? statusFilter : undefined 
    },
    { query: { queryKey: getListItemsQueryKey({ search: search || undefined, status: statusFilter !== "all" ? statusFilter : undefined }) } }
  );

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Registry</h1>
          <p className="text-slate-400">Search through all reported lost and found items.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative glass-panel rounded-lg flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              placeholder="Search items..." 
              className="pl-9 bg-transparent border-0 focus-visible:ring-1 focus-visible:ring-blue-500 h-10 text-white placeholder:text-slate-500"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 p-1 glass-panel rounded-lg overflow-x-auto">
            {["all", "lost", "found", "matched", "pending"].map(f => (
              <button
                key={f}
                onClick={() => setStatusFilter(f as any)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize whitespace-nowrap transition-all ${
                  statusFilter === f 
                    ? "bg-blue-600 text-white shadow-[0_0_10px_rgba(59,130,246,0.3)]" 
                    : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {isLoading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="glass-panel rounded-2xl p-6 h-48 flex flex-col justify-between">
              <div className="space-y-3">
                <Skeleton className="w-10 h-10 rounded-xl bg-slate-800" />
                <Skeleton className="h-5 w-2/3 bg-slate-800" />
                <Skeleton className="h-4 w-full bg-slate-800" />
              </div>
              <Skeleton className="h-6 w-20 bg-slate-800 rounded-full mt-4" />
            </div>
          ))
        ) : items?.length === 0 ? (
          <div className="col-span-full py-20 text-center glass-panel rounded-3xl">
            <Filter className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No items found</h3>
            <p className="text-slate-400 max-w-md mx-auto">
              We couldn't find any items matching your current filters. Try adjusting your search or report a new item.
            </p>
          </div>
        ) : items?.map(item => (
          <div key={item.id} className="glass-panel rounded-2xl p-6 floating-card flex flex-col justify-between group">
            <div>
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-slate-800/50 flex items-center justify-center text-2xl border border-white/5 group-hover:border-blue-500/30 transition-colors">
                  {item.emoji}
                </div>
                <StatusBadge status={item.status} />
              </div>
              <h3 className="font-semibold text-white text-lg mb-1">{item.name}</h3>
              <p className="text-slate-400 text-sm line-clamp-2">{item.description}</p>
            </div>
            
            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
              <span className="text-xs text-slate-500">{item.location}</span>
              <span className="text-xs text-slate-500">{new Date(item.reportedAt).toLocaleDateString()}</span>
            </div>
          </div>
        ))}
      </div>
    </PageTransition>
  );
}