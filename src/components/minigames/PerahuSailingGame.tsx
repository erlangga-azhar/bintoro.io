import React, { useCallback, useEffect, useRef, useState } from "react";
import { HarborDestination } from "../../data/gameData";
import { playSound } from "../../lib/audio";

interface PerahuSailingGameProps {
  destination: HarborDestination;
  isSidebarOpen: boolean;
  onArrive: (destination: HarborDestination) => void;
  onClose: () => void;
}

type SailingPhase = "ready" | "sailing" | "arrived" | "failed";

type HazardEntity = {
  id: number;
  lane: number; // 0, 1, 2, 3
  y: number; // 0 (top) to 100 (bottom)
  kind: "reef" | "log" | "wind" | "spice";
  hit?: boolean;
};

const LANES = 4;
const PLAYER_Y = 82;
const VOYAGE_DURATION_MS = 22000;

const DEST_META: Record<
  HarborDestination,
  { title: string; subtitle: string; accent: string; badge: string }
> = {
  jepara: {
    title: "Pelabuhan Jepara",
    subtitle: "Menyusuri Laut Jawa menuju bandar ukir Ratu Kalinyamat",
    accent: "text-amber-300",
    badge: "JEPARA",
  },
  tuban: {
    title: "Pelabuhan Tuban",
    subtitle: "Mengarungi arus timur menuju bandar rempah pesisir",
    accent: "text-sky-300",
    badge: "TUBAN",
  },
};

export default function PerahuSailingGame({
  destination,
  isSidebarOpen,
  onArrive,
  onClose,
}: PerahuSailingGameProps) {
  const meta = DEST_META[destination];

  const [phase, setPhase] = useState<SailingPhase>("ready");
  const [lane, setLane] = useState(1);
  const [hull, setHull] = useState(3);
  const [progress, setProgress] = useState(0);
  const [spices, setSpices] = useState(0);
  const [hazards, setHazards] = useState<HazardEntity[]>([]);
  const [hitFlash, setHitFlash] = useState(false);
  const [boostActive, setBoostActive] = useState(false);
  const [statusNote, setStatusNote] = useState("");

  const laneRef = useRef(1);
  const hullRef = useRef(3);
  const progressRef = useRef(0);
  const phaseRef = useRef<SailingPhase>("ready");
  const hazardsRef = useRef<HazardEntity[]>([]);
  const nextIdRef = useRef(1);
  const spawnTimerRef = useRef(0);
  const boostTimerRef = useRef(0);
  const invulnTimerRef = useRef(0);
  const spicesRef = useRef(0);

  useEffect(() => {
    laneRef.current = lane;
  }, [lane]);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const moveBoat = useCallback((delta: number) => {
    if (phaseRef.current !== "sailing") return;
    setLane((prev) => {
      const next = Math.max(0, Math.min(LANES - 1, prev + delta));
      if (next !== prev) {
        laneRef.current = next;
        playSound.dodge();
      }
      return next;
    });
  }, []);

  const startVoyage = useCallback(() => {
    playSound.wave();
    setPhase("sailing");
    phaseRef.current = "sailing";
    setLane(1);
    laneRef.current = 1;
    setHull(3);
    hullRef.current = 3;
    setProgress(0);
    progressRef.current = 0;
    setSpices(0);
    spicesRef.current = 0;
    hazardsRef.current = [];
    setHazards([]);
    setHitFlash(false);
    setBoostActive(false);
    setStatusNote("");
    spawnTimerRef.current = 0.25;
    boostTimerRef.current = 0;
    invulnTimerRef.current = 0;
  }, []);

  // Keyboard steering
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        moveBoat(-1);
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        moveBoat(1);
      } else if (e.key === "Enter" || e.key === " ") {
        if (phaseRef.current === "ready" || phaseRef.current === "failed") {
          e.preventDefault();
          startVoyage();
        } else if (phaseRef.current === "arrived") {
          e.preventDefault();
          onArrive(destination);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [destination, moveBoat, onArrive, startVoyage]);

  // Smooth game loop
  useEffect(() => {
    if (phase !== "sailing") return;

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (phaseRef.current !== "sailing") return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (invulnTimerRef.current > 0) {
        invulnTimerRef.current = Math.max(0, invulnTimerRef.current - dt);
      }
      if (boostTimerRef.current > 0) {
        boostTimerRef.current = Math.max(0, boostTimerRef.current - dt);
        if (boostTimerRef.current === 0) setBoostActive(false);
      }

      const speedMult = boostTimerRef.current > 0 ? 1.55 : 1;
      const baseScrollSpeed = 34 + progressRef.current * 0.22; // %/s
      const nextProgress = Math.min(
        100,
        progressRef.current + (dt * 1000 * speedMult * 100) / VOYAGE_DURATION_MS
      );
      progressRef.current = nextProgress;
      setProgress(nextProgress);

      // Spawn obstacles & helpful wind/spice items
      spawnTimerRef.current -= dt;
      if (spawnTimerRef.current <= 0 && nextProgress < 94) {
        const usedLanes = new Set<number>();
        const hazardCount = nextProgress > 45 && Math.random() < 0.45 ? 2 : 1;

        for (let i = 0; i < hazardCount; i++) {
          let chosen = Math.floor(Math.random() * LANES);
          while (usedLanes.has(chosen) && usedLanes.size < LANES) {
            chosen = (chosen + 1) % LANES;
          }
          usedLanes.add(chosen);
          const kind = Math.random() < 0.62 ? "reef" : "log";
          hazardsRef.current.push({
            id: nextIdRef.current++,
            lane: chosen,
            y: -12 - i * 4,
            kind,
          });
        }

        // Occasionally place a wind gust or spice crate in a free lane
        if (Math.random() < 0.52 && usedLanes.size < LANES) {
          let bonusLane = Math.floor(Math.random() * LANES);
          while (usedLanes.has(bonusLane)) {
            bonusLane = (bonusLane + 1) % LANES;
          }
          hazardsRef.current.push({
            id: nextIdRef.current++,
            lane: bonusLane,
            y: -14,
            kind: Math.random() < 0.45 ? "wind" : "spice",
          });
        }

        spawnTimerRef.current = Math.max(0.55, 1.02 - nextProgress * 0.004);
      }

      // Advance hazards & check collision
      let collidedDamage = false;
      let hitWind = false;
      let hitSpice = false;

      const updated: HazardEntity[] = [];
      for (const h of hazardsRef.current) {
        const ny = h.y + baseScrollSpeed * speedMult * dt;
        if (ny > 114) continue;

        if (!h.hit && h.lane === laneRef.current && Math.abs(ny - PLAYER_Y) < 9.5) {
          h.hit = true;
          if (h.kind === "wind") {
            hitWind = true;
            continue;
          }
          if (h.kind === "spice") {
            hitSpice = true;
            continue;
          }
          if (invulnTimerRef.current <= 0) {
            collidedDamage = true;
            continue;
          }
        }
        updated.push({ ...h, y: ny });
      }
      hazardsRef.current = updated;
      setHazards(updated);

      if (hitWind) {
        boostTimerRef.current = 2.6;
        setBoostActive(true);
        setStatusNote("Angin buritan! +Kecepatan");
        playSound.success();
      } else if (hitSpice) {
        spicesRef.current += 1;
        setSpices(spicesRef.current);
        setStatusNote("Peti rempah diamankan!");
        playSound.click();
      }

      if (collidedDamage) {
        invulnTimerRef.current = 1.1;
        hullRef.current = Math.max(0, hullRef.current - 1);
        setHull(hullRef.current);
        setHitFlash(true);
        setStatusNote("Lambung terserempet karang!");
        playSound.hurt();
        setTimeout(() => setHitFlash(false), 260);

        if (hullRef.current <= 0) {
          phaseRef.current = "failed";
          setPhase("failed");
          playSound.fail();
          return;
        }
      }

      if (nextProgress >= 100) {
        phaseRef.current = "arrived";
        setPhase("arrived");
        playSound.victory();
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase]);

  return (
    <div
      className={`fixed inset-0 ${isSidebarOpen ? "md:pl-64" : ""} z-[70] bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 font-mono pointer-events-auto`}
    >
      <section className="relative w-full max-w-2xl bg-[#1A1C2C] border-4 border-[#564334] shadow-[8px_8px_0_0_rgba(0,0,0,0.75)] flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-[#272939] border-b-2 border-[#564334] px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-sky-300 text-xl">sailing</span>
              <h2 className="text-sm sm:text-base font-bold text-[#ffb77d] uppercase tracking-wider truncate">
                Pelayaran: {meta.title}
              </h2>
            </div>
            <p className="text-[11px] text-[#ddc1ae]/75 truncate">{meta.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound.click();
              onClose();
            }}
            aria-label="Batalkan pelayaran"
            className="w-10 h-10 flex items-center justify-center bg-[#1A1C2C] hover:bg-[#AC3232] border-2 border-[#564334] text-[#e1e1f7] shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </header>

        {/* Status HUD */}
        <div className="bg-[#1f2438] border-b-2 border-[#564334] px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          {/* Hull shields */}
          <div className="flex items-center gap-1.5" aria-label={`Perisai lambung ${hull} dari 3`}>
            <span className="text-[10px] uppercase text-[#ddc1ae]/80 font-bold">Lambung</span>
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`text-base leading-none ${
                  i < hull ? "text-amber-300" : "text-slate-600 opacity-50"
                }`}
              >
                {i < hull ? "🛡️" : "▫️"}
              </span>
            ))}
            <span className="text-[11px] font-bold text-amber-200 tabular-nums ml-0.5">
              {hull}/3
            </span>
          </div>

          {/* Distance progress bar */}
          <div className="flex-1 min-w-[140px] max-w-[260px]">
            <div className="flex justify-between text-[10px] text-sky-200 font-bold mb-0.5 tabular-nums">
              <span>DEMAK</span>
              <span>{Math.floor(progress)}%</span>
              <span>{meta.badge}</span>
            </div>
            <div className="w-full h-2.5 bg-[#0f172a] border border-sky-400/50 overflow-hidden">
              <div
                className={`h-full transition-all duration-100 ${
                  boostActive ? "bg-amber-400" : "bg-sky-400"
                }`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Spice bonus counter */}
          <div className="text-[11px] font-bold text-emerald-300 tabular-nums">
            📦 {spices}
          </div>
        </div>

        {/* Ocean Arena */}
        <div
          className={`relative w-full h-[300px] sm:h-[340px] overflow-hidden select-none transition-colors duration-150 ${
            hitFlash ? "bg-red-900/80" : "bg-gradient-to-b from-[#0f3f63] via-[#175b86] to-[#114468]"
          }`}
        >
          {/* Lane dividers & subtle wave stripes */}
          <div className="absolute inset-0 grid grid-cols-4 pointer-events-none">
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`relative ${idx < 3 ? "border-r border-dashed border-sky-200/20" : ""}`}
              >
                <div className="absolute inset-0 opacity-20 flex flex-col justify-around items-center">
                  <span className="text-sky-100 text-xs">≈</span>
                  <span className="text-sky-100 text-xs">≈</span>
                  <span className="text-sky-100 text-xs">≈</span>
                </div>
              </div>
            ))}
          </div>

          {/* Hazards & Collectibles */}
          {hazards.map((h) => {
            const leftPct = (h.lane + 0.5) * (100 / LANES);
            return (
              <div
                key={h.id}
                style={{
                  left: `${leftPct}%`,
                  top: `${h.y}%`,
                  transform: "translate(-50%, -50%)",
                }}
                className="absolute pointer-events-none flex flex-col items-center"
              >
                {h.kind === "reef" && (
                  <div className="w-12 h-10 bg-stone-700 border-2 border-stone-400 shadow-md flex items-center justify-center text-xl">
                    🪨
                  </div>
                )}
                {h.kind === "log" && (
                  <div className="w-14 h-8 bg-amber-950 border-2 border-amber-700 shadow-md flex items-center justify-center text-lg">
                    🪵
                  </div>
                )}
                {h.kind === "wind" && (
                  <div className="w-11 h-11 rounded-full bg-sky-400/25 border-2 border-sky-200 flex items-center justify-center text-xl animate-pulse">
                    💨
                  </div>
                )}
                {h.kind === "spice" && (
                  <div className="w-10 h-10 bg-emerald-900/90 border-2 border-emerald-300 flex items-center justify-center text-lg shadow-md">
                    📦
                  </div>
                )}
              </div>
            );
          })}

          {/* Player Perahu */}
          <div
            style={{
              left: `${(lane + 0.5) * (100 / LANES)}%`,
              top: `${PLAYER_Y}%`,
              transform: "translate(-50%, -50%)",
            }}
            className="absolute transition-all duration-100 ease-out pointer-events-none flex flex-col items-center z-20"
          >
            {boostActive && (
              <div className="text-[10px] font-bold text-amber-200 bg-black/70 px-1.5 py-0.5 mb-0.5 border border-amber-400/60">
                LAJU!
              </div>
            )}
            <div
              className={`w-14 h-14 rounded-lg border-2 flex items-center justify-center text-3xl shadow-xl ${
                hitFlash
                  ? "bg-red-700/80 border-red-200"
                  : boostActive
                    ? "bg-amber-800/80 border-amber-300"
                    : "bg-[#564334] border-[#ffb77d]"
              }`}
            >
              ⛵
            </div>
            <div className="w-10 h-1.5 bg-sky-200/50 rounded-full mt-1" />
          </div>

          {/* Inline floating status message */}
          {phase === "sailing" && statusNote && (
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-black/75 border border-[#ffb77d]/60 px-3 py-1 text-[11px] text-[#ffb77d] font-bold whitespace-nowrap">
              {statusNote}
            </div>
          )}

          {/* Phase Overlays */}
          {phase === "ready" && (
            <div className="absolute inset-0 bg-[#1A1C2C]/75 flex flex-col items-center justify-center p-5 text-center z-40">
              <div className="text-4xl mb-2">⛵</div>
              <h3 className={`text-lg font-bold uppercase tracking-wider mb-1 ${meta.accent}`}>
                Siap Berlayar ke {meta.title}
              </h3>
              <p className="text-xs text-[#e1e1f7]/90 max-w-md leading-relaxed mb-4">
                Hindari <strong>karang (🪨)</strong> &amp; <strong>batang kayu (🪵)</strong>. Ambil{" "}
                <strong>angin (💨)</strong> untuk melaju cepat dan <strong>peti rempah (📦)</strong>{" "}
                di jalan! Gunakan tombol panah / A–D atau tombol layar.
              </p>
              <button
                type="button"
                onClick={startVoyage}
                className="px-6 py-3 min-h-[48px] bg-[#ff8c00] hover:bg-[#ffa029] text-[#1A1C2C] font-bold text-sm uppercase tracking-wider border-2 border-[#ffb77d] shadow-[4px_4px_0_0_rgba(0,0,0,0.6)] cursor-pointer"
              >
                Angkat Sauh!
              </button>
            </div>
          )}

          {phase === "failed" && (
            <div className="absolute inset-0 bg-[#1A1C2C]/85 flex flex-col items-center justify-center p-5 text-center z-40">
              <div className="text-4xl mb-2">🌊</div>
              <h3 className="text-lg font-bold uppercase tracking-wider text-amber-300 mb-1">
                Perahu Kembali ke Dermaga
              </h3>
              <p className="text-xs text-[#e1e1f7]/90 max-w-sm leading-relaxed mb-4">
                Lambung terkena karang pada jarak <strong>{Math.floor(progress)}%</strong>. Tenang,
                tidak ada barang yang hilang — perbaiki layar dan coba lagi!
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <button
                  type="button"
                  onClick={startVoyage}
                  className="px-5 py-2.5 min-h-[48px] bg-[#37946E] hover:bg-[#2d7a5b] text-white font-bold text-xs uppercase tracking-wider border-2 border-emerald-300 cursor-pointer"
                >
                  Berlayar Lagi
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound.click();
                    onClose();
                  }}
                  className="px-4 py-2.5 min-h-[48px] bg-[#272939] hover:bg-[#323445] text-[#e1e1f7] font-bold text-xs uppercase border-2 border-[#564334] cursor-pointer"
                >
                  Kembali
                </button>
              </div>
            </div>
          )}

          {phase === "arrived" && (
            <div className="absolute inset-0 bg-[#1A1C2C]/85 flex flex-col items-center justify-center p-5 text-center z-40">
              <div className="text-4xl mb-2">⚓</div>
              <h3 className="text-lg font-bold uppercase tracking-wider text-emerald-300 mb-1">
                Tiba di {meta.title}!
              </h3>
              <p className="text-xs text-[#e1e1f7]/90 max-w-sm leading-relaxed mb-4">
                Pelayaran selamat dengan sisa perisai lambung <strong>{hull}/3</strong> dan{" "}
                <strong>{spices}</strong> peti rempah. Waspadai penyamun pesisir di daratan!
              </p>
              <button
                type="button"
                onClick={() => {
                  playSound.success();
                  onArrive(destination);
                }}
                className="px-6 py-3 min-h-[48px] bg-[#ff8c00] hover:bg-[#ffa029] text-[#1A1C2C] font-bold text-sm uppercase tracking-wider border-2 border-[#ffb77d] shadow-[4px_4px_0_0_rgba(0,0,0,0.6)] cursor-pointer"
              >
                Turun ke Dermaga
              </button>
            </div>
          )}
        </div>

        {/* Large Mobile Touch Steering Controls */}
        <footer className="bg-[#272939] border-t-2 border-[#564334] px-4 py-3 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={phase !== "sailing"}
            onPointerDown={() => moveBoat(-1)}
            className="flex-1 min-h-[52px] bg-[#1A1C2C] active:bg-[#323445] disabled:opacity-40 border-2 border-[#564334] text-[#e1e1f7] font-bold text-sm uppercase flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined">arrow_back</span>
            Kiri
          </button>
          <div className="hidden sm:block text-[10px] text-[#ddc1ae]/70 text-center uppercase tracking-wider px-2">
            A / D atau Panah
          </div>
          <button
            type="button"
            disabled={phase !== "sailing"}
            onPointerDown={() => moveBoat(1)}
            className="flex-1 min-h-[52px] bg-[#1A1C2C] active:bg-[#323445] disabled:opacity-40 border-2 border-[#564334] text-[#e1e1f7] font-bold text-sm uppercase flex items-center justify-center gap-2 cursor-pointer"
          >
            Kanan
            <span className="material-symbols-outlined">arrow_forward</span>
          </button>
        </footer>
      </section>
    </div>
  );
}
