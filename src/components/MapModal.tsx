import React, { useMemo, useState } from "react";
import {
  NPC_QUIZ,
  REGION_MAPS,
  RegionId,
  TILE_SIZE,
} from "../data/gameData";
import { playSound } from "../lib/audio";
import { isSafeAvatarUrl } from "../lib/safeUrl";
import type { RemotePlayer } from "../hooks/useMultiplayer";

interface MapModalProps {
  isSidebarOpen: boolean;
  appState: string;
  playerGridPos: { x: number; y: number };
  playerAvatar: string;
  completedNpcs: string[];
  currentQuestId: string;
  hasSuryaMajapahit?: boolean;
  remotePlayers?: RemotePlayer[];
  onClose: () => void;
}

const REGION_TABS: RegionId[] = ["open_world", "jepara", "tuban"];

export default function MapModal({
  isSidebarOpen,
  appState,
  playerGridPos,
  playerAvatar,
  completedNpcs,
  currentQuestId,
  hasSuryaMajapahit = false,
  remotePlayers = [],
  onClose,
}: MapModalProps) {
  const initialRegion: RegionId =
    appState === "jepara" || appState === "tuban" ? appState : "open_world";

  const [activeRegion, setActiveRegion] = useState<RegionId>(initialRegion);
  const [selectedNpcId, setSelectedNpcId] = useState<string | null>(null);
  const [selectedPeerId, setSelectedPeerId] = useState<string | null>(null);

  const regionConfig = REGION_MAPS[activeRegion];
  const isCurrentRegion =
    (activeRegion === "open_world" && (appState === "open_world" || appState === "game")) ||
    appState === activeRegion;

  const visiblePeers = useMemo(
    () => remotePlayers.filter((p) => p.appState === activeRegion),
    [remotePlayers, activeRegion]
  );

  // Build lightweight SVG terrain tiles from active region grid
  const terrainRects = useMemo(() => {
    const rects: { x: number; y: number; fill: string }[] = [];
    regionConfig.grid.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === "~") rects.push({ x, y, fill: "#1d567a" });
        else if (ch === "+") rects.push({ x, y, fill: "#8c5832" });
        else if (ch === "=") rects.push({ x, y, fill: activeRegion === "tuban" ? "#c29b6c" : "#b09062" });
        else if (ch === ".") rects.push({ x, y, fill: "#d8bf8a" });
        else if (ch === "#" || ch === "o") rects.push({ x, y, fill: "#1d4423" });
        else if (ch === "J") rects.push({ x, y, fill: activeRegion === "jepara" ? "#8b4513" : "#7a3b1f" });
      }
    });
    return rects;
  }, [regionConfig.grid, activeRegion]);

  return (
    <div
      className={`fixed inset-0 ${isSidebarOpen ? "md:pl-64" : ""} transition-all duration-300 z-[60] bg-black/70 backdrop-blur-sm pointer-events-auto font-mono flex items-center justify-center p-4`}
    >
      <div
        className="absolute inset-0"
        onClick={() => {
          playSound.click();
          onClose();
        }}
      />

      <section className="relative w-full max-w-3xl bg-[#1A1C2C] border-4 border-[#564334] shadow-[8px_8px_0_0_rgba(0,0,0,0.65)] flex flex-col pointer-events-auto">
        <div className="bg-[#272939] border-b-2 border-[#564334] px-4 py-3 flex justify-between items-center gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="material-symbols-outlined text-[#ffb77d] text-2xl shrink-0">map</span>
            <div className="min-w-0">
              <h2 className="text-[#ffb77d] text-base md:text-lg uppercase tracking-wider font-bold leading-tight truncate">
                Peta {regionConfig.label}
              </h2>
              <p className="text-[11px] text-[#ddc1ae]/75 tabular-nums truncate">
                {regionConfig.subtitle} · Pengembara lain: {visiblePeers.length}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound.click();
              onClose();
            }}
            aria-label="Tutup peta"
            className="w-10 h-10 flex items-center justify-center bg-[#1A1C2C] hover:bg-[#AC3232] border-2 border-[#564334] text-[#e1e1f7] shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        {/* Region Tabs */}
        <div className="bg-[#1f2233] border-b-2 border-[#564334] px-4 py-2 flex flex-wrap gap-2">
          {REGION_TABS.map((rid) => {
            const cfg = REGION_MAPS[rid];
            const locked = rid !== "open_world" && !hasSuryaMajapahit;
            const active = activeRegion === rid;
            return (
              <button
                key={rid}
                type="button"
                onClick={() => {
                  playSound.click();
                  setActiveRegion(rid);
                  setSelectedNpcId(null);
                  setSelectedPeerId(null);
                }}
                className={`px-3 py-1.5 min-h-[36px] text-xs font-bold uppercase tracking-wider border-2 flex items-center gap-1.5 cursor-pointer ${
                  active
                    ? "bg-[#ffb77d] text-[#1A1C2C] border-[#ffb77d]"
                    : "bg-[#1A1C2C] text-[#ddc1ae] border-[#564334] hover:border-[#ffb77d]/60"
                }`}
              >
                {locked && <span className="text-[11px]">🔒</span>}
                <span>{cfg.label}</span>
              </button>
            );
          })}
        </div>

        <div className="p-4 bg-[#181a2a] overflow-auto max-h-[70vh] space-y-4">
          <div
            className="relative w-full min-w-[480px] bg-[#2c5e2e] border-2 border-[#564334] overflow-hidden"
            style={{ aspectRatio: `${regionConfig.width}/${regionConfig.height}` }}
            onClick={() => {
              setSelectedNpcId(null);
              setSelectedPeerId(null);
            }}
          >
            {/* Accurate terrain layer from active region grid */}
            <svg
              viewBox={`0 0 ${regionConfig.width} ${regionConfig.height}`}
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="none"
            >
              {terrainRects.map((r, i) => (
                <rect key={i} x={r.x} y={r.y} width={1.04} height={1.04} fill={r.fill} />
              ))}
            </svg>

            {/* NPC Markers */}
            {regionConfig.npcs.map((n) => {
              const completed =
                n.id === "pengukir_jepara"
                  ? completedNpcs.includes("jepara_quiz")
                  : n.id === "syahbandar_tuban"
                    ? completedNpcs.includes("tuban_quiz")
                    : completedNpcs.includes(n.id);
              const isTarget = currentQuestId === n.id && !completed;
              const isSelected = selectedNpcId === n.id;

              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playSound.click();
                    setSelectedPeerId(null);
                    setSelectedNpcId(isSelected ? null : n.id);
                  }}
                  style={{
                    left: `${(n.x / regionConfig.width) * 100}%`,
                    top: `${(n.y / regionConfig.height) * 100}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                  className={`absolute flex flex-col items-center cursor-pointer ${
                    isSelected ? "z-50" : isTarget ? "z-40" : "z-30"
                  }`}
                >
                  <div
                    className={`w-6 h-6 md:w-8 md:h-8 rounded-full border-2 flex items-center justify-center shadow-lg ${
                      completed
                        ? "bg-slate-600 border-slate-300 opacity-85"
                        : `${n.colorClass} border-white ${
                            isTarget ? "ring-2 ring-[#e9c400] ring-offset-1 ring-offset-[#1A1C2C]" : ""
                          }`
                    }`}
                  >
                    <span className="material-symbols-outlined text-[12px] md:text-[15px] text-white leading-none">
                      {completed ? "check" : n.icon}
                    </span>
                  </div>
                  <span className="hidden md:block text-[9px] text-white mt-0.5 whitespace-nowrap bg-black/80 px-1.5 py-0.5 border border-white/15 leading-none">
                    {n.label}
                  </span>

                  {isSelected && (
                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-max max-w-[200px] bg-[#272939] border-2 border-[#ffb77d] shadow-xl p-2.5 z-50 text-left">
                      <div className="font-bold text-[#ffb77d] text-xs uppercase tracking-wider border-b border-[#564334] pb-1 mb-1">
                        {n.label}
                      </div>
                      <div className="text-[11px] text-[#e1e1f7] leading-snug">
                        {completed
                          ? "Selesai"
                          : isTarget
                            ? "Tujuan utama berikutnya"
                            : NPC_QUIZ[n.id]?.itemReward
                              ? `Hadiah: ${NPC_QUIZ[n.id]?.itemReward}`
                              : n.id === "juru_mudi" || n.id === "kembali_dermaga"
                                ? "Titik pelayaran antar pelabuhan"
                                : "Area santai"}
                      </div>
                    </div>
                  )}
                </button>
              );
            })}

            {/* Live Online Friend Pins */}
            {visiblePeers.map((peer) => {
              const gx = Math.min(regionConfig.width - 1, Math.max(1, peer.x / TILE_SIZE));
              const gy = Math.min(regionConfig.height - 1, Math.max(1, peer.y / TILE_SIZE));
              const isSelected = selectedPeerId === peer.id;

              return (
                <button
                  key={peer.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    playSound.click();
                    setSelectedNpcId(null);
                    setSelectedPeerId(isSelected ? null : peer.id);
                  }}
                  style={{
                    left: `${(gx / regionConfig.width) * 100}%`,
                    top: `${(gy / regionConfig.height) * 100}%`,
                    transform: "translate(-50%, -50%)",
                  }}
                  className={`absolute flex flex-col items-center cursor-pointer transition-all duration-300 ${
                    isSelected ? "z-50" : "z-[35]"
                  }`}
                >
                  <div className="w-6 h-6 md:w-7 md:h-7 rounded-full border-2 border-sky-300 bg-sky-900 overflow-hidden shadow-md flex items-center justify-center">
                    {isSafeAvatarUrl(peer.avatar) ? (
                      <img
                        src={peer.avatar}
                        alt={peer.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-sky-200 text-xs">person</span>
                    )}
                  </div>
                  <span className="text-[9px] text-sky-100 font-bold mt-0.5 bg-sky-950/90 px-1.5 py-0.5 whitespace-nowrap border border-sky-400/50 leading-none">
                    {peer.name}
                  </span>
                </button>
              );
            })}

            {/* Player Marker (only shown on player's active region) */}
            {isCurrentRegion && (
              <div
                className="absolute flex flex-col items-center z-40 transition-all duration-300 pointer-events-none"
                style={{
                  left:
                    appState === "game"
                      ? "50%"
                      : `${(Math.min(regionConfig.width - 1, Math.max(1, playerGridPos.x)) / regionConfig.width) * 100}%`,
                  top:
                    appState === "game"
                      ? "90%"
                      : `${(Math.min(regionConfig.height - 1, Math.max(1, playerGridPos.y)) / regionConfig.height) * 100}%`,
                  transform: "translate(-50%, -50%)",
                }}
              >
                <div className="w-8 h-8 rounded-full border-2 border-emerald-300 bg-[#1A1C2C] overflow-hidden shadow-lg flex items-center justify-center">
                  {isSafeAvatarUrl(playerAvatar) ? (
                    <img
                      src={playerAvatar}
                      alt="Posisimu"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-emerald-300 text-sm">
                      my_location
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-emerald-200 font-bold mt-0.5 bg-black/85 px-1.5 py-0.5 whitespace-nowrap border border-emerald-400/50 leading-none">
                  {appState === "game" ? "Gerbang" : "Kamu"}
                </span>
              </div>
            )}
          </div>

          {activeRegion !== "open_world" && !hasSuryaMajapahit && (
            <div className="text-center text-[11px] text-amber-200 bg-amber-950/50 border border-amber-500/50 px-3 py-2">
              Wilayah ini terbuka setelah kamu menyelesaikan Masjid Agung Demak (Surya Majapahit).
            </div>
          )}

          {/* Unboxed legend */}
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-[#ddc1ae]/85 pt-2 border-t border-[#564334]/50">
            <span>🌲 Hutan</span>
            <span>🟫 Jalan</span>
            <span>🌊 Sungai/Pesisir</span>
            <span>🏠 Joglo</span>
            <span>🟡 Tujuan berikutnya</span>
            <span>🔵 Pemain lain</span>
            <span>☑️ Selesai</span>
          </div>
        </div>
      </section>
    </div>
  );
}
