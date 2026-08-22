import React, { useState, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  Sparkles,
  Bot,
  Plus,
  RefreshCw,
  X
} from 'lucide-react';
import { useReports } from '../context/ReportContext';
import { ReportCard } from '../components/common/ReportCard';
import { nlpSearchAPI } from '../lib/api';

export const ReportsBrowsePage: React.FC = () => {
  const { reports, campusLocations, categories } = useReports();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [typeFilter, setTypeFilter] = useState<'ALL' | 'LOST' | 'FOUND'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [locationFilter, setLocationFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ACTIVE_ONLY');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  const [nlpProcessing, setNlpProcessing] = useState(false);
  const [nlpExtracted, setNlpExtracted] = useState<any>(null);

  // Handle Natural Language Search Parsing
  const handleNlpSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setNlpProcessing(true);
    try {
      const extracted = await nlpSearchAPI(query);
      setNlpExtracted(extracted);
      if (extracted.type) {
        setTypeFilter(extracted.type);
      }
    } catch {
      // fallback handled
    } finally {
      setNlpProcessing(false);
    }
  };

  const clearFilters = () => {
    setQuery('');
    setTypeFilter('ALL');
    setCategoryFilter('ALL');
    setLocationFilter('ALL');
    setStatusFilter('ACTIVE_ONLY');
    setNlpExtracted(null);
    setSearchParams({});
  };

  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      // Type
      if (typeFilter !== 'ALL' && r.type !== typeFilter) return false;

      // Category
      if (categoryFilter !== 'ALL' && r.category !== categoryFilter) return false;

      // Location
      if (locationFilter !== 'ALL' && r.locationId !== locationFilter) return false;

      // Status
      if (statusFilter === 'ACTIVE_ONLY' && (r.status === 'RESOLVED' || r.status === 'CANCELLED')) {
        return false;
      }
      if (statusFilter === 'RESOLVED_ONLY' && (r.status !== 'RESOLVED' && r.status !== 'RETURNED')) {
        return false;
      }

      // Keyword Query Search (searches title, description, brand, location, colors)
      if (query.trim()) {
        const q = query.toLowerCase();
        const fullText = `${r.title} ${r.description} ${r.locationName} ${r.category} ${
          r.aiAnalysis?.brand || ''
        } ${r.aiAnalysis?.colors?.join(' ') || ''} ${
          r.aiAnalysis?.distinctiveFeatures?.join(' ') || ''
        }`.toLowerCase();

        // Split query into terms
        const terms = q.split(/\s+/).filter(t => t.length > 1);
        const matchesAny = terms.some(t => fullText.includes(t));
        if (!matchesAny) return false;
      }

      return true;
    }).sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return sortBy === 'newest' ? dateB - dateA : dateA - dateB;
    });
  }, [reports, query, typeFilter, categoryFilter, locationFilter, statusFilter, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 font-display">
            Browse Campus Reports
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Search active lost and found items or use AI Natural Language Search
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/report/lost"
            className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs transition shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Report Lost</span>
          </Link>
          <Link
            to="/report/found"
            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition shadow-md flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Report Found</span>
          </Link>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4">
        {/* Search Input with AI Natural Language query indicator */}
        <form onSubmit={handleNlpSearch} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Search by item name, color, brand or try natural language like "lost black backpack near library"'
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 placeholder:text-slate-500 focus:border-campus-500 focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={nlpProcessing}
            className="px-5 py-2.5 rounded-xl bg-campus-600 hover:bg-campus-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-1.5 shadow-md transition"
          >
            <Bot className="w-4 h-4" />
            <span>{nlpProcessing ? 'Analyzing Query...' : 'AI Search'}</span>
          </button>
        </form>

        {nlpExtracted && (
          <div className="p-2.5 rounded-xl bg-campus-950/30 border border-campus-500/30 text-xs text-campus-300 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>AI Extracted Filters: {nlpExtracted.keywords || query} {nlpExtracted.type ? `(${nlpExtracted.type})` : ''}</span>
            </div>
            <button
              onClick={() => setNlpExtracted(null)}
              className="text-[11px] underline text-slate-400 hover:text-slate-200"
            >
              Reset
            </button>
          </div>
        )}

        {/* Filter Dropdowns */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-1 text-xs">
          {/* Type Filter */}
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Report Type</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as any)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 focus:border-campus-500"
            >
              <option value="ALL">All Types</option>
              <option value="LOST">Lost Only</option>
              <option value="FOUND">Found Only</option>
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Category</label>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 focus:border-campus-500"
            >
              <option value="ALL">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Location Filter */}
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Campus Location</label>
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 focus:border-campus-500"
            >
              <option value="ALL">All Locations</option>
              {campusLocations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 focus:border-campus-500"
            >
              <option value="ACTIVE_ONLY">Active Items</option>
              <option value="ALL">All Statuses</option>
              <option value="RESOLVED_ONLY">Returned / Resolved</option>
            </select>
          </div>

          {/* Sort By */}
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Sort Order</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-slate-200 focus:border-campus-500"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>

        {/* Clear Filters Button */}
        {(typeFilter !== 'ALL' || categoryFilter !== 'ALL' || locationFilter !== 'ALL' || query) && (
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset All Filters</span>
            </button>
          </div>
        )}
      </div>

      {/* Results Count & Grid */}
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Showing <strong className="text-slate-200">{filteredReports.length}</strong> reports</span>
        <span className="text-[11px]">AI Real-Time Synced</span>
      </div>

      {filteredReports.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl border border-slate-800 text-center space-y-3">
          <Search className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-lg font-bold text-slate-200">No matching reports found</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Try adjusting your search terms or filters, or submit a new report if your item is not listed.
          </p>
          <div className="pt-2">
            <button
              onClick={clearFilters}
              className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold hover:bg-slate-700"
            >
              Clear Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredReports.map((report) => (
            <ReportCard key={report.reportId} report={report} />
          ))}
        </div>
      )}
    </div>
  );
};
