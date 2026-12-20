import React, { useCallback, useEffect, useState } from "react";
import { db, auth } from "../lib/firebase";
import { collection, query, orderBy, where, limit, getDocs } from "firebase/firestore";
import { formatPlayTime } from "../data/gameData";
import { playSound } from "../lib/audio";
import { isSafeAvatarUrl } from "../lib/safeUrl";

type LeaderboardTab = "progress" | "fastest" | "collectors";

interface LeaderboardEntry {
  userId: string;
  name: string;
  avatar?: string;
  completedCount: number;
  inventoryCount: number;
  playTimeSeconds: number;
  hasFinished: boolean;
}

interface LeaderboardModalProps {
  onClose: () => void;
  currentUserId?: string | null;
}

const TAB_CONFIG: { id: LeaderboardTab; label: string; subtitle: string }[] = [
  { id: "progress", label: "Progres", subtitle: "Diurutkan dari jumlah quest selesai terbanyak" },
  { id: "fastest", label: "Tercepat", subtitle: "Pengembara penuntas Surya Majapahit dengan waktu tercepat" },
  { id: "collectors", label: "Kolektor", subtitle: "Diurutkan dari jumlah pusaka terkumpul terbanyak" },
];

export default function LeaderboardModal({ onClose, currentUserId }: LeaderboardModalProps) {
  const [activeTab, setActiveTab] = useState<LeaderboardTab>("progress");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const effectiveUid = currentUserId ?? auth.currentUser?.uid ?? null;

  const fetchLeaderboard = useCallback(async (tab: LeaderboardTab) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const colRef = collection(db, "leaderboard");
      let rows: LeaderboardEntry[] = [];

      if (tab === "progress") {
        const q = query(colRef, orderBy("completedCount", "desc"), limit(25));
        const snap = await getDocs(q);
        rows = snap.docs.map((d) => d.data() as LeaderboardEntry);
        rows.sort((a, b) => {
          if (b.completedCount !== a.completedCount) return b.completedCount - a.completedCount;
          if (b.inventoryCount !== a.inventoryCount) return b.inventoryCount - a.inventoryCount;
          return (a.playTimeSeconds || 0) - (b.playTimeSeconds || 0);
        });
      } else if (tab === "collectors") {
        const q = query(colRef, orderBy("inventoryCount", "desc"), limit(25));
        const snap = await getDocs(q);
        rows = snap.docs.map((d) => d.data() as LeaderboardEntry);
        rows.sort((a, b) => {
          if (b.inventoryCount !== a.inventoryCount) return b.inventoryCount - a.inventoryCount;
          if (b.completedCount !== a.completedCount) return b.completedCount - a.completedCount;
          return (a.playTimeSeconds || 0) - (b.playTimeSeconds || 0);
        });
      } else {
        // Fastest finishers: try indexed compound query, gracefully fall back if index is still building
        try {
          const q = query(
            colRef,
            where("hasFinished", "==", true),
            orderBy("playTimeSeconds", "asc"),
            limit(25)
          );
          const snap = await getDocs(q);
          rows = snap.docs.map((d) => d.data() as LeaderboardEntry);
        } catch (indexErr: any) {
          const msg = String(indexErr?.message || "");
          if (indexErr?.code === "failed-precondition" || msg.toLowerCase().includes("index")) {
            const fallbackQ = query(colRef, orderBy("playTimeSeconds", "asc"), limit(50));
            const snap = await getDocs(fallbackQ);
            rows = snap.docs
              .map((d) => d.data() as LeaderboardEntry)
              .filter((r) => r.hasFinished && r.playTimeSeconds > 0)
              .slice(0, 25);
          } else {
            throw indexErr;
          }
        }
      }

      setEntries(rows);
    } catch (err: any) {
      const raw = err instanceof Error ? err.message : String(err);
      if (raw.toLowerCase().includes("permission")) {
        setErrorMsg("Izin membaca klasemen ditolak. Pastikan aturan Firestore terbaru sudah diterapkan.");
      } else if (raw.toLowerCase().includes("offline")) {
        setErrorMsg("Tidak dapat terhubung ke server. Periksa koneksi internetmu lalu coba lagi.");
      } else {
        setErrorMsg("Gagal memuat klasemen saat ini. Silakan coba beberapa saat lagi.");
      }
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard(activeTab);
  }, [activeTab, fetchLeaderboard]);

  const currentTabInfo = TAB_CONFIG.find((t) => t.id === activeTab)!;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 font-mono">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm cursor-pointer"
        onClick={() => {
          playSound.click();
          onClose();
        }}
      />
      <div className="relative w-full max-w-3xl bg-[#1A1C2C] border-4 border-[#564334] shadow-[8px_8px_0_0_rgba(0,0,0,0.7)] overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b-2 border-[#564334] bg-[#272939]">
          <div className="flex items-center gap-3 min-w-0">
            <span className="material-symbols-outlined text-[#ffb77d] text-2xl shrink-0">trophy</span>
            <div className="min-w-0">
              <h2 className="text-lg sm:text-xl font-bold text-[#ffb77d] uppercase tracking-wider truncate">
                Klasemen Pembangunan
              </h2>
              <p className="text-xs text-[#ddc1ae]/75 truncate">{currentTabInfo.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound.click();
              onClose();
            }}
            className="w-10 h-10 bg-[#1A1C2C] hover:bg-[#AC3232] border-2 border-[#564334] text-[#e1e1f7] flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Tutup"
          >
            <span className="material-symbols-outlined text-base">close</span>
          </button>
        </div>

        {/* Segmented Filter Tabs */}
        <div className="px-5 pt-4 pb-2 bg-[#181a2a] border-b border-[#564334]/60">
          <div className="flex items-center gap-1.5 bg-[#101222] p-1 border border-[#564334]" role="tablist">
            {TAB_CONFIG.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    playSound.click();
                    setActiveTab(tab.id);
                  }}
                  className={`flex-1 min-h-[40px] px-3 py-1.5 text-xs sm:text-sm font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? "bg-[#ff8c00] text-[#1A1C2C]"
                      : "text-[#ddc1ae]/80 hover:text-white hover:bg-[#272939]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto flex-1 bg-[#181a2a] space-y-2.5">
          {loading && (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-[#ddc1ae]">
              <span className="material-symbols-outlined animate-spin text-[#ff8c00] text-4xl">sync</span>
              <span className="text-xs uppercase tracking-wider">Memuat klasemen…</span>
            </div>
          )}

          {!loading && errorMsg && (
            <div className="bg-[#AC3232]/15 border-2 border-[#AC3232] p-5 text-center space-y-4">
              <p className="text-sm text-red-200 leading-relaxed">{errorMsg}</p>
              <button
                type="button"
                onClick={() => {
                  playSound.click();
                  fetchLeaderboard(activeTab);
                }}
                className="min-h-[44px] px-6 py-2 bg-[#323445] hover:bg-[#564334] border-2 border-[#ddc1ae]/50 text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {!loading && !errorMsg && entries.length === 0 && (
            <div className="text-center py-12 px-4 border border-dashed border-[#564334] space-y-2">
              <p className="text-sm text-[#ffb77d] font-bold">Belum ada peringkat pada kategori ini.</p>
              <p className="text-xs text-[#ddc1ae]/75">
                {activeTab === "fastest"
                  ? "Jadilah pengembara pertama yang menyelesaikan Masjid Agung Demak dan meraih Surya Majapahit."
                  : "Mulai petualangan dan selesaikan quest untuk tercatat di klasemen."}
              </p>
            </div>
          )}

          {!loading && !errorMsg && entries.length > 0 && (
            <div className="space-y-2">
              {entries.map((user, idx) => {
                const isSelf = effectiveUid && user.userId === effectiveUid;
                const rankLabel = idx === 0 ? "1" : idx === 1 ? "2" : idx === 2 ? "3" : String(idx + 1);
                const rankStyle =
                  idx === 0
                    ? "text-[#e9c400]"
                    : idx === 1
                      ? "text-slate-200"
                      : idx === 2
                        ? "text-amber-500"
                        : "text-[#ddc1ae]/60";

                const showImg = isSafeAvatarUrl(user.avatar) && !failedImages[user.userId];

                return (
                  <div
                    key={user.userId || idx}
                    className={`p-3.5 border flex items-center gap-3.5 transition-colors ${
                      isSelf
                        ? "bg-[#272939] border-[#ff8c00]"
                        : "bg-[#1e2235] border-[#564334]/70"
                    }`}
                  >
                    <div className={`w-8 text-center text-xl font-bold tabular-nums shrink-0 ${rankStyle}`}>
                      #{rankLabel}
                    </div>

                    {showImg ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [user.userId]: true }))
                        }
                        className="w-11 h-11 object-cover border-2 border-[#564334] bg-[#101222] shrink-0"
                      />
                    ) : (
                      <div className="w-11 h-11 bg-[#272939] border-2 border-[#564334] flex items-center justify-center font-bold text-[#ffb77d] shrink-0">
                        {(user.name || "?").charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold text-white text-base truncate">
                          {user.name}
                        </span>
                        {isSelf && (
                          <span className="text-[11px] text-[#ffb77d] shrink-0">· Anda</span>
                        )}
                        {user.hasFinished && (
                          <span className="text-[11px] text-emerald-400 shrink-0">· Selesai</span>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#ddc1ae]/80 tabular-nums mt-0.5">
                        <span>Quest {user.completedCount}/9</span>
                        <span aria-hidden="true">·</span>
                        <span>Pusaka {user.inventoryCount}</span>
                        <span aria-hidden="true">·</span>
                        <span>Waktu {formatPlayTime(user.playTimeSeconds)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
