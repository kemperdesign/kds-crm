import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogIn, ShieldCheck, Zap } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const { login } = useAuth();
  const [error, setError] = React.useState<string | null>(null);

  const handleLogin = async () => {
    setError(null);
    try {
      await login();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] flex flex-col items-center justify-center p-6 text-[#141414]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white border border-[#141414] p-12 shadow-[8px_8px_0px_0px_#141414]"
      >
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-[#141414] p-2">
            <Zap className="w-6 h-6 text-[#E4E3E0]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight uppercase">KDS AI-2-CRM</h1>
        </div>

        <h2 className="text-4xl font-serif italic mb-6 leading-tight">
          Secure Information <br /> Architecture.
        </h2>

        <p className="text-sm font-mono opacity-60 mb-10 leading-relaxed">
          Proprietary CRM system for AI consulting operations. 
          Encrypted entry required for terminal access.
        </p>

        <button
          onClick={handleLogin}
          className="w-full bg-[#141414] text-[#E4E3E0] py-4 px-6 flex items-center justify-center gap-3 hover:opacity-90 transition-all group"
        >
          <LogIn className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          <span className="font-mono text-sm tracking-widest uppercase">Sign In with Google</span>
        </button>

        {error && (
          <p className="mt-4 text-xs font-mono text-red-600 break-all">{error}</p>
        )}

        <div className="mt-12 pt-8 border-t border-[#141414]/10 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 opacity-40" />
          <span className="text-[10px] font-mono uppercase tracking-widest opacity-40">
            Validated Secure Access Protocol
          </span>
        </div>
      </motion.div>
      
      <div className="mt-12 text-[10px] font-mono uppercase tracking-[0.3em] opacity-30">
        KDS AI Consulting © 2026 / SYS_R5
      </div>
    </div>
  );
}
