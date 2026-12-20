import React, { useState } from "react";
import { playSound } from "../../lib/audio";

interface WoodPiece {
  id: string;
  order: number;
  label: string;
  clue: string;
  heightClass: string;
  widthClass: string;
  colorClass: string;
}

const PIECES: WoodPiece[] = [
  {
    id: "base",
    order: 0,
    label: "Umpak Dasar",
    clue: "Kepingan paling lebar dan berat di dasar tiang agar stabil.",
    heightClass: "h-11",
    widthClass: "w-44",
    colorClass: "bg-[#6b4226] border-[#a9744f]",
  },
  {
    id: "lower",
    order: 1,
    label: "Tatal Bawah",
    clue: "Serpihan kayu jati penyambung kokoh di atas umpak.",
    heightClass: "h-11",
    widthClass: "w-36",
    colorClass: "bg-[#85532f] border-[#c48f65]",
  },
  {
    id: "upper",
    order: 2,
    label: "Tatal Ikatan",
    clue: "Kepingan pengikat berserat rapat di bagian atas badan tiang.",
    heightClass: "h-11",
    widthClass: "w-32",
    colorClass: "bg-[#9c6438] border-[#d6a374]",
  },
  {
    id: "crown",
    order: 3,
    label: "Mahkota Tiang",
    clue: "Bagian teratas penyangga rangka atap tajug masjid.",
    heightClass: "h-11",
    widthClass: "w-24",
    colorClass: "bg-[#b57a3c] border-[#f0c06c]",
  },
];

// Deterministic non-solved initial order
const SHUFFLED_IDS = ["upper", "base", "crown", "lower"];

interface SakaTatalGameProps {
  isSidebarOpen: boolean;
  onComplete: () => void;
  onClose: () => void;
}

export default function SakaTatalGame({
  isSidebarOpen,
  onComplete,
  onClose,
}: SakaTatalGameProps) {
  // Slots indexed from bottom (0 = Umpak Dasar) to top (3 = Mahkota Tiang)
  const [slots, setSlots] = useState<(string | null)[]>([null, null, null, null]);
  const [message, setMessage] = useState(
    "Susun 4 kepingan kayu jati dari bawah (Umpak Dasar) ke atas (Mahkota Tiang)."
  );
  const [tone, setTone] = useState<"neutral" | "good" | "warn">("neutral");
  const [showHint, setShowHint] = useState(false);

  const pieceMap = Object.fromEntries(PIECES.map((p) => [p.id, p]));
  const placedIds = new Set(slots.filter(Boolean));
  const trayPieces = SHUFFLED_IDS.filter((id) => !placedIds.has(id)).map((id) => pieceMap[id]);

  const allPlaced = slots.every((s) => s !== null);
  const isSolved =
    allPlaced &&
    slots.every((id, idx) => id !== null && pieceMap[id].order === idx);

  const handlePlacePiece = (id: string) => {
    const nextEmptyIdx = slots.findIndex((s) => s === null);
    if (nextEmptyIdx === -1) return;

    playSound.click();
    const updated = [...slots];
    updated[nextEmptyIdx] = id;
    setSlots(updated);
    setShowHint(false);

    if (updated.every((s) => s !== null)) {
      const correct = updated.every((item, idx) => item !== null && pieceMap[item].order === idx);
      if (correct) {
        playSound.victory();
        setMessage("Saka Tatal berdiri kokoh! Sunan Kalijaga pasti bangga melihat ketelitianmu.");
        setTone("good");
      } else {
        playSound.fail();
        setMessage("Urutan kepingan belum seimbang—ketuk potongan pada tiang untuk menurunkannya.");
        setTone("warn");
      }
    } else {
      setMessage(`Bagian ${nextEmptyIdx + 1}/4 terpasang. Lanjutkan susunan ke atas.`);
      setTone("neutral");
    }
  };

  const handleRemoveSlot = (idx: number) => {
    if (isSolved || slots[idx] === null) return;
    playSound.click();
    const updated = [...slots];
    updated[idx] = null;
    setSlots(updated);
    setMessage("Kepingan dikembalikan ke meja kerja.");
    setTone("neutral");
  };

  const handleHint = () => {
    playSound.click();
    const nextEmptyIdx = slots.findIndex((s) => s === null);
    if (nextEmptyIdx === -1) {
      setMessage("Petunjuk: dari bawah ke atas adalah Umpak Dasar → Tatal Bawah → Tatal Ikatan → Mahkota Tiang.");
    } else {
      const target = PIECES.find((p) => p.order === nextEmptyIdx);
      setMessage(`Petunjuk slot ${nextEmptyIdx + 1}: ${target?.clue}`);
    }
    setShowHint(true);
    setTone("neutral");
  };

  const handleReset = () => {
    playSound.click();
    setSlots([null, null, null, null]);
    setShowHint(false);
    setMessage("Meja kerja dibersihkan. Susun ulang dari bawah ke atas.");
    setTone("neutral");
  };

  return (
    <div
      className={`fixed inset-0 ${isSidebarOpen ? "md:pl-64" : ""} transition-all duration-300 z-[70] bg-black/80 backdrop-blur-sm pointer-events-auto flex items-center justify-center p-4 font-mono`}
    >
      <div className="bg-[#1A1C2C] border-4 border-[#564334] shadow-[8px_8px_0_0_rgba(0,0,0,0.65)] max-w-lg w-full p-6 flex flex-col gap-4 relative max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b-2 border-[#564334] pb-3">
          <div>
            <h2 className="text-xl font-bold text-[#ffb77d] uppercase tracking-wider">
              Rakit Saka Tatal
            </h2>
            <p className="text-xs text-[#ddc1ae]/80">
              Meja Arsitek · Masjid Agung Demak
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
            tone === "good"
              ? "bg-[#37946E]/20 border-[#37946E] text-emerald-200"
              : tone === "warn"
                ? "bg-[#AC3232]/20 border-[#AC3232] text-red-200"
                : "bg-[#181a2a] border-[#564334] text-[#ddc1ae]"
          }`}
        >
          {message}
        </div>

        {/* Pillar Assembly Blueprint (displayed top-to-bottom visually) */}
        <div className="bg-[#101222] border-2 border-[#323445] p-4 flex flex-col items-center gap-2">
          {[3, 2, 1, 0].map((slotIdx) => {
            const placedId = slots[slotIdx];
            const piece = placedId ? pieceMap[placedId] : null;
            const slotIsWrong =
              allPlaced && !isSolved && piece && piece.order !== slotIdx;
            const slotIsRight = piece && piece.order === slotIdx && (isSolved || allPlaced);

            return (
              <button
                key={slotIdx}
                type="button"
                disabled={!piece || isSolved}
                onClick={() => handleRemoveSlot(slotIdx)}
                className={`h-11 px-4 border-2 flex items-center justify-center gap-2 text-xs font-bold transition-transform duration-150 ${
                  piece
                    ? `${piece.widthClass} ${piece.colorClass} text-white ${
                        slotIsWrong
                          ? "ring-2 ring-red-400"
                          : slotIsRight
                            ? "ring-2 ring-emerald-400"
                            : ""
                      } ${!isSolved ? "cursor-pointer hover:brightness-110" : ""}`
                    : `${PIECES[slotIdx].widthClass} border-dashed border-[#564334] text-[#ddc1ae]/50 bg-[#181a2a]/60 cursor-default`
                }`}
              >
                <span className="tabular-nums opacity-70">{slotIdx + 1}.</span>
                <span>{piece ? piece.label : "Kosong"}</span>
              </button>
            );
          })}
          <div className="w-56 h-2 bg-[#564334] mt-1" />
        </div>

        {/* Available Wood Fragments Tray */}
        {!isSolved && (
          <div className="space-y-2">
            <p className="text-[11px] text-[#ddc1ae]/80 uppercase tracking-wider">
              Kepingan Kayu Jati
            </p>
            {trayPieces.length === 0 ? (
              <p className="text-xs text-[#ddc1ae]/60 italic">
                Semua kepingan terpasang. Ketuk kepingan pada tiang jika perlu menukar urutan.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {trayPieces.map((piece) => (
                  <button
                    key={piece.id}
                    type="button"
                    onClick={() => handlePlacePiece(piece.id)}
                    className={`min-h-[48px] px-3 py-2 border-2 text-left text-xs font-bold text-white transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer ${piece.colorClass} ${
                      showHint && piece.order === slots.findIndex((s) => s === null)
                        ? "ring-2 ring-[#e9c400]"
                        : ""
                    }`}
                  >
                    <span className="block">{piece.label}</span>
                    <span className="block text-[10px] font-normal text-amber-100/80 mt-0.5">
                      Klik untuk pasang
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex gap-2 pt-1">
          {!isSolved ? (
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
                Susun Ulang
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
              Ambil Saka Tatal
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
