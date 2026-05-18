import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { Mail, Users } from 'lucide-react';

const PROFIT_DATA = [
  { month: 'JAN', profit: 45000, revenue: 80000 },
  { month: 'FEB', profit: 52000, revenue: 95000 },
  { month: 'MAR', profit: 48000, revenue: 110000 },
  { month: 'APR', profit: 61000, revenue: 125000 },
];

const LEAD_SOURCE_DATA = [
  { name: 'Direct Inquiry', value: 400 },
  { name: 'Referral', value: 300 },
  { name: 'Cold Reach', value: 200 },
  { name: 'LinkedIn', value: 100 },
];

const COLORS = ['#6366f1', '#4338ca', '#312e81', '#1e1b4b'];

export default function Reports() {
  return (
    <div className="space-y-12">
      <header>
        <h2 className="text-xs font-bold tracking-[0.2em] uppercase text-white/40 mb-2">Strategic Intelligence</h2>
        <h1 className="text-4xl font-light text-white tracking-tight">Venture Analytics</h1>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Profitability Chart */}
        <div className="bg-[#111114] border border-white/5 p-10 rounded-lg shadow-2xl">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/30 mb-10 text-center">Revenue/Profit Yield Vector</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={PROFIT_DATA}>
                <defs>
                  <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff" opacity={0.03} vertical={false} />
                <XAxis dataKey="month" stroke="#ffffff" opacity={0.2} fontSize={10} tick={{ fill: '#ffffff', opacity: 0.4 }} axisLine={false} tickLine={false} />
                <YAxis stroke="#ffffff" opacity={0.2} fontSize={10} tick={{ fill: '#ffffff', opacity: 0.4 }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0A0A0C', 
                    border: '1px solid rgba(255,255,255,0.1)', 
                    borderRadius: '4px',
                    color: '#E0E0E0',
                    fontSize: '10px',
                    fontWeight: 'bold'
                  }} 
                />
                <Area type="monotone" dataKey="revenue" stackId="1" stroke="#ffffff" fill="#ffffff" fillOpacity={0.02} strokeOpacity={0.1} />
                <Area type="monotone" dataKey="profit" stackId="2" stroke="#6366f1" fillOpacity={1} fill="url(#colorProfit)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Lead Composition */}
        <div className="bg-[#111114] border border-white/5 p-10 rounded-lg shadow-2xl">
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-white/30 mb-10 text-center">Acquisition Topology</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={LEAD_SOURCE_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={8}
                  dataKey="value"
                  stroke="none"
                >
                  {LEAD_SOURCE_DATA.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0A0A0C', 
                    border: '1px solid rgba(255,255,255,0.1)', 
                    borderRadius: '4px',
                    fontSize: '10px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-6">
            {LEAD_SOURCE_DATA.map((source, i) => (
              <div key={source.name} className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.2)]" style={{ backgroundColor: COLORS[i] }}></div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-white/30">{source.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Narrative Report */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="md:col-span-2 bg-[#0A0A0C] border border-white/10 text-white p-12 rounded-lg relative overflow-hidden group shadow-2xl">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-transparent opacity-50"></div>
          <h3 className="text-2xl font-light mb-8 lg:mb-12 tracking-tight">Intelligence Forecast Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="space-y-4">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 border-b border-white/5 pb-2">Analysis_01</h4>
              <p className="text-xs text-white/50 leading-relaxed italic font-medium">
                AI transformation projects showing 22% increase in average ticket size.
              </p>
            </div>
            <div className="space-y-4">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 border-b border-white/5 pb-2">Analysis_02</h4>
              <p className="text-xs text-white/50 leading-relaxed italic font-medium">
                Client retention optimized via automated follow-up protocol.
              </p>
            </div>
            <div className="space-y-4">
              <h4 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/30 border-b border-white/5 pb-2">Analysis_03</h4>
              <p className="text-xs text-white/50 leading-relaxed italic font-medium">
                New lead conversion probability optimized to 0.68.
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-[#111114] border border-white/5 p-10 rounded-lg flex flex-col justify-between shadow-2xl">
          <div>
            <h3 className="text-xl font-bold text-white mb-4">Integrations</h3>
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/20 mb-8 leading-relaxed">
              Synchronize data assets with external marketing nodes for seamless flow.
            </p>
          </div>
          <div className="space-y-4">
            <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-sm font-bold text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-3 active:scale-95 shadow-lg shadow-indigo-900/20">
              <Mail className="w-4 h-4" />
              Mailchimp Sync
            </button>
            <button className="w-full bg-white/5 border border-white/10 text-white/40 hover:text-white py-4 rounded-sm font-bold text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-3 active:scale-95">
              <Users className="w-4 h-4" />
              Salesforce Export
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
