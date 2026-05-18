import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart3, 
  Users, 
  UserPlus, 
  Briefcase, 
  Settings, 
  LogOut, 
  Zap,
  Menu,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LayoutProps {
  children: React.ReactNode;
  activeScreen: string;
  setScreen: (screen: string) => void;
}

export default function Layout({ children, activeScreen, setScreen }: LayoutProps) {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Monitor', icon: BarChart3 },
    { id: 'leads', label: 'Leads', icon: UserPlus },
    { id: 'clients', label: 'Portfolio', icon: Users },
    { id: 'projects', label: 'Operations', icon: Briefcase },
    { id: 'reports', label: 'Intelligence', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#050505] flex text-[#E0E0E0]">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        className="bg-[#0A0A0C] border-r border-white/10 flex flex-col relative z-20"
      >
        <div className="p-8 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-8 h-8 bg-indigo-600 rounded-sm flex items-center justify-center font-bold text-white shrink-0">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            {isSidebarOpen && (
              <h1 className="text-xs font-semibold tracking-widest uppercase whitespace-nowrap">KDS AI-2-CRM</h1>
            )}
          </div>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1 hover:bg-white/5 transition-colors rounded text-white/50 hover:text-white"
          >
            {isSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        <nav className="flex-1 px-4 py-8 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-sm transition-all duration-200 ${
                activeScreen === item.id 
                  ? 'bg-white/10 text-white shadow-[0_0_15px_rgba(255,255,255,0.05)]' 
                  : 'hover:bg-white/5 text-white/50 hover:text-white'
              }`}
            >
              <item.icon className={`w-5 h-5 shrink-0 ${activeScreen === item.id ? 'text-indigo-400' : ''}`} />
              {isSidebarOpen && (
                <span className="text-sm font-medium tracking-tight">{item.label}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5 bg-black/20">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-indigo-900 border border-indigo-500/30 flex items-center justify-center shrink-0">
              <span className="text-[10px] text-indigo-200 font-bold">
                {user?.email?.substring(0, 2).toUpperCase()}
              </span>
            </div>
            {isSidebarOpen && (
              <div className="overflow-hidden">
                <p className="text-[10px] font-medium text-white">Admin Mode</p>
                <p className="text-[10px] text-white/40 tracking-tight truncate uppercase">Secure Session Active</p>
              </div>
            )}
          </div>
          <button
            onClick={logout}
            className="w-full flex items-center gap-4 px-2 py-2 text-white/30 hover:text-red-400 transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {isSidebarOpen && <span className="text-[10px] font-bold uppercase tracking-widest">Terminate Session</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <header className="h-16 border-b border-white/10 flex items-center justify-between px-8 bg-[#050505]">
          <div className="flex items-center gap-4 bg-white/5 px-3 py-1.5 rounded border border-white/10">
             <div className="h-1.5 w-1.5 bg-green-500 rounded-full shadow-[0_0_8px_#22c55e]"></div>
             <span className="text-[10px] font-medium text-white/40 uppercase tracking-widest">System Status: Optimal</span>
          </div>
          
          <div className="flex items-center gap-8">
            <div className="text-right">
              <p className="text-[10px] text-white/40 uppercase tracking-widest">Local Intel</p>
              <p className="text-[11px] font-medium text-indigo-400">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} UTC</p>
            </div>
            <div className="h-8 w-[1px] bg-white/10"></div>
            <button className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded shadow-lg shadow-indigo-900/20 transition-all active:scale-95">
              + Analysis Export
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 lg:p-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeScreen}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
