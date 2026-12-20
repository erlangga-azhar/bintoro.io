import React from "react";
import { playSound } from "../lib/audio";
import { isSafeAvatarUrl } from "../lib/safeUrl";
import {
  INVENTORY_DETAILS,
  LORE_ENTRIES,
  TUTORIAL_STEPS,
  type QuestItem,
} from "../data/gameData";

interface AvatarConfirmModalProps {
  playerName: string;
  playerAvatar: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export function AvatarConfirmModal({
  playerName,
  playerAvatar,
  onCancel,
  onConfirm,
}: AvatarConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md pointer-events-auto font-mono flex items-center justify-center p-4">
      <div className="bg-[#1e2235] border-4 border-[#ffb77d] shadow-[0_0_50px_rgba(255,183,125,0.2)] max-w-md w-full relative z-10">
        <div className="bg-[#2a2e45] p-6 text-center border-b border-[#3a3e55]">
          <div className="w-20 h-20 mx-auto mb-4 border-2 border-[#ffb77d] rounded-sm overflow-hidden shadow-[0_0_15px_rgba(255,183,125,0.4)] bg-black/50">
            {isSafeAvatarUrl(playerAvatar) && <img src={playerAvatar} alt={playerName} className="w-full h-full object-cover" />}
          </div>
          <h3 className="text-xl md:text-2xl font-bold text-white uppercase tracking-widest drop-shadow-md">
            Ganti Karakter?
          </h3>
        </div>
        <div className="p-6">
          <p className="text-slate-300 text-sm md:text-base text-center leading-relaxed mb-8">
            Apakah kamu benar-benar ingin mengganti avatar kamu? Kamu akan dibawa kembali ke layar pengaturan dan bisa melanjutkan permainan dari titik ini nanti.
          </p>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() => {
                playSound.click();
                onCancel();
              }}
              className="flex-1 bg-slate-700 hover:bg-slate-600 border-2 border-slate-500 rounded p-3 text-white uppercase font-bold tracking-wider active:scale-95 transition-transform cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                playSound.click();
                onConfirm();
              }}
              className="flex-1 bg-orange-600 hover:bg-orange-500 border-2 border-orange-400 rounded p-3 text-white uppercase font-bold tracking-wider shadow-[0_0_15px_rgba(249,115,22,0.4)] active:scale-95 transition-transform cursor-pointer"
            >
              Lanjut
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface TutorialModalProps {
  step: number;
  onPrev: () => void;
  onNext: () => void;
  onFinish: () => void;
}

export function TutorialModal({ step, onPrev, onNext, onFinish }: TutorialModalProps) {
  const activeStep = TUTORIAL_STEPS[step] || TUTORIAL_STEPS[0];
  const isLast = step >= TUTORIAL_STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[80] bg-black/80 backdrop-blur-md pointer-events-auto font-mono flex items-center justify-center p-4">
      <div className="bg-[#1e2235] border-4 border-[#ffb77d] shadow-[0_0_50px_rgba(255,183,125,0.3)] max-w-lg w-full relative z-10 flex flex-col md:flex-row overflow-hidden">
        <div className="bg-gradient-to-br from-orange-600 to-orange-800 p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-[#ffb77d]/30 min-w-[140px]">
          <span className="material-symbols-outlined text-6xl text-white drop-shadow-lg mb-2">
            {activeStep.icon}
          </span>
          <span className="text-white/80 font-bold text-sm uppercase tracking-widest whitespace-nowrap">
            Langkah {step + 1} / {TUTORIAL_STEPS.length}
          </span>
        </div>

        <div className="p-6 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-xl md:text-2xl font-bold text-[#ffb77d] uppercase tracking-widest leading-tight mb-4 drop-shadow-md">
              {activeStep.title}
            </h3>
            <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6">
              {activeStep.desc}
            </p>
          </div>

          <div className="flex justify-between items-center mt-4">
            {step > 0 ? (
              <button
                type="button"
                onClick={() => {
                  playSound.click();
                  onPrev();
                }}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded border-2 border-slate-500 font-bold uppercase tracking-wider text-sm transition-all active:scale-95 cursor-pointer"
              >
                Kembali
              </button>
            ) : (
              <div />
            )}

            <button
              type="button"
              onClick={() => {
                playSound.click();
                if (isLast) onFinish();
                else onNext();
              }}
              className="px-6 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded border-2 border-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.4)] font-bold uppercase tracking-wider text-sm transition-all active:scale-95 cursor-pointer"
            >
              {isLast ? "Mulai" : "Lanjut"}
            </button>
          </div>
        </div>

        {!isLast && (
          <button
            type="button"
            onClick={() => {
              playSound.click();
              onFinish();
            }}
            className="absolute top-2 right-2 text-slate-400 hover:text-white pointer-events-auto bg-black/30 rounded-full p-1 cursor-pointer"
            title="Lewati Tutorial"
          >
            <span className="material-symbols-outlined block text-[18px]">close</span>
          </button>
        )}
      </div>
    </div>
  );
}

interface FullInventoryModalProps {
  isSidebarOpen: boolean;
  inventory: string[];
  onEquipItem: (itemName: string) => void;
  onClose: () => void;
}

export function FullInventoryModal({
  isSidebarOpen,
  inventory,
  onEquipItem,
  onClose,
}: FullInventoryModalProps) {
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
      <div className="bg-[#1e2235] border-4 border-[#ffb77d] shadow-[0_0_50px_rgba(255,183,125,0.3)] max-w-2xl w-full max-h-[85vh] relative z-10 flex flex-col pointer-events-auto">
        <div className="bg-gradient-to-r from-[#2a2d45] to-[#1e2235] border-b border-[#ffb77d]/30 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#ffb77d] text-2xl">inventory_2</span>
            <div>
              <h2 className="text-[#ffb77d] font-bold uppercase tracking-widest text-lg leading-none">
                Penyimpanan Muatan
              </h2>
              <p className="text-[#ddc1ae] text-xs mt-1 tabular-nums">Barang terkumpul: {inventory.length}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound.click();
              onClose();
            }}
            className="text-[#ddc1ae] hover:text-[#ffb77d] transition-colors p-1 cursor-pointer"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-4 md:p-6 overflow-y-auto flex flex-col gap-3 custom-scrollbar">
          {inventory.length === 0 ? (
            <div className="text-center text-[#ddc1ae]/50 py-10 uppercase tracking-widest text-sm">
              Belum ada muatan yang tersimpan
            </div>
          ) : (
            [...inventory].sort().map((itemName) => {
              const details = INVENTORY_DETAILS[itemName];
              if (!details) return null;
              const isQuickSlotted = [...inventory].reverse().slice(0, 4).includes(itemName);
              return (
                <div
                  key={itemName}
                  className="p-3 border bg-[#272939] border-[#564334] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 w-12 h-12 bg-white/10 border border-white/20 rounded flex items-center justify-center text-3xl shadow-inner">
                      {details.icon}
                    </div>
                    <div>
                      <h3 className="text-white font-bold uppercase tracking-widest text-sm md:text-base">
                        {details.name} ({itemName})
                      </h3>
                      <p className="text-[#ddc1ae]/90 text-xs mt-1 max-w-md hidden sm:block leading-snug">
                        {details.desc}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEquipItem(itemName)}
                    disabled={isQuickSlotted}
                    className={`w-full sm:w-auto px-4 py-2 border flex items-center justify-center gap-2 whitespace-nowrap text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                      isQuickSlotted
                        ? "bg-emerald-600/20 border-emerald-500/50 text-emerald-400 cursor-default opacity-80"
                        : "bg-[#ffb77d]/10 hover:bg-[#ffb77d]/20 border-[#ffb77d]/50 text-[#ffb77d] hover:scale-105 active:scale-95 cursor-pointer"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {isQuickSlotted ? "check_circle" : "back_hand"}
                    </span>
                    {isQuickSlotted ? "Disiapkan" : "Siapkan"}
                  </button>
                  <p className="text-[#ddc1ae]/90 text-xs mt-2 block sm:hidden leading-snug">
                    {details.desc}
                  </p>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

interface QuestLogModalProps {
  isSidebarOpen: boolean;
  quests: QuestItem[];
  onClose: () => void;
}

export function QuestLogModal({ isSidebarOpen, quests, onClose }: QuestLogModalProps) {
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

      <section className="relative w-[92%] sm:w-[82%] md:w-[70%] max-w-2xl bg-[#1A1C2C] border-2 md:border-4 border-[#564334] rounded-none shadow-[8px_8px_0_0_rgba(0,0,0,0.6)] flex flex-col max-h-[82vh] overflow-hidden pointer-events-auto">
        <div className="bg-[#323445] border-b-2 md:border-b-4 border-[#564334] p-2.5 px-3 md:p-4 flex justify-between items-center relative">
          <div className="flex items-center gap-2 md:gap-3 shrink-0">
            <span className="material-symbols-outlined text-[#ffb77d] text-lg md:text-3xl">scrollable_header</span>
            <h2 className="text-[#ffb77d] text-xs md:text-lg uppercase tracking-widest font-black leading-tight">
              Jurnal Quest
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound.click();
              onClose();
            }}
            className="w-8 h-8 md:w-10 md:h-10 shrink-0 bg-red-900/50 border-2 border-red-950 flex items-center justify-center text-white hover:bg-red-600 transition-colors active:translate-y-1 shadow-[0_2px_0_0_rgba(0,0,0,1)] active:shadow-none cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm md:text-base">close</span>
          </button>
        </div>

        <div className="p-3 md:p-6 overflow-y-auto flex flex-col gap-2 md:gap-3 custom-scrollbar">
          {quests.map((quest) => (
            <div
              key={quest.id}
              className={`p-2.5 md:p-3 border ${
                quest.completed
                  ? "bg-[#181a2a] border-[#37946E] opacity-75"
                  : "bg-[#272939] border-[#ffb77d]"
              } flex flex-row items-center justify-between gap-2 md:gap-3 transition-all`}
            >
              <div className="flex flex-row items-center gap-2.5 md:gap-3 flex-1 min-w-0">
                <div
                  className={`flex-shrink-0 w-6 h-6 md:w-8 md:h-8 flex items-center justify-center border-2 ${
                    quest.completed
                      ? "bg-[#37946E] border-[#e1e1f7] text-[#e1e1f7]"
                      : "bg-[#181a2a] border-[#ffb77d] text-[#ffb77d]"
                  }`}
                >
                  <span className="material-symbols-outlined text-xs md:text-sm leading-none">
                    {quest.completed ? "check" : "hourglass_empty"}
                  </span>
                </div>
                <div className="flex-grow min-w-0 flex flex-col justify-center">
                  <h3
                    className={`text-[11px] md:text-base uppercase tracking-wider font-bold leading-tight truncate ${
                      quest.completed ? "text-[#e1e1f7] line-through decoration-2 decoration-[#37946E]" : "text-[#ffb77d]"
                    }`}
                  >
                    {quest.title}
                  </h3>
                  <p className="text-[#ddc1ae] text-[10px] md:text-xs leading-tight mt-0.5 truncate">
                    {quest.desc}
                  </p>
                </div>
              </div>
              {quest.completed && (
                <div className="flex-shrink-0 ml-1">
                  <span className="text-[#37946E] font-bold text-[10px] md:text-xs uppercase tracking-widest bg-[#101222] px-2 py-1 border border-[#37946E] leading-none block">
                    Selesai
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="bg-[#323445] border-t-4 border-[#564334] p-3 text-center text-[#ddc1ae] text-xs uppercase tracking-widest">
          Lengkapi semua material untuk membangun Masjid Agung.
        </div>
      </section>
    </div>
  );
}

interface LoreModalProps {
  isSidebarOpen: boolean;
  completedNpcs: string[];
  onClose: () => void;
}

export function LoreModal({ isSidebarOpen, completedNpcs, onClose }: LoreModalProps) {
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

      <section className="relative w-full max-w-2xl bg-[#1A1C2C] border-2 border-[#564334] rounded-none shadow-[8px_8px_0_0_rgba(0,0,0,0.6)] flex flex-col pointer-events-auto max-h-[85vh]">
        <div className="bg-[#323445] border-b-2 border-[#564334] p-4 flex justify-between items-center relative">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-[#ffb77d] text-2xl">menu_book</span>
            <h2 className="text-[#ffb77d] text-base md:text-xl uppercase tracking-widest font-black">
              Pustaka Sejarah
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound.click();
              onClose();
            }}
            className="w-10 h-10 flex items-center justify-center bg-[#1A1C2C] hover:bg-red-900 border-2 border-[#564334] hover:border-red-500 text-[#ddc1ae] hover:text-white transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        <div className="p-4 md:p-6 bg-[#181a2a] overflow-y-auto flex flex-col gap-4">
          {Object.entries(LORE_ENTRIES).map(([id, lore]) => {
            const isUnlocked = completedNpcs.includes(lore.unlockNpcId);
            if (id === "kijaga" && !isUnlocked) return null;

            return (
              <div
                key={id}
                className={`p-4 border-l-4 transition-all ${
                  isUnlocked ? "bg-[#323445] border-[#ff8c00]" : "bg-[#1e2235] border-slate-700 opacity-65"
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <span
                    className={`material-symbols-outlined ${
                      isUnlocked ? "text-emerald-400" : "text-slate-500"
                    }`}
                  >
                    {isUnlocked ? "lock_open" : "lock"}
                  </span>
                  <h3
                    className={`font-bold ${
                      isUnlocked ? "text-[#e1e1f7]" : "text-slate-400"
                    } uppercase tracking-wide`}
                  >
                    {isUnlocked ? lore.title : "Catatan Terkunci"}
                  </h3>
                </div>
                <p
                  className={`text-sm leading-relaxed ${
                    isUnlocked ? "text-[#ddc1ae] italic font-serif text-base" : "text-slate-500 font-mono text-xs"
                  }`}
                >
                  {isUnlocked ? lore.unlockContent : lore.lockedContent}
                </p>
                {isUnlocked && (
                  <div className="mt-3 text-xs text-sky-300 font-mono border-t border-white/10 pt-2 opacity-80">
                    Sumber: {lore.source}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
