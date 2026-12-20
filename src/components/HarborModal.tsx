import React, { useState } from "react";
import { HarborDestination, RegionId } from "../data/gameData";
import { playSound } from "../lib/audio";
import harborDockBanner from "../assets/images/harbor-dock-banner.jpg";
import harborJeparaCard from "../assets/images/harbor-jepara-card.jpg";
import harborTubanCard from "../assets/images/harbor-tuban-card.jpg";
import juruMudiSprite from "../assets/images/juru-mudi-sprite.png";
import perahuJungSprite from "../assets/images/perahu-jung-sprite.png";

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
  image: string;
  imageAlt: string;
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
    image: harborJeparaCard,
    imageAlt: "Ilustrasi pixel-art Pelabuhan Jepara dengan gerbang ukir kayu jati saat senja",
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
    image: harborTubanCard,
    imageAlt: "Ilustrasi pixel-art Pelabuhan Tuban dengan dermaga batu dan kapal niaga rempah",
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
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const markFailed = (key: string) =>
    setFailedImages((prev) => (prev[key] ? prev : { ...prev, [key]: true }));

  const bannerSrc =
    currentRegion === "jepara"
      ? harborJeparaCard
      : currentRegion === "tuban"
        ? harborTubanCard
        : harborDockBanner;
  const bannerKey = `banner_${currentRegion}`;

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

      <section className="relative w-full max-w-2xl bg-[#1A1C2C] border-4 border-[#564334] shadow-[8px_8px_0_0_rgba(0,0,0,0.75)] flex flex-col max-h-[90vh] overflow-hidden">
        {/* Atmospheric Pixel-Art Harbor Hero Banner */}
        <header className="relative h-36 sm:h-44 border-b-2 border-[#564334] bg-[#16283d] overflow-hidden shrink-0">
          {!failedImages[bannerKey] ? (
            <img
              src={bannerSrc}
              alt="Panorama dermaga Kesultanan Demak abad ke-15"
              onError={() => markFailed(bannerKey)}
              className="absolute inset-0 w-full h-full object-cover object-center [image-rendering:pixelated]"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-b from-[#3d2518] via-[#1c3e5a] to-[#0f172a]" />
          )}

          {/* Warm sunset-to-obsidian scrim for sharp WCAG AA legibility */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1A1C2C] via-[#1A1C2C]/45 to-black/35" />

          <button
            type="button"
            onClick={() => {
              playSound.click();
              onClose();
            }}
            aria-label="Tutup dermaga"
            className="absolute top-3 right-3 z-20 w-10 h-10 flex items-center justify-center bg-[#1A1C2C]/90 hover:bg-[#AC3232] border-2 border-[#564334] text-[#e1e1f7] cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>

          {/* Juru Mudi character portrait + harbor title */}
          <div className="relative z-10 h-full px-4 pb-3 flex items-end justify-between gap-3">
            <div className="flex items-end gap-3 min-w-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#1A1C2C]/80 border-2 border-[#ffb77d] shadow-[0_4px_12px_rgba(0,0,0,0.65)] flex items-center justify-center shrink-0 overflow-hidden">
                {!failedImages.juruMudi ? (
                  <img
                    src={juruMudiSprite}
                    alt="Juru Mudi Dermaga Bintoro"
                    onError={() => markFailed("juruMudi")}
                    className="w-full h-full object-contain [image-rendering:pixelated] scale-110"
                  />
                ) : (
                  <span className="text-3xl" aria-hidden="true">🧭</span>
                )}
              </div>
              <div className="min-w-0 pb-0.5">
                <p className="text-[10px] sm:text-[11px] text-[#ffb77d] uppercase tracking-[0.18em] font-bold drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
                  Juru Mudi · Ekspedisi Pesisir
                </p>
                <h2 className="text-white text-lg sm:text-xl font-black uppercase tracking-wider leading-tight truncate drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)]">
                  {currentRegion === "open_world"
                    ? "Dermaga Bintoro"
                    : `Dermaga ${currentRegion === "jepara" ? "Jepara" : "Tuban"}`}
                </h2>
              </div>
            </div>

            {!failedImages.boatThumb && (
              <img
                src={perahuJungSprite}
                alt="Perahu Jung Nusantara"
                onError={() => markFailed("boatThumb")}
                className="hidden sm:block w-24 h-24 object-contain [image-rendering:pixelated] drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)] -mb-2 shrink-0"
              />
            )}
          </div>
        </header>

        <div className="p-4 overflow-y-auto space-y-4">
          {!hasSuryaMajapahit && currentRegion === "open_world" ? (
            <div className="bg-[#272939] border-2 border-amber-500/50 p-5 text-center space-y-3">
              <div className="w-24 h-24 mx-auto flex items-center justify-center">
                {!failedImages.lockedBoat ? (
                  <img
                    src={perahuJungSprite}
                    alt="Perahu Jung menunggu izin berlayar"
                    onError={() => markFailed("lockedBoat")}
                    className="w-full h-full object-contain [image-rendering:pixelated] opacity-85"
                  />
                ) : (
                  <span className="text-4xl" aria-hidden="true">🔒</span>
                )}
              </div>
              <h3 className="text-base font-bold text-[#ffb77d] uppercase tracking-wider">
                Pelayaran Menunggu Izin Keraton
              </h3>
              <p className="text-xs text-[#e1e1f7]/90 max-w-md mx-auto leading-relaxed">
                Juru Mudi siap mengantarmu ke <strong>Pelabuhan Jepara</strong> dan{" "}
                <strong>Pelabuhan Tuban</strong> begitu pembangunan{" "}
                <strong>Masjid Agung Demak</strong> selesai dan kamu menerima pusaka{" "}
                <strong className="text-yellow-300">Surya Majapahit</strong>.
              </p>
              <p className="text-[11px] text-[#ddc1ae]/85 pt-2 border-t border-[#564334]/60">
                Selesaikan misi Demak terlebih dahulu untuk membuka jalur laut Nusantara.
              </p>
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
                    <div className="text-[11px] text-[#e1e1f7]/85">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {PORTS.map((port) => {
                  const isCurrent = currentRegion === port.id;
                  const sailedOnce = completedNpcs.includes(port.sailFlag);
                  const bossDone = completedNpcs.includes(port.bossFlag);
                  const relicOwned =
                    inventory.includes(port.relic) || completedNpcs.includes(port.quizFlag);
                  const imgKey = `port_${port.id}`;

                  return (
                    <article
                      key={port.id}
                      className={`bg-[#272939] border-2 ${port.accent} flex flex-col justify-between overflow-hidden`}
                    >
                      <div>
                        <div className="relative aspect-video bg-[#16283d] border-b border-[#564334] overflow-hidden">
                          {!failedImages[imgKey] ? (
                            <img
                              src={port.image}
                              alt={port.imageAlt}
                              onError={() => markFailed(imgKey)}
                              className="w-full h-full object-cover object-center [image-rendering:pixelated]"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-[#2a435c] to-[#1A1C2C] flex items-center justify-center">
                              <span className="material-symbols-outlined text-4xl text-[#ffb77d]/60">
                                sailing
                              </span>
                            </div>
                          )}
                          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#272939] to-transparent" />
                          {isCurrent && (
                            <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 bg-[#1A1C2C]/90 border border-sky-400 text-sky-200 uppercase">
                              Lokasi Saat Ini
                            </span>
                          )}
                        </div>

                        <div className="p-3.5 space-y-2">
                          <h3 className="text-sm font-bold text-[#ffb77d] uppercase tracking-wide">
                            {port.title}
                          </h3>
                          <p className="text-[11px] text-[#e1e1f7]/85 leading-relaxed">{port.desc}</p>

                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] pt-1 border-t border-[#564334]/50">
                            <span className={bossDone ? "text-emerald-300" : "text-[#ddc1ae]/85"}>
                              {bossDone ? "✓ Kapten Kalah" : "Kapten Aktif"}
                            </span>
                            <span className="text-[#564334]" aria-hidden="true">·</span>
                            <span className={relicOwned ? "text-yellow-200" : "text-[#ddc1ae]/85"}>
                              {relicOwned ? `✓ ${port.relic}` : port.relic}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="px-3.5 pb-3.5 flex flex-col gap-2">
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
                          <div className="text-center text-[11px] text-sky-200 py-2 bg-[#1A1C2C] border border-sky-500/40">
                            Kamu sedang bersandar di {port.title}.
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              <div className="text-[11px] text-[#ddc1ae]/80 border-t border-[#564334]/60 pt-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-300 text-base shrink-0">swords</span>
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
