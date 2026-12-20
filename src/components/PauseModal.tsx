import React from "react";
import { Volume2, VolumeX, Music, Bell } from "lucide-react";
import { playSound } from "../lib/audio";
import { formatPlayTime } from "../data/gameData";

interface PauseModalProps {
  isSidebarOpen: boolean;
  showSettings: boolean;
  isFullscreen: boolean;
  lowGraphics: boolean;
  volume: number;
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  playTimeSeconds: number;
  completedQuestsCount: number;
  totalQuestsCount: number;
  onClose: () => void;
  onToggleSettings: () => void;
  onToggleFullscreen: () => void;
  onToggleLowGraphics: () => void;
  onChangeVolume: (value: number) => void;
  onToggleBgm: () => void;
  onToggleSfx: () => void;
  onOpenQuestLog: () => void;
  onOpenMap: () => void;
  onOpenLeaderboard: () => void;
  onOpenLore: () => void;
  onResetToGate: () => void;
}

export default function PauseModal({
  isSidebarOpen,
  showSettings,
  isFullscreen,
  lowGraphics,
  volume,
  bgmEnabled,
  sfxEnabled,
  playTimeSeconds,
  completedQuestsCount,
  totalQuestsCount,
  onClose,
  onToggleSettings,
  onToggleFullscreen,
  onToggleLowGraphics,
  onChangeVolume,
  onToggleBgm,
  onToggleSfx,
  onOpenQuestLog,
  onOpenMap,
  onOpenLeaderboard,
  onOpenLore,
  onResetToGate,
}: PauseModalProps) {
  return (
    <div
      className={`fixed inset-0 ${isSidebarOpen ? "md:pl-64" : ""} transition-all duration-300 z-[60] bg-black/60 backdrop-blur-sm pointer-events-auto font-mono flex items-center justify-center p-4`}
    >
      <div
        className="absolute inset-0 bg-[radial-gradient(#1c1e2f_1px,transparent_1px)] [background-size:4px_4px] opacity-30"
        onClick={() => {
          playSound.click();
          onClose();
        }}
        onPointerDown={() => {
          playSound.click();
          onClose();
        }}
      />

      <div className="absolute left-8 bottom-8 z-[61] p-4 bg-[#1A1C2C]/85 border-2 border-[#564334] text-[#e1e1f7] max-w-sm hidden md:block pointer-events-none">
        <p className="mb-2 text-[#ffb77d] italic text-sm">
          "Beristirahatlah sejenak, wahai pengelana. Dunia Bintoro menanti langkahmu selanjutnya."
        </p>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#ff8c00] border border-[#623200] flex items-center justify-center text-sm">
            🧭
          </div>
          <span className="text-[10px] uppercase font-bold text-[#e9c400] tracking-widest">Ki Ageng</span>
        </div>
      </div>

      <section className="relative w-[92%] md:w-[340px] md:absolute md:right-16 md:top-1/2 md:-translate-y-1/2 p-4 md:p-7 bg-[#1A1C2C] border-4 border-[#564334] rounded-none shadow-[8px_8px_0_0_rgba(0,0,0,0.5)] flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        <div className="text-center relative mt-4 md:mt-0">
          <div className="absolute -top-10 md:-top-13 left-1/2 -translate-x-1/2 bg-[#ff8c00] text-[#623200] px-4 py-1 border-2 border-[#623200] shadow-[4px_4px_0_0_rgba(0,0,0,0.3)]">
            <h2 className="font-mono text-sm uppercase tracking-widest font-bold">Menu</h2>
          </div>
          <div className="h-1 w-full bg-[#564334] mt-2" />
        </div>

        <div className="flex flex-col gap-3">
          <button
            type="button"
            onClick={() => {
              playSound.click();
              onClose();
            }}
            className="group relative bg-[#323445] border-2 border-[#ddc1ae] p-3.5 flex items-center justify-between transition-all hover:bg-[#ff8c00] hover:border-[#623200] shadow-[0_4px_0_0_#000] active:translate-y-1 active:shadow-none cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#ffb77d] group-hover:text-[#623200]">arrow_back</span>
              <span className="font-bold text-[#e1e1f7] group-hover:text-[#623200] uppercase tracking-wider text-[11px]">
                Kembali
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound.click();
              onOpenQuestLog();
            }}
            className="group relative bg-[#323445] border-2 border-[#ddc1ae] p-3.5 flex items-center justify-between transition-all hover:bg-[#ff8c00] hover:border-[#623200] shadow-[0_4px_0_0_#000] active:translate-y-1 active:shadow-none md:hidden cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#ffb77d] group-hover:text-[#623200]">scrollable_header</span>
              <span className="font-bold text-[#e1e1f7] group-hover:text-[#623200] uppercase tracking-wider text-[11px]">
                Jurnal Quest
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound.click();
              onOpenMap();
            }}
            className="group relative bg-[#323445] border-2 border-[#ddc1ae] p-3.5 flex items-center justify-between transition-all hover:bg-[#ff8c00] hover:border-[#623200] shadow-[0_4px_0_0_#000] active:translate-y-1 active:shadow-none md:hidden cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#ffb77d] group-hover:text-[#623200]">map</span>
              <span className="font-bold text-[#e1e1f7] group-hover:text-[#623200] uppercase tracking-wider text-[11px]">
                Peta Bintoro
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound.click();
              onOpenLeaderboard();
            }}
            className="group relative bg-[#323445] border-2 border-[#ddc1ae] p-3.5 flex items-center justify-between transition-all hover:bg-[#ff8c00] hover:border-[#623200] shadow-[0_4px_0_0_#000] active:translate-y-1 active:shadow-none md:hidden cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#ffb77d] group-hover:text-[#623200]">trophy</span>
              <span className="font-bold text-[#e1e1f7] group-hover:text-[#623200] uppercase tracking-wider text-[11px]">
                Klasemen
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound.click();
              onOpenLore();
            }}
            className="group relative bg-[#323445] border-2 border-[#ddc1ae] p-3.5 flex items-center justify-between transition-all hover:bg-[#ff8c00] hover:border-[#623200] shadow-[0_4px_0_0_#000] active:translate-y-1 active:shadow-none md:hidden cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#ffb77d] group-hover:text-[#623200]">menu_book</span>
              <span className="font-bold text-[#e1e1f7] group-hover:text-[#623200] uppercase tracking-wider text-[11px]">
                Pustaka Sejarah
              </span>
            </div>
          </button>

          <div>
            <button
              type="button"
              onClick={() => {
                playSound.click();
                onToggleSettings();
              }}
              className="w-full group relative bg-[#323445] border-2 border-[#ddc1ae] p-3.5 flex items-center justify-between transition-all hover:bg-[#ff8c00] hover:border-[#623200] shadow-[0_4px_0_0_#000] active:translate-y-1 active:shadow-none cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[#ffb77d] group-hover:text-[#623200]">settings</span>
                <span className="font-bold text-[#e1e1f7] group-hover:text-[#623200] uppercase tracking-wider text-[11px]">
                  Pengaturan
                </span>
              </div>
              <span className="material-symbols-outlined text-[#ddc1ae] group-hover:text-[#623200] text-base">
                {showSettings ? "expand_less" : "expand_more"}
              </span>
            </button>

            {showSettings && (
              <div className="bg-[#181a2a] border-2 border-t-0 border-[#ddc1ae] p-3.5 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={onToggleFullscreen}
                  className="w-full bg-[#323445] hover:bg-[#43465e] border border-[#564334] p-2.5 text-left font-bold text-[#e1e1f7] text-[10px] uppercase flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[14px]">
                    {isFullscreen ? "fullscreen_exit" : "fullscreen"}
                  </span>
                  {isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
                </button>

                <button
                  type="button"
                  onClick={onToggleLowGraphics}
                  className="w-full bg-[#323445] hover:bg-[#43465e] border border-[#564334] p-2.5 text-left font-bold text-[#e1e1f7] text-[10px] uppercase flex items-center justify-between transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[14px]">
                      {lowGraphics ? "speed" : "high_quality"}
                    </span>
                    Grafis Rendah
                  </div>
                  <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${lowGraphics ? "bg-emerald-500" : "bg-[#181a2a]"}`}>
                    <div className={`w-3 h-3 bg-white rounded-full transition-transform ${lowGraphics ? "translate-x-4" : "translate-x-0"}`} />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onToggleBgm}
                  className="w-full bg-[#323445] hover:bg-[#43465e] border border-[#564334] p-2.5 text-left font-bold text-[#e1e1f7] text-[10px] uppercase flex items-center justify-between transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Music className="w-3.5 h-3.5 text-[#ffb77d]" />
                    Musik &amp; Alam
                  </div>
                  <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${bgmEnabled ? "bg-emerald-500" : "bg-[#181a2a]"}`}>
                    <div className={`w-3 h-3 bg-white rounded-full transition-transform ${bgmEnabled ? "translate-x-4" : "translate-x-0"}`} />
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onToggleSfx}
                  className="w-full bg-[#323445] hover:bg-[#43465e] border border-[#564334] p-2.5 text-left font-bold text-[#e1e1f7] text-[10px] uppercase flex items-center justify-between transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Bell className="w-3.5 h-3.5 text-[#ffb77d]" />
                    Efek Suara (SFX)
                  </div>
                  <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${sfxEnabled ? "bg-emerald-500" : "bg-[#181a2a]"}`}>
                    <div className={`w-3 h-3 bg-white rounded-full transition-transform ${sfxEnabled ? "translate-x-4" : "translate-x-0"}`} />
                  </div>
                </button>

                <div className="pt-1">
                  <div className="flex items-center justify-between text-[10px] uppercase tracking-widest mb-1.5 tabular-nums">
                    <span className="text-[#ddc1ae] font-bold">Volume Utama</span>
                    <span className="text-[#ffb77d] font-bold">{volume}%</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {volume === 0 ? (
                      <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
                    ) : (
                      <Volume2 className="w-4 h-4 text-[#ffb77d] shrink-0" />
                    )}
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={volume}
                      onChange={(e) => onChangeVolume(parseInt(e.target.value, 10))}
                      aria-label="Volume utama audio"
                      className="w-full accent-[#ff8c00] h-2 bg-[#323445] rounded-full appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              playSound.click();
              onResetToGate();
            }}
            className="group relative bg-red-900/50 border-2 border-red-950 p-3.5 flex items-center justify-between transition-all hover:bg-red-600 hover:border-red-800 shadow-[0_4px_0_0_#000] active:translate-y-1 active:shadow-none cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#ffb77d] group-hover:text-white">refresh</span>
              <span className="font-bold text-[#e1e1f7] group-hover:text-white uppercase tracking-wider text-[11px]">
                Ke Ki Jaga
              </span>
            </div>
          </button>
        </div>

        <div className="mt-1 pt-4 border-t-4 border-[#564334] flex flex-col gap-2 font-mono text-sm tabular-nums">
          <div className="flex justify-between">
            <span className="text-[#ddc1ae]">Waktu Main:</span>
            <span className="font-bold text-[#ffb77d]">{formatPlayTime(playTimeSeconds)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#ddc1ae]">Quest Selesai:</span>
            <span className="text-emerald-400 font-bold">
              {completedQuestsCount}/{totalQuestsCount}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
