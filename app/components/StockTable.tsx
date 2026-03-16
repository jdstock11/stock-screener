"use client";

import React, { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, ArrowRight } from 'lucide-react';

export type StockRecord = {
  symbol: string;
  price: number;
  changePercent: number;
  rvol: number;
  orderImbalance: number;
  momentumPercent: number;
  priceAcceleration: number;
  institutionScore: number;
  breakoutScore: number;
  volume: number;
  buyQty: number;
  sellQty: number;
  oiStrength: number;
};

type SortKey = keyof StockRecord | 'finalSignal';

type SortConfig = {
  key: SortKey;
  direction: 'asc' | 'desc';
} | null;

interface StockTableProps {
  data: StockRecord[];
}

const getHeatColor = (val: number, isNeutralZone = false) => {
  if (isNeutralZone && val >= -0.1 && val <= 0.1) return 'text-yellow-400';
  if (val > 0) return 'text-emerald-400';
  if (val < 0) return 'text-rose-400';
  return 'text-gray-400';
};

const getTradeSignal = (stock: StockRecord) => {
  if (stock.orderImbalance > 0.30 && stock.rvol > 1.5 && stock.momentumPercent > 0.5) {
    return { text: 'BUY', style: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' };
  }
  if (stock.orderImbalance < -0.30 && stock.rvol > 1.5 && stock.momentumPercent < -0.5) {
    return { text: 'SELL', style: 'bg-rose-500/20 text-rose-400 border border-rose-500/30' };
  }
  return { text: 'WAIT', style: 'bg-gray-800/50 text-gray-500 border border-gray-700/50' };
};

const formatNum = (num: number, dec = 2) => (num !== undefined && num !== null ? num.toFixed(dec) : '0.00');

export default function StockTable({ data }: StockTableProps) {
  const [sortConfig, setSortConfig] = useState<SortConfig>(null);

  const sortedData = React.useMemo(() => {
    const sortableItems = [...data];
    if (sortConfig !== null) {
      sortableItems.sort((a, b) => {
        if (sortConfig.key === 'finalSignal') {
          // Sort order: BUY -> WAIT -> SELL
          const order = { 'BUY': 3, 'WAIT': 2, 'SELL': 1 };
          const aSig = getTradeSignal(a).text as keyof typeof order;
          const bSig = getTradeSignal(b).text as keyof typeof order;
          const aValue = order[aSig] || 0;
          const bValue = order[bSig] || 0;
          if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
          if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
          return 0;
        }

        const aValue = a[sortConfig.key as keyof StockRecord];
        const bValue = b[sortConfig.key as keyof StockRecord];
        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [data, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: 'asc' | 'desc' = 'desc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key: SortKey) => {
    if (!sortConfig || sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
  };

  const thClass = "px-6 py-4 text-xs font-semibold tracking-wider text-left text-gray-400 uppercase cursor-pointer hover:text-white transition-colors bg-[#111116] sticky top-0 z-10 border-b border-gray-800";
  const tdClass = "px-6 py-4 whitespace-nowrap text-sm text-gray-200 border-b border-gray-800/40";

  if (!data || data.length === 0) {
    return <div className="text-center py-10 text-gray-500">No stocks matching criteria</div>;
  }

  return (
    <div className="overflow-x-auto rounded-lg shadow ring-1 ring-white/5 bg-[#0a0a0c]">
      <table className="min-w-full divide-y divide-gray-800">
        <thead>
          <tr>
            <th className={thClass} onClick={() => requestSort('symbol')}>Symbol {getSortIcon('symbol')}</th>
            <th className={thClass} onClick={() => requestSort('price')}>Price {getSortIcon('price')}</th>
            <th className={thClass} onClick={() => requestSort('changePercent')}>Change {getSortIcon('changePercent')}</th>
            <th className={thClass} onClick={() => requestSort('rvol')}>RVOL {getSortIcon('rvol')}</th>
            <th className={thClass} onClick={() => requestSort('orderImbalance')}>Imbalance {getSortIcon('orderImbalance')}</th>
            <th className={thClass} onClick={() => requestSort('momentumPercent')}>Mom% {getSortIcon('momentumPercent')}</th>
            <th className={thClass} onClick={() => requestSort('priceAcceleration')}>Accel {getSortIcon('priceAcceleration')}</th>
            <th className={thClass} onClick={() => requestSort('institutionScore')}>Inst. Score {getSortIcon('institutionScore')}</th>
            <th className={thClass} onClick={() => requestSort('breakoutScore')}>Breakout Prob {getSortIcon('breakoutScore')}</th>
            <th className={thClass} onClick={() => requestSort('finalSignal')}>Final Signal {getSortIcon('finalSignal')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800 bg-[#0a0a0c]">
          {sortedData.map((stock, idx) => (
            <tr key={`${stock.symbol}-${idx}`} className="hover:bg-white/[0.02] hover:shadow-[inset_2px_0_0_0_rgba(16,185,129,0.5)] transition-all group">
              <td className={`${tdClass} font-medium text-white flex items-center gap-2`}>
                <span className="text-gray-500 text-xs w-4">{idx + 1}</span>
                {stock.symbol}
              </td>
              <td className={tdClass}>₹{formatNum(stock.price)}</td>
              <td className={`${tdClass} font-medium flex items-center gap-1 ${getHeatColor(stock.changePercent)}`}>
                {stock.changePercent > 0 ? <ArrowUpRight size={14}/> : stock.changePercent < 0 ? <ArrowDownRight size={14} /> : <ArrowRight size={14}/>}
                {formatNum(stock.changePercent)}%
              </td>
              <td className={`${tdClass} ${stock.rvol > 1.5 ? 'text-emerald-400 font-semibold' : ''}`}>
                {formatNum(stock.rvol)}x
              </td>
              <td className={`${tdClass} ${getHeatColor(stock.orderImbalance, true)}`}>
                {formatNum(stock.orderImbalance)}
              </td>
              <td className={`${tdClass} ${getHeatColor(stock.momentumPercent)}`}>
                {formatNum(stock.momentumPercent)}%
              </td>
              <td className={`${tdClass} ${getHeatColor(stock.priceAcceleration)}`}>
                {formatNum(stock.priceAcceleration)}%
              </td>
              <td className={`${tdClass} font-bold ${stock.institutionScore > 0.8 ? 'text-emerald-400' : stock.institutionScore < 0.3 ? 'text-rose-400' : 'text-gray-300'}`}>
                {formatNum(stock.institutionScore)}
              </td>
              <td className={tdClass}>
                <div className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.5)] ${stock.breakoutScore > 1.5 ? 'bg-emerald-500 shadow-emerald-500/50' : stock.breakoutScore < -1.5 ? 'bg-rose-500 shadow-rose-500/50' : 'bg-gray-500 shadow-gray-500/50'}`}></span>
                  <span className={stock.breakoutScore > 1.5 ? 'text-emerald-400 font-bold' : stock.breakoutScore < -1.5 ? 'text-rose-400 font-bold' : stock.breakoutScore > 0.5 ? 'text-emerald-400/80 font-semibold' : stock.breakoutScore < -0.5 ? 'text-rose-400/80 font-semibold' : 'text-gray-400'}>
                    {formatNum(stock.breakoutScore)}
                  </span>
                </div>
              </td>
              <td className={tdClass}>
                <span className={`text-xs px-2 py-1 rounded font-bold tracking-wider ${getTradeSignal(stock).style}`}>
                  {getTradeSignal(stock).text}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
