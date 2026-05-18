import React from 'react';
import { useCollection } from 'react-firebase-hooks/firestore';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'motion/react';
import { TrendingUp, Users, Target, DollarSign, ArrowUpRight } from 'lucide-react';
import { format } from 'date-fns';

export default function Dashboard() {
  const [leadsSnapshot] = useCollection(query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(5)));
  const [clientsSnapshot] = useCollection(collection(db, 'clients'));
  const [projectsSnapshot] = useCollection(collection(db, 'projects'));

  const stats = [
    { label: 'Total Pipeline', value: '$2.4M', change: '+12%', icon: Target },
    { label: 'Active Projects', value: projectsSnapshot?.size || 0, change: '+2', icon: Briefcase },
    { label: 'Total Clients', value: clientsSnapshot?.size || 0, change: '+5%', icon: Users },
    { label: 'Avg. Profit Margin', value: '42%', change: '+3%', icon: TrendingUp },
  ];

  function Briefcase(props: any) {
    return <DollarSign {...props} />;
  }

  return (
    <div className="space-y-10">
      <header className="flex justify-between items-center">
        <div>
          <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-white/40 mb-1">Operational Overview</h2>
          <h1 className="text-4xl font-light text-white tracking-tight">Monitor Station</h1>
        </div>
        <div className="bg-white/5 border border-white/10 px-6 py-3 rounded flex items-center gap-4">
           <div className="flex flex-col">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/40">Action Items</span>
              <span className="text-xs font-semibold text-indigo-400">12 PENDING_REVIEWS</span>
           </div>
        </div>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-[#111114] p-6 border border-white/5 rounded-lg shadow-xl"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="bg-indigo-600/10 p-2 rounded-sm border border-indigo-500/20">
                <stat.icon className="w-4 h-4 text-indigo-400" />
              </div>
              <span className="text-[10px] font-bold text-green-400 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">
                {stat.change}
              </span>
            </div>
            <p className="text-[10px] uppercase tracking-tighter text-white/40 mb-1">{stat.label}</p>
            <p className="text-2xl font-light text-white">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Leads */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-widest">Incoming Leads</h2>
            <button className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold hover:text-indigo-300 transition-colors">View All Pipeline</button>
          </div>
          
          <div className="bg-[#0A0A0C] border border-white/10 rounded-lg overflow-hidden flex flex-col">
            <div className="divide-y divide-white/5">
              {leadsSnapshot?.docs.map((doc) => {
                const lead = doc.data();
                return (
                  <div key={doc.id} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors group cursor-pointer">
                    <div className="flex items-center gap-6">
                      <div className="w-10 h-10 bg-indigo-900/30 border border-indigo-500/20 rounded flex items-center justify-center">
                        <span className="text-[10px] text-indigo-200 font-bold tracking-tighter">{lead.name.substring(0, 2).toUpperCase()}</span>
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-white">{lead.name}</p>
                        <p className="text-[10px] font-medium text-white/30 uppercase tracking-tight">{lead.company}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-sm font-semibold text-white/90">${lead.value?.toLocaleString()}</p>
                      <p className="text-[10px] text-white/20 uppercase tracking-tighter">Est. Valuation</p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-white/20 group-hover:text-indigo-400 group-hover:translate-x-1 group-hover:-translate-y-1 transition-all" />
                  </div>
                );
              })}
              {leadsSnapshot?.empty && (
                <div className="p-10 text-center text-[10px] text-white/20 uppercase tracking-widest italic">
                  No active telemetry detected
                </div>
              )}
            </div>
          </div>
        </div>

        {/* System Activity */}
        <div className="space-y-6">
          <h2 className="text-xs font-bold uppercase tracking-widest">System Activity</h2>
          <div className="bg-white/5 border border-white/10 p-8 rounded-lg space-y-6">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="space-y-2 pb-6 border-b border-white/5 last:border-0 last:pb-0">
                <div className="flex items-center gap-2 mb-1">
                   <div className="w-1 h-1 bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,1)]"></div>
                   <p className="text-[9px] font-bold text-white/30 uppercase tracking-widest font-mono">
                     {format(new Date(), 'HH:mm:ss')} // LOG_{i}
                   </p>
                </div>
                <p className="text-xs leading-relaxed text-white/60 font-medium">
                  Project profitability analysis completed for <span className="text-white font-bold italic">Worx1HR</span>.
                  Margin optimized to <span className="text-indigo-400 tracking-tight">42.8%</span>.
                </p>
              </div>
            ))}
            <div className="pt-4">
               <div className="p-4 border border-white/10 bg-black/40 rounded">
                  <p className="text-[9px] font-bold uppercase tracking-widest text-white/20 mb-1">Network Status</p>
                  <p className="text-[10px] font-bold text-green-500 flex items-center gap-2 uppercase tracking-wide">
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                    Operational
                  </p>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
