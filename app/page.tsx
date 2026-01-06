"use client";

import Decimal from "decimal.js";
import { useState, useMemo } from "react";

// --- TIPE DATA (TYPESCRIPT) ---
type Factor = {
  id: string;
  nama: string;
  weight: number;
};

type Alternative = {
  id: string;
  nama: string;
  scores: Record<string, number>;
};

type EvaluationResult = {
  rank: number;
  nama: string;
  details: Record<string, number>;
  totalScore: number;
};

export default function Home() {
  const [factors, setFactors] = useState<Factor[]>([
    { id: "f1", nama: "Harga", weight: 0.4 },
    { id: "f2", nama: "Kualitas", weight: 0.3 },
    { id: "f3", nama: "Pelayanan", weight: 0.3 },
  ]);

  const [alternatives, setAlternatives] = useState<Alternative[]>([
    { id: "a1", nama: "Vendor A", scores: { f1: 80, f2: 70, f3: 85 } },
    { id: "a2", nama: "Vendor B", scores: { f1: 60, f2: 90, f3: 75 } },
  ]);

  const [results, setResults] = useState<EvaluationResult[] | null>(null);

  // --- FUNGSI PRINT ---
  const handlePrint = () => {
    window.print();
  };

  const handleAddFactor = () => {
    setFactors((prev) => [
      ...prev,
      { id: crypto.randomUUID(), nama: "", weight: 0 },
    ]);
  };

  const handleRemoveFactor = (id: string) => {
    if (factors.length === 1) return;
    setFactors((prev) => prev.filter((f) => f.id !== id));
  };

  const updateFactor = (id: string, field: keyof Factor, value: any) => {
    setFactors((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const handleAddAlternative = () => {
    setAlternatives((prev) => [
      ...prev,
      { id: crypto.randomUUID(), nama: "", scores: {} },
    ]);
  };

  const handleRemoveAlternative = (id: string) => {
    if (alternatives.length === 1) return;
    setAlternatives((prev) => prev.filter((a) => a.id !== id));
  };

  const updateAlternativeName = (id: string, value: string) => {
    setAlternatives((prev) =>
      prev.map((a) => (a.id === id ? { ...a, nama: value } : a))
    );
  };

  const updateAlternativeScore = (
    altId: string,
    factorId: string,
    value: number
  ) => {
    setAlternatives((prev) =>
      prev.map((a) =>
        a.id === altId
          ? { ...a, scores: { ...a.scores, [factorId]: value } }
          : a
      )
    );
  };

  const calculateMFEP = () => {
    const calculated: EvaluationResult[] = alternatives.map((alt) => {
      let totalWeightedEval = new Decimal(0);
      const details: Record<string, number> = {};
      factors.forEach((factor) => {
        const rawScore = new Decimal(alt.scores[factor.id] || 0);
        const weight = new Decimal(factor.weight);
        const weightedScore = rawScore.times(weight);
        details[factor.id] = weightedScore.toNumber();
        totalWeightedEval = totalWeightedEval.plus(weightedScore);
      });
      return {
        rank: 0,
        nama: alt.nama || "Tanpa Nama",
        details: details,
        totalScore: totalWeightedEval.toNumber(),
      };
    });

    calculated.sort((a, b) => b.totalScore - a.totalScore);
    const finalResults = calculated.map((item, index) => ({
      ...item,
      rank: index + 1,
    }));
    setResults(finalResults);
  };

  const totalWeight = useMemo(() => {
    return factors
      .reduce((acc, f) => acc + (Number(f.weight) || 0), 0)
      .toFixed(2);
  }, [factors]);

  return (
    <main className="min-h-screen bg-slate-50 p-8 font-sans text-slate-800">
      <div className="max-w-6xl mx-auto">
        {/* HEADER & TOMBOL PRINT */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
          <div className="text-center md:text-left">
            <h1 className="text-3xl font-extrabold text-blue-700 mb-2">
              Metode MFEP
            </h1>
            <p className="text-slate-500">Multi-Factor Evaluation Process</p>
          </div>

          <button
            onClick={handlePrint}
            className="print:hidden flex items-center gap-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold py-2 px-6 rounded-lg shadow-sm transition-all">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
              />
            </svg>
            Cetak Laporan (PDF)
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* KOLOM KIRI (INPUT) - DISEMBUNYIKAN SAAT PRINT */}
          <div className="lg:col-span-4 space-y-6 print:hidden">
            <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-slate-700">
                  1. Faktor & Bobot
                </h2>
                <button
                  onClick={handleAddFactor}
                  className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded hover:bg-blue-200">
                  + Tambah Faktor
                </button>
              </div>
              <div className="space-y-3">
                {factors.map((f, i) => (
                  <div key={f.id} className="flex gap-2 items-center">
                    <input
                      className="flex-1 border border-slate-300 rounded px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                      value={f.nama}
                      onChange={(e) =>
                        updateFactor(f.id, "nama", e.target.value)
                      }
                      placeholder={`Faktor ${i + 1}`}
                    />
                    <input
                      type="number"
                      step="0.01"
                      className="w-20 border border-slate-300 rounded px-2 py-1.5 text-sm text-center outline-none focus:ring-2 focus:ring-blue-500"
                      value={f.weight}
                      onChange={(e) =>
                        updateFactor(
                          f.id,
                          "weight",
                          parseFloat(e.target.value) || 0
                        )
                      }
                    />
                    {factors.length > 1 && (
                      <button
                        onClick={() => handleRemoveFactor(f.id)}
                        className="text-red-400 hover:text-red-600">
                        &times;
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <div
                className={`mt-4 text-xs font-semibold text-right p-2 rounded ${
                  Number(totalWeight) === 1
                    ? "bg-green-100 text-green-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}>
                Total Weight: {totalWeight}{" "}
                {Number(totalWeight) !== 1 && "(Seharusnya 1.0)"}
              </div>
            </section>

            <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold text-slate-700">
                  2. Alternatif
                </h2>
                <button
                  onClick={handleAddAlternative}
                  className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded hover:bg-blue-200">
                  + Tambah Alternatif
                </button>
              </div>
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {alternatives.map((alt, idx) => (
                  <div
                    key={alt.id}
                    className="border p-3 rounded-lg bg-slate-50 relative">
                    <button
                      onClick={() => handleRemoveAlternative(alt.id)}
                      className="absolute top-2 right-2 text-slate-300 hover:text-red-500">
                      ✕
                    </button>
                    <input
                      className="w-full font-semibold bg-transparent border-b border-slate-300 mb-3 focus:border-blue-500 outline-none"
                      value={alt.nama}
                      onChange={(e) =>
                        updateAlternativeName(alt.id, e.target.value)
                      }
                      placeholder="Nama Alternatif"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      {factors.map((f) => (
                        <div key={f.id}>
                          <label className="text-[10px] text-slate-500 uppercase">
                            {f.nama || "Faktor"}
                          </label>
                          <input
                            type="text"
                            className="w-full border border-slate-200 rounded px-2 py-1 text-sm"
                            value={alt.scores[f.id] || ""}
                            onChange={(e) =>
                              updateAlternativeScore(
                                alt.id,
                                f.id,
                                parseFloat(e.target.value)
                              )
                            }
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <button
              onClick={calculateMFEP}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg shadow-lg transition-all">
              Hitung Sekarang
            </button>
          </div>

          {/* KOLOM KANAN (HASIL) - AKAN MELEBAR SAAT PRINT */}
          <div className="lg:col-span-8 print:col-span-12">
            {/* <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 min-h-[500px] print:border-none print:shadow-none">
              <h2 className="text-xl font-bold text-slate-800 mb-6 border-b pb-2">
                Hasil Analisis Keputusan
              </h2>

              {!results ? (
                <div className="h-64 flex flex-col items-center justify-center text-slate-400 print:hidden">
                  <p>Masukkan data dan klik Hitung untuk melihat hasil.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left border-collapse">
                    <thead className="bg-slate-100 text-slate-600 font-bold">
                      <tr>
                        <th className="px-4 py-3 text-center border">Rank</th>
                        <th className="px-4 py-3 border">Alternatif</th>
                        {factors.map((f) => (
                          <th
                            key={f.id}
                            className="px-4 py-3 text-right text-xs border">
                            {f.nama || "F"}
                            <div className="text-[9px] font-normal opacity-60">
                              W: {f.weight}
                            </div>
                          </th>
                        ))}
                        <th className="px-4 py-3 text-right bg-blue-50 text-blue-700 border">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((res) => (
                        <tr
                          key={res.rank}
                          className="hover:bg-slate-50 border-b">
                          <td className="px-4 py-3 text-center font-bold">
                            {res.rank}
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            {res.nama}
                            {res.rank === 1 && (
                              <span className="ml-2 text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                                Terbaik
                              </span>
                            )}
                          </td>
                          {factors.map((f) => (
                            <td key={f.id} className="px-4 py-3 text-right">
                              {res.details[f.id]?.toFixed(2)}
                            </td>
                          ))}
                          <td className="px-4 py-3 text-right font-bold text-blue-700 bg-blue-50/30">
                            {res.totalScore.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="mt-8 hidden print:block text-xs text-slate-400 text-right">
                    Dicetak pada: {new Date().toLocaleString("id-ID")}
                  </div>
                </div>
              )}
            </section> */}
            {/* KOLOM KANAN: HASIL */}
            <div className="lg:col-span-8 space-y-8">
              <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 min-h-[500px] print:border-none print:shadow-none">
                <h2 className="text-xl font-bold text-slate-800 mb-6 border-b pb-2 flex justify-between items-center">
                  Tahapan Perhitungan MFEP
                  <span className="text-xs font-normal text-slate-400 print:hidden">
                    MFEP
                  </span>
                </h2>

                {!results ? (
                  <div className="h-64 flex flex-col items-center justify-center text-slate-400 print:hidden">
                    <p>
                      Masukkan data dan klik Hitung untuk melihat proses
                      perhitungan.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-10">
                    {/* STEP 1: TABEL EVALUASI FAKTOR */}
                    <div>
                      <h3 className="text-sm font-bold text-blue-600 mb-3 flex items-center gap-2">
                        <span className="bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">
                          1
                        </span>
                        Factor Evaluation (Nilai Mentah)
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left border border-slate-100">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-3 py-2 border">Alternatif</th>
                              {factors.map((f) => (
                                <th
                                  key={f.id}
                                  className="px-3 py-2 border text-right">
                                  {f.nama || "F"}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {alternatives.map((alt) => (
                              <tr key={alt.id}>
                                <td className="px-3 py-2 border font-medium">
                                  {alt.nama || "Tanpa Nama"}
                                </td>
                                {factors.map((f) => (
                                  <td
                                    key={f.id}
                                    className="px-3 py-2 border text-right">
                                    {alt.scores[f.id] || 0}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* STEP 2: TABEL BOBOT EVALUASI (WEIGHTED EVALUATION) */}
                    <div>
                      <h3 className="text-sm font-bold text-blue-600 mb-3 flex items-center gap-2">
                        <span className="bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">
                          2
                        </span>
                        Weighted Evaluation (Nilai × Bobot)
                      </h3>
                      <p className="text-[10px] text-slate-400 mb-2 italic">
                        * Rumus: Nilai Faktor × Bobot Faktor
                      </p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left border border-slate-100">
                          <thead className="bg-slate-50">
                            <tr>
                              <th className="px-3 py-2 border">Alternatif</th>
                              {factors.map((f) => (
                                <th
                                  key={f.id}
                                  className="px-3 py-2 border text-right">
                                  {f.nama} <br />{" "}
                                  <span className="font-normal opacity-60">
                                    ({f.weight})
                                  </span>
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {results.map((res) => (
                              <tr key={res.nama}>
                                <td className="px-3 py-2 border font-medium">
                                  {res.nama}
                                </td>
                                {factors.map((f) => (
                                  <td
                                    key={f.id}
                                    className="px-3 py-2 border text-right text-blue-600">
                                    {res.details[f.id]?.toFixed(2)}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* STEP 3: HASIL AKHIR & RANKING */}
                    <div>
                      <h3 className="text-sm font-bold text-blue-600 mb-3 flex items-center gap-2">
                        <span className="bg-blue-600 text-white w-5 h-5 rounded-full flex items-center justify-center text-[10px]">
                          3
                        </span>
                        Total Weighted Evaluation (Ranking)
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm text-left border-collapse shadow-sm">
                          <thead className="bg-blue-600 text-white">
                            <tr>
                              <th className="px-4 py-3 text-center border-b">
                                Rank
                              </th>
                              <th className="px-4 py-3 border-b">Alternatif</th>
                              <th className="px-4 py-3 text-right border-b">
                                Total Score (TWE)
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {results.map((res) => (
                              <tr
                                key={res.rank}
                                className={`${
                                  res.rank === 1 ? "bg-blue-50" : "bg-white"
                                } border-b`}>
                                <td className="px-4 py-3 text-center font-bold text-slate-500">
                                  #{res.rank}
                                </td>
                                <td className="px-4 py-3 font-semibold">
                                  {res.nama}
                                  {res.rank === 1 && (
                                    <span className="ml-2 text-[10px] bg-green-500 text-white px-2 py-0.5 rounded-full">
                                      Score Tertinggi
                                    </span>
                                  )}
                                </td>
                                <td className="px-4 py-3 text-right font-bold text-blue-700">
                                  {res.totalScore.toFixed(2)}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div className="hidden print:block pt-10 text-[10px] text-slate-400">
                      <p>
                        Laporan ini dihasilkan secara otomatis menggunakan
                        Sistem Pendukung Keputusan Metode MFEP.
                      </p>
                      <p>Waktu Cetak: {new Date().toLocaleString("id-ID")}</p>
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
