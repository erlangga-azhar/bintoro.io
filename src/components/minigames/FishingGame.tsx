import React, { useCallback, useEffect, useRef, useState } from "react";
import { playSound } from "../../lib/audio";

type FishingPhase = "idle" | "waiting" | "catching" | "success" | "fail";

interface FishingGameProps {
  isSidebarOpen: boolean;
  showTutorialInitial?: boolean;
  onCatchComplete: () => void;
  onClose: () => void;
}

export default function FishingGame({
  isSidebarOpen,
  showTutorialInitial = false,
  onCatchComplete,
  onClose,
}: FishingGameProps) {
  const [phase, setPhase] = useState<FishingPhase>("idle");
  const [progress, setProgress] = useState(50);
  const [holdTime, setHoldTime] = useState(0);
  const [cooldown, setCooldown] = useState(false);
  const [showTutorial, setShowTutorial] = useState(showTutorialInitial);
  const [sessionCatches, setSessionCatches] = useState(0);

  const waitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const catchIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearAllTimers = useCallback(() => {
    if (waitTimerRef.current) {
      clearTimeout(waitTimerRef.current);
      waitTimerRef.current = null;
    }
    if (cooldownTimerRef.current) {
      clearTimeout(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }
    if (catchIntervalRef.current) {
      clearInterval(catchIntervalRef.current);
      catchIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  useEffect(() => {
    if (phase !== "catching") {
      if (catchIntervalRef.current) {
        clearInterval(catchIntervalRef.current);
        catchIntervalRef.current = null;
      }
      return;
    }

    catchIntervalRef.current = setInterval(() => {
      setProgress((prev) => {
        const next = Math.max(0, prev - 5);
        if (next <= 0) {
          playSound.fail();
          setPhase("fail");
          setHoldTime(0);
          setCooldown(true);
          if (cooldownTimerRef.current) clearTimeout(cooldownTimerRef.current);
          cooldownTimerRef.current = setTimeout(() => setCooldown(false), 1400);
          return 0;
        }

        setHoldTime((ht) => {
          if (next >= 85) {
            const nextHt = ht + (next >= 94 ? 2 : 1);
            if (nextHt >= 24) {
              playSound.victory();
              setSessionCatches((c) => c + 1);
              setPhase("success");
              return 24;
            }
            return nextHt;
          }
          return Math.max(0, ht - 1);
        });

        return next;
      });
    }, 300);

    return () => {
      if (catchIntervalRef.current) {
        clearInterval(catchIntervalRef.current);
        catchIntervalRef.current = null;
      }
    };
  }, [phase]);

  const handleCast = () => {
    if (cooldown) return;
    playSound.click();
    setProgress(50);
    setHoldTime(0);
    setPhase("waiting");
    if (waitTimerRef.current) clearTimeout(waitTimerRef.current);
    waitTimerRef.current = setTimeout(() => {
      playSound.success();
      setPhase("catching");
    }, 1200 + Math.random() * 1800);
  };

  const handleReel = () => {
    playSound.click();
    setProgress((p) => Math.min(100, p + 16));
  };

  const handleReset = () => {
    playSound.click();
    if (waitTimerRef.current) clearTimeout(waitTimerRef.current);
    setPhase("idle");
    setProgress(50);
    setHoldTime(0);
  };

  const handleClose = () => {
    playSound.click();
    clearAllTimers();
    onClose();
  };

  const handleClaimAndClose = () => {
    playSound.click();
    clearAllTimers();
    onCatchComplete();
  };

  const holdPct = Math.round((holdTime / 24) * 100);
  const statusLabel =
    holdTime >= 16
      ? "Hampir didapat!"
      : progress >= 85
        ? "Tahan di zona hijau"
        : "Tarik ke zona hijau";

  return (
    <div
      className={`fixed inset-0 ${isSidebarOpen ? "md:pl-64" : ""} transition-all duration-300 z-[70] bg-black/80 backdrop-blur-sm pointer-events-auto flex items-center justify-center p-4 font-mono`}
    >
      <div className="bg-[#1A1C2C] border-4 border-[#564334] shadow-[8px_8px_0_0_rgba(0,0,0,0.65)] max-w-md w-full p-6 flex flex-col gap-4 relative">
        <div className="flex items-center justify-between border-b-2 border-[#564334] pb-3">
          <div>
            <h2 className="text-xl font-bold text-[#ffb77d] uppercase tracking-wider">
              Memancing
            </h2>
            <p className="text-xs text-[#ddc1ae]/80 tabular-nums">
              Sungai Bintoro · Tangkapan sesi: {sessionCatches}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                playSound.click();
                setShowTutorial((v) => !v);
              }}
              aria-label="Bantuan memancing"
              className="w-10 h-10 bg-[#323445] hover:bg-[#564334] border-2 border-[#564334] text-[#ffb77d] flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">help</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup"
              className="w-10 h-10 bg-[#323445] hover:bg-[#AC3232] border-2 border-[#564334] text-[#e1e1f7] flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        </div>

        {showTutorial && (
          <div className="bg-[#181a2a] border border-[#564334] p-3 text-xs text-[#ddc1ae] space-y-1.5 leading-relaxed">
            <p>1. Klik <strong className="text-white">Lempar Kail</strong> dan tunggu ikan menyambar.</p>
            <p>2. Tekan <strong className="text-white">Tarik!</strong> berulang kali untuk membawa ikan ke zona hijau kanan.</p>
            <p>3. Pertahankan ikan di zona hijau hingga bilah tangkapan mencapai 100%.</p>
          </div>
        )}

        <div className="w-full h-44 bg-[#101222] border-2 border-[#323445] flex flex-col items-center justify-center relative overflow-hidden p-4">
          {phase === "idle" && (
            <>
              <span className="text-5xl mb-2" aria-hidden="true">🎣</span>
              <span className="text-xs text-[#ddc1ae]/80">Siap · Air tenang</span>
            </>
          )}
          {phase === "waiting" && (
            <>
              <span className="text-5xl mb-2 animate-bounce" aria-hidden="true">⏳</span>
              <span className="text-xs text-[#ffb77d]">Menunggu sambaran ikan…</span>
            </>
          )}
          {phase === "catching" && (
            <>
              <span
                className={`text-5xl mb-3 transition-transform duration-150 ${
                  progress >= 85 ? "scale-110 -translate-y-1" : "scale-95"
                }`}
                aria-hidden="true"
              >
                🐟
              </span>
              <div className="w-full space-y-2">
                <div className="flex justify-between text-[11px] tabular-nums">
                  <span className={progress >= 85 ? "text-emerald-400 font-bold" : "text-[#ffb77d]"}>
                    {statusLabel}
                  </span>
                  <span className="text-[#ddc1ae]">Tangkapan {holdPct}%</span>
                </div>
                <div className="w-full h-4 bg-[#181a2a] border border-[#564334] relative overflow-hidden">
                  <div className="absolute top-0 bottom-0 left-[85%] right-0 bg-[#37946E]/35 border-l border-emerald-400" />
                  <div
                    className={`h-full transition-transform duration-150 origin-left ${
                      progress >= 85 ? "bg-[#37946E]" : "bg-[#ff8c00]"
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="w-full h-2.5 bg-[#181a2a] border border-[#564334] overflow-hidden">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-200"
                    style={{ width: `${holdPct}%` }}
                  />
                </div>
              </div>
            </>
          )}
          {phase === "success" && (
            <>
              <span className="text-6xl mb-2" aria-hidden="true">🐠</span>
              <span className="text-sm font-bold text-emerald-400">
                Berhasil menangkap Ikan Bintoro!
              </span>
            </>
          )}
          {phase === "fail" && (
            <>
              <span className="text-5xl mb-2 grayscale" aria-hidden="true">🦴</span>
              <span className="text-sm font-bold text-red-400">
                Ikan terlepas — coba lagi dengan tenang.
              </span>
            </>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {phase === "idle" && (
            <button
              type="button"
              disabled={cooldown}
              onClick={handleCast}
              className={`w-full min-h-[48px] px-4 py-3 font-bold uppercase tracking-wider text-sm border-2 transition-colors cursor-pointer ${
                cooldown
                  ? "bg-slate-700 border-slate-600 text-slate-400 cursor-not-allowed"
                  : "bg-[#2563eb] hover:bg-[#3b82f6] border-[#93c5fd] text-white shadow-[0_4px_0_0_#1e3a8a] active:translate-y-0.5 active:shadow-none"
              }`}
            >
              {cooldown ? "Menyiapkan kail…" : "Lempar Kail"}
            </button>
          )}
          {phase === "waiting" && (
            <div className="flex gap-2">
              <div className="flex-1 min-h-[48px] bg-[#272939] border-2 border-[#564334] text-[#ddc1ae] flex items-center justify-center text-sm">
                Tetap tenang…
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="min-h-[48px] px-4 bg-[#323445] hover:bg-[#564334] border-2 border-[#564334] text-[#e1e1f7] text-sm cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}
          {phase === "catching" && (
            <button
              type="button"
              onClick={handleReel}
              className="w-full min-h-[56px] px-4 py-3 bg-[#ff8c00] hover:bg-[#ffa02b] border-2 border-[#ffb77d] text-[#1A1C2C] font-black text-lg uppercase tracking-wider shadow-[0_4px_0_0_#623200] active:translate-y-0.5 active:shadow-none cursor-pointer"
            >
              Tarik!
            </button>
          )}
          {phase === "success" && (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 min-h-[48px] px-4 py-3 bg-[#272939] hover:bg-[#323445] border-2 border-[#564334] text-[#ffb77d] font-bold text-sm cursor-pointer"
              >
                Mancing Lagi
              </button>
              <button
                type="button"
                onClick={handleClaimAndClose}
                className="flex-1 min-h-[48px] px-4 py-3 bg-[#37946E] hover:bg-emerald-600 border-2 border-emerald-300 text-white font-bold text-sm cursor-pointer"
              >
                Ambil & Tutup
              </button>
            </div>
          )}
          {phase === "fail" && (
            <div className="flex gap-2">
              <button
                type="button"
                disabled={cooldown}
                onClick={handleReset}
                className={`flex-1 min-h-[48px] px-4 py-3 font-bold text-sm border-2 cursor-pointer ${
                  cooldown
                    ? "bg-slate-700 border-slate-600 text-slate-400 cursor-not-allowed"
                    : "bg-[#2563eb] hover:bg-[#3b82f6] border-[#93c5fd] text-white"
                }`}
              >
                {cooldown ? "Tunggu…" : "Coba Lagi"}
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 min-h-[48px] px-4 py-3 bg-[#323445] hover:bg-[#564334] border-2 border-[#564334] text-[#e1e1f7] font-bold text-sm cursor-pointer"
              >
                Tutup
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
