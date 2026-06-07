import { useState, useMemo } from 'react';
import { HelpCircle, CheckCircle2, TrendingUp, Calculator, ShieldAlert, Award, ReceiptText } from 'lucide-react';

interface EpfCalcProps {
  onSaveHistory: (title: string, summary: string, details: Record<string, any>) => void;
}

export default function EpfCalc({ onSaveHistory }: EpfCalcProps) {
  const [monthlySalary, setMonthlySalary] = useState<number>(4500);
  const [epfRate, setEpfRate] = useState<number>(11); // Standard employee contribution
  const [hasSpouse, setHasSpouse] = useState<boolean>(false);
  const [childrenCount, setChildrenCount] = useState<number>(0);
  const [epfEmployerRate, setEpfEmployerRate] = useState<'standard' | 'custom'>('standard');
  const [customEmployerRate, setCustomEmployerRate] = useState<number>(13);

  const calculations = useMemo(() => {
    // 1. EPF Calculations
    const epfEmployeeContribution = monthlySalary * (epfRate / 100);
    
    let epfEmployerPercent = 13;
    if (epfEmployerRate === 'standard') {
      // In Malaysia, employer pays 13% for wage <= 5000, and 12% for wage > 5000
      epfEmployerPercent = monthlySalary <= 5000 ? 13 : 12;
    } else {
      epfEmployerPercent = customEmployerRate;
    }
    const epfEmployerContribution = monthlySalary * (epfEmployerPercent / 100);

    // 2. SOCSO Calculations (As of Sept 2024, salary ceiling increased from RM5k to RM6k)
    const socsoCeiling = 6000;
    const socsoSalaryBase = Math.min(monthlySalary, socsoCeiling);
    
    // SOCSO Employee rate: approx 0.5% of salary, Employer rate: approx 1.75% of salary
    const socsoEmployeeContrib = socsoSalaryBase * 0.005;
    const socsoEmployerContrib = socsoSalaryBase * 0.0175;

    // 3. EIS Calculations (As of Sept 2024, salary ceiling increased from RM5k to RM6k)
    const eisCeiling = 6000;
    const eisSalaryBase = Math.min(monthlySalary, eisCeiling);
    
    // EIS is 0.2% Employee and 0.2% Employer
    const eisEmployeeContrib = eisSalaryBase * 0.002;
    const eisEmployerContrib = eisSalaryBase * 0.002;

    // 4. PCB (LHDN Monthly Tax Deduction Estimator)
    // Dynamic progressive calculation (Year of Assessment 2024/2025 Malaysia)
    const annualGross = monthlySalary * 12;
    
    // Tax reliefs:
    const reliefIndividual = 9000;
    const reliefSpouse = hasSpouse ? 4000 : 0;
    const reliefChildren = childrenCount * 2000;
    // EPF relief is actual epf contribution capped at RM4,000 (sometimes combined with life insurance)
    const reliefEPF = Math.min(4000, epfEmployeeContribution * 12);
    
    const totalReliefs = reliefIndividual + reliefSpouse + reliefChildren + reliefEPF;
    const taxableIncome = Math.max(0, annualGross - totalReliefs);

    // Progressive Brackets Calculation
    let annualTax = 0;
    let tempIncome = taxableIncome;

    const brackets = [
      { limit: 5000, rate: 0 },
      { limit: 15000, rate: 0.01 }, // 5,001 - 20,000
      { limit: 15000, rate: 0.03 }, // 20,001 - 35,000
      { limit: 15000, rate: 0.06 }, // 35,001 - 50,000
      { limit: 20000, rate: 0.11 }, // 50,001 - 70,000
      { limit: 30000, rate: 0.19 }, // 70,001 - 100,000
      { limit: 150000, rate: 0.25 }, // 100,001 - 250,000
      { limit: 150000, rate: 0.26 }, // 250,001 - 400,000
    ];

    for (let i = 0; i < brackets.length; i++) {
      const b = brackets[i];
      if (tempIncome <= 0) break;
      const taxableInThisBracket = Math.min(tempIncome, b.limit);
      annualTax += taxableInThisBracket * b.rate;
      tempIncome -= taxableInThisBracket;
    }

    // Above 400,000 bracket rate is roughly 28%
    if (tempIncome > 0) {
      annualTax += tempIncome * 0.28;
    }

    const monthlyPCB = annualTax / 12;

    // Total deductions
    const totalEmployeeDeductions = epfEmployeeContribution + socsoEmployeeContrib + eisEmployeeContrib + monthlyPCB;
    const netSalary = Math.max(0, monthlySalary - totalEmployeeDeductions);
    const totalEmployerCost = monthlySalary + epfEmployerContribution + socsoEmployerContrib + eisEmployerContrib;

    return {
      epfEmployeeContribution,
      epfEmployerPercent,
      epfEmployerContribution,
      socsoEmployeeContrib,
      socsoEmployerContrib,
      eisEmployeeContrib,
      eisEmployerContrib,
      monthlyPCB,
      totalEmployeeDeductions,
      netSalary,
      totalEmployerCost
    };
  }, [monthlySalary, epfRate, hasSpouse, childrenCount, epfEmployerRate, customEmployerRate]);

  const handleSave = () => {
    const summaryText = `Bersih: RM${calculations.netSalary.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (Kasar: RM${monthlySalary.toLocaleString('en-MY')})`;
    onSaveHistory(
      'Kalkulator Gaji & Caruman',
      summaryText,
      {
        gajiKasar: monthlySalary,
        epfKadarPekerja: epfRate,
        gajiBersih: calculations.netSalary,
        pcbCukai: calculations.monthlyPCB,
        carumanEPFPekerja: calculations.epfEmployeeContribution,
        carumanSOCSOPekerja: calculations.socsoEmployeeContrib,
        carumanEISPekerja: calculations.eisEmployeeContrib
      }
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="epf-socso-calc">
      {/* Inputs */}
      <div className="lg:col-span-5 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <h3 className="text-lg font-semibold text-gray-800 border-b border-gray-50 pb-3 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-sky-600" />
            Butiran Pendapatan & Borang Cukai
          </h3>

          {/* Gaji Kasar */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Gaji Pokok / Kasar Bulanan (RM)</label>
            <div className="relative rounded-lg shadow-xs">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-400 text-sm font-mono">RM</span>
              </div>
              <input
                id="monthly-salary-input"
                type="number"
                value={monthlySalary}
                onChange={(e) => setMonthlySalary(Math.max(0, Number(e.target.value)))}
                className="block w-full pl-10 pr-3 py-2.5 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 font-medium focus:outline-hidden focus:border-sky-500 focus:bg-white transition"
              />
            </div>
          </div>

          {/* EPF Rate */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Kadar Caruman KWSP Pekerja</label>
            <div className="grid grid-cols-3 gap-2">
              {[11, 9, 0].map((rate) => (
                <button
                  key={rate}
                  type="button"
                  onClick={() => setEpfRate(rate)}
                  className={`py-2 px-3 text-xs sm:text-sm font-semibold rounded-lg border transition duration-150 ${
                    epfRate === rate
                      ? 'bg-sky-50 border-sky-300 text-sky-700'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-600'
                  }`}
                >
                  {rate}% {rate === 11 ? '(Standard)' : ''}
                </button>
              ))}
            </div>
          </div>

          {/* Employer Rate Options */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">Kadar KWSP Majikan</label>
            <div className="flex gap-4">
              <label className="inline-flex items-center text-sm text-gray-700 font-medium cursor-pointer">
                <input
                  id="employer-rate-standard"
                  type="radio"
                  checked={epfEmployerRate === 'standard'}
                  onChange={() => setEpfEmployerRate('standard')}
                  className="rounded-full text-sky-600 focus:ring-sky-500 mr-2"
                />
                Ikut Tangga Gaji (12% / 13%)
              </label>
              <label className="inline-flex items-center text-sm text-gray-700 font-medium cursor-pointer">
                <input
                  id="employer-rate-custom"
                  type="radio"
                  checked={epfEmployerRate === 'custom'}
                  onChange={() => setEpfEmployerRate('custom')}
                  className="rounded-full text-sky-600 focus:ring-sky-500 mr-2"
                />
                Kadar Tetap/Kustom
              </label>
            </div>
            {epfEmployerRate === 'custom' && (
              <div className="relative rounded-lg shadow-xs mt-2">
                <input
                  id="custom-employer-rate"
                  type="number"
                  value={customEmployerRate}
                  onChange={(e) => setCustomEmployerRate(Math.max(0, Number(e.target.value)))}
                  className="block w-full pr-10 pl-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <span className="text-gray-400 font-mono text-sm">%</span>
                </div>
              </div>
            )}
          </div>

          {/* Tax Relief Details for basic PCB */}
          <div className="pt-3 border-t border-gray-50 space-y-3">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">Pelepasan PCB Cukai LHDN</span>
            
            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700 font-medium flex flex-col">
                <span>Pasangan (Suami/Isteri)</span>
                <span className="text-xxs text-gray-400">Pelepasan RM4,000 jika tiada pendapatan</span>
              </label>
              <input
                id="spouse-relief-check"
                type="checkbox"
                checked={hasSpouse}
                onChange={(e) => setHasSpouse(e.target.checked)}
                className="w-5 h-5 text-sky-600 border-gray-300 rounded focus:ring-sky-500"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="text-sm text-gray-700 font-medium flex flex-col">
                <span>Bilangan Anak di bawah tanggungan</span>
                <span className="text-xxs text-gray-400">Pelepasan RM2,000 seorang</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                  className="w-8 h-8 font-bold border border-gray-200 rounded-md bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-600"
                >
                  -
                </button>
                <span className="w-5 text-center font-bold text-gray-700">{childrenCount}</span>
                <button
                  type="button"
                  onClick={() => setChildrenCount(Math.min(10, childrenCount + 1))}
                  className="w-8 h-8 font-bold border border-gray-200 rounded-md bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-600"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic warning about SOCSO/EIS Sept 24 salary cap increase to RM6,000 */}
        <div className="bg-sky-50 border border-sky-100 rounded-2xl p-4 text-xs text-sky-900 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-sky-950">
            <Award className="w-4 h-4 text-sky-700" />
            <span>Kadar Siling Perkeso Terkini (RM6,000)</span>
          </div>
          <p className="leading-relaxed">
            Berkuatkuasa bermula September 2024, had siling caruman PERKESO (SOCSO) dan EIS telah dilaraskan dari RM5,000 kepada RM6,000 sebulan bagi meningkatkan perlindungan pekerja di Malaysia.
          </p>
        </div>
      </div>

      {/* Results View */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-sky-950 text-white p-6 rounded-2xl shadow-md relative overflow-hidden dark">
          <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-sky-850/10 rounded-full blur-xl pointer-events-none" />

          <span className="text-sky-300 uppercase tracking-widest text-xs font-semibold">Gaji Bersih Diterima (Take-home Pay)</span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl sm:text-4xl font-extrabold tracking-tight font-mono text-emerald-300">
              RM {calculations.netSalary.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-sky-800/60 text-sm">
            <div>
              <span className="text-sky-300/80 text-xs block">Jumlah Potongan Gaji</span>
              <span className="font-semibold text-base font-mono">RM {calculations.totalEmployeeDeductions.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
            <div>
              <span className="text-sky-300/80 text-xs block">Jumlah Kos Majikan</span>
              <span className="font-semibold text-base font-mono">RM {calculations.totalEmployerCost.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              id="save-epf-calc-btn"
              onClick={handleSave}
              className="flex-1 bg-sky-500 hover:bg-sky-400 text-sky-950 font-semibold py-2.5 px-4 rounded-lg text-xs sm:text-sm text-center transition shadow-xs flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" /> Simpan Anggaran Slip Gaji
            </button>
          </div>
        </div>

        {/* Paycheck breakdown simulation */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <ReceiptText className="w-4 h-4 text-sky-600" />
            Butiran Slip Penyata Anggaran Gaji (Bulanan)
          </h4>

          <div className="space-y-2 text-xs sm:text-sm">
            {/* Income */}
            <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-50">
              <span className="text-xs font-semibold text-emerald-800 tracking-wider uppercase block mb-1">Gaji & Pendapatan</span>
              <div className="flex justify-between py-1">
                <span className="text-gray-600">Gaji Pokok / Kasar</span>
                <span className="font-medium text-emerald-800 font-mono">RM {monthlySalary.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Employee Deductions */}
            <div className="bg-rose-50/40 p-3 rounded-lg border border-rose-50/60 space-y-1.5">
              <span className="text-xs font-semibold text-rose-800 tracking-wider uppercase block mb-1">Potongan Pekerja</span>
              <div className="flex justify-between py-0.5 border-b border-rose-100/30">
                <span className="text-gray-600">KWSP / EPF ({epfRate}%)</span>
                <span className="font-medium text-rose-700 font-mono">-RM {calculations.epfEmployeeContribution.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between py-0.5 border-b border-rose-100/30">
                <span className="text-gray-600">PERKESO / SOCSO (Siling RM6K)</span>
                <span className="font-medium text-rose-700 font-mono">-RM {calculations.socsoEmployeeContrib.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between py-0.5 border-b border-rose-100/30">
                <span className="text-gray-600">SIP / EIS (Siling RM6K)</span>
                <span className="font-medium text-rose-700 font-mono">-RM {calculations.eisEmployeeContrib.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between py-0.5 font-medium">
                <span className="text-gray-600">Cukai PCB LHDN (Estimasi)</span>
                <span className="text-rose-700 font-mono">-RM {calculations.monthlyPCB.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>

            {/* Employer Contributions */}
            <div className="bg-gray-50 p-3 rounded-lg border border-gray-100 space-y-1">
              <span className="text-xs font-semibold text-gray-500 tracking-wider uppercase block mb-1">Caruman Majikan (Kos Sampingan)</span>
              <div className="flex justify-between py-0.5 border-b border-gray-100">
                <span className="text-gray-600">KWSP / EPF Majikan ({calculations.epfEmployerPercent}%)</span>
                <span className="font-medium text-gray-800 font-mono">RM {calculations.epfEmployerContribution.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between py-0.5 border-b border-gray-100">
                <span className="text-gray-600">SOCSO Majikan (Siling RM6K)</span>
                <span className="font-medium text-gray-800 font-mono">RM {calculations.socsoEmployerContrib.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between py-0.5 font-medium">
                <span className="text-gray-600">EIS Majikan (Siling RM6K)</span>
                <span className="text-gray-800 font-mono">RM {calculations.eisEmployerContrib.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
