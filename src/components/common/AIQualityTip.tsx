import React from 'react';
import { Sparkles, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AIQualityTipProps {
  description: string;
  quality?: {
    score: number;
    isVague: boolean;
    suggestions: string[];
  };
}

export const AIQualityTip: React.FC<AIQualityTipProps> = ({ description, quality }) => {
  const length = (description || '').trim().length;

  if (length < 8) return null;

  const isVague = quality?.isVague ?? length < 25;
  const suggestions = quality?.suggestions || [
    'Add specific details like brand, stickers, scratches, or wear.',
    'Mention unique keychain, case color, or identifying marks.',
  ];

  return (
    <div className={`p-3 rounded-xl border text-xs transition-all duration-300 ${
      isVague
        ? 'bg-amber-950/30 border-amber-500/30 text-amber-300'
        : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-300'
    }`}>
      <div className="flex items-center gap-2 font-semibold mb-1">
        {isVague ? (
          <>
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>AI Quality Assistant: Add More Distinctive Details</span>
          </>
        ) : (
          <>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>Great Report Quality! High Match Accuracy Enabled</span>
          </>
        )}
      </div>

      {isVague ? (
        <div className="space-y-1 text-slate-300 text-[11px] pl-6">
          <p className="text-amber-200/90">
            Brief descriptions like "black bag" make high-confidence matching harder. Consider adding:
          </p>
          <ul className="list-disc list-inside space-y-0.5 text-slate-400">
            {suggestions.map((sug, i) => (
              <li key={i}>{sug}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-[11px] text-slate-300 pl-6">
          Your description contains specific identifying features that Gemini AI can accurately compare against counter-reports.
        </p>
      )}
    </div>
  );
};
