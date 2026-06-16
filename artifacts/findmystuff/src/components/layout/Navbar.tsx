import { Search, PlusCircle, LayoutDashboard, Zap } from "lucide-react";
import { Link, useLocation } from "wouter";

export function Navbar() {
  const [location] = useLocation();

  const links = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/browse", label: "Browse", icon: Search },
    { href: "/matches", label: "Matches", icon: Zap },
    { href: "/report", label: "Report Item", icon: PlusCircle },
  ];

  return (
    <nav className="glass-nav sticky top-0 z-50 w-full px-6 py-4 flex items-center justify-between">
      <Link href="/" className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center glow-btn-primary">
          <Search className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight text-white">FindMyStuff</span>
      </Link>
      
      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-2 bg-white/5 rounded-full p-1 border border-white/10">
          {links.map((link) => {
            const isActive = location === link.href;
            const Icon = link.icon;
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-2 px-4 py-2 rounded-full transition-all duration-300 ${
                  isActive ? "nav-active text-white" : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-sm font-medium">{link.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-3 pl-4 border-l border-white/10">
          <div className="flex flex-col items-end hidden sm:flex">
            <span className="text-sm font-medium text-white">Arjun K.</span>
            <span className="text-xs text-slate-400">Admin</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-white font-bold border border-white/20">
            AK
          </div>
        </div>
      </div>
    </nav>
  );
}