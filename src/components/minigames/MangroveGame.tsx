import React, { useMemo, useState } from "react";
import { playSound } from "../../lib/audio";

type PlotKind = "water" | "rock" | "planted";

interface MangroveGameProps {
  isSidebarOpen: boolean;
  onComplete: () => void;
  onClose: () => void;
}

const TARGET_PLANTED = 5;

const INITIAL_LAYOUTS: PlotKind[][] = [
  ["water", "rock", "water", "rock", "water", "water", "water", "rock", "rock"],
  ["rock", "water", "water", "water", "rock", "rock", "water", "water", "rock"],
  ["water", "water", "rock", "water", "water", "rock", "rock", "water", "rock"],
];

export default function MangroveGame({
  isSidebarOpen,
  onComplete,
  onClose,
}: MangroveGameProps) {
  const [layoutSeed, setLayoutSeed] = useState(0);
  const baseLayout = useMemo(
    () => INITIAL_LAYOUTS[layoutSeed % INITIAL_LAYOUTS.length],
    [layoutSeed]
  );

  const [plots, setPlots] = useState<PlotKind[]>(baseLayout);
  const [feedback, setFeedback] = useState(
    "Pilih 5 petak air payau untuk menanam bibit bakau bersama Kakek Rawa."
  );
  const [feedbackTone, setFeedbackTone] = useState<"neutral" | "good" | "warn">("neutral");
  const [hintIdx, setHintIdx] = useState<number | null>(null);

  const plantedCount = plots.filter((p) => p === "planted").length;
  const isComplete = plantedCount >= TARGET_PLANTED;

  const handlePlotClick = (idx: number) => {
    if (isComplete) return;
    const cell = plots[idx];
    if (cell === "planted") return;

    if (cell === "rock") {
      playSound.fail();
      setFeedback("Batu karang terlalu keras untuk bibit—pilih petak air payau.");
      setFeedbackTone("warn");
      return;
    }

    playSound.success();
    const next = plots.map((item, i) => (i === idx ? "planted" : item));
    setPlots(next);
    setHintIdx(null);

    const count = next.filter((p) => p === "planted").length;
    if (count >= TARGET_PLANTED) {
      playSound.victory();
      setFeedback("Sabuk hijau pesisir tumbuh subur! Kakek Rawa menyiapkan Gelang Akar untukmu.");
      setFeedbackTone("good");
    } else {
      setFeedback(`Bibit tertanam (${count}/${TARGET_PLANTED}). Akar bakau menahan ombak pasang.`);
      setFeedbackTone("good");
    }
  };

  const handleHint = () => {
    playSound.click();
    const nextWater = plots.findIndex((p) => p === "water");
    if (nextWater >= 0) {
      setHintIdx(nextWater);
      setFeedback("Petunjuk: petak bercahaya aman untuk akar bakau.");
      setFeedbackTone("neutral");
    }
  };

  const handleReset = () => {
    playSound.click();
    const nextSeed = layoutSeed + 1;
    setLayoutSeed(nextSeed);
    setPlots(INITIAL_LAYOUTS[nextSeed % INITIAL_LAYOUTS.length]);
    setHintIdx(null);
    setFeedback("Area pesisir baru siap. Tanam 5 bibit bakau di air payau.");
    setFeedbackTone("neutral");
  };

  return (
    <div
      className={`fixed inset-0 ${isSidebarOpen ? "md:pl-64" : ""} transition-all duration-300 z-[70] bg-black/80 backdrop-blur-sm pointer-events-auto flex items-center justify-center p-4 font-mono`}
    >
      <div className="bg-[#1A1C2C] border-4 border-[#564334] shadow-[8px_8px_0_0_rgba(0,0,0,0.65)] max-w-md w-full p-6 flex flex-col gap-4 relative">
        <div className="flex items-center justify-between border-b-2 border-[#564334] pb-3">
          <div>
            <h2 className="text-xl font-bold text-[#ffb77d] uppercase tracking-wider">
              Tanam Bakau
            </h2>
            <p className="text-xs text-[#ddc1ae]/80 tabular-nums">
              Pesisir Morodamak · Tertanam: {plantedCount}/{TARGET_PLANTED}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound.click();
              onClose();
            }}
            aria-label="Tutup"
            className="w-10 h-10 bg-[#323445] hover:bg-[#AC3232] border-2 border-[#564334] text-[#e1e1f7] flex items-center justify-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        <div
          className={`p-3 border text-xs leading-relaxed ${
            feedbackTone === "good"
              ? "bg-[#37946E]/20 border-[#37946E] text-emerald-200"
              : feedbackTone === "warn"
                ? "bg-[#AC3232]/20 border-[#AC3232] text-red-200"
                : "bg-[#181a2a] border-[#564334] text-[#ddc1ae]"
          }`}
        >
          {feedback}
        </div>

        {/* 3x3 Coastal Grid */}
        <div className="grid grid-cols-3 gap-2.5 bg-[#101222] p-3 border-2 border-[#323445]">
          {plots.map((plot, idx) => {
            const isHinted = hintIdx === idx && plot === "water";
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handlePlotClick(idx)}
                aria-label={
                  plot === "planted"
                    ? "Bibit bakau tertanam"
                    : plot === "rock"
                      ? "Batu karang"
                      : "Petak air payau"
                }
                className={`min-h-[76px] border-2 flex flex-col items-center justify-center gap-1 transition-transform duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb77d] ${
                  plot === "planted"
                    ? "bg-[#234d36] border-[#37946E] text-emerald-200 scale-[0.98]"
                    : plot === "rock"
                      ? "bg-[#2a2d3d] border-[#4a4f66] text-slate-300 hover:bg-[#34384c]"
                      : isHinted
                        ? "bg-[#1f4d6b] border-[#e9c400] text-amber-200 scale-[1.02]"
                        : "bg-[#173d59] border-[#326b91] text-sky-100 hover:bg-[#1f5175] active:scale-95"
                }`}
              >
                <span className="text-3xl leading-none" aria-hidden="true">
                  {plot === "planted" ? "🌱" : plot === "rock" ? "🪨" : "🌊"}
                </span>
                <span className="text-[10px] tracking-wide">
                  {plot === "planted"
                    ? "Tumbuh"
                    : plot === "rock"
                      ? "Batu"
                      : isHinted
                        ? "Tanam sini"
                        : "Air payau"}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex gap-2">
          {!isComplete ? (
            <>
              <button
                type="button"
                onClick={handleHint}
                className="flex-1 min-h-[44px] px-4 py-2 bg-[#272939] hover:bg-[#323445] border-2 border-[#564334] text-[#ffb77d] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Petunjuk
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 min-h-[44px] px-4 py-2 bg-[#272939] hover:bg-[#323445] border-2 border-[#564334] text-[#ddc1ae] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Acak Ulang
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                playSound.click();
                onComplete();
              }}
              className="w-full min-h-[48px] px-4 py-3 bg-[#37946E] hover:bg-emerald-600 border-2 border-emerald-300 text-white font-bold uppercase tracking-wider text-sm cursor-pointer shadow-[0_4px_0_0_#1e4d38] active:translate-y-0.5 active:shadow-none"
            >
              Terima Gelang Akar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
