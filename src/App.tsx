/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { Home, Car, Calculator, Coins, Compass, Activity, Landmark, ShieldCheck, Heart } from 'lucide-react';
import { CalculatorType, CalculationHistoryItem } from './types';
import HousingLoanCalc from './components/HousingLoanCalc';
import CarLoanCalc from './components/CarLoanCalc';
import EpfCalc from './components/EpfCalc';
import ZakatCalc from './components/ZakatCalc';
import UnitConverter from './components/UnitConverter';
import HistoryPanel from './components/HistoryPanel';

export default function App() {
  const [activeTab, setActiveTab] = useState<CalculatorType>('housing');
  const [history, setHistory] = useState<CalculationHistoryItem[]>([]);

  // Load History from localStorage dynamically on Mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('malaysian_calc_history');
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    } catch (e) {
      console.error('Error loading history:', e);
    }
  }, []);

  // Save item to history list
  const handleSaveToHistory = (title: string, summary: string, details: Record<string, any>) => {
    const now = new Date();
    const cleanTime = now.toLocaleDateString('en-MY', { day: '2-digit', month: 'short' }) + ' ' + 
                      now.toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit', hour12: false });
    
    const newItem: CalculationHistoryItem = {
      id: Math.random().toString(36).substring(2, 9),
      type: activeTab,
      title,
      timestamp: cleanTime,
      summary,
      details
    };

    setHistory((prev) => {
      const updated = [newItem, ...prev].slice(0, 30); // Cap of 30 stored items
      localStorage.setItem('malaysian_calc_history', JSON.stringify(updated));
      return updated;
    });
  };

  // Clear all history
  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem('malaysian_calc_history');
  };

  // Delete a single history item
  const handleDeleteOneHistory = (id: string) => {
    setHistory((prev) => {
      const updated = prev.filter(item => item.id !== id);
      localStorage.setItem('malaysian_calc_history', JSON.stringify(updated));
      return updated;
    });
  };

  // Layout tabs definition
  const tabConfig = [
    {
      id: 'housing' as CalculatorType,
      label: 'Pinjaman Perumahan',
      sub: 'Duti Setem & Guaman',
      icon: <Home className="w-5 h-5" />,
      color: 'border-emerald-500 text-emerald-700 bg-emerald-50/50'
    },
    {
      id: 'car' as CalculatorType,
      label: 'Sewa Beli Kereta',
      sub: 'Kadar Flat vs EIR',
      icon: <Car className="w-5 h-5" />,
      color: 'border-indigo-500 text-indigo-700 bg-indigo-50/50'
    },
    {
      id: 'epf_socso' as CalculatorType,
      label: 'Slip Gaji KWSP & PCB',
      sub: 'Siling Perkeso Terkini',
      icon: <Calculator className="w-5 h-5" />,
      color: 'border-sky-500 text-sky-700 bg-sky-50/50'
    },
    {
      id: 'zakat' as CalculatorType,
      label: '🕌 Taksiran Zakat',
      sub: 'Pendapatan & Emas',
      icon: <Coins className="w-5 h-5" />,
      color: 'border-amber-500 text-amber-700 bg-amber-50/50'
    },
    {
      id: 'unit_converter' as CalculatorType,
      label: 'Penukar Tradisional',
      sub: 'Relong, Pikul, Gantang',
      icon: <Compass className="w-5 h-5" />,
      color: 'border-violet-500 text-violet-700 bg-violet-50/50'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50/75 flex flex-col font-sans text-gray-800">
      {/* Dynamic Malaysia Patriot Flag Ribbon at absolute top */}
      <div className="h-1.5 w-full bg-linear-to-r from-blue-700 via-yellow-400 via-red-650 via-rose-600 to-emerald-600 shrink-0" />

      {/* Header Panel */}
      <header className="bg-white border-b border-gray-100 py-5 px-4 sm:px-6 shadow-xs shrink-0" id="main-app-header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <span className="inline-flex items-center gap-1 bg-gray-100 hover:bg-gray-150 text-gray-600 py-1 px-2.5 rounded-full text-[10px] font-bold tracking-wider uppercase mb-1.5 transition">
              🇲🇾 LOKALISASI MALAYSIA 2026
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 font-sans flex items-center justify-center md:justify-start gap-2">
              Kalkulator & Penukar <span className="text-transparent bg-clip-text bg-linear-to-r from-emerald-600 to-sky-700">Malaysia</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1 max-w-xl font-medium">
              Ecosystem pengiraan lengkap yang merangkumi duti setem, penyata caruman KWSP siling terbaru, zakat komprehensif, dan unit ukuran tradisional Melayu.
            </p>
          </div>

          <div className="flex gap-4 items-center bg-gray-55 text-xs text-gray-400 font-mono py-1.5 px-3 rounded-lg border border-gray-100 shrink-0">
            <div className="flex items-center gap-1.5 text-gray-600">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Kiraan Tepat & Selamat (Offline-only)</span>
            </div>
          </div>
        </div>
      </header>

      {/* Body content wrapper */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
        
        {/* Active categories bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5" id="categories-grid-selectors">
          {tabConfig.map((t) => {
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                id={`category-tab-${t.id}`}
                onClick={() => setActiveTab(t.id)}
                className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition cursor-pointer h-24 duration-150 ${
                  isActive
                    ? `${t.color} border-2 ring-2 ring-emerald-500/20`
                    : 'bg-white hover:bg-gray-50/80 text-gray-700 border-gray-100 hover:border-gray-200'
                }`}
              >
                <div className={`p-1.5 rounded-lg shrink-0 w-8 h-8 flex items-center justify-center ${isActive ? 'bg-white' : 'bg-gray-50 text-gray-500'}`}>
                  {t.icon}
                </div>
                <div>
                  <span className="block font-bold text-xs sm:text-sm leading-tight mt-1.5">{t.label}</span>
                  <span className="block text-[10px] text-gray-450 mt-0.5 leading-none">{t.sub}</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Dynamic workspace renderer */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          
          {/* Main workspace (8 columns) */}
          <div className="xl:col-span-8 space-y-6">
            <div className="transition duration-150 relative">
              {activeTab === 'housing' && <HousingLoanCalc onSaveHistory={handleSaveToHistory} />}
              {activeTab === 'car' && <CarLoanCalc onSaveHistory={handleSaveToHistory} />}
              {activeTab === 'epf_socso' && <EpfCalc onSaveHistory={handleSaveToHistory} />}
              {activeTab === 'zakat' && <ZakatCalc onSaveHistory={handleSaveToHistory} />}
              {activeTab === 'unit_converter' && <UnitConverter onSaveHistory={handleSaveToHistory} />}
            </div>
          </div>

          {/* Side stats & sessions history list (4 columns) */}
          <div className="xl:col-span-4 space-y-6">
            <HistoryPanel
              history={history}
              onClear={handleClearHistory}
              onDeleteOne={handleDeleteOneHistory}
              onSelectItem={(item) => setActiveTab(item.type)}
            />

            {/* Quick conversion cheat table */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-gray-500 tracking-wider uppercase flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-rose-500" /> Anggaran Pintar & Nilai Pantas
              </h4>
              <div className="space-y-2 text-xs text-gray-600">
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="font-medium text-gray-750">1 Kati</span>
                  <span className="font-mono">604.79 Gram (0.605 kg)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="font-medium text-gray-750">1 Pikul</span>
                  <span className="font-mono">60.48 Kilogram (100 Kati)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="font-medium text-gray-750">1 Relong Kedah</span>
                  <span className="font-mono">30,976 Kaki Persegi (0.71 Ekar)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="font-medium text-gray-750">1 Gantang Beras</span>
                  <span className="font-mono">~ 3.6 kg Beras</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="font-medium text-gray-750">Kadar Caruman KWSP</span>
                  <span className="font-mono">Pekerja 11%, Majikan 12%/13%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Elegant minimalist footer */}
      <footer className="bg-white border-t border-gray-100 py-6 px-4 mt-auto text-center shrink-0 text-xs text-gray-400" id="main-app-footer">
        <p className="flex items-center justify-center gap-1">
          Kalkulator & Penukar Malaysia • Dibina dengan penuh <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> untuk Rakyat Malaysia.
        </p>
        <p className="text-[10px] text-gray-400/80 mt-1">
          Semua pengiraan merujuk garis panduan akta pencukaian LHDN, Kumpulan Wang Simpanan Pekerja, dan Lembaga Zakat Selangor/PPZ 2024-2026.
        </p>
      </footer>
    </div>
  );
}
