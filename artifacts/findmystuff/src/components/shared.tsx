import { motion } from "framer-motion";
import { ItemStatus } from "@workspace/api-client-react";

export function PageTransition({ children, className = "" }: { children: React.ReactNode, className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StatusBadge({ status }: { status: ItemStatus | 'active' | 'claimed' | 'dismissed' }) {
  const map: Record<string, { label: string, className: string }> = {
    found: { label: "Found", className: "status-badge-found" },
    lost: { label: "Lost", className: "status-badge-lost" },
    matched: { label: "Matched", className: "status-badge-matched" },
    pending: { label: "Pending", className: "status-badge-pending" },
    active: { label: "Active Match", className: "status-badge-pending" },
    claimed: { label: "Claimed", className: "status-badge-found" },
    dismissed: { label: "Dismissed", className: "status-badge-lost" },
  };

  const config = map[status] || { label: status, className: "bg-slate-800 text-slate-300 border border-slate-700" };

  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider ${config.className}`}>
      {config.label}
    </span>
  );
}

export function AiSpinner() {
  return (
    <div className="flex items-center gap-1.5">
      <motion.div className="w-2 h-2 rounded-full bg-blue-400" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
      <motion.div className="w-2 h-2 rounded-full bg-blue-400" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
      <motion.div className="w-2 h-2 rounded-full bg-blue-400" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} />
    </div>
  );
}
