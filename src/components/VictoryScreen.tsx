import React, { useState } from "react";
import { Share2, Copy, Check, Compass, Clock, Award, Package } from "lucide-react";
import { playSound } from "../lib/audio";
import { formatPlayTime } from "../data/gameData";

interface VictoryScreenProps {
  playerName: string;
  playTimeSeconds: number;
  completedQuestsCount: number;
  totalQuestsCount: number;
  inventoryCount: number;
  rankLabel: string;
  onContinue: () => void;
}

export default function VictoryScreen({
  playerName,
  playTimeSeconds,
  completedQuestsCount,
  totalQuestsCount,
  inventoryCount,
  rankLabel,
  onContinue,
}: VictoryScreenProps) {
  const [copied, setCopied] = useState(false);

  const formattedTime = formatPlayTime(playTimeSeconds);
  const shareText = `Alhamdulillah! Saya (${playerName}) telah menyelesaikan pembangunan Masjid Agung Demak di Bintoro.io dan meraih pusaka Surya Majapahit!\n\nWaktu Main: ${formattedTime}\nQuest Selesai: ${completedQuestsCount}/${totalQuestsCount}\nBarang Terkumpul: ${inventoryCount}\nGelar: ${rankLabel}`;

  const handleCopySummary = async () => {
    playSound.click();
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  return (
    <main className="bg-[#0d0f1a] text-white min-h-screen flex flex-col items-center justify-center p-4 sm:p-8 relative font-mono overflow-y-auto">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-amber-900/35 via-[#0d0f1a] to-black z-0 pointer-events-none" />
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMjAiIGN5PSIyMCIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjE1LDAsMC4xKSIvPjwvc3ZnPg==')] opacity-40 z-0 pointer-events-none animate-[pulse_4s_linear_infinite]" />

      <div className="z-20 text-center bg-[#181a2a]/90 backdrop-blur-md border-4 border-[#ffb77d] p-6 sm:p-10 shadow-[8px_8px_0_0_rgba(0,0,0,0.65)] max-w-2xl w-full relative pointer-events-auto">
        <button
          type="button"
          onClick={() => {
            playSound.click();
            onContinue();
          }}
          aria-label="Tutup layar kemenangan"
          className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center bg-[#272939] hover:bg-[#ff8c00] text-[#ddc1ae] hover:text-[#1A1C2C] border-2 border-[#564334] transition-colors cursor-pointer"
        >
          <span className="material-symbols-outlined">close</span>
        </button>

        <p className="text-[11px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-2">
          Pusaka Terkumpul
        </p>
        <h1 className="text-3xl sm:text-5xl font-black tracking-[0.18em] text-transparent bg-clip-text bg-gradient-to-b from-yellow-300 to-amber-600 drop-shadow-[0_0_15px_rgba(245,158,11,0.45)] uppercase mb-4 leading-tight select-none">
          KEMENANGAN
        </h1>

        <div className="relative w-36 h-36 sm:w-40 sm:h-40 mx-auto my-5 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-amber-500/40 animate-[spin_12s_linear_infinite]" />
          <div className="absolute inset-2 rounded-full border border-dotted border-yellow-300/30 animate-[spin_16s_linear_infinite_reverse]" />
          <div className="absolute inset-6 rounded-full bg-amber-500/20 blur-xl animate-pulse" />
          <svg
            className="w-24 h-24 sm:w-28 sm:h-28 text-yellow-400 drop-shadow-[0_0_18px_rgba(250,204,21,0.75)] z-10"
            viewBox="0 0 64 64"
            fill="currentColor"
          >
            <g transform="translate(32,32)">
              <polygon points="0,-28 6,-10 28,0 6,10 0,28 -6,10 -28,0 -6,-10" fill="#ffd700" />
              <polygon points="0,-20 5,-7 20,0 5,7 0,20 -5,7 -20,0 -5,-7" fill="#ffa500" transform="rotate(45)" />
              <circle cx="0" cy="0" r="10" fill="#ff8c00" />
              <circle cx="0" cy="0" r="5" fill="#ffd700" />
            </g>
          </svg>
        </div>

        <p className="text-sm sm:text-base mb-6 leading-relaxed text-[#e1e1f7] font-serif">
          Luar biasa, pengembara <b className="text-amber-400 font-mono tracking-wider">{playerName}</b>!{" "}
          Masjid Agung Demak berdiri megah berkat ketekunanmu mengumpulkan pusaka{" "}
          <span className="text-amber-300 font-semibold">Surya Majapahit</span>.
        </p>

        {/* Shareable Stats Card */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 bg-[#101222] border-2 border-[#564334] p-3 sm:p-4 mb-6 text-left tabular-nums">
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#ddc1ae]/80">
              <Clock className="w-3.5 h-3.5 text-amber-400" /> Waktu
            </span>
            <span className="text-sm sm:text-lg font-bold text-white">{formattedTime}</span>
          </div>
          <div className="flex flex-col gap-1 border-x border-[#564334]/60 px-2 sm:px-3">
            <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#ddc1ae]/80">
              <Award className="w-3.5 h-3.5 text-emerald-400" /> Quest
            </span>
            <span className="text-sm sm:text-lg font-bold text-emerald-400">
              {completedQuestsCount}/{totalQuestsCount}
            </span>
          </div>
          <div className="flex flex-col gap-1 pl-1 sm:pl-2">
            <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-[#ddc1ae]/80">
              <Package className="w-3.5 h-3.5 text-[#ffb77d]" /> Muatan
            </span>
            <span className="text-sm sm:text-lg font-bold text-[#ffb77d]">{inventoryCount}</span>
          </div>
          <div className="col-span-3 pt-2 mt-1 border-t border-[#564334]/50 flex items-center justify-between text-[11px] sm:text-xs">
            <span className="text-[#ddc1ae]/70 uppercase tracking-wider">Gelar Terakhir</span>
            <span className="text-amber-300 font-bold">{rankLabel}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => playSound.click()}
            className="flex-1 px-4 py-3 bg-[#25D366]/90 hover:bg-[#25D366] text-[#0b2614] border-2 border-[#166534] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-[0_4px_0_0_rgba(0,0,0,0.45)] active:translate-y-0.5 active:shadow-none"
          >
            <Share2 className="w-4 h-4" />
            Bagikan WhatsApp
          </a>
          <button
            type="button"
            onClick={handleCopySummary}
            className="flex-1 px-4 py-3 bg-[#323445] hover:bg-[#43465e] text-[#ffb77d] border-2 border-[#564334] font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-[0_4px_0_0_rgba(0,0,0,0.45)] active:translate-y-0.5 active:shadow-none cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? "Ringkasan Disalin" : "Salin Ringkasan"}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            playSound.click();
            onContinue();
          }}
          className="mt-4 w-full px-6 py-3.5 bg-gradient-to-r from-[#ff8c00] to-amber-500 hover:from-amber-500 hover:to-yellow-500 text-[#1A1C2C] border-2 border-[#ffb77d] font-black text-xs sm:text-sm uppercase tracking-[0.18em] flex items-center justify-center gap-2 transition-transform hover:scale-[1.01] active:scale-[0.99] shadow-[0_4px_0_0_rgba(0,0,0,0.5)] cursor-pointer"
        >
          <Compass className="w-4 h-4" />
          Lanjutkan Penjelajahan
        </button>
      </div>
    </main>
  );
}
