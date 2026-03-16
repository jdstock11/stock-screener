"use client";

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Search, Filter, RefreshCw, BarChart2, Activity, TrendingUp } from 'lucide-react';
import StockTable, { StockRecord } from './StockTable';
import axios from 'axios';

export default function ScannerDashboard() {
  const [data, setData] = useState<StockRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  // Filters
  const [filterRvol, setFilterRvol] = useState(false);
  const [filterMomentum, setFilterMomentum] = useState(false);
  const [filterInst, setFilterInst] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get('/api/nifty500');
      if (res.data && res.data.success) {
        setData(res.data.data);
        setLastUpdated(new Date());
      } else {
        setError("Failed to load data");
      }
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || "Error fetching live data. Check console.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData(); // Initial fetch
    
    // Set up auto-refresh every 30 seconds
    const interval = setInterval(() => {
      fetchData();
    }, 30000);
    
    return () => clearInterval(interval);
  }, [fetchData]);

  const filteredData = React.useMemo(() => {
    return data.filter(stock => {
      // Search
      if (searchTerm && !stock.symbol.toLowerCase().includes(searchTerm.toLowerCase())) {
        return false;
      }
      // Apply strict filters
      if (filterRvol && stock.rvol <= 2) return false;
      if (filterMomentum && stock.momentumPercent <= 0.5) return false;
      if (filterInst && stock.institutionScore <= 0.8) return false;
      
      return true;
    });
  }, [data, searchTerm, filterRvol, filterMomentum, filterInst]);

  const topBreakouts = [...data].sort((a, b) => b.breakoutScore - a.breakoutScore).slice(0, 3);
  const topInstFlow = [...data].sort((a, b) => b.institutionScore - a.institutionScore).slice(0, 3);

  // Stats Card Component
  const StatsCard = ({ title, icon, stocks, type }: any) => (
    <div className="bg-[#111116] border border-gray-800 rounded-xl p-5 shadow-2xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
        {icon}
      </div>
      <h3 className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-4 flex items-center gap-2">
        {icon} {title}
      </h3>
      <div className="space-y-3">
        {stocks.length === 0 ? <p className="text-gray-600 text-sm">No data available</p> : null}
        {stocks.map((s: any, i: number) => (
          <div key={s.symbol} className="flex justify-between items-center bg-[#0a0a0c] p-2 rounded border border-gray-800/50">
            <span className="text-white font-medium text-sm w-16 truncate">{s.symbol}</span>
            <span className="text-emerald-400 font-bold text-sm">
              {type === 'breakout' ? s.breakoutScore.toFixed(2) : s.institutionScore.toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#050507] text-white p-4 md:p-8 font-sans selection:bg-emerald-500/30">
      <div className="max-w-[1600px] mx-auto space-y-8">
        
        {/* Header section */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-500 bg-clip-text text-transparent pb-2">
              NIFTY 500 Scanner
            </h1>
            <p className="text-gray-400 text-sm mt-1 flex items-center gap-2 flex-wrap">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Live NSE Market Data
              {lastUpdated && <span className="text-gray-600">| Updated: {lastUpdated.toLocaleTimeString()}</span>}
            </p>
          </div>
          
          <button 
            onClick={() => fetchData()}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-[#111116] hover:bg-[#1a1a23] border border-gray-700/50 rounded-lg text-sm transition-all shadow-lg text-gray-300 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin text-emerald-400' : ''} />
            {loading ? 'Scanning...' : 'Refresh Now'}
          </button>
        </header>

        {error && (
          <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-sm flex items-center gap-2 animate-pulse">
            <Activity size={16} />
            {error} - If using live NSE API, it might require a local proxy/cookie refresh.
          </div>
        )}

        {/* Highlight widgets */}
        {data.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="col-span-1 md:col-span-2 lg:col-span-2 bg-gradient-to-br from-[#111116] to-[#0a0a0c] border border-gray-800 rounded-xl p-6 relative overflow-hidden flex flex-col justify-center">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-emerald-500/5 blur-[80px] rounded-full point-events-none"></div>
              <h2 className="text-gray-300 text-sm font-semibold uppercase tracking-widest mb-2">Market Overview</h2>
              <div className="flex gap-8 items-end">
                <div>
                  <p className="text-5xl font-extrabold text-white tracking-tighter">{data.length}</p>
                  <p className="text-gray-500 text-xs mt-1">Stocks Scanned</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-emerald-400">{data.filter(d => d.breakoutScore > 1.5).length}</p>
                  <p className="text-gray-500 text-xs mt-1">High Breakout Prob (<span className="text-white">1.5+</span>)</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-teal-400">{data.filter(d => d.institutionScore > 0.8).length}</p>
                  <p className="text-gray-500 text-xs mt-1">Inst. Buying (<span className="text-white">0.8+</span>)</p>
                </div>
              </div>
            </div>

            <StatsCard title="Top Breakout Probability" icon={<TrendingUp size={48} />} stocks={topBreakouts} type="breakout" />
            <StatsCard title="Top Institutional Flow" icon={<BarChart2 size={48} />} stocks={topInstFlow} type="institution" />
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-col lg:flex-row gap-4 justify-between bg-[#111116]/50 p-4 rounded-xl border border-gray-800/60 backdrop-blur-sm">
          
          <div className="relative w-full lg:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search size={18} className="text-gray-500" />
            </div>
            <input
              type="text"
              placeholder="Search symbol (e.g. RELIANCE)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-[#0a0a0c] border border-gray-700/50 rounded-lg text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all shadow-inner"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 md:gap-4">
            <div className="flex items-center gap-2 text-gray-400 text-sm font-medium mr-2">
              <Filter size={16} /> Quick Filters:
            </div>
            <button 
              onClick={() => setFilterRvol(!filterRvol)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-all ${filterRvol ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 'bg-[#0a0a0c] text-gray-400 border-gray-700 hover:border-gray-500'}`}
            >
              RVOL &gt; 2.0
            </button>
            <button 
              onClick={() => setFilterMomentum(!filterMomentum)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-all ${filterMomentum ? 'bg-teal-500/20 text-teal-400 border-teal-500/50 shadow-[0_0_10px_rgba(45,212,191,0.2)]' : 'bg-[#0a0a0c] text-gray-400 border-gray-700 hover:border-gray-500'}`}
            >
              Momentum &gt; 0.5%
            </button>
            <button 
              onClick={() => setFilterInst(!filterInst)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-all ${filterInst ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.2)]' : 'bg-[#0a0a0c] text-gray-400 border-gray-700 hover:border-gray-500'}`}
            >
              Inst. Score &gt; 0.8
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="relative">
          {/* Subtle gradient behind table */}
          <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent blur-3xl rounded-3xl pointer-events-none"></div>
          
          <div className="relative">
            {loading && data.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-20 text-gray-500">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-emerald-500 mb-4"></div>
                <p>Establishing secure connection to NSE...</p>
              </div>
            ) : (
              <StockTable data={filteredData} />
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
