'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail, AlertTriangle, ArrowRight, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiFetch } from '@/lib/api';

export default function Login() {
  const [email, setEmail] = useState('admin@node-x.my.id');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLockScreen, setIsLockScreen] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setShake(false);

    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (data && data.success) {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please check credentials.');
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#030712] flex flex-col justify-center items-center px-4 overflow-hidden select-none">
      {/* Dynamic Background Glows */}
      <div className="absolute top-[-15%] left-[-15%] w-[60vw] h-[60vw] rounded-full bg-blue-600/10 blur-[130px] pointer-events-none animate-pulse-slow"></div>
      <div className="absolute bottom-[-15%] right-[-15%] w-[60vw] h-[60vw] rounded-full bg-indigo-600/10 blur-[130px] pointer-events-none animate-pulse-slow"></div>

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ 
          opacity: 1, 
          y: 0, 
          scale: 1,
          x: shake ? [-6, 6, -6, 6, -3, 3, 0] : 0
        }}
        transition={{ 
          duration: shake ? 0.4 : 0.6,
          ease: "easeOut"
        }}
        className="relative z-10 w-full max-w-[420px] glass-premium p-8 rounded-[2rem] shadow-2xl flex flex-col gap-6 border border-white/5 hover:border-blue-500/20 transition-colors duration-500 group"
      >
        {/* Border glow decoration */}
        <div className="absolute inset-0 rounded-[2rem] border border-blue-500/10 pointer-events-none group-hover:border-blue-500/20 transition-colors duration-500"></div>

        {/* Lock Screen Header */}
        <div className="flex flex-col items-center text-center gap-3">
          {/* Glowing Lock Icon */}
          <div className="relative w-16 h-16 rounded-2xl bg-blue-500/5 border border-blue-500/10 flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.05)] group-hover:shadow-[0_0_25px_rgba(59,130,246,0.15)] group-hover:border-blue-500/30 transition-all duration-500">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-blue-600/10 to-indigo-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <Lock className="w-7 h-7 text-blue-400 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)] animate-pulse" />
          </div>
          
          <h2 className="text-2xl font-bold tracking-tight text-white mt-2 font-sans">
            Console Unlock
          </h2>
          <p className="text-gray-400 text-xs tracking-wide">
            Enter administrator password to access the panel
          </p>
        </div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0, y: -10 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: -10 }}
              className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs p-3.5 rounded-2xl overflow-hidden"
            >
              <AlertTriangle className="w-4 h-4 flex-shrink-0 text-red-400" />
              <span className="font-medium">{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          {/* Identity Switcher (Lock Screen Pill) */}
          <AnimatePresence mode="wait">
            {isLockScreen ? (
              <motion.div
                key="lock-screen-user"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex items-center justify-between bg-white/5 hover:bg-white/10 border border-white/5 rounded-2xl p-3 pl-4 transition-all duration-300"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
                    <ShieldAlert className="w-4 h-4 text-blue-400" />
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">Security Access</span>
                    <span className="text-xs font-medium text-white/90 truncate max-w-[180px]">{email}</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsLockScreen(false)}
                  className="text-[10px] font-semibold text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 px-2.5 py-1.5 rounded-lg border border-blue-500/20 transition-all cursor-pointer"
                >
                  Change
                </button>
              </motion.div>
            ) : (
              <motion.div
                key="full-login-fields"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Security Email
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsLockScreen(true)}
                    className="text-[10px] font-bold text-blue-400 hover:underline cursor-pointer"
                  >
                    Use Lock Screen
                  </button>
                </div>
                <div className="relative group/input">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 group-focus-within/input:text-blue-400 transition-colors duration-300">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@node-x.my.id"
                    className="w-full bg-gray-900/50 border border-white/5 rounded-2xl py-3 pl-11 pr-4 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all duration-300"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Password Input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
              Passcode Key
            </label>
            <div className="relative group/input">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500 group-focus-within/input:text-blue-400 transition-colors duration-300">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-gray-900/50 border border-white/5 rounded-2xl py-3 pl-11 pr-11 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all duration-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-500 hover:text-white transition-colors duration-300 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Unlock Button */}
          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full py-3.5 px-4 rounded-2xl bg-blue-600 hover:bg-blue-500 disabled:bg-blue-600/50 disabled:cursor-not-allowed text-white font-semibold text-sm shadow-lg shadow-blue-500/20 hover:shadow-blue-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{loading ? 'Decrypting Access...' : 'Unlock Console'}</span>
            {!loading && <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />}
          </button>
        </form>

        {/* Register Navigation */}
        <div className="text-center text-xs text-gray-500">
          Need registration?{' '}
          <button 
            type="button"
            onClick={() => router.push('/register')} 
            className="text-blue-400 hover:text-blue-300 hover:underline font-semibold transition-colors cursor-pointer"
          >
            Register Console
          </button>
        </div>
      </motion.div>

      {/* Copyright */}
      <div className="absolute bottom-6 text-[10px] text-gray-600 font-semibold tracking-wider uppercase">
        Credit by tiaarah
      </div>
    </div>
  );
}
