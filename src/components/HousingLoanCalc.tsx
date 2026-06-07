import { useState, useMemo } from 'react';
import { Home, Percent, Calendar, DollarSign, ShieldAlert, CreditCard, Landmark, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

interface HousingLoanCalcProps {
  onSaveHistory: (title: string, summary: string, details: Record<string, any>) => void;
}

export default function HousingLoanCalc({ onSaveHistory }: HousingLoanCalcProps) {
  // Inputs
  const [propertyPrice, setPropertyPrice] = useState<number>(500000);
  const [downpaymentPercent, setDownpaymentPercent] = useState<number>(10);
  const [downpaymentAmount, setDownpaymentAmount] = useState<number>(50000);
  const [interestRate, setInterestRate] = useState<number>(4.1);
  const [loanTenure, setLoanTenure] = useState<number>(30);
  const [includeFees, setIncludeFees] = useState<boolean>(false);

  // Sync Downpayment percent and amount
  const handlePercentChange = (val: number) => {
    setDownpaymentPercent(val);
    const amt = Math.round((val / 100) * propertyPrice);
    setDownpaymentAmount(amt);
  };

  const handleAmountChange = (val: number) => {
    setDownpaymentAmount(val);
    const pct = Number(((val / propertyPrice) * 100).toFixed(2));
    setDownpaymentPercent(pct);
  };

  const handlePriceChange = (price: number) => {
    setPropertyPrice(price);
    const amt = Math.round((downpaymentPercent / 100) * price);
    setDownpaymentAmount(amt);
  };

  // Calculations
  const calculations = useMemo(() => {
    const loanAmount = Math.max(0, propertyPrice - downpaymentAmount);
    
    // Monthly interest calculation (Reducing Balance)
    const monthlyRate = (interestRate / 100) / 12;
    const totalMonths = loanTenure * 12;
    
    let monthlyInstallment = 0;
    if (monthlyRate === 0) {
      monthlyInstallment = totalMonths > 0 ? loanAmount / totalMonths : 0;
    } else {
      monthlyInstallment = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / 
                           (Math.pow(1 + monthlyRate, totalMonths) - 1);
    }

    if (isNaN(monthlyInstallment) || !isFinite(monthlyInstallment)) {
      monthlyInstallment = 0;
    }

    const totalRepayment = monthlyInstallment * totalMonths;
    const totalInterest = Math.max(0, totalRepayment - loanAmount);

    // Malaysia Stamp Duty Calculations
    // SPA Stamp Duty:
    // First RM100k -> 1%
    // RM100k to RM500k -> 2%
    // RM500k to RM1M -> 3%
    // Above RM1M -> 4%
    let spaStampDuty = 0;
    if (propertyPrice <= 100000) {
      spaStampDuty = propertyPrice * 0.01;
    } else if (propertyPrice <= 500000) {
      spaStampDuty = (100000 * 0.01) + ((propertyPrice - 100000) * 0.02);
    } else if (propertyPrice <= 1000000) {
      spaStampDuty = (100000 * 0.01) + (400000 * 0.02) + ((propertyPrice - 500000) * 0.03);
    } else {
      spaStampDuty = (100000 * 0.01) + (400000 * 0.02) + (500000 * 0.03) + ((propertyPrice - 1000000) * 0.04);
    }

    // Loan Agreement Stamp Duty: 0.5% of total loan amount in Malaysia
    const loanStampDuty = loanAmount * 0.005;

    // SPA Legal Fees in Malaysia (standard scale):
    // First RM500k: 1.25% (Min RM500)
    // Next RM500k (500k - 1M): 1.0%
    let spaLegalFees = 0;
    if (propertyPrice <= 500000) {
      spaLegalFees = Math.max(500, propertyPrice * 0.0125);
    } else {
      spaLegalFees = (500000 * 0.0125) + ((propertyPrice - 500000) * 0.01);
    }

    // Loan Agreement Legal Fees:
    // Similar scale to SPA Legal Fees based on loan amount
    let loanLegalFees = 0;
    if (loanAmount <= 500000) {
      loanLegalFees = Math.max(500, loanAmount * 0.0125);
    } else {
      loanLegalFees = (500000 * 0.0125) + ((loanAmount - 500000) * 0.01);
    }

    const totalEntryCosts = downpaymentAmount + spaStampDuty + loanStampDuty + spaLegalFees + loanLegalFees;

    return {
      downpaymentAmount,
      loanAmount,
      monthlyInstallment,
      totalRepayment,
      totalInterest,
      spaStampDuty,
      loanStampDuty,
      spaLegalFees,
      loanLegalFees,
      totalEntryCosts
    };
  }, [propertyPrice, downpaymentAmount, interestRate, loanTenure]);

  const handleSave = () => {
    const summaryText = `RM${calculations.monthlyInstallment.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/bln (Pinjaman: RM${calculations.loanAmount.toLocaleString('en-MY')})`;
    onSaveHistory(
      'Kalkulator Pinjaman Perumahan',
      summaryText,
      {
        hargaHartanah: propertyPrice,
        wangMuka: downpaymentAmount,
        kadarFaedah: interestRate,
        tempohTahun: loanTenure,
        bulanan: calculations.monthlyInstallment,
        jumlahFaedah: calculations.totalInterest,
        kosPermulaan: calculations.totalEntryCosts
      }
    );
  };

  // Quick select presets
  const presets = [300000, 500000, 750000, 1000000];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="housing-loan-calc">
      {/* Input panel */}
      <div className="lg:col-span-6 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-50 pb-3 flex items-center gap-2">
            <Home className="w-5 h-5 text-emerald-600" />
            Butiran Hartanah & Pinjaman
          </h3>

          {/* Property Price */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium text-gray-700">Harga Hartanah (RM)</label>
              <div className="flex gap-1">
                {presets.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handlePriceChange(val)}
                    className="text-xs px-2 py-1 bg-gray-50 hover:bg-emerald-50 hover:text-emerald-700 rounded-md transition border border-gray-100"
                  >
                    RM{(val / 1000)}k
                  </button>
                ))}
              </div>
            </div>
            <div className="relative rounded-lg shadow-xs">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-400 text-sm font-mono">RM</span>
              </div>
              <input
                id="prop-price-input"
                type="number"
                value={propertyPrice}
                onChange={(e) => handlePriceChange(Math.max(0, Number(e.target.value)))}
                className="block w-full pl-10 pr-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 font-medium focus:outline-hidden focus:border-emerald-500 focus:bg-white transition"
              />
            </div>
          </div>

          {/* Downpayment Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Wang Muka (%)</label>
              <div className="relative rounded-lg shadow-xs">
                <input
                  id="downpayment-pct-input"
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={downpaymentPercent}
                  onChange={(e) => handlePercentChange(Math.max(0, Math.min(100, Number(e.target.value))))}
                  className="block w-full pr-10 pl-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 font-medium focus:outline-hidden focus:border-emerald-500 focus:bg-white transition"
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
                  id="downpayment-amt-input"
                  type="number"
                  value={downpaymentAmount}
                  onChange={(e) => handleAmountChange(Math.max(0, Number(e.target.value)))}
                  className="block w-full pl-10 pr-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 font-medium focus:outline-hidden focus:border-emerald-500 focus:bg-white transition"
                />
              </div>
            </div>
          </div>

          {/* Loan Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Interest Rate */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700 flex items-center gap-1">
                Kadar Faedah Setahun
                <span className="text-xs text-gray-400">(Kadar OPR/BR)</span>
              </label>
              <div className="relative rounded-lg shadow-xs">
                <input
                  id="interest-rate-input"
                  type="number"
                  step="0.05"
                  min="0.1"
                  max="20"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Math.max(0.1, Number(e.target.value)))}
                  className="block w-full pr-10 pl-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 font-medium focus:outline-hidden focus:border-emerald-500 focus:bg-white transition"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <Percent className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            {/* Tenure */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Tempoh Pinjaman (Tahun)</label>
              <div className="relative rounded-lg shadow-xs">
                <input
                  id="loan-tenure-input"
                  type="number"
                  min="1"
                  max="35"
                  value={loanTenure}
                  onChange={(e) => setLoanTenure(Math.max(1, Math.min(35, Number(e.target.value))))}
                  className="block w-full pr-10 pl-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 font-medium focus:outline-hidden focus:border-emerald-500 focus:bg-white transition"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <Calendar className="w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Info banner about Malaysia stamp duty exempt for first home */}
          <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3.5 flex gap-2.5 text-xs text-blue-800">
            <ShieldAlert className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold mb-0.5">Tip Pembelian Pertama Malaysia (Inisiatif i-Miliki):</p>
              <p className="text-blue-700 leading-relaxed">
                Pembeli rumah pertama layak mendapat pengecualian duti setem 100% untuk SPA & Perjanjian Pinjaman bagi hartanah bernilai RM500,000 ke bawah!
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Result panel */}
      <div className="lg:col-span-6 space-y-6">
        <div className="bg-emerald-950 text-white p-6 rounded-2xl shadow-md relative overflow-hidden dark">
          <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-emerald-800/10 rounded-full blur-xl pointer-events-none" />
          
          <span className="text-emerald-300 uppercase tracking-widest text-xs font-semibold">Bayaran Bulanan Anggaran</span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight font-mono">
              RM {calculations.monthlyInstallment.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-emerald-300 text-sm">/ bulan</span>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-emerald-800/60 text-sm">
            <div>
              <span className="text-emerald-300/80 text-xs block">Jumlah Pinjaman</span>
              <span className="font-semibold text-base font-mono">RM {calculations.loanAmount.toLocaleString('en-MY')}</span>
            </div>
            <div>
              <span className="text-emerald-300/80 text-xs block">Jumlah Faedah Dibayar</span>
              <span className="font-semibold text-base font-mono">RM {calculations.totalInterest.toLocaleString('en-MY', { maximumFractionDigits: 0 })}</span>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              id="save-housing-calc-btn"
              onClick={handleSave}
              className="flex-1 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-semibold py-2.5 px-4 rounded-lg text-xs sm:text-sm text-center transition shadow-xs flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Simpan Hasil Kiraan
            </button>
          </div>
        </div>

        {/* Detailed Breakdown / Entry cost */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <Landmark className="w-4 h-4 text-emerald-600" />
            Butiran Kos Permulaan Kemasukan (Estimasi Malaysia)
          </h4>

          <div className="space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between py-1.5 border-b border-gray-50">
              <span className="text-gray-500">Wang Pendahuluan (Downpayment)</span>
              <span className="font-medium text-gray-800 font-mono">RM {calculations.downpaymentAmount.toLocaleString('en-MY')}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-gray-50">
              <span className="text-gray-500 flex items-center gap-1">
                Duti Setem Perjanjian Jual Beli (SPA)
                <span className="group relative text-gray-400 cursor-pointer">
                  🛈
                  <span className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1 p-2 bg-gray-800 text-white text-xxs rounded w-48 z-10 text-center leading-normal">
                    Kadar berperingkat Malaysia: 1% (100k pertama), 2% (400k seterusnya), 3% (berikutnya).
                  </span>
                </span>
              </span>
              <span className="font-medium text-gray-800 font-mono">RM {calculations.spaStampDuty.toLocaleString('en-MY')}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-gray-50">
              <span className="text-gray-500 flex items-center gap-1">
                Duti Setem Perjanjian Pinjaman
                <span className="group relative text-gray-400 cursor-pointer">
                  🛈
                  <span className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1 p-2 bg-gray-800 text-white text-xxs rounded w-40 z-10 text-center leading-normal">
                    Dikenakan kadar tetap 0.5% daripada jumlah pinjaman di Malaysia.
                  </span>
                </span>
              </span>
              <span className="font-medium text-gray-800 font-mono">RM {calculations.loanStampDuty.toLocaleString('en-MY')}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-gray-50">
              <span className="text-gray-500">Yuran Guaman SPA (Estimasi)</span>
              <span className="font-medium text-gray-800 font-mono">RM {calculations.spaLegalFees.toLocaleString('en-MY')}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-gray-50">
              <span className="text-gray-500">Yuran Guaman Pinjaman (Estimasi)</span>
              <span className="font-medium text-gray-800 font-mono">RM {calculations.loanLegalFees.toLocaleString('en-MY')}</span>
            </div>
            <div className="flex justify-between pt-3 font-semibold text-emerald-800 text-sm sm:text-base">
              <span>Jumlah Kos Tunai Diperlukan</span>
              <span className="font-mono">RM {calculations.totalEntryCosts.toLocaleString('en-MY')}</span>
            </div>
          </div>

          <p className="text-[11px] text-gray-400 italic leading-snug">
            * Nota: Amaun di atas adalah anggaran perundangan standard Malaysia. Yuran sebenar tertakluk kepada diskaun firma guaman, penilaian bank, dan struktur MRTA insurans perumahan anda.
          </p>
        </div>
      </div>
    </div>
  );
}
