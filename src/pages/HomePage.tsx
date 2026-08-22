import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Sparkles,
  Bot,
  ShieldCheck,
  Bell,
  ArrowRight,
  MapPin,
  CheckCircle2,
  Cpu,
  Layers,
  Zap,
  TrendingUp,
  FileText,
  Users
} from 'lucide-react';
import { useReports } from '../context/ReportContext';
import { ReportCard } from '../components/common/ReportCard';

export const HomePage: React.FC = () => {
  const { reports, matches, claims } = useReports();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const activeReports = reports.filter(r => r.status === 'ACTIVE' || r.status === 'MATCH_FOUND');
  const resolvedCount = reports.filter(r => r.status === 'RESOLVED' || r.status === 'RETURNED').length + 18; // base + seed
  const strongMatchesCount = matches.filter(m => m.score >= 80).length;
  const recentReports = reports.slice(0, 6);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/reports?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/reports');
    }
  };

  return (
    <div className="space-y-20 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 overflow-hidden">
        {/* Background glow orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-gradient-to-tr from-campus-600/20 via-indigo-600/15 to-emerald-600/10 blur-[120px] pointer-events-none -z-10" />

        <div className="max-w-5xl mx-auto px-4 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-campus-500/10 border border-campus-500/30 text-campus-300 text-xs font-semibold backdrop-blur-md shadow-inner">
            <Sparkles className="w-4 h-4 text-campus-400 animate-spin-slow" />
            <span>Next-Gen Campus Lost & Found Intelligence</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-100 font-display leading-[1.1]">
            Lost Something on <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-campus-400 via-sky-300 to-indigo-400 bg-clip-text text-transparent">
              Campus?
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-300 font-normal leading-relaxed">
            When someone reports finding an item, our <strong className="text-campus-300 font-semibold">multimodal AI automatically analyzes</strong> photos and details, matches against active lost reports, and <strong className="text-emerald-300 font-semibold">instantly notifies the owner</strong>.
          </p>

          {/* Quick NLP Search Bar */}
          <form onSubmit={handleSearchSubmit} className="max-w-2xl mx-auto pt-2">
            <div className="relative flex items-center shadow-2xl rounded-2xl overflow-hidden border border-slate-700 bg-slate-900/90 backdrop-blur-xl focus-within:border-campus-500 focus-within:ring-2 focus-within:ring-campus-500/30 transition">
              <Search className="w-5 h-5 text-slate-400 ml-4 flex-shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder='Try: "Black Nike backpack lost in library yesterday"'
                className="w-full py-4 pl-3 pr-28 bg-transparent text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-2 px-4 py-2 rounded-xl bg-campus-600 hover:bg-campus-500 text-white font-semibold text-xs transition shadow-md flex items-center gap-1"
              >
                <span>Search</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          {/* Hero Action Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto pt-4">
            <Link
              to="/report/lost"
              className="group p-6 rounded-2xl bg-gradient-to-br from-rose-950/40 via-slate-900/80 to-slate-900 border border-rose-500/30 hover:border-rose-400 shadow-xl hover:shadow-rose-500/10 transition-all text-left flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <span className="text-base font-bold text-slate-100 group-hover:text-rose-300 transition-colors block">
                  I Lost Something
                </span>
                <span className="text-xs text-slate-400 mt-1 block leading-relaxed">
                  Post details & photo. AI will monitor new found items 24/7 and alert you on a match.
                </span>
              </div>
            </Link>

            <Link
              to="/report/found"
              className="group p-6 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-slate-900/80 to-slate-900 border border-emerald-500/30 hover:border-emerald-400 shadow-xl hover:shadow-emerald-500/10 transition-all text-left flex items-start gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <span className="text-base font-bold text-slate-100 group-hover:text-emerald-300 transition-colors block">
                  I Found Something
                </span>
                <span className="text-xs text-slate-400 mt-1 block leading-relaxed">
                  Upload photo & location. AI automatically identifies the owner and notifies them.
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. STATS BAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 text-center">
            <div className="text-3xl font-black font-display text-campus-400 mb-1">
              {reports.length}
            </div>
            <div className="text-xs text-slate-400 font-medium">Campus Reports Logged</div>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-slate-800 text-center">
            <div className="text-3xl font-black font-display text-emerald-400 mb-1">
              {resolvedCount}+
            </div>
            <div className="text-xs text-slate-400 font-medium">Belongings Recovered</div>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-slate-800 text-center">
            <div className="text-3xl font-black font-display text-amber-400 mb-1">
              94.2%
            </div>
            <div className="text-xs text-slate-400 font-medium">AI Multimodal Precision</div>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-slate-800 text-center">
            <div className="text-3xl font-black font-display text-purple-400 mb-1">
              &lt; 30s
            </div>
            <div className="text-xs text-slate-400 font-medium">Auto-Alert Notification Time</div>
          </div>
        </div>
      </section>

      {/* 3. HOW THE AUTOMATIC AI NOTIFICATION PIPELINE WORKS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel p-8 sm:p-10 rounded-3xl border border-slate-800 relative overflow-hidden">
          <div className="max-w-3xl mb-8">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-campus-500/10 text-campus-400 border border-campus-500/20 mb-3">
              <Zap className="w-3.5 h-3.5" />
              <span>Zero-Effort Matching Engine</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 font-display">
              How Automatic AI Matching Connects Campus Students
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-2">
              Finders don't need to manually search for the owner or initiate messages. The system orchestrates the entire intelligence loop automatically.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {/* Step 1 */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 relative">
              <div className="w-10 h-10 rounded-xl bg-campus-500/20 text-campus-400 font-bold flex items-center justify-center text-sm border border-campus-500/30">
                1
              </div>
              <h3 className="text-sm font-bold text-slate-200">Found Report Created</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Finder uploads an item photo and location (e.g. Black backpack found in Central Library at 10:50 AM).
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3 relative">
              <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center text-sm border border-indigo-500/30">
                2
              </div>
              <h3 className="text-sm font-bold text-slate-200">Gemini AI Analysis</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Multimodal model extracts brand, colors, visible damage, stickers, and unique visual characteristics.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-campus-500/40 space-y-3 relative shadow-lg shadow-campus-500/5">
              <div className="w-10 h-10 rounded-xl bg-campus-500 text-slate-950 font-black flex items-center justify-center text-sm">
                3
              </div>
              <h3 className="text-sm font-bold text-campus-300 flex items-center gap-1">
                <span>Auto-Match & Score</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Backend searches active LOST reports, calculates 5 weighted similarity factors, and flags high scores (≥80%).
              </p>
            </div>

            {/* Step 4 */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-emerald-500/40 space-y-3 relative shadow-lg shadow-emerald-500/5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-sm">
                4
              </div>
              <h3 className="text-sm font-bold text-emerald-300 flex items-center gap-1">
                <span>Instant Auto-Alert</span>
                <Bell className="w-3.5 h-3.5" />
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                The lost item owner receives an instant system notification to view the match, verify details, and claim.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. RECENT CAMPUS ACTIVITY FEED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-100 font-display">
              Recent Campus Reports
            </h2>
            <p className="text-xs text-slate-400">
              Active lost and found items currently tracked across university buildings
            </p>
          </div>

          <Link
            to="/reports"
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-campus-400 hover:text-campus-300 text-xs font-semibold border border-slate-800 transition flex items-center gap-1.5"
          >
            <span>View All Reports ({reports.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentReports.map((report) => (
            <ReportCard key={report.reportId} report={report} />
          ))}
        </div>
      </section>
    </div>
  );
};
