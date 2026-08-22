import React from 'react';
import { Link } from 'react-router-dom';
import { Bot, Shield, Sparkles, MapPin, Heart, ArrowUpRight } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/90 text-slate-400 text-xs mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1: Brand & AI Mission */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-campus-500/20 text-campus-400 flex items-center justify-center font-bold">
                <Bot className="w-4 h-4" />
              </div>
              <span className="font-bold text-base text-slate-100 font-display">
                SmartCampus Lost & Found
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Powered by Google Gemini multimodal intelligence. Connecting campus community members with their lost belongings through automatic AI matching and instant owner notifications.
            </p>
            <div className="flex items-center gap-2 pt-1 text-[11px] text-campus-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Conservative AI Matching Engine</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">Quick Access</h4>
            <ul className="space-y-1.5">
              <li>
                <Link to="/report/lost" className="hover:text-campus-400 transition">
                  Report Lost Belonging
                </Link>
              </li>
              <li>
                <Link to="/report/found" className="hover:text-campus-400 transition">
                  Report Found Item
                </Link>
              </li>
              <li>
                <Link to="/reports" className="hover:text-campus-400 transition">
                  Browse Active Reports
                </Link>
              </li>
              <li>
                <Link to="/matches" className="hover:text-campus-400 transition">
                  AI Potential Matches
                </Link>
              </li>
              <li>
                <Link to="/claims" className="hover:text-campus-400 transition">
                  Ownership Verification Claims
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Campus Safety & Guidelines */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">Safety & Privacy</h4>
            <ul className="space-y-1.5">
              <li className="text-slate-400">
                🔒 Safe in-app private chat (no phone/email exposure)
              </li>
              <li className="text-slate-400">
                🛡️ Structured verification questionnaire
              </li>
              <li className="text-slate-400">
                🏢 Security Post verification handover
              </li>
              <li className="text-slate-400">
                ⚡ Real-time instant in-app alerts
              </li>
            </ul>
          </div>

          {/* Col 4: Campus Security Office */}
          <div className="space-y-2">
            <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[11px]">Campus Security Post</h4>
            <p className="text-slate-400">
              Main Campus Security & Lost Property Center, Ground Floor, Admin Block.
            </p>
            <p className="text-[11px] text-slate-400 font-mono">
              Helpline: (555) 019-2834<br />
              Email: security@campus.edu
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                AI Dispatcher Active
              </span>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>© 2026 Smart Campus Lost & Found. Built for University Students.</p>
          <p className="flex items-center gap-1">
            Zero-Leakage AI Architecture • Gemini Multimodal Tier
          </p>
        </div>
      </div>
    </footer>
  );
};
