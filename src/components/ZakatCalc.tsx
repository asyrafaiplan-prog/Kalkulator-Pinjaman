import { useState, useMemo } from 'react';
import { Percent, HelpCircle, CheckCircle2, Bookmark, Coins, HelpCircle as HelpIcon, TrendingUp, Info } from 'lucide-react';

interface ZakatCalcProps {
  onSaveHistory: (title: string, summary: string, details: Record<string, any>) => void;
}

type ZakatTab = 'pendapatan' | 'emas_simpanan';

export default function ZakatCalc({ onSaveHistory }: ZakatCalcProps) {
  const [activeTab, setActiveTab] = useState<ZakatTab>('pendapatan');

  // Common State
  const [goldPriceG, setGoldPriceG] = useState<number>(385); // Approx current 2026 Gold price in RM/gram

  // Zakat Pendapatan State
  const [incomeCalculationType, setIncomeCalculationType] = useState<'kasar' | 'bersih'>('bersih');
  const [monthlyGrossIncome, setMonthlyGrossIncome] = useState<number>(6000);
  const [annualBonus, setAnnualBonus] = useState<number>(5000);
  const [otherIncome, setOtherIncome] = useState<number>(0);
  
  // Had Kifayah (Deductions)
  const [deductSelf, setDeductSelf] = useState<number>(12000); // Selangor/Wilayah rate
  const [wifeCount, setWifeCount] = useState<number>(1);
  const [childrenDeductCount, setChildrenDeductCount] = useState<number>(2);
  const [parentsDeduction, setParentsDeduction] = useState<boolean>(false);
  const [studyDeduction, setStudyDeduction] = useState<boolean>(false);
  const [epfDeductionAmt, setEpfDeductionAmt] = useState<number>(7500); // Standard annual EPF

  // Zakat Emas & Simpanan State
  const [savingsAmount, setSavingsAmount] = useState<number>(15000);
  const [goldKeptWeight, setGoldKeptWeight] = useState<number>(0); // Kept (Not Worn)
  const [goldWornWeight, setGoldWornWeight] = useState<number>(0); // Worn (Jewelry)
  const [malaysianState, setMalaysianState] = useState<string>('selangor');

  // Uruf values according to State Zakat boards (g)
  const stateUrufLimit: Record<string, number> = {
    wilayah: 800,
    selangor: 800,
    perak: 500,
    johor: 85,
    kedah: 170,
    kelantan: 150,
    terengganu: 150,
    pulau_pinang: 165,
    perlis: 170,
    melaka: 180,
    negeri_sembilan: 200,
    pahang: 200,
    sabah: 150,
    sarawak: 90
  };

  const stateNames: Record<string, string> = {
    wilayah: 'Kuala Lumpur / Putrajaya',
    selangor: 'Selangor',
    perak: 'Perak',
    johor: 'Johor',
    kedah: 'Kedah',
    kelantan: 'Kelantan',
    terengganu: 'Terengganu',
    pulau_pinang: 'Pulau Pinang',
    perlis: 'Perlis',
    melaka: 'Melaka',
    negeri_sembilan: 'Negeri Sembilan',
    pahang: 'Pahang',
    sabah: 'Sabah',
    sarawak: 'Sarawak'
  };

  // Calculations
  const calculations = useMemo(() => {
    // Current Year Nisab = Price of 85 grams of gold
    const nisabValue = goldPriceG * 85;

    // --- ZAKAT PENDAPATAN ---
    const totalAnnualGrossIncome = (monthlyGrossIncome * 12) + annualBonus + otherIncome;
    
    // Calculate custom Had Kifayah
    let totalDeductions = deductSelf;
    totalDeductions += wifeCount * 5000;
    totalDeductions += childrenDeductCount * 2000;
    if (parentsDeduction) totalDeductions += 4000;
    if (studyDeduction) totalDeductions += 3000;
    totalDeductions += epfDeductionAmt;

    const netIncomeForZakat = Math.max(0, totalAnnualGrossIncome - totalDeductions);
    
    // Choose base to calculate zakat on
    const taxableBaseIncome = incomeCalculationType === 'kasar' ? totalAnnualGrossIncome : netIncomeForZakat;
    
    // If taxable income passes Nisab, 2.5% is due
    const isIncomeObligated = totalAnnualGrossIncome >= nisabValue;
    const incomeZakatOwed = isIncomeObligated ? taxableBaseIncome * 0.025 : 0;


    // --- ZAKAT EMAS & SIMPANAN ---
    // 1. Zakat Simpanan (Savings lowest balance over lunar year)
    const isSavingsObligated = savingsAmount >= nisabValue;
    const savingsZakatOwed = isSavingsObligated ? savingsAmount * 0.025 : 0;

    // 2. Emas Simpan (Nisab 85g)
    const isGoldKeptObligated = goldKeptWeight >= 85;
    const goldKeptZakatOwed = isGoldKeptObligated ? (goldKeptWeight * goldPriceG) * 0.025 : 0;

    // 3. Emas Worn (Nisab is State Uruf)
    const activeUruf = stateUrufLimit[malaysianState] || 800;
    const isGoldWornObligated = goldWornWeight >= activeUruf;
    // Note: Zakat is paid on the entire weight if it exceeds Uruf
    const goldWornZakatOwed = isGoldWornObligated ? (goldWornWeight * goldPriceG) * 0.025 : 0;

    const totalEmasSimpananZakatOwed = savingsZakatOwed + goldKeptZakatOwed + goldWornZakatOwed;

    return {
      nisabValue,
      totalAnnualGrossIncome,
      totalDeductions,
      netIncomeForZakat,
      isIncomeObligated,
      incomeZakatOwed,
      savingsZakatOwed,
      goldKeptZakatOwed,
      goldWornZakatOwed,
      totalEmasSimpananZakatOwed,
      activeUruf
    };
  }, [
    goldPriceG,
    incomeCalculationType,
    monthlyGrossIncome,
    annualBonus,
    otherIncome,
    deductSelf,
    wifeCount,
    childrenDeductCount,
    parentsDeduction,
    studyDeduction,
    epfDeductionAmt,
    savingsAmount,
    goldKeptWeight,
    goldWornWeight,
    malaysianState
  ]);

  const handleSaveIncome = () => {
    const summaryText = `Zakat Pendapatan: RM${calculations.incomeZakatOwed.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/Thn (Gaji Kasar Tahunan: RM${calculations.totalAnnualGrossIncome.toLocaleString('en-MY')})`;
    onSaveHistory(
      'Zakat Pendapatan Malaysia',
      summaryText,
      {
        kadarEmasSemasa: goldPriceG,
        nisabTahunan: calculations.nisabValue,
        pendapatanTahunan: calculations.totalAnnualGrossIncome,
        tolakanHadKifayah: calculations.totalDeductions,
        bakiZakat: calculations.netIncomeForZakat,
        zakatDikenakan: calculations.incomeZakatOwed
      }
    );
  };

  const handleSaveAssets = () => {
    const summaryText = `Zakat Harta: RM${calculations.totalEmasSimpananZakatOwed.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (Simpanan: RM${savingsAmount.toLocaleString('en-MY')}, Emas: ${goldKeptWeight + goldWornWeight}g)`;
    onSaveHistory(
      'Zakat Wang Simpanan & Emas',
      summaryText,
      {
        kadarEmasSemasa: goldPriceG,
        nisabHarta: calculations.nisabValue,
        jumlahSimpanan: savingsAmount,
        beratEmasSimpan: goldKeptWeight,
        beratEmasPerhiasan: goldWornWeight,
        negeriUruf: malaysianState,
        zakatDikenakan: calculations.totalEmasSimpananZakatOwed
      }
    );
  };

  return (
    <div className="space-y-6" id="zakat-calculator-root">
      {/* Selection Tabs */}
      <div className="flex border-b border-gray-100 bg-gray-50/50 p-1 rounded-xl">
        <button
          id="tab-zakat-pendapatan"
          onClick={() => setActiveTab('pendapatan')}
          className={`flex-1 text-center py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
            activeTab === 'pendapatan'
              ? 'bg-white text-emerald-800 shadow-xs border border-gray-100'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          Zakat Pendapatan (Gaji)
        </button>
        <button
          id="tab-zakat-emas"
          onClick={() => setActiveTab('emas_simpanan')}
          className={`flex-1 text-center py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
            activeTab === 'emas_simpanan'
              ? 'bg-white text-emerald-800 shadow-xs border border-gray-100'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          Zakat Emas & Wang Simpanan
        </button>
      </div>

      {/* Global Config: Gold Price */}
      <div className="bg-emerald-50/60 p-4 rounded-xl border border-emerald-100/60 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-emerald-900">
          <Coins className="w-5 h-5 text-emerald-600 shrink-0" />
          <div className="text-left">
            <span className="text-xs text-emerald-800/80 font-medium block">Nisab Semasa (Anggaran Malaysia)</span>
            <span className="text-sm font-bold">
              Emas 85g = RM {calculations.nisabValue.toLocaleString('en-MY', { maximumFractionDigits: 0 })}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-xs font-semibold text-emerald-800 whitespace-nowrap">Harga Emas 999 Semasa (RM/Gram):</label>
          <input
            id="gold-price-input"
            type="number"
            value={goldPriceG}
            onChange={(e) => setGoldPriceG(Math.max(100, Number(e.target.value)))}
            className="w-24 px-2.5 py-1 text-xs bg-white text-emerald-950 font-bold border border-emerald-200 rounded-lg text-center focus:outline-hidden"
          />
        </div>
      </div>

      {activeTab === 'pendapatan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
          {/* Zakat Pendapatan Inputs */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5">
              <h3 className="text-base font-semibold text-gray-800 border-b border-gray-50 pb-2.5 flex items-center justify-between">
                <span>Butiran Pendapatan Tahunan</span>
                <span className="text-xs text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-sm">Haram & Halal</span>
              </h3>

              {/* Monthly Income */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700">Gaji Pokok Kasar Bulanan (RM)</label>
                <div className="relative rounded-lg shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-400 text-sm font-mono">RM</span>
                  </div>
                  <input
                    id="monthly-gross-zakat"
                    type="number"
                    value={monthlyGrossIncome}
                    onChange={(e) => setMonthlyGrossIncome(Math.max(0, Number(e.target.value)))}
                    className="block w-full pl-10 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Bonus / Other Annual */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">Bonus Tahunan (RM)</label>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-400 text-xs font-mono">RM</span>
                    </div>
                    <input
                      id="annual-bonus-zakat"
                      type="number"
                      value={annualBonus}
                      onChange={(e) => setAnnualBonus(Math.max(0, Number(e.target.value)))}
                      className="block w-full pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700">Hasil Sampingan Lain (RM)</label>
                  <div className="relative rounded-lg">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-gray-400 text-xs font-mono">RM</span>
                    </div>
                    <input
                      id="other-income-zakat"
                      type="number"
                      value={otherIncome}
                      onChange={(e) => setOtherIncome(Math.max(0, Number(e.target.value)))}
                      className="block w-full pl-8 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Computation Type */}
              <div className="space-y-2 pt-2 border-t border-gray-50">
                <label className="text-sm font-semibold text-gray-700 block">Kaedah Pengiraan Zakat</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    id="zakat-method-gross"
                    onClick={() => setIncomeCalculationType('kasar')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition ${
                      incomeCalculationType === 'kasar'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-gray-50 border-gray-100 hover:bg-gray-100 text-gray-500'
                    }`}
                  >
                    Kaedah Kasar (2.5% Tanpa Tolakan)
                  </button>
                  <button
                    id="zakat-method-net"
                    onClick={() => setIncomeCalculationType('bersih')}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition ${
                      incomeCalculationType === 'bersih'
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                        : 'bg-gray-50 border-gray-100 hover:bg-gray-100 text-gray-500'
                    }`}
                  >
                    Kaedah Tolakan Had Kifayah
                  </button>
                </div>
              </div>

              {/* Deductions details */}
              {incomeCalculationType === 'bersih' && (
                <div className="p-3 bg-gray-50/70 border border-gray-100 rounded-xl space-y-3 animate-fadeIn">
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-widest block">Daftar Tanggungan Had Kifayah (Setahun)</span>
                  
                  <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
                    <div>
                      <span className="block mb-1">Pasangan (RM5,000/seorang)</span>
                      <select
                        id="wife-count-select"
                        value={wifeCount}
                        onChange={(e) => setWifeCount(Number(e.target.value))}
                        className="w-full p-1.5 bg-white border border-gray-200 rounded-md"
                      >
                        {[0, 1, 2, 3, 4].map(n => <option key={n} value={n}>{n} Pasangan</option>)}
                      </select>
                    </div>
                    <div>
                      <span className="block mb-1">Anak Bawah Tanggungan (RM2,000)</span>
                      <select
                        id="children-zakat-select"
                        value={childrenDeductCount}
                        onChange={(e) => setChildrenDeductCount(Number(e.target.value))}
                        className="w-full p-1.5 bg-white border border-gray-200 rounded-md"
                      >
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map(n => <option key={n} value={n}>{n} Orang Anak</option>)}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        id="parent-deduct-check"
                        type="checkbox"
                        checked={parentsDeduction}
                        onChange={(e) => setParentsDeduction(e.target.checked)}
                        className="rounded text-emerald-600"
                      />
                      Penjagaan Ibu Bapa (+RM4,000)
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        id="study-deduct-check"
                        type="checkbox"
                        checked={studyDeduction}
                        onChange={(e) => setStudyDeduction(e.target.checked)}
                        className="rounded text-emerald-600"
                      />
                      Pendidikan Saraf/Anak (+RM3,000)
                    </label>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-gray-500 block">Jumlah Caruman Kumpulan Wang Simpanan Pekerja (KWSP) Tahunan</label>
                    <input
                      id="epf-deduct-amt-zakat"
                      type="number"
                      value={epfDeductionAmt}
                      onChange={(e) => setEpfDeductionAmt(Math.max(0, Number(e.target.value)))}
                      className="w-full p-1.5 text-xs bg-white border border-gray-200 rounded-md"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Results Pendapatan */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-emerald-950 text-white p-6 rounded-2xl shadow-md relative overflow-hidden dark">
              <span className="text-emerald-300 uppercase tracking-widest text-xs font-semibold">Tuntutan Zakat Pendapatan</span>
              
              <div className="mt-2 text-3xl font-extrabold font-mono text-white">
                RM {calculations.incomeZakatOwed.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                <span className="text-emerald-400 text-sm font-normal"> / setahun</span>
              </div>

              {!calculations.isIncomeObligated && (
                <div className="mt-3 bg-emerald-900/60 p-2.5 rounded-lg border border-emerald-800 flex items-center gap-2 text-xs text-emerald-300">
                  <Info className="w-4 h-4 shrink-0" />
                  <span>Pendapatan tahunan anda tidak mencukupi had Nisab RM {calculations.nisabValue.toLocaleString('en-MY', { maximumFractionDigits: 0 })}. Zakat tidak diwajibkan.</span>
                </div>
              )}

              {calculations.isIncomeObligated && (
                <div className="mt-2 text-xs text-emerald-300">
                  Bersamaan: <strong>RM {(calculations.incomeZakatOwed / 12).toFixed(2)} / bulan</strong>
                </div>
              )}

              <div className="mt-6 pt-5 border-t border-emerald-900 flex gap-3">
                <button
                  id="save-zakat-salary-btn"
                  onClick={handleSaveIncome}
                  disabled={calculations.incomeZakatOwed <= 0}
                  className={`flex-1 font-semibold py-2.5 px-4 rounded-lg text-xs sm:text-sm text-center transition flex items-center justify-center gap-1.5 ${
                    calculations.incomeZakatOwed > 0
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950 shadow-xs'
                      : 'bg-emerald-900/40 text-emerald-700 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" /> Simpan Taksiran Zakat
                </button>
              </div>
            </div>

            {/* Calculations Log */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-gray-500 tracking-wider uppercase">Ringkasan Pengiraan Pendapatan</h4>
              <div className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-500">Gross Income Setahun (A)</span>
                  <span className="font-semibold text-gray-800 font-mono">RM {calculations.totalAnnualGrossIncome.toLocaleString('en-MY')}</span>
                </div>
                {incomeCalculationType === 'bersih' && (
                  <>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-500">Jumlah Tolakan Had Kifayah (B)</span>
                      <span className="font-semibold text-rose-600 font-mono">-RM {calculations.totalDeductions.toLocaleString('en-MY')}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="text-gray-500">Baki Pendapatan Layak Zakat (A - B)</span>
                      <span className="font-semibold text-emerald-700 font-mono">RM {calculations.netIncomeForZakat.toLocaleString('en-MY')}</span>
                    </div>
                  </>
                )}
                <div className="flex justify-between py-1 font-medium text-emerald-800">
                  <span>Kadar Zakat (2.5%)</span>
                  <span>2.5 %</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'emas_simpanan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
          {/* Asset calculations */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-5">
              <h3 className="text-base font-semibold text-gray-800 border-b border-gray-50 pb-2.5 flex items-center gap-1.5">
                <Coins className="w-5 h-5 text-amber-500" />
                Butiran Wang Simpanan & Nilai Emas
              </h3>

              {/* Wang Simpanan */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-gray-700 flex flex-col">
                  <span>Jumlah Wang Simpanan Halal (RM)</span>
                  <span className="text-xxs text-gray-400">Jumlah baki terendah akaun bank/simpanan dalam tempoh setahun (Haul).</span>
                </label>
                <div className="relative rounded-lg shadow-xs">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-400 text-sm font-mono">RM</span>
                  </div>
                  <input
                    id="savings-amount-zakat"
                    type="number"
                    value={savingsAmount}
                    onChange={(e) => setSavingsAmount(Math.max(0, Number(e.target.value)))}
                    className="block w-full pl-10 pr-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Emas Simpan vs Perhiasan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-gray-50">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 flex flex-col">
                    <span>Emas Simpanan / Bar (gram)</span>
                    <span className="text-xxs text-gray-400">Emas yang tidak dipakai (Nisab 85g)</span>
                  </label>
                  <input
                    id="gold-kept-weight-zakat"
                    type="number"
                    value={goldKeptWeight}
                    onChange={(e) => setGoldKeptWeight(Math.max(0, Number(e.target.value)))}
                    className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-gray-700 flex flex-col">
                    <span>Emas Perhiasan (gram)</span>
                    <span className="text-xxs text-gray-400">Emas yang dipakai (Kadar Uruf Negeri)</span>
                  </label>
                  <input
                    id="gold-worn-weight-zakat"
                    type="number"
                    value={goldWornWeight}
                    onChange={(e) => setGoldWornWeight(Math.max(0, Number(e.target.value)))}
                    className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-hidden"
                  />
                </div>
              </div>

              {/* State selection for Uruf */}
              <div className="space-y-1.5 pt-2">
                <label className="text-sm font-medium text-gray-700 block">Negeri Mastautin (Untuk Nilai Uruf Emas)</label>
                <select
                  id="malaysian-state-zakat"
                  value={malaysianState}
                  onChange={(e) => setMalaysianState(e.target.value)}
                  className="block w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800"
                >
                  {Object.entries(stateNames).map(([key, name]) => (
                    <option key={key} value={key}>
                      {name} (Uruf: {stateUrufLimit[key]}g)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Asset results details */}
          <div className="lg:col-span-6 space-y-6">
            <div className="bg-emerald-950 text-white p-6 rounded-2xl shadow-md relative overflow-hidden dark">
              <span className="text-emerald-300 uppercase tracking-widest text-xs font-semibold">Taksiran Zakat Simpanan & Emas</span>

              <div className="mt-2 text-3xl font-extrabold font-mono text-white">
                RM {calculations.totalEmasSimpananZakatOwed.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>

              <div className="mt-6 pt-5 border-t border-emerald-900 flex gap-3">
                <button
                  id="save-zakat-assets-btn"
                  onClick={handleSaveAssets}
                  disabled={calculations.totalEmasSimpananZakatOwed <= 0}
                  className={`flex-1 font-semibold py-2.5 px-4 rounded-lg text-xs sm:text-sm text-center transition flex items-center justify-center gap-1.5 ${
                    calculations.totalEmasSimpananZakatOwed > 0
                      ? 'bg-emerald-500 hover:bg-emerald-400 text-emerald-950 shadow-xs'
                      : 'bg-emerald-900/40 text-emerald-700 cursor-not-allowed'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" /> Simpan Taksiran Harta
                </button>
              </div>
            </div>

            {/* Assets specific log */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-gray-500 tracking-wider uppercase">Pecahan Kiraan Zakat Harta</h4>
              
              <div className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-500">Zakat Wang Simpanan</span>
                  <span className="font-semibold text-gray-800 font-mono">RM {calculations.savingsZakatOwed.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-500">Zakat Emas Simpan (Bukan Perhiasan)</span>
                  <span className="font-semibold text-gray-800 font-mono">RM {calculations.goldKeptZakatOwed.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>

                <div className="flex justify-between py-1">
                  <span className="text-gray-500">Zakat Emas Perhiasan (Uruf: {calculations.activeUruf}g)</span>
                  <span className="font-semibold text-gray-800 font-mono">RM {calculations.goldWornZakatOwed.toLocaleString('en-MY', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
