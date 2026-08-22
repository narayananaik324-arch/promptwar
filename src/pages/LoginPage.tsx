import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Bot, Mail, Lock, Sparkles, ArrowRight, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DEMO_USERS } from '../lib/mockData';

export const LoginPage: React.FC = () => {
  const { loginWithEmail, loginWithGoogle, switchDemoUser } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setError(null);
    try {
      await loginWithEmail(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (userId: string) => {
    switchDemoUser(userId);
    navigate('/dashboard');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-campus-500/20 text-campus-400 border border-campus-500/30 flex items-center justify-center mx-auto">
          <Bot className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-100 font-display">
          Sign In to Smart Campus
        </h1>
        <p className="text-xs text-slate-400">
          AI-Powered Lost & Found System for College Students
        </p>
      </div>

      {/* Quick 1-Click Demo Personas */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Quick 1-Click Demo Personas:</span>
        </div>

        <div className="space-y-1.5">
          {DEMO_USERS.map((user) => (
            <button
              key={user.userId}
              type="button"
              onClick={() => handleQuickDemo(user.userId)}
              className="w-full p-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 text-left border border-slate-800 hover:border-campus-500/50 flex items-center justify-between text-xs transition"
            >
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-slate-800 text-campus-400 font-bold flex items-center justify-center text-[10px]">
                  {user.name.charAt(0)}
                </div>
                <div>
                  <span className="font-semibold text-slate-200 block">{user.name}</span>
                  <span className="text-[10px] text-slate-500">{user.email}</span>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                user.role === 'ADMIN' ? 'bg-amber-500/20 text-amber-300' : 'bg-campus-500/20 text-campus-300'
              }`}>
                {user.role}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        {error && (
          <div className="p-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Campus Email</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@campus.edu"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:border-campus-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:border-campus-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 rounded-xl bg-campus-600 hover:bg-campus-500 text-white font-bold text-xs shadow-md transition"
        >
          {loading ? 'Signing In...' : 'Sign In with Email'}
        </button>

        <div className="text-center pt-2">
          <p className="text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-campus-400 hover:underline font-semibold">
              Create one
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
};
