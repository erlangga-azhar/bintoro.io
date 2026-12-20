import React from "react";
import { HarborDestination, RegionId } from "../data/gameData";
import { playSound } from "../lib/audio";

interface HarborModalProps {
  isSidebarOpen: boolean;
  currentRegion: RegionId;
  hasSuryaMajapahit: boolean;
  completedNpcs: string[];
  inventory: string[];
  onStartSail: (dest: HarborDestination) => void;
  onQuickTravel: (region: RegionId) => void;
  onClose: () => void;
}

const PORTS: {
  id: HarborDestination;
  title: string;
  desc: string;
  relic: string;
  bossFlag: string;
  quizFlag: string;
  sailFlag: string;
  accent: string;
}[] = [
  {
    id: "jepara",
    title: "Pelabuhan Jepara",
    desc: "Bandar ukir kayu jati & armada Ratu Kalinyamat. Waspadai Penyamun Pesisir dan Kapten Bajak Jepara.",
    relic: "Ukir Kalinyamat",
    bossFlag: "jepara_boss",
    quizFlag: "jepara_quiz",
    sailFlag: "sail_jepara",
    accent: "border-amber-400/70",
  },
  {
    id: "tuban",
    title: "Pelabuhan Tuban",
    desc: "Bandar rempah tua di jalur niaga Laut Jawa. Kalahkan Perompak Utara & temui Syahbandar Tuban.",
    relic: "Kompas Tuban",
    bossFlag: "tuban_boss",
    quizFlag: "tuban_quiz",
    sailFlag: "sail_tuban",
    accent: "border-sky-400/70",
  },
];

export default function HarborModal({
  isSidebarOpen,
  currentRegion,
  hasSuryaMajapahit,
  completedNpcs,
  inventory,
  onStartSail,
  onQuickTravel,
  onClose,
}: HarborModalProps) {
  return (
    <div
      className={`fixed inset-0 ${isSidebarOpen ? "md:pl-64" : ""} z-[65] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 font-mono pointer-events-auto`}
    >
      <div
        className="absolute inset-0"
        onClick={() => {
          playSound.click();
          onClose();
        }}
      />

      <section className="relative w-full max-w-2xl bg-[#1A1C2C] border-4 border-[#564334] shadow-[8px_8px_0_0_rgba(0,0,0,0.7)] flex flex-col max-h-[88vh] overflow-hidden">
        {/* Header */}
        <header className="bg-[#272939] border-b-2 border-[#564334] px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-sky-300 text-2xl">
              directions_boat
            </span>
            <div>
              <h2 className="text-[#ffb77d] text-base font-bold uppercase tracking-wider leading-tight">
                {currentRegion === "open_world" ? "Dermaga Bintoro" : `Dermaga ${currentRegion === "jepara" ? "Jepara" : "Tuban"}`}
              </h2>
              <p className="text-[11px] text-[#ddc1ae]/75">
                Fase 2 · Ekspedisi Pesisir Nusantara
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound.click();
              onClose();
            }}
            aria-label="Tutup dermaga"
            className="w-10 h-10 flex items-center justify-center bg-[#1A1C2C] hover:bg-[#AC3232] border-2 border-[#564334] text-[#e1e1f7] cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </header>

        <div className="p-4 overflow-y-auto space-y-4">
          {!hasSuryaMajapahit && currentRegion === "open_world" ? (
            <div className="bg-[#272939] border-2 border-amber-500/50 p-5 text-center space-y-3">
              <div className="text-4xl">🔒</div>
              <h3 className="text-base font-bold text-[#ffb77d] uppercase tracking-wider">
                Pelayaran Menunggu Izin Keraton
              </h3>
              <p className="text-xs text-[#e1e1f7]/90 max-w-md mx-auto leading-relaxed">
                Juru Mudi siap mengantarmu ke <strong>Pelabuhan Jepara</strong> dan{" "}
                <strong>Pelabuhan Tuban</strong> begitu pembangunan{" "}
                <strong>Masjid Agung Demak</strong> selesai dan kamu menerima pusaka{" "}
                <strong className="text-yellow-300">Surya Majapahit</strong>.
              </p>
              <div className="inline-block bg-[#1A1C2C] border border-[#564334] px-3 py-1.5 text-[11px] text-[#ddc1ae]">
                Misi Demak selesai terlebih dahulu untuk membuka jalur laut.
              </div>
            </div>
          ) : (
            <>
              {/* Quick return to Demak when inside Jepara/Tuban */}
              {currentRegion !== "open_world" && (
                <div className="bg-emerald-950/50 border-2 border-emerald-500/50 p-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-emerald-300 uppercase">
                      Kembali ke Zona Aman
                    </div>
                    <div className="text-[11px] text-[#e1e1f7]/80">
                      Kadipaten Bintoro (Demak) selalu damai &amp; bebas pertempuran.
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      playSound.wave();
                      onQuickTravel("open_world");
                    }}
                    className="px-4 py-2 min-h-[44px] bg-[#37946E] hover:bg-[#2d7a5b] text-white font-bold text-xs uppercase border-2 border-emerald-300 cursor-pointer"
                  >
                    Pulang ke Demak
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PORTS.map((port) => {
                  const isCurrent = currentRegion === port.id;
                  const sailedOnce = completedNpcs.includes(port.sailFlag);
                  const bossDone = completedNpcs.includes(port.bossFlag);
                  const relicOwned =
                    inventory.includes(port.relic) || completedNpcs.includes(port.quizFlag);

                  return (
                    <article
                      key={port.id}
                      className={`bg-[#272939] border-2 ${port.accent} p-4 flex flex-col justify-between gap-3`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-[#ffb77d] uppercase tracking-wide">
                            {port.title}
                          </h3>
                          {isCurrent && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 bg-sky-900 border border-sky-400 text-sky-200 uppercase">
                              Di Sini
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#e1e1f7]/85 leading-relaxed">{port.desc}</p>

                        <div className="flex flex-wrap gap-1.5 text-[10px] pt-1">
                          <span
                            className={`px-1.5 py-0.5 border ${
                              bossDone
                                ? "bg-emerald-950/70 border-emerald-400/70 text-emerald-300"
                                : "bg-[#1A1C2C] border-[#564334] text-[#ddc1ae]/80"
                            }`}
                          >
                            {bossDone ? "✓ Kapten Kalah" : "⚔️ Ada Kapten"}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 border ${
                              relicOwned
                                ? "bg-yellow-950/70 border-yellow-400/70 text-yellow-200"
                                : "bg-[#1A1C2C] border-[#564334] text-[#ddc1ae]/80"
                            }`}
                          >
                            {relicOwned ? `✓ ${port.relic}` : `🎁 ${port.relic}`}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 pt-1">
                        {!isCurrent && (
                          <button
                            type="button"
                            onClick={() => {
                              playSound.wave();
                              onStartSail(port.id);
                            }}
                            className="w-full min-h-[44px] bg-[#ff8c00] hover:bg-[#ffa029] text-[#1A1C2C] font-bold text-xs uppercase tracking-wider border-2 border-[#ffb77d] cursor-pointer"
                          >
                            Berlayar (Mini-Game)
                          </button>
                        )}
                        {!isCurrent && sailedOnce && (
                          <button
                            type="button"
                            onClick={() => {
                              playSound.click();
                              onQuickTravel(port.id);
                            }}
                            className="w-full min-h-[40px] bg-[#1A1C2C] hover:bg-[#323445] text-sky-200 font-bold text-[11px] uppercase border border-sky-400/60 cursor-pointer"
                          >
                            Berangkat Cepat
                          </button>
                        )}
                        {isCurrent && (
                          <div className="text-center text-[11px] text-sky-200 py-1.5 bg-[#1A1C2C] border border-sky-500/40">
                            Kamu sedang berada di {port.title}.
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="text-[11px] text-[#ddc1ae]/75 border-t border-[#564334]/60 pt-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-300 text-base">swords</span>
                <span>
                  Di Jepara &amp; Tuban: <strong>Space / J / TEBAS</strong> untuk menebas Keris,{" "}
                  <strong>Shift / K / HINDAR</strong> untuk menghindar.
                </span>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
