import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, Clock, Sparkles, Tag, Bot, ChevronRight, CheckCircle2 } from 'lucide-react';
import { Report } from '../../types';

interface ReportCardProps {
  report: Report;
  matchScore?: number;
  showMatchButton?: boolean;
}

export const ReportCard: React.FC<ReportCardProps> = ({
  report,
  matchScore,
  showMatchButton = true,
}) => {
  const isLost = report.type === 'LOST';
  const isResolved = report.status === 'RESOLVED' || report.status === 'RETURNED';
  const hasMatch = report.status === 'MATCH_FOUND' || (matchScore && matchScore >= 80);

  return (
    <div className="glass-panel-interactive rounded-2xl overflow-hidden flex flex-col group relative">
      {/* Top Banner Tag */}
      <div className="relative h-48 w-full bg-slate-900 overflow-hidden">
        {report.imageUrl ? (
          <img
            src={report.imageUrl}
            alt={report.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900/90 text-slate-500">
            <Tag className="w-12 h-12 mb-2 stroke-1" />
            <span className="text-xs">No Photo Provided</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />

        {/* Status / Type Pills */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-bold tracking-wide uppercase shadow-md ${
              isLost
                ? 'bg-rose-500/90 text-white backdrop-blur-sm'
                : 'bg-emerald-600/90 text-white backdrop-blur-sm'
            }`}
          >
            {report.type}
          </span>

          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-900/80 backdrop-blur-sm text-slate-300 border border-slate-700/50">
            {report.category}
          </span>
        </div>

        {/* Right Corner Badges */}
        <div className="absolute top-3 right-3 flex flex-col items-end gap-1.5">
          {hasMatch && !isResolved && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-campus-500/90 text-white shadow-lg backdrop-blur-sm flex items-center gap-1 animate-pulse">
              <Bot className="w-3.5 h-3.5" />
              {matchScore ? `${matchScore}% Match` : 'Match Found'}
            </span>
          )}

          {isResolved && (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/90 text-white shadow-md flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Returned
            </span>
          )}
        </div>

        {/* Date / Time Overlay on bottom of photo */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-slate-300">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-campus-400" />
            {report.date}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-campus-400" />
            {report.time}
          </span>
        </div>
      </div>

      {/* Body Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 className="font-bold text-base text-slate-100 line-clamp-1 group-hover:text-campus-300 transition-colors">
            {report.title}
          </h3>

          <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
            {report.description}
          </p>
        </div>

        {/* AI Extracted Attributes Chips */}
        {report.aiAnalysis && (
          <div className="flex flex-wrap gap-1 pt-1">
            {report.aiAnalysis.brand && (
              <span className="px-2 py-0.5 rounded-md bg-indigo-950/60 border border-indigo-800/40 text-[10px] text-indigo-300 font-medium">
                {report.aiAnalysis.brand}
              </span>
            )}
            {report.aiAnalysis.colors?.slice(0, 2).map((col, idx) => (
              <span key={idx} className="px-2 py-0.5 rounded-md bg-slate-800/80 border border-slate-700/50 text-[10px] text-slate-300 capitalize">
                {col}
              </span>
            ))}
            {report.aiAnalysis.distinctiveFeatures?.[0] && (
              <span className="px-2 py-0.5 rounded-md bg-amber-950/50 border border-amber-800/40 text-[10px] text-amber-300 font-medium line-clamp-1">
                ⭐ {report.aiAnalysis.distinctiveFeatures[0]}
              </span>
            )}
          </div>
        )}

        {/* Location & Action Footer */}
        <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-1 text-xs text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-campus-400 flex-shrink-0" />
            <span className="truncate max-w-[130px]">{report.locationName}</span>
          </div>

          <Link
            to={`/reports/${report.reportId}`}
            className="text-xs font-semibold text-campus-400 hover:text-campus-300 flex items-center gap-0.5 group/btn"
          >
            <span>Details</span>
            <ChevronRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};
