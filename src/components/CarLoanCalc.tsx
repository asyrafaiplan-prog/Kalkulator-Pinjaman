import { useState, useMemo } from 'react';
import { Percent, Calendar, DollarSign, HelpCircle, CheckCircle2, Car } from 'lucide-react';

interface CarLoanCalcProps {
  onSaveHistory: (title: string, summary: string, details: Record<string, any>) => void;
}

export default function CarLoanCalc({ onSaveHistory }: CarLoanCalcProps) {
  const [carPrice, setCarPrice] = useState<number>(85000); // Standard Myvi or Proton price
  const [downpaymentPercent, setDownpaymentPercent] = useState<number>(10);
  const [downpaymentAmount, setDownpaymentAmount] = useState<number>(8500);
  const [flatRate, setFlatRate] = useState<number>(2.8); // Standard Malaysia flat hire purchase rate
  const [loanTenure, setLoanTenure] = useState<number>(7); // Standard 7 or 9 years in Malaysia

  // Handle synchronized downpayment changes
  const handlePercentChange = (val: number) => {
    setDownpaymentPercent(val);
    setDownpaymentAmount(Math.round((val / 100) * carPrice));
  };

  const handleAmountChange = (val: number) => {
    setDownpaymentAmount(val);
    setDownpaymentPercent(Number(((val / carPrice) * 100).toFixed(2)));
  };

  const handlePriceChange = (price: number) => {
    setCarPrice(price);
    setDownpaymentAmount(Math.round((downpaymentPercent / 100) * price));
  };

  // Convert Flat Rate to Effective Interest Rate (EIR)
  // using Binary Search for finding Internal Rate of Return (IRR) / EIR
  const calculateEIR = (loan: number, flatRateAnn: number, years: number) => {
    const totalMonths = years * 12;
    const interestPerYear = loan * (flatRateAnn / 100);
    const totalInterest = interestPerYear * years;
    const totalRepayment = loan + totalInterest;
    const monthlyPayment = totalRepayment / totalMonths;

    if (loan <= 0 || monthlyPayment <= 0 || totalMonths <= 0) return 0;

    // Binary search for monthly rate i
    // loan = monthlyPayment * [(1 - (1+i)^-n) / i]
    let low = 0.000001;
    let high = 1.0;
    let eirMonthly = 0;

    for (let iter = 0; iter < 40; iter++) {
      const mid = (low + high) / 2;
      // Calculate present value of annuity
      const pv = monthlyPayment * ((1 - Math.pow(1 + mid, -totalMonths)) / mid);
      if (pv > loan) {
        // Need higher rate to lower PV
        low = mid;
      } else {
        high = mid;
      }
    }
    eirMonthly = (low + high) / 2;
    // Annualized EIR (compounded) = (1 + i)^12 - 1
    return (Math.pow(1 + eirMonthly, 12) - 1) * 100;
  };

  const calculations = useMemo(() => {
    const loanAmount = Math.max(0, carPrice - downpaymentAmount);
    const annualInterest = loanAmount * (flatRate / 100);
    const totalInterest = annualInterest * loanTenure;
    const totalRepayment = loanAmount + totalInterest;
    const totalMonths = loanTenure * 12;
    const monthlyInstallment = totalMonths > 0 ? totalRepayment / totalMonths : 0;
    const effectiveRate = calculateEIR(loanAmount, flatRate, loanTenure);

    return {
      loanAmount,
      totalInterest,
      totalRepayment,
      monthlyInstallment,
      effectiveRate
    };
  }, [carPrice, downpaymentAmount, flatRate, loanTenure]);

  const handleSave = () => {
    const summaryText = `RM${calculations.monthlyInstallment.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/bln (Sewa Beli RM${calculations.loanAmount.toLocaleString('en-MY')} @ ${flatRate}% flat)`;
    onSaveHistory(
      'Kalkulator Sewa Beli Kereta',
      summaryText,
      {
        hargaKereta: carPrice,
        wangMuka: downpaymentAmount,
        kadarRata: flatRate,
        tempohTahun: loanTenure,
        bulanan: calculations.monthlyInstallment,
        jumlahFaedah: calculations.totalInterest,
        kadarEIR: calculations.effectiveRate
      }
    );
  };

  // Car presets
  const presets = [
    { name: 'Myvi/Axia', price: 48000 },
    { name: 'Saga/Bezza', price: 42000 },
    { name: 'X50/Ativa', price: 82000 },
    { name: 'Civic/S70', price: 110000 }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="car-loan-calc">
      {/* Inputs */}
      <div className="lg:col-span-6 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-50 pb-3 flex items-center gap-2">
            <Car className="w-5 h-5 text-indigo-600" />
            Butiran Pembelian Kenderaan (Sewa Beli)
          </h3>

          {/* Presets */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-gray-500">Pilihan Anggaran Kereta Malaysia</span>
            <div className="flex flex-wrap gap-2">
              {presets.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => handlePriceChange(p.price)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg border transition duration-150 ${
                    carPrice === p.price
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium'
                      : 'bg-gray-50 hover:bg-gray-100 text-gray-600 border-gray-100'
                  }`}
                >
                  {p.name} (RM{(p.price / 1000)}k)
                </button>
              ))}
            </div>
          </div>

          {/* Car Price */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Harga Kereta (RM)</label>
            <div className="relative rounded-lg shadow-xs">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-400 text-sm font-mono">RM</span>
              </div>
              <input
                id="car-price-input"
                type="number"
                value={carPrice}
                onChange={(e) => handlePriceChange(Math.max(0, Number(e.target.value)))}
                className="block w-full pl-10 pr-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
              />
            </div>
          </div>

          {/* Downpayment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Wang Muka (%)</label>
              <div className="relative rounded-lg shadow-xs">
                <input
                  id="car-downpayment-pct"
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  value={downpaymentPercent}
                  onChange={(e) => handlePercentChange(Math.max(0, Math.min(100, Number(e.target.value))))}
                  className="block w-full pr-10 pl-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <Percent className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Wang Muka (RM)</label>
              <div className="relative rounded-lg shadow-xs">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-400 text-xs font-mono">RM</span>
                </div>
                <input
                  id="car-downpayment-amt"
                  type="number"
                  value={downpaymentAmount}
                  onChange={(e) => handleAmountChange(Math.max(0, Number(e.target.value)))}
                  className="block w-full pl-10 pr-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                />
              </div>
            </div>
          </div>

          {/* Flat Rate & Tenure */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Kadar Faedah Rata (Flat) %</label>
              <div className="relative rounded-lg shadow-xs">
                <input
                  id="car-flat-rate"
                  type="number"
                  step="0.05"
                  min="0.1"
                  max="15"
                  value={flatRate}
                  onChange={(e) => setFlatRate(Math.max(0.1, Number(e.target.value)))}
                  className="block w-full pr-10 pl-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <Percent className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Tempoh Pinjaman</label>
              <select
                id="car-tenure"
                value={loanTenure}
                onChange={(e) => setLoanTenure(Number(e.target.value))}
                className="block w-full px-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 font-medium focus:outline-hidden focus:border-indigo-500 focus:bg-white transition"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr} Tahun ({yr * 12} Bulan)
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Education note flat vs eir */}
        <div className="bg-indigo-50/70 border border-indigo-100 rounded-2xl p-4 text-xs text-indigo-950 space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-indigo-900">
            <HelpCircle className="w-4 h-4 text-indigo-700 shrink-0" />
            <span>Apakah perbezaan Flat Rate vs EIR?</span>
          </div>
          <p className="leading-relaxed text-indigo-900/95">
            Pinjaman sewa beli (kereta) di Malaysia menggunakan pengiraan kadar faedah rata. Faedah dikira atas jumlah pembiayaan asal sepanjang tempoh pinjaman. Ini menjadikan <strong>Kadar Bunga Efektif (EIR)</strong> hampir dua kali ganda dari kadar rata yang diiklankan.
          </p>
        </div>
      </div>

      {/* Results */}
      <div className="lg:col-span-6 space-y-6">
        <div className="bg-indigo-950 text-white p-6 rounded-2xl shadow-md relative overflow-hidden dark">
          <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-indigo-800/10 rounded-full blur-xl pointer-events-none" />

          <span className="text-indigo-300 uppercase tracking-widest text-xs font-semibold">Ansuran Bulanan Sewa Beli</span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight font-mono">
              RM {calculations.monthlyInstallment.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-indigo-300 text-sm">/ bulan</span>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-indigo-800/60 text-sm">
            <div>
              <span className="text-indigo-300/80 text-xs block">Jumlah Pembiayaan</span>
              <span className="font-semibold text-base font-mono">RM {calculations.loanAmount.toLocaleString('en-MY')}</span>
            </div>
            <div>
              <span className="text-indigo-300/80 text-xs block">Jumlah Faedah Saja</span>
              <span className="font-semibold text-base font-mono">RM {calculations.totalInterest.toLocaleString('en-MY', { maximumFractionDigits: 0 })}</span>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              id="save-car-calc-btn"
              onClick={handleSave}
              className="flex-1 bg-indigo-500 hover:bg-indigo-400 text-indigo-950 font-semibold py-2.5 px-4 rounded-lg text-xs sm:text-sm text-center transition shadow-xs flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Simpan Hasil Kiraan
            </button>
          </div>
        </div>

        {/* Dynamic EIR breakdown */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h4 className="text-sm font-semibold text-gray-800">
            Analisis Komparatif Kewangan
          </h4>

          <div className="space-y-3">
            {/* EIR comparison card */}
            <div className="bg-gray-50 rounded-xl p-4 flex items-center justify-between border border-gray-100">
              <div>
                <span className="text-xs text-gray-500 block">Kadar Faedah Rata</span>
                <span className="text-lg font-bold text-gray-800 font-mono">{flatRate}% <span className="text-xs font-normal text-gray-400">(Flat)</span></span>
              </div>
              <div className="h-8 w-px bg-gray-200" />
              <div className="text-right">
                <span className="text-xs text-gray-500 block">Kadar Faedah Efektif (EIR)</span>
                <span className="text-lg font-bold text-indigo-600 font-mono">{(calculations.effectiveRate).toFixed(2)}% <span className="text-xs font-normal text-indigo-400">(EIR)</span></span>
              </div>
            </div>

            {/* Total breakdown list */}
            <div className="space-y-2 text-xs sm:text-sm pt-2">
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-gray-500">Jumlah Bayaran Balik</span>
                <span className="font-medium text-gray-800 font-mono">RM {calculations.totalRepayment.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-50">
                <span className="text-gray-500">Harga Keseluruhan (Penuh)</span>
                <span className="font-medium text-gray-800 font-mono">RM {(calculations.totalRepayment + downpaymentAmount).toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-500">Jumlah Bulan Ansuran</span>
                <span className="font-medium text-gray-800 font-mono">{loanTenure * 12} bulan</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
