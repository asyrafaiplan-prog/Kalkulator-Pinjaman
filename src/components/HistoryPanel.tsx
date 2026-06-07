import { CalculationHistoryItem, CalculatorType } from '../types';
import { Home, Car, Calculator, Coins, Compass, Trash2, Clock, CalendarDays, ExternalLink } from 'lucide-react';

interface HistoryPanelProps {
  history: CalculationHistoryItem[];
  onClear: () => void;
  onDeleteOne: (id: string) => void;
  onSelectItem?: (item: CalculationHistoryItem) => void;
}

export default function HistoryPanel({ history, onClear, onDeleteOne, onSelectItem }: HistoryPanelProps) {
  const getIcon = (type: CalculatorType) => {
    switch (type) {
      case 'housing':
        return <Home className="w-4 h-4 text-emerald-600" />;
      case 'car':
        return <Car className="w-4 h-4 text-indigo-600" />;
      case 'epf_socso':
        return <Calculator className="w-4 h-4 text-sky-600" />;
      case 'zakat':
        return <Coins className="w-4 h-4 text-amber-500" />;
      case 'unit_converter':
        return <Compass className="w-4 h-4 text-violet-600" />;
    }
  };

  const getStyle = (type: CalculatorType) => {
    switch (type) {
      case 'housing':
        return 'bg-emerald-50 border-emerald-100';
      case 'car':
        return 'bg-indigo-50 border-indigo-100';
      case 'epf_socso':
        return 'bg-sky-50 border-sky-100';
      case 'zakat':
        return 'bg-amber-50 border-amber-100';
      case 'unit_converter':
        return 'bg-violet-50 border-violet-100';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-4" id="history-panel-root">
      <div className="flex justify-between items-center pb-3 border-b border-gray-50">
        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-gray-500" />
          Rekod Sejarah Sesi Anda
        </h3>
        {history.length > 0 && (
          <button
            id="clear-all-history-btn"
            onClick={onClear}
            className="text-xs text-rose-600 hover:text-rose-800 font-semibold flex items-center gap-1 transition"
          >
            <Trash2 className="w-3.5 h-3.5" /> Padam Semua
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="py-8 text-center space-y-2">
          <CalendarDays className="w-8 h-8 text-gray-300 mx-auto" />
          <p className="text-xs text-gray-400">Tiada rekod disimpan lagi. Hasil kiraan anda akan muncul di sini selepas menyimpan.</p>
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
          {history.map((item) => (
            <div
              key={item.id}
              className={`p-3 rounded-xl border flex justify-between items-start gap-4 transition hover:bg-gray-50/50 ${getStyle(item.type)}`}
            >
              <div className="flex items-start gap-2.5 min-w-0 flex-1">
                <div className="p-1.5 bg-white rounded-lg border border-gray-100 shrink-0 mt-0.5">
                  {getIcon(item.type)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-gray-800 truncate">{item.title}</span>
                    <span className="text-[10px] text-gray-400 shrink-0">{item.timestamp}</span>
                  </div>
                  <p className="text-xs text-gray-600 mt-0.5 font-medium truncate font-mono">{item.summary}</p>
                </div>
              </div>
              <button
                id={`delete-history-${item.id}`}
                onClick={() => onDeleteOne(item.id)}
                className="text-gray-400 hover:text-rose-600 shrink-0 p-1 rounded-sm transition hover:bg-white border border-transparent hover:border-gray-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
