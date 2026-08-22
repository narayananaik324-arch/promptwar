import React, { useState, useRef } from 'react';
import { Upload, X, Image as ImageIcon, Sparkles, Check } from 'lucide-react';
import { SAMPLE_IMAGES } from '../../lib/mockData';

interface PhotoUploaderProps {
  value?: string;
  onChange: (base64Image: string) => void;
  label?: string;
  required?: boolean;
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  value,
  onChange,
  label = 'Upload Item Photo',
  required = false,
}) => {
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    setError(null);
    if (!file.type.match(/image\/(jpeg|jpg|png|webp)/)) {
      setError('Please upload a valid image file (JPG, PNG, or WEBP).');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image file size must be less than 10MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (typeof e.target?.result === 'string') {
        onChange(e.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleSelectSample = (url: string) => {
    onChange(url);
    setError(null);
  };

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4 text-campus-400" />
          {label} {required && <span className="text-rose-400">*</span>}
        </label>
        <span className="text-xs text-slate-400">JPG, PNG, WEBP (Max 10MB)</span>
      </div>

      {value ? (
        <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-900 group">
          <img
            src={value}
            alt="Item Preview"
            className="w-full h-56 object-cover object-center"
          />
          <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-1.5 rounded-lg bg-campus-600 hover:bg-campus-500 text-white text-xs font-semibold shadow-lg transition"
            >
              Replace Photo
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-3.5 py-1.5 rounded-lg bg-rose-600/80 hover:bg-rose-600 text-white text-xs font-semibold shadow-lg transition flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Remove
            </button>
          </div>
          <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-md bg-slate-950/80 backdrop-blur-sm border border-slate-700/50 text-[11px] text-emerald-400 font-medium flex items-center gap-1">
            <Check className="w-3 h-3" /> Photo Attached for AI Analysis
          </div>
        </div>
      ) : (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-campus-400 bg-campus-950/30 shadow-lg shadow-campus-500/10'
              : 'border-slate-700 hover:border-slate-500 bg-slate-900/50 hover:bg-slate-900'
          }`}
        >
          <div className="w-12 h-12 rounded-full bg-campus-500/10 border border-campus-500/20 text-campus-400 flex items-center justify-center mx-auto mb-3">
            <Upload className="w-6 h-6" />
          </div>
          <p className="text-sm font-semibold text-slate-200 mb-1">
            Click to upload or drag & drop photo here
          </p>
          <p className="text-xs text-slate-400 mb-3">
            AI extracts colors, brands, logos, damage, and distinctive markings from this image
          </p>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
          }
        }}
      />

      {error && <p className="text-xs text-rose-400">{error}</p>}

      {/* Quick Demo Sample Photo Picker */}
      <div className="pt-1">
        <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Or pick a test sample photo for instant demo:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => handleSelectSample(SAMPLE_IMAGES.blackBackpack)}
            className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
          >
            🎒 Black Nike Backpack
          </button>
          <button
            type="button"
            onClick={() => handleSelectSample(SAMPLE_IMAGES.airpods)}
            className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
          >
            🎧 Apple AirPods Pro
          </button>
          <button
            type="button"
            onClick={() => handleSelectSample(SAMPLE_IMAGES.casioCalculator)}
            className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
          >
            🔢 Casio Calculator
          </button>
          <button
            type="button"
            onClick={() => handleSelectSample(SAMPLE_IMAGES.blueBottle)}
            className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
          >
            💧 Blue Water Bottle
          </button>
          <button
            type="button"
            onClick={() => handleSelectSample(SAMPLE_IMAGES.redBottle)}
            className="text-[11px] px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
          >
            🥤 Red Bottle (Negative Test)
          </button>
        </div>
      </div>
    </div>
  );
};
