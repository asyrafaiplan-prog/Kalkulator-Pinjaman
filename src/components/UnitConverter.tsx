import { useState, useEffect } from 'react';
import { ArrowLeftRight, HelpCircle, Bookmark, Weight, Compass, Droplet } from 'lucide-react';

interface UnitConverterProps {
  onSaveHistory: (title: string, summary: string, details: Record<string, any>) => void;
}

type ConverterTab = 'land_area' | 'weight' | 'volume';

export default function UnitConverter({ onSaveHistory }: UnitConverterProps) {
  const [activeTab, setActiveTab] = useState<ConverterTab>('land_area');

  // STATE FOR LAND AREA (Base unit: Square Feet / sq_ft)
  const [sqFt, setSqFt] = useState<number>(43560); // Default to 1 Acre
  
  // STATE FOR WEIGHT (Base unit: Grams / grams)
  const [grams, setGrams] = useState<number>(60479); // Default to 100 Kati (1 Pikul) or approx 1 Kati = 604.79g

  // STATE FOR VOLUME (Base unit: Litres / litres)
  const [litres, setLitres] = useState<number>(4.546); // Default to 1 Gantang = 4.546L

  // Constants mapping
  // Land Area (Factors relative to 1 Square Foot)
  const LAND_FACTORS = {
    sq_ft: 1,
    sq_m: 10.76391, // 1 sq m = 10.76391 sq ft
    acre: 43560,    // 1 acre = 43560 sq ft
    hectare: 107639,// 1 hectare = 107639 sq ft
    relong_kedah: 30976, // 1 Relong (Kedah) = 30,976 sq ft
    relong_penang: 58000, // 1 Relong (Penang) = 58,000 sq ft
    jemba: 64,       // 1 Jemba = 64 sq ft
    rantai_persegi: 4356 // 1 Rantai Persegi = 4,356 sq ft
  };

  // Weight / Mass (Factors relative to 1 Gram)
  const WEIGHT_FACTORS = {
    g: 1,
    kg: 1000,       // 1 kg = 1000 g
    lb: 453.59237,  // 1 lb = 453.59g
    tahil: 37.799,  // 1 Tahil = 37.799 g
    kati: 604.79,   // 1 Kati = 604.79 g
    pikul: 60479    // 1 Pikul = 100 Kati = 60479 g
  };

  // Volume (Factors relative to 1 Litre)
  const VOLUME_FACTORS = {
    litre: 1,
    ml: 0.001,
    cupak: 1.13652, // 1 Cupak = 1.13652 L
    gantang: 4.54609 // 1 Gantang = 4 Cupak = 4.54609 L
  };

  // Handle local persistence of current selection for history logs
  const handleSaveLand = () => {
    const summaryText = `Keluasan: ${(sqFt / LAND_FACTORS.relong_kedah).toFixed(2)} Relong (Semak ${(sqFt / 43560).toFixed(2)} Ekar)`;
    onSaveHistory(
      'Penukar Unit Tanah Tradisional',
      summaryText,
      {
        kakiPersegi: sqFt,
        relongKedah: sqFt / LAND_FACTORS.relong_kedah,
        jemba: sqFt / LAND_FACTORS.jemba,
        ekar: sqFt / LAND_FACTORS.acre,
        hektar: sqFt / LAND_FACTORS.hectare
      }
    );
  };

  const handleSaveWeight = () => {
    const summaryText = `Berat: ${(grams / WEIGHT_FACTORS.kati).toFixed(2)} Kati / ${(grams / WEIGHT_FACTORS.pikul).toFixed(2)} Pikul (${(grams / 1000).toFixed(2)} kg)`;
    onSaveHistory(
      'Penukar Unit Berat Tradisional',
      summaryText,
      {
        gram: grams,
        kilogram: grams / 1000,
        pikul: grams / WEIGHT_FACTORS.pikul,
        kati: grams / WEIGHT_FACTORS.kati,
        tahil: grams / WEIGHT_FACTORS.tahil
      }
    );
  };

  const handleSaveVolume = () => {
    const summaryText = `Isipadu: ${(litres / VOLUME_FACTORS.gantang).toFixed(2)} Gantang / ${(litres / VOLUME_FACTORS.cupak).toFixed(2)} Cupak (${litres.toFixed(1)} L)`;
    onSaveHistory(
      'Penukar Unit Isipadu Tradisional',
      summaryText,
      {
        liter: litres,
        gantang: litres / VOLUME_FACTORS.gantang,
        cupak: litres / VOLUME_FACTORS.cupak
      }
    );
  };

  return (
    <div className="space-y-6" id="unit-converter-root">
      {/* Selector Subtabs */}
      <div className="flex border-b border-gray-100 bg-gray-50/50 p-1 rounded-xl">
        <button
          id="tab-area"
          onClick={() => setActiveTab('land_area')}
          className={`flex-1 text-center py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-1.5 ${
            activeTab === 'land_area'
              ? 'bg-white text-indigo-800 shadow-xs border border-gray-100'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <Compass className="w-4 h-4" /> Keluasan Tanah (Relong/Jemba)
        </button>
        <button
          id="tab-weight"
          onClick={() => setActiveTab('weight')}
          className={`flex-1 text-center py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-1.5 ${
            activeTab === 'weight'
              ? 'bg-white text-indigo-800 shadow-xs border border-gray-100'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <Weight className="w-4 h-4" /> Berat Tradisional (Pikul/Kati/Tahil)
        </button>
        <button
          id="tab-volume"
          onClick={() => setActiveTab('volume')}
          className={`flex-1 text-center py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center justify-center gap-1.5 ${
            activeTab === 'volume'
              ? 'bg-white text-indigo-800 shadow-xs border border-gray-100'
              : 'text-gray-500 hover:text-gray-800'
          }`}
        >
          <Droplet className="w-4 h-4" /> Gantang & Cupak Beras
        </button>
      </div>

      {activeTab === 'land_area' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
          {/* Conversions form */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-base font-semibold text-gray-800 mb-4">
              Grid Penukar Ukuran Tanah Malaysia (Kemasukan Sebaris)
            </h3>
            
            <p className="text-xs text-gray-500 mb-4 leading-relaxed">
              Ubah mana-mana nilai di bawah. Seluruh kotak yang lain akan dikira secara serasi (real-time).
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Relong Kedah */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Relong Kedah/Perlis (1 Relong = 30,976 kp)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-relong-kedah"
                    type="number"
                    value={Number((sqFt / LAND_FACTORS.relong_kedah).toFixed(4))}
                    onChange={(e) => setSqFt(Math.max(0, Number(e.target.value) * LAND_FACTORS.relong_kedah))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">Relong</span>
                  </div>
                </div>
              </div>

              {/* Jemba */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Jemba (1 Jemba = 64 kp)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-jemba"
                    type="number"
                    value={Number((sqFt / LAND_FACTORS.jemba).toFixed(2))}
                    onChange={(e) => setSqFt(Math.max(0, Number(e.target.value) * LAND_FACTORS.jemba))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">Jemba</span>
                  </div>
                </div>
              </div>

              {/* Rantai Persegi */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Rantai Persegi / Square Chain (4,356 kp)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-rantai"
                    type="number"
                    value={Number((sqFt / LAND_FACTORS.rantai_persegi).toFixed(4))}
                    onChange={(e) => setSqFt(Math.max(0, Number(e.target.value) * LAND_FACTORS.rantai_persegi))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">Rantai P.</span>
                  </div>
                </div>
              </div>

              {/* Ekar */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Ekar / Acre (43,560 kp)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-ekar"
                    type="number"
                    value={Number((sqFt / LAND_FACTORS.acre).toFixed(4))}
                    onChange={(e) => setSqFt(Math.max(0, Number(e.target.value) * LAND_FACTORS.acre))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">Acre</span>
                  </div>
                </div>
              </div>

              {/* Kaki Persegi */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Kaki Persegi (sq ft)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-sq-ft"
                    type="number"
                    value={Number(sqFt.toFixed(2))}
                    onChange={(e) => setSqFt(Math.max(0, Number(e.target.value)))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">sq ft</span>
                  </div>
                </div>
              </div>

              {/* Meter Persegi */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Meter Persegi (sq m)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-sq-m"
                    type="number"
                    value={Number((sqFt / LAND_FACTORS.sq_m).toFixed(2))}
                    onChange={(e) => setSqFt(Math.max(0, Number(e.target.value) * LAND_FACTORS.sq_m))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">m²</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                id="save-unit-land-btn"
                onClick={handleSaveLand}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-5 rounded-lg text-xs sm:text-sm transition flex items-center gap-1"
              >
                Simpan Rekod Penukaran Tanah
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 text-xs text-indigo-900 space-y-2">
              <span className="font-bold text-indigo-950 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-indigo-650" />
                Info Ukuran Tanah Kedah/Perlis
              </span>
              <p className="leading-relaxed">
                Di utara Semenanjung Malaysia (Kedah, Perlis, sebahagian Pulau Pinang), <strong>Relong</strong> dan <strong>Jemba</strong> adalah ukuran utama geran atau dokumen tanah tradisional lama:
              </p>
              <ul className="list-disc pl-4 space-y-1 text-indigo-950/90 font-medium">
                <li>1 Jemba = 64 Kaki Persegi</li>
                <li>1 Penjuru = 24 Jemba (1,536 kp)</li>
                <li>1 Relong Kedah = 4 Penjuru = 480 Jemba = 30,976 Kaki Persegi</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'weight' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
          {/* Weight panel */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-base font-semibold text-gray-800 mb-4 font-sans">
              Grid Penukar Berat Tradisional Malaysia (Kati / Pikul / Tahil)
            </h3>

            <p className="text-xs text-gray-500 mb-4 leading-relaxed">
              Sesuai digunakan untuk menukar jisim komoditi getah, kelapa sawit, buah durian, herba ubat cina, ataupun emas ketul ke metrik moden.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Pikul */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Pikul (1 Pikul = 100 Kati = 60.48 kg)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-pikul"
                    type="number"
                    value={Number((grams / WEIGHT_FACTORS.pikul).toFixed(4))}
                    onChange={(e) => setGrams(Math.max(0, Number(e.target.value) * WEIGHT_FACTORS.pikul))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">Pikul</span>
                  </div>
                </div>
              </div>

              {/* Kati */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Kati (1 Kati = 16 Tahil = 604.79g)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-kati"
                    type="number"
                    value={Number((grams / WEIGHT_FACTORS.kati).toFixed(4))}
                    onChange={(e) => setGrams(Math.max(0, Number(e.target.value) * WEIGHT_FACTORS.kati))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">Kati</span>
                  </div>
                </div>
              </div>

              {/* Tahil */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Tahil (1 Tahil = 37.8g)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-tahil"
                    type="number"
                    value={Number((grams / WEIGHT_FACTORS.tahil).toFixed(2))}
                    onChange={(e) => setGrams(Math.max(0, Number(e.target.value) * WEIGHT_FACTORS.tahil))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">Tahil</span>
                  </div>
                </div>
              </div>

              {/* KG */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Kilogram (kg)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-kg"
                    type="number"
                    value={Number((grams / 1000).toFixed(4))}
                    onChange={(e) => setGrams(Math.max(0, Number(e.target.value) * 1000))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">kg</span>
                  </div>
                </div>
              </div>

              {/* Gram */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Gram (g)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-grams"
                    type="number"
                    value={Number(grams.toFixed(2))}
                    onChange={(e) => setGrams(Math.max(0, Number(e.target.value)))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">g</span>
                  </div>
                </div>
              </div>

              {/* Pounds */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Pound (lb)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-pounds"
                    type="number"
                    value={Number((grams / WEIGHT_FACTORS.lb).toFixed(4))}
                    onChange={(e) => setGrams(Math.max(0, Number(e.target.value) * WEIGHT_FACTORS.lb))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">lb</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                id="save-unit-weight-btn"
                onClick={handleSaveWeight}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-5 rounded-lg text-xs sm:text-sm transition flex items-center gap-1"
              >
                Simpan Penukaran Berat
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 text-xs text-indigo-900 space-y-2">
              <span className="font-bold text-indigo-950 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-indigo-650" />
                Asal Usul Jisim Tradisional Malaysia
              </span>
              <p className="leading-relaxed">
                Diperkenalkan di Tanah Melayu hasil perdagangan Dinasti China ratusan tahun lepas, unit Pikul dan Kati diiktiraf di sisi undang-undang (Weights and Measures Act 1972) walaupun pasaran digital beralih kepada Kilogram:
              </p>
              <ul className="list-disc pl-4 space-y-1 text-indigo-950/90 font-medium">
                <li>1 Tahil = 37.799 Gram</li>
                <li>1 Kati = 16 Tahil = 604.79 Gram</li>
                <li>1 Pikul = 100 Kati = 60.479 Kilogram</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'volume' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
          {/* Volume Form */}
          <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h3 className="text-base font-semibold text-gray-800 mb-4 font-sans">
              Penukar Isipadu Tradisional (Gantang / Cupak)
            </h3>

            <p className="text-xs text-gray-500 mb-4 leading-relaxed">
              Unit Gantang dan Cupak sangat lazim bagi pesawah tanah melayu ketika menyukat isipadu beras, tepung, minyak kelapa, atau bijirin kering sebelum alat timbangan moden wujud.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Gantang */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Gantang (1 Gantang = 4 Cupak = 4.55 L)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-gantang"
                    type="number"
                    value={Number((litres / VOLUME_FACTORS.gantang).toFixed(4))}
                    onChange={(e) => setLitres(Math.max(0, Number(e.target.value) * VOLUME_FACTORS.gantang))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">Gantang</span>
                  </div>
                </div>
              </div>

              {/* Cupak */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Cupak (1 Cupak = 1.137 L)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-cupak"
                    type="number"
                    value={Number((litres / VOLUME_FACTORS.cupak).toFixed(4))}
                    onChange={(e) => setLitres(Math.max(0, Number(e.target.value) * VOLUME_FACTORS.cupak))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">Cupak</span>
                  </div>
                </div>
              </div>

              {/* Litre */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 block">Litre (L)</label>
                <div className="relative rounded-lg shadow-xs">
                  <input
                    id="input-litres"
                    type="number"
                    value={Number(litres.toFixed(4))}
                    onChange={(e) => setLitres(Math.max(0, Number(e.target.value)))}
                    className="block w-full px-3 py-2 bg-gray-50/50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-hidden font-mono"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <span className="text-xs text-gray-400 font-bold">Litre</span>
                  </div>
                </div>
              </div>

              {/* Equiv Rice Weight (Kg) */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-605 block">Estimasi Berat Beras (KG)</label>
                <div className="relative rounded-lg shadow-xs bg-emerald-50/40 p-2.5 border border-emerald-100 text-xs text-emerald-800">
                  <p className="font-semibold mb-0.5">~ {((litres / VOLUME_FACTORS.gantang) * 3.6).toFixed(2)} kg Beras</p>
                  <p className="text-xxs text-emerald-700 leading-none">Anggaran berat 1 Gantang Beras Bersih bersamaan 3.6kg hasil tuaian.</p>
                </div>
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                id="save-unit-volume-btn"
                onClick={handleSaveVolume}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-5 rounded-lg text-xs sm:text-sm transition flex items-center gap-1"
              >
                Simpan Penukaran Sukatan
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 text-xs text-indigo-900 space-y-2">
              <span className="font-bold text-indigo-950 flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-indigo-650" />
                Kaitan Gantang, Cupak & Zakat Fitrah
              </span>
              <p className="leading-relaxed">
                Sukatan Gantang/Cupak juga dikaitkan rapat dengan penentuan kadar Zakat Fitrah di parlimen negeri-negeri Malaysia. Kadar zakat asas (1 cupak / segantang) disamakan kepada sukatan beras ruji standard seberat kira-kira 2.7kg ke 2.76kg, diselaraskan mengikut uruf pasaran harga beras putih harian tempatan.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
