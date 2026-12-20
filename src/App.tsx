/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import kaboom from "kaboom";
import { playSound } from "./lib/audio";
import {
  ALLOWED_AVATAR_MIME_TYPES,
  MAX_AVATAR_FILE_BYTES,
  isSafeAvatarUrl,
  sanitizeAvatarUrl,
  sanitizePlayerName,
} from "./lib/safeUrl";
import LegalModal from "./components/LegalModal";
import LeaderboardModal from "./components/LeaderboardModal";
import EmoteBar from "./components/EmoteBar";
import MapModal from "./components/MapModal";
import FishingGame from "./components/minigames/FishingGame";
import MangroveGame from "./components/minigames/MangroveGame";
import SakaTatalGame from "./components/minigames/SakaTatalGame";
import PerahuSailingGame from "./components/minigames/PerahuSailingGame";
import HarborModal from "./components/HarborModal";
import VictoryScreen from "./components/VictoryScreen";
import PauseModal from "./components/PauseModal";
import {
  AvatarConfirmModal,
  FullInventoryModal,
  LoreModal,
  QuestLogModal,
  TutorialModal,
} from "./components/OverlayModals";
import demakHeroBackdrop from "./assets/images/demak_hero_backdrop_1797724679646.jpg";
import juruMudiSprite from "./assets/images/juru-mudi-sprite.png";
import perahuJungSprite from "./assets/images/perahu-jung-sprite.png";
import { useMultiplayer, type RemotePlayer } from "./hooks/useMultiplayer";
import {
  AppScreenState,
  DERMAGA_BINTORO_POS,
  EMOTES,
  EMOTE_BY_ID,
  HarborDestination,
  INVENTORY_DETAILS,
  KAKEK_RAWA_POS,
  MANGROVE_BONUS_SPOTS,
  MANGROVE_INITIAL_SPOTS,
  NPC_QUIZ,
  PETA_DEMAK,
  PETA_GATE,
  REGION_ENEMIES,
  REGION_MAPS,
  REQUIRED_MOSQUE_MATERIALS,
  RegionId,
  TILE_SIZE,
  buildQuests,
  getPlayerLevelColor,
  getPlayerLevelText,
} from "./data/gameData";


const getAssetUrl = (name: string) => {
    const svgs: Record<string, string> = {
        "rumput": `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#2d5a27"/><path d="M 20 40 L 25 30 L 30 40 M 40 20 L 45 10 L 50 20" stroke="#3d7a37" stroke-width="2" fill="none"/></svg>`,
        "jalan": `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#8b5a2b"/><circle cx="20" cy="20" r="2" fill="#6b4423"/><circle cx="45" cy="40" r="3" fill="#6b4423"/></svg>`,
        "air": `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#1e90ff"/><path d="M 0 30 Q 16 20 32 30 T 64 30" stroke="#87cefa" stroke-width="2" fill="none"/></svg>`,
        "pohon": `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#2d5a27"/><rect x="24" y="32" width="16" height="32" fill="#5c4033"/><circle cx="32" cy="24" r="24" fill="#006400"/></svg>`,
        "joglo": `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#2d5a27"/><rect x="8" y="32" width="48" height="32" fill="#d2b48c"/><polygon points="32,8 4,32 60,32" fill="#8b4513"/></svg>`,
        "jembatan": `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><rect width="64" height="64" fill="#1e90ff"/><rect x="0" y="24" width="64" height="16" fill="#a0522d"/><line x1="0" y1="28" x2="64" y2="28" stroke="#8b4513" stroke-width="2"/><line x1="0" y1="36" x2="64" y2="36" stroke="#8b4513" stroke-width="2"/></svg>`,
        "kijaga": `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="24" r="16" fill="#ffdab9"/><rect x="20" y="40" width="24" height="24" fill="#800000"/><path d="M 16 8 Q 32 -8 48 8 L 40 16 L 24 16 Z" fill="#000000"/></svg>`,
        "prajurit": `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="24" r="16" fill="#ffdab9"/><rect x="20" y="40" width="24" height="24" fill="#4b5320"/><rect x="24" y="8" width="16" height="16" fill="#708090"/></svg>`,
        "arsitek": `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="24" r="16" fill="#ffdab9"/><rect x="20" y="40" width="24" height="24" fill="#b8860b"/><rect x="20" y="16" width="24" height="8" fill="#ffffff"/></svg>`,
        "dalang": `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="24" r="16" fill="#ffdab9"/><rect x="20" y="40" width="24" height="24" fill="#483d8b"/><path d="M 32 40 L 48 24 L 32 8 Z" fill="#ffd700"/></svg>`,
        "syahbandar": `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="24" r="16" fill="#ffdab9"/><rect x="20" y="40" width="24" height="24" fill="#008080"/><circle cx="32" cy="24" r="20" fill="none" stroke="#ffd700" stroke-width="4"/></svg>`,
        "surya": `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><g transform="translate(32,32)"><polygon points="0,-28 6,-10 28,0 6,10 0,28 -6,10 -28,0 -6,-10" fill="#ffd700" /><polygon points="0,-20 5,-7 20,0 5,7 0,20 -5,7 -20,0 -5,-7" fill="#ffa500" transform="rotate(45)" /><circle cx="0" cy="0" r="10" fill="#ff8c00" /><circle cx="0" cy="0" r="5" fill="#ffd700" /></g></svg>`
    };
    return `data:image/svg+xml;base64,${btoa(svgs[name])}`;
};

const getEmojiUrl = (emoji: string) => {
    const svg = `<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><text x="50%" y="55%" dominant-baseline="central" text-anchor="middle" font-size="48">${emoji}</text></svg>`;
    return `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(svg)))}`;
};

interface ErrorBoundaryProps {
  children: React.ReactNode;
}
interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState;
  public props: ErrorBoundaryProps;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.props = props;
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("ErrorBoundary caught an error", error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-screen bg-red-900 text-white p-8">
          <h1 className="text-3xl font-bold border-b-2 border-white pb-2 mb-4">Aplikasi Mengalami Kesalahan / Crash</h1>
          <p className="text-lg mb-2 font-mono">
            {import.meta.env.DEV
              ? this.state.error?.toString()
              : "Terjadi gangguan tak terduga pada aplikasi."}
          </p>
          <p className="text-sm text-red-200">Silakan muat ulang halaman. Hubungi developer jika ini terus terjadi.</p>
          {import.meta.env.DEV && (
            <pre className="text-xs text-red-300 mt-4 overflow-auto max-w-full p-4 bg-black/30 rounded">{this.state.error?.stack}</pre>
          )}
        </div>
      );
    }
    return this.props.children;
  }
}

function AppInner() {
  const [appState, setAppState] = useState<AppScreenState>("intro");
  const [transitionState, setTransitionState] = useState<"idle" | "fading_out" | "fading_in">("idle");

  const changeAppState = (newState: AppScreenState) => {
      setTransitionState("fading_out");
      setTimeout(() => {
          setAppState(newState);
          setTransitionState("fading_in");
          setTimeout(() => {
              setTransitionState("idle");
          }, 500);
      }, 400);
  };

  const [playerName, setPlayerName] = useState("");
  const [playerNameError, setPlayerNameError] = useState("");
  const [playerAvatar, setPlayerAvatar] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const floatingTagsRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    playSound.click();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.warn(`Error attempting to enable full-screen mode: ${err.message} (${err.name})`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const [showAchievement, setShowAchievement] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [lowGraphics, setLowGraphics] = useState(() => {
    return localStorage.getItem("bintoro_low_graphics") === "true";
  });
  const [playTimeSeconds, setPlayTimeSeconds] = useState(0);

  // Sync playTimeSeconds to a ref to avoid stale closure issues in setInterval
  const playTimeSecondsRef = useRef(playTimeSeconds);
  useEffect(() => { playTimeSecondsRef.current = playTimeSeconds; }, [playTimeSeconds]);

  useEffect(() => {
    let timerId: ReturnType<typeof setInterval>;
    if (
      appState === "game" ||
      appState === "open_world" ||
      appState === "jepara" ||
      appState === "tuban"
    ) {
      timerId = setInterval(() => {
        if (!isPausedRef.current) {
          setPlayTimeSeconds((prev) => prev + 1);
        }
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [appState]);

  const [volume, setVolume] = useState<number>(() => playSound.getVolumePercent());
  const [bgmEnabled, setBgmEnabled] = useState<boolean>(() => playSound.isBgmEnabled());
  const [sfxEnabled, setSfxEnabled] = useState<boolean>(() => playSound.isSfxEnabled());

  useEffect(() => {
    localStorage.setItem("bintoro_low_graphics", String(lowGraphics));
  }, [lowGraphics]);
  const [showQuestLog, setShowQuestLog] = useState(false);
  const [showFullInventory, setShowFullInventory] = useState(false);

  // Brings an item to the front of the quick inventory slots
  const equipItemToQuickSlot = (itemName: string) => {
      playSound.click();
      const newInv = [...inventory.filter(i => i !== itemName), itemName];
      setInventory(newInv);
      syncStateToFirebase({ inventory: newInv });
  };
  const [showMap, setShowMap] = useState(false);
  const [showLore, setShowLore] = useState(false);
  const [showFishing, setShowFishing] = useState(false);
  const [showFishingTutorial, setShowFishingTutorial] = useState(false);
  const [showMangrove, setShowMangrove] = useState(false);
  const [showSakaTatal, setShowSakaTatal] = useState(false);
  const [showHarbor, setShowHarbor] = useState(false);
  const [sailingDestination, setSailingDestination] = useState<HarborDestination | null>(null);
  const [playerHp, setPlayerHp] = useState(5);
  const [dodgeReady, setDodgeReady] = useState(true);
  const [bossStatus, setBossStatus] = useState<{ name: string; hp: number; maxHp: number } | null>(null);
  const [respawnBanner, setRespawnBanner] = useState(false);
  const [showLaksamanaBanner, setShowLaksamanaBanner] = useState(false);
  const [showQuestTracker, setShowQuestTracker] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [playerGridPos, setPlayerGridPos] = useState({x: 24, y: 26});

  const [showChat, setShowChat] = useState(false);
  const [completedDialogView, setCompletedDialogView] = useState<"options" | "whats_new" | "progress" | "extra">("options");
  const [isWasted, setIsWasted] = useState(false);
  const [quizFeedback, setQuizFeedback] = useState<{ reply: string; timedOut: boolean } | null>(null);
  const [quizWrongChoices, setQuizWrongChoices] = useState<number[]>([]);
  const [isNearNpc, setIsNearNpc] = useState(false);

  const [activeNpcId, setActiveNpcId] = useState("kijaga");
  const [activeNpcName, setActiveNpcName] = useState("Ki Jaga");

  const [inventory, setInventory] = useState<string[]>([]);
  const [selectedEquipment, setSelectedEquipment] = useState<string | null>(null);
  const [recentReward, setRecentReward] = useState<{ npcName: string, itemReward: string } | null>(null);
  const [completedNpcs, setCompletedNpcs] = useState<string[]>([]);
  const [showAvatarConfirm, setShowAvatarConfirm] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [showLegal, setShowLegal] = useState(false);
  const [tutorialStep, setTutorialStep] = useState(0);
  const showTutorialRef = useRef(false);
  useEffect(() => { showTutorialRef.current = showTutorial; }, [showTutorial]);
  const [timer, setTimer] = useState(30);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  const QUESTS = useMemo(
    () => buildQuests(completedNpcs, appState, inventory),
    [completedNpcs, appState, inventory]
  );

  const hasSuryaMajapahit = inventory.includes("Surya Majapahit");
  const isCombatRegion = appState === "jepara" || appState === "tuban";
  const currentQuestTemp = QUESTS.find(q => !q.completed) || QUESTS[QUESTS.length - 1];
  const isAllQuestsCompleted =
    hasSuryaMajapahit &&
    (completedNpcs.includes("laksamana_pesisir") ||
      (inventory.includes("Ukir Kalinyamat") && inventory.includes("Kompas Tuban")));
  const currentQuest = isAllQuestsCompleted ? {
    id: "selesai",
    title: "LAKSAMANA PESISIR",
    desc: "Masjid Demak kokoh berdiri, dan jalur laut Jepara–Tuban kembali aman!",
    npc: "Semua",
    completed: true
  } : currentQuestTemp;
  const [lastQuestId, setLastQuestId] = useState(currentQuest.id);

  useEffect(() => {
     if (currentQuest.id !== lastQuestId) {
         setLastQuestId(currentQuest.id);
         setShowQuestTracker(true);
     }
  }, [currentQuest.id, lastQuestId]);

  const moveState = useRef({ up: false, down: false, left: false, right: false });
  const kRef = useRef<any>(null);
  const profileLoadedRef = useRef(false);
  const isKaboomRunning =
    appState === "game" ||
    appState === "open_world" ||
    appState === "jepara" ||
    appState === "tuban";

  const handleRemoteSpriteNeeded = useCallback((playerId: string, avatar: string) => {
    if (kRef.current && isSafeAvatarUrl(avatar)) {
      try {
        kRef.current.loadSprite(`avatar_${playerId}`, avatar);
      } catch (e) {}
    }
  }, []);

  const handleRemoteLeft = useCallback((playerId: string) => {
    if (kRef.current) {
      try {
        const players = kRef.current.get(`remote_${playerId}`);
        players.forEach((p: any) => kRef.current.destroy(p));
      } catch (e) {}
    }
  }, []);

  const currentQuestIdRef = useRef(currentQuest.id);
  useEffect(() => { currentQuestIdRef.current = currentQuest.id; }, [currentQuest.id]);

  const {
    remotePlayersRef,
    activeEmotesRef,
    connectionStatus,
    pingMs,
    onlineCount,
    emoteCooldownActive,
    emitMove,
    sendEmote,
  } = useMultiplayer({
    enabled: isKaboomRunning && Boolean(playerAvatar),
    playerName,
    playerAvatar: playerAvatar || "",
    appState,
    inventory,
    completedNpcs,
    selectedEquipment,
    onRemoteSpriteNeeded: handleRemoteSpriteNeeded,
    onRemoteLeft: handleRemoteLeft,
  });

  const [mapPeers, setMapPeers] = useState<RemotePlayer[]>([]);
  useEffect(() => {
    if (!showMap) return;
    const syncPeers = () => setMapPeers(Object.values(remotePlayersRef.current).map((p) => ({ ...p })));
    syncPeers();
    const interval = setInterval(syncPeers, 750);
    return () => clearInterval(interval);
  }, [showMap, remotePlayersRef]);

  const emitMoveRef = useRef(emitMove);
  useEffect(() => { emitMoveRef.current = emitMove; }, [emitMove]);

  // Refs for tracking states inside Kaboom block
  const isNearNpcRef = useRef(false);
  const isWastedRef = useRef(false);
  const showChatRef = useRef(false);
  const isPausedRef = useRef(false);
  const showQuestLogRef = useRef(false);
  const showFullInventoryRef = useRef(false);
  const showLoreRef = useRef(false);
  const showFishingRef = useRef(false);
  const showMangroveRef = useRef(false);
  const showSakaTatalRef = useRef(false);
  const showHarborRef = useRef(false);
  const sailingDestinationRef = useRef<HarborDestination | null>(null);
  const respawnBannerRef = useRef(false);
  const playerHpRef = useRef(5);
  const playerFacingRef = useRef<{ x: number; y: number }>({ x: 0, y: -1 });
  const combatActionRef = useRef<{ slash: () => void; dodge: () => void }>({
    slash: () => {},
    dodge: () => {},
  });
  const showMapRef = useRef(false);
  const showLeaderboardRef = useRef(false);
  const showLegalRef = useRef(false);
  const showAchievementRef = useRef(false);
  const appStateRef = useRef(appState);
  const inventoryRef = useRef(inventory);
  const selectedEquipmentRef = useRef(selectedEquipment);
  const completedNpcsRef = useRef(completedNpcs);
  const lowGraphicsRef = useRef(lowGraphics);

  useEffect(() => { lowGraphicsRef.current = lowGraphics; }, [lowGraphics]);
  useEffect(() => { isWastedRef.current = isWasted; }, [isWasted]);
  useEffect(() => { showChatRef.current = showChat; }, [showChat]);
  useEffect(() => { isPausedRef.current = isPaused; }, [isPaused]);
  useEffect(() => { showQuestLogRef.current = showQuestLog; }, [showQuestLog]);
  useEffect(() => { showFullInventoryRef.current = showFullInventory; }, [showFullInventory]);
  useEffect(() => { showLoreRef.current = showLore; }, [showLore]);
  useEffect(() => { showFishingRef.current = showFishing; }, [showFishing]);
  useEffect(() => { showMangroveRef.current = showMangrove; }, [showMangrove]);
  useEffect(() => { showSakaTatalRef.current = showSakaTatal; }, [showSakaTatal]);
  useEffect(() => { showHarborRef.current = showHarbor; }, [showHarbor]);
  useEffect(() => { sailingDestinationRef.current = sailingDestination; }, [sailingDestination]);
  useEffect(() => { respawnBannerRef.current = respawnBanner; }, [respawnBanner]);
  useEffect(() => { playerHpRef.current = playerHp; }, [playerHp]);
  useEffect(() => { showMapRef.current = showMap; }, [showMap]);
  useEffect(() => { showLeaderboardRef.current = showLeaderboard; }, [showLeaderboard]);
  useEffect(() => { showLegalRef.current = showLegal; }, [showLegal]);
  useEffect(() => { showAchievementRef.current = showAchievement; }, [showAchievement]);
  useEffect(() => { selectedEquipmentRef.current = selectedEquipment; }, [selectedEquipment]);
  useEffect(() => { completedNpcsRef.current = completedNpcs; }, [completedNpcs]);
  useEffect(() => {
    appStateRef.current = appState;
    if ((appState === "open_world" || appState === "jepara" || appState === "tuban") && bgmEnabled) {
        playSound.playBGM();
        playSound.playAmbient();
    } else {
        playSound.stopBGM();
        playSound.stopAmbient();
    }
    if (appState !== "jepara" && appState !== "tuban") {
      setBossStatus(null);
      setPlayerHp(5);
      setRespawnBanner(false);
    }
  }, [appState, bgmEnabled]);
  useEffect(() => { inventoryRef.current = inventory; }, [inventory]);
  
  const playerAvatarRef = useRef(playerAvatar);
  useEffect(() => {
     if (kRef.current && playerAvatar && isSafeAvatarUrl(playerAvatar) && playerAvatarRef.current !== playerAvatar) {
         try {
             kRef.current.loadSprite("playerAsset", playerAvatar);
         } catch(e) {}
     }
     playerAvatarRef.current = playerAvatar;
  }, [playerAvatar]);

  useEffect(() => {
    playSound.setVolume(volume);
    if (kRef.current) {
      kRef.current.volume(volume / 100);
    }
  }, [volume]);

  useEffect(() => {
    playSound.setBgmEnabled(bgmEnabled);
  }, [bgmEnabled]);

  useEffect(() => {
    playSound.setSfxEnabled(sfxEnabled);
  }, [sfxEnabled]);

  // Handle calm reading Timer for Quiz (pauses while showing gentle feedback)
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (showChat && !completedNpcs.includes(activeNpcId) && !isWasted && !quizFeedback) {
      interval = setInterval(() => {
        setTimer((prev) => {
          if (prev <= 1) {
            playSound.hint();
            const reply =
              NPC_QUIZ[activeNpcId]?.questions?.[currentQuestionIndex]?.wrongReply ||
              "Tarik napas dulu, pengembara. Tidak perlu terburu-buru—kamu bisa mencoba menjawab lagi kapan saja.";
            setQuizFeedback({ reply, timedOut: true });
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showChat, activeNpcId, completedNpcs, isWasted, quizFeedback, currentQuestionIndex]);

  // Handle escape key and 1-5 quick emote shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (e.key === "Escape") {
        if (sailingDestinationRef.current) {
          playSound.click();
          setSailingDestination(null);
        } else if (showHarborRef.current) {
          playSound.click();
          setShowHarbor(false);
        } else if (showFishingRef.current) {
          playSound.click();
          setShowFishing(false);
        } else if (showMangroveRef.current) {
          playSound.click();
          setShowMangrove(false);
        } else if (showSakaTatalRef.current) {
          playSound.click();
          setShowSakaTatal(false);
        } else if (showLeaderboardRef.current) {
          playSound.click();
          setShowLeaderboard(false);
        } else if (showLegalRef.current) {
          playSound.click();
          setShowLegal(false);
        } else if (showMapRef.current) {
          playSound.click();
          setShowMap(false);
        } else if (showQuestLogRef.current) {
          playSound.click();
          setShowQuestLog(false);
        } else if (showFullInventoryRef.current) {
          playSound.click();
          setShowFullInventory(false);
        } else if (showLoreRef.current) {
          playSound.click();
          setShowLore(false);
        } else if (showAchievementRef.current) {
          playSound.click();
          setShowAchievement(false);
        } else if (isPausedRef.current) {
          playSound.click();
          setIsPaused(false);
        } else if (showChatRef.current) {
          playSound.click();
          setShowChat(false);
          setCurrentQuestionIndex(0);
          setCompletedDialogView("options");
        }
        return;
      }

      const activeModalOpen =
        showChatRef.current ||
        showFishingRef.current ||
        showMangroveRef.current ||
        showSakaTatalRef.current ||
        showHarborRef.current ||
        Boolean(sailingDestinationRef.current) ||
        showLeaderboardRef.current ||
        showLegalRef.current ||
        showMapRef.current ||
        isPausedRef.current ||
        isWastedRef.current ||
        respawnBannerRef.current;

      // Real-time Keris combat controls in Jepara & Tuban
      if (
        !isTyping &&
        !activeModalOpen &&
        (appStateRef.current === "jepara" || appStateRef.current === "tuban")
      ) {
        if (e.key === "j" || e.key === "J" || e.key === " ") {
          e.preventDefault();
          combatActionRef.current.slash();
          return;
        }
        if (e.key === "k" || e.key === "K" || e.key === "Shift") {
          e.preventDefault();
          combatActionRef.current.dodge();
          return;
        }
      }

      // Quick emote shortcuts (1-5) while actively exploring
      if (
        !isTyping &&
        (appStateRef.current === "game" ||
          appStateRef.current === "open_world" ||
          appStateRef.current === "jepara" ||
          appStateRef.current === "tuban") &&
        !activeModalOpen
      ) {
        const matched = EMOTES.find((em) => em.key === e.key);
        if (matched) {
          playSound.click();
          sendEmote(matched.id);
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [sendEmote]);

  // Handle Firebase Auth & Guest Mode (Opsi A: local-only progress without Firestore writes)
  const [authChecking, setAuthChecking] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isGuest, setIsGuest] = useState(false);
  const isGuestRef = useRef(false);
  useEffect(() => { isGuestRef.current = isGuest; }, [isGuest]);
  const [authNotice, setAuthNotice] = useState<{ message: string; offerRedirect?: boolean } | null>(null);
  const [avatarError, setAvatarError] = useState("");
  const [isSubmittingSetup, setIsSubmittingSetup] = useState(false);
  const isSubmittingSetupRef = useRef(false);
  const syncQueueRef = useRef<Promise<void>>(Promise.resolve());
  const syncEpochRef = useRef(0);

  // Sync play time & leaderboard entry to Firestore periodically across all active regions
  useEffect(() => {
    let syncTimer: ReturnType<typeof setInterval> | undefined;
    const isActiveRegion =
      appState === "open_world" || appState === "jepara" || appState === "tuban";
    if (isActiveRegion && currentUser && !isGuest) {
      syncTimer = setInterval(() => {
        syncStateToFirebase({ playTimeSeconds: playTimeSecondsRef.current });
      }, 30000);
    }
    return () => {
      if (syncTimer) clearInterval(syncTimer);
    };
  }, [appState, currentUser, isGuest]);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    import("./lib/firebase")
      .then(({ auth, db, syncLeaderboardEntry }) => {
        if (!active) return;
        unsubscribe = auth.onAuthStateChanged(async (user) => {
          if (!active) return;
          try {
            if (user && !user.isAnonymous && user.emailVerified) {
              setIsGuest(false);
              isGuestRef.current = false;
              setAuthNotice(null);
              setCurrentUser(user);
              const { doc, getDoc } = await import("firebase/firestore");
              const docSnap = await getDoc(doc(db, "users", user.uid));
              if (!active) return;
              if (docSnap.exists()) {
                const data = docSnap.data();
                const allowedAppStates = new Set(["game", "open_world", "jepara", "tuban", "victory"]);
                const rawName = typeof data.name === "string" ? data.name : "";
                const loadedName = rawName.length >= 1 && rawName.length <= 15
                  ? rawName
                  : (rawName.trim().slice(0, 15) || "Pengembara");
                const rawAvatar = typeof data.avatar === "string" ? data.avatar : "";
                const loadedAvatar = sanitizeAvatarUrl(rawAvatar, 1048576);
                const loadedInv = Array.isArray(data.inventory) ? data.inventory.slice(0, 20) : [];
                const loadedCompleted = Array.isArray(data.completedNpcs) ? data.completedNpcs.slice(0, 20) : [];
                const hasPlayTimeField = typeof data.playTimeSeconds === "number" && Number.isFinite(data.playTimeSeconds) && data.playTimeSeconds >= 0;
                const loadedTime = hasPlayTimeField ? Math.min(864000, Math.floor(data.playTimeSeconds)) : 0;
                const loadedAppState = typeof data.appState === "string" && allowedAppStates.has(data.appState)
                  ? (data.appState as AppScreenState)
                  : "game";
                const rawEquip = data.selectedEquipment;
                const invalidEquipString = typeof rawEquip === "string" && rawEquip.length > 40;
                const invalidEquipNumber = typeof rawEquip === "number" && (rawEquip < 0 || rawEquip >= 20);
                const safeLoadedEquip = invalidEquipString || invalidEquipNumber ? null : rawEquip;

                // One-time silent migration if legacy doc contains invalid fields that would block future updates
                const migrationUpdates: Record<string, unknown> = {};
                if (rawAvatar !== "" && loadedAvatar === "") migrationUpdates.avatar = "";
                if (loadedName !== rawName) migrationUpdates.name = loadedName;
                if (loadedAppState !== data.appState) migrationUpdates.appState = loadedAppState;
                if (invalidEquipString || invalidEquipNumber) migrationUpdates.selectedEquipment = null;
                if (!hasPlayTimeField) migrationUpdates.playTimeSeconds = 0;

                if (Object.keys(migrationUpdates).length > 0) {
                  const { updateDoc, serverTimestamp } = await import("firebase/firestore");
                  await updateDoc(doc(db, "users", user.uid), {
                    ...migrationUpdates,
                    updatedAt: serverTimestamp(),
                  });
                }

                setPlayerName(loadedName);
                setPlayerAvatar(loadedAvatar || null);
                setInventory(loadedInv);
                setCompletedNpcs(loadedCompleted);
                setPlayTimeSeconds(loadedTime);
                playTimeSecondsRef.current = loadedTime;
                if (safeLoadedEquip !== undefined) {
                  if (typeof safeLoadedEquip === "number" && Array.isArray(data.inventory)) {
                    setSelectedEquipment(data.inventory[safeLoadedEquip] || null);
                  } else {
                    setSelectedEquipment(safeLoadedEquip);
                  }
                }
                if (!data.hasSeenTutorial) {
                  setShowTutorial(true);
                }
                // Backfill leaderboard projection only after /users/{uid} exists and any migration finished
                await syncLeaderboardEntry({
                  userId: user.uid,
                  name: loadedName,
                  avatar: loadedAvatar,
                  completedNpcs: loadedCompleted,
                  inventory: loadedInv,
                  playTimeSeconds: loadedTime,
                });
                profileLoadedRef.current = true;
                changeAppState(loadedAppState);
              } else {
                profileLoadedRef.current = true;
                changeAppState("setup");
              }
            } else {
              setCurrentUser(null);
              if (user && (user.isAnonymous || !user.emailVerified)) {
                setAuthNotice({
                  message: "Akun Google harus memiliki email terverifikasi untuk menyimpan progres ke cloud. Anda tetap bisa bermain sebagai Tamu.",
                });
              }
              if (!isGuestRef.current) {
                profileLoadedRef.current = false;
                changeAppState("intro");
              }
            }
          } catch (err) {
            if (import.meta.env.DEV) {
              console.warn("Auth/profile init error:", err instanceof Error ? err.message : String(err));
            }
            if (!isGuestRef.current) {
              setAuthNotice({
                message: "Gagal memuat profil cloud. Periksa koneksi Anda atau coba Main sebagai Tamu.",
              });
              changeAppState("intro");
            }
          } finally {
            if (active) setAuthChecking(false);
          }
        });
      })
      .catch(() => {
        if (active) setAuthChecking(false);
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const handleAuth = async () => {
    playSound.click();
    setAuthNotice(null);
    const { signInWithGoogle } = await import("./lib/firebase");
    try {
      await signInWithGoogle();
    } catch (e: any) {
      setAuthChecking(false);
      const code = String(e?.code || "");
      const msg = String(e?.message || "");
      if (code === "auth/unauthorized-domain") {
        setAuthNotice({
          message: "Domain ini belum diizinkan di Firebase Authorized Domains. Anda bisa menambahkan domain tersebut di Firebase Console atau bermain sebagai Tamu.",
        });
      } else if (code === "auth/popup-closed-by-user" || code === "auth/popup-blocked" || msg.includes("popup")) {
        setAuthNotice({
          message: "Popup login ditutup atau diblokir browser. Coba metode Redirect atau buka preview di tab baru.",
          offerRedirect: true,
        });
      } else {
        setAuthNotice({
          message: "Login Google belum berhasil. Silakan coba lagi atau Main sebagai Tamu.",
        });
      }
    }
  };

  const handleAuthRedirect = async () => {
    playSound.click();
    setAuthNotice(null);
    try {
      const { signInWithGoogleRedirect } = await import("./lib/firebase");
      await signInWithGoogleRedirect();
    } catch {
      setAuthNotice({
        message: "Login Redirect tidak tersedia di tampilan iframe ini. Silakan buka di tab baru atau Main sebagai Tamu.",
      });
    }
  };

  const handlePlayAsGuest = () => {
    playSound.click();
    setAuthNotice(null);
    setAvatarError("");
    setPlayerNameError("");
    setCurrentUser(null);
    setIsGuest(true);
    isGuestRef.current = true;
    setPlayerName("");
    setPlayerAvatar(null);
    setInventory([]);
    setCompletedNpcs([]);
    setSelectedEquipment(null);
    setPlayTimeSeconds(0);
    setPlayerHp(5);
    playerHpRef.current = 5;
    setBossStatus(null);
    setShowTutorial(false);
    profileLoadedRef.current = true;
    changeAppState("setup");
  };

  const handleLogout = async () => {
    playSound.click();
    syncEpochRef.current += 1;
    syncQueueRef.current = Promise.resolve();
    try {
      if (currentUser && !isGuestRef.current) {
        const { signOutUser } = await import("./lib/firebase");
        await signOutUser();
      }
    } catch (err) {
      if (import.meta.env.DEV) {
        console.warn("Sign out warning:", err instanceof Error ? err.message : String(err));
      }
    }
    setCurrentUser(null);
    setIsGuest(false);
    isGuestRef.current = false;
    profileLoadedRef.current = false;
    setPlayerName("");
    setPlayerAvatar(null);
    setInventory([]);
    setCompletedNpcs([]);
    setSelectedEquipment(null);
    setPlayTimeSeconds(0);
    playTimeSecondsRef.current = 0;
    setPlayerHp(5);
    playerHpRef.current = 5;
    setBossStatus(null);
    setRespawnBanner(false);
    setShowChat(false);
    setIsPaused(false);
    setShowTutorial(false);
    setShowHarbor(false);
    setSailingDestination(null);
    setShowMap(false);
    setShowLeaderboard(false);
    setShowLore(false);
    setShowQuestLog(false);
    setShowFullInventory(false);
    setAuthNotice(null);
    changeAppState("intro");
  };

  const syncStateToFirebase = (updates: Record<string, unknown>): Promise<void> => {
    if (isGuestRef.current || !currentUser || currentUser.isAnonymous || !currentUser.emailVerified) {
      return Promise.resolve();
    }
    const uid = currentUser.uid;
    const epoch = syncEpochRef.current;
    const fallbackName = playerName;
    const fallbackAvatar = playerAvatar ?? "";

    // Serialize all Firestore writes (users update + leaderboard sync) to eliminate rapid-update race conditions
    const run = async () => {
      if (epoch !== syncEpochRef.current || isGuestRef.current) return;
      const { db, syncLeaderboardEntry } = await import("./lib/firebase");
      const { doc, updateDoc, serverTimestamp } = await import("firebase/firestore");
      if (epoch !== syncEpochRef.current || isGuestRef.current) return;

      const nextName = typeof updates.name === "string" ? updates.name : fallbackName;
      const nextAvatar = typeof updates.avatar === "string"
        ? sanitizeAvatarUrl(updates.avatar, 1048576)
        : sanitizeAvatarUrl(fallbackAvatar, 1048576);
      const nextCompleted = Array.isArray(updates.completedNpcs)
        ? (updates.completedNpcs as string[])
        : completedNpcsRef.current;
      const nextInventory = Array.isArray(updates.inventory)
        ? (updates.inventory as string[])
        : inventoryRef.current;
      const nextPlayTime =
        typeof updates.playTimeSeconds === "number"
          ? Math.max(playTimeSecondsRef.current, Math.floor(updates.playTimeSeconds))
          : Math.floor(playTimeSecondsRef.current);
      playTimeSecondsRef.current = nextPlayTime;

      try {
        // Strictly await /users/{uid} write (including matching playTimeSeconds) BEFORE /leaderboard/{uid} sync
        await updateDoc(doc(db, "users", uid), {
          ...updates,
          ...(updates.avatar !== undefined ? { avatar: nextAvatar } : {}),
          playTimeSeconds: nextPlayTime,
          updatedAt: serverTimestamp(),
        });
        if (epoch !== syncEpochRef.current || isGuestRef.current) return;
        await syncLeaderboardEntry({
          userId: uid,
          name: nextName,
          avatar: nextAvatar,
          completedNpcs: nextCompleted,
          inventory: nextInventory,
          playTimeSeconds: nextPlayTime,
        });
      } catch (e) {
        if (import.meta.env.DEV) {
          console.warn("Firestore sync failed:", e instanceof Error ? e.message : String(e));
        }
      }
    };

    const next = syncQueueRef.current.then(run, run);
    syncQueueRef.current = next;
    return next;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarError("");

    if (!ALLOWED_AVATAR_MIME_TYPES.has(file.type)) {
      setAvatarError("Format gambar harus PNG, JPG, atau WEBP.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_AVATAR_FILE_BYTES) {
      setAvatarError("Ukuran file gambar maksimal 2 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      setAvatarError("Gagal membaca file gambar. Coba pilih file lain.");
    };
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => {
        setAvatarError("File gambar rusak atau tidak valid.");
      };
      img.onload = () => {
        const tempCanvas = document.createElement("canvas");
        const ctx = tempCanvas.getContext("2d");
        if (ctx) {
          tempCanvas.width = 32;
          tempCanvas.height = 32;
          ctx.drawImage(img, 0, 0, 32, 32);
          const dataUrl = tempCanvas.toDataURL("image/png");
          if (isSafeAvatarUrl(dataUrl)) {
            setPlayerAvatar(dataUrl);
          } else {
            setAvatarError("Gambar gagal diproses dengan aman.");
          }
        }
      };
      if (typeof event.target?.result === "string") img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const masukGame = async (e: React.FormEvent) => {
    e.preventDefault();
    playSound.click();
    
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch(e) {}
    
    // Add validation
    const trimmedName = playerName.trim();
    if (trimmedName.length < 3 || trimmedName.length > 15) {
      setPlayerNameError("Nama harus terdiri dari 3 hingga 15 karakter.");
      return;
    }
    
    const isAlphanumeric = /^[a-zA-Z0-9]+$/.test(trimmedName);
    if (!isAlphanumeric) {
      setPlayerNameError("Nama hanya boleh mengandung huruf dan angka tanpa spasi.");
      return;
    }
    
    setPlayerNameError("");
    setAvatarError("");

    const safeAvatar = sanitizeAvatarUrl(playerAvatar, 1048576);
    if (!safeAvatar) {
      setAvatarError("Silakan unggah avatar PNG/JPG/WEBP yang valid terlebih dahulu.");
      return;
    }

    setPlayerName(trimmedName);
    setPlayerAvatar(safeAvatar);

    // Guest mode (local-only, zero Firestore reads/writes)
    if (isGuestRef.current || !currentUser || currentUser.isAnonymous || !currentUser.emailVerified) {
      profileLoadedRef.current = true;
      setShowTutorial(true);
      changeAppState("game");
      return;
    }

    if (isSubmittingSetupRef.current) return;
    isSubmittingSetupRef.current = true;
    setIsSubmittingSetup(true);

    // Check if profile exists
    const { db, handleFirestoreError, OperationType, syncLeaderboardEntry } = await import('./lib/firebase');
    const { doc, getDoc, setDoc, serverTimestamp } = await import('firebase/firestore');
    try {
      const docSnap = await getDoc(doc(db, "users", currentUser.uid));
      if (docSnap.exists()) {
         profileLoadedRef.current = true;
         // Wait for /users/{uid} update to complete before leaderboard sync
         await syncStateToFirebase({
            name: trimmedName,
            avatar: safeAvatar
         });
         const data = docSnap.data();
         changeAppState(data.appState || "game");
      } else {
        // Ensure /users/{uid} is fully created (including playTimeSeconds: 0) BEFORE syncLeaderboardEntry
        await setDoc(doc(db, "users", currentUser.uid), {
          userId: currentUser.uid,
          name: trimmedName,
          avatar: safeAvatar,
          appState: "game",
          inventory: [],
          completedNpcs: [],
          hasSeenTutorial: false,
          playTimeSeconds: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        });
        playTimeSecondsRef.current = 0;
        profileLoadedRef.current = true;
        await syncLeaderboardEntry({
          userId: currentUser.uid,
          name: trimmedName,
          avatar: safeAvatar,
          inventory: [],
          completedNpcs: [],
          playTimeSeconds: 0
        });
        setShowTutorial(true);
        changeAppState("game");
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, "users/" + currentUser.uid);
      } catch (friendlyErr) {
        setPlayerNameError(friendlyErr instanceof Error ? friendlyErr.message : "Gagal menyimpan profil.");
      }
    } finally {
      isSubmittingSetupRef.current = false;
      setIsSubmittingSetup(false);
    }
  };

  const spawnRewardParticles = (npcId: string, rewardText: string) => {
    if (!kRef.current) return;
    const k = kRef.current;
    const npcs = k.get("npc");
    const activeNpc = npcs.find((n: any) => n.npcId === npcId);
    if (!activeNpc) return;
    const originX = activeNpc.pos.x;
    const originY = activeNpc.pos.y - 80;

    for (let i = 0; i < 24; i++) {
      k.add([
        k.rect(8, 8),
        k.pos(originX, originY),
        k.color(255, 215, 0),
        k.move(
          k.choose([
            k.UP, k.DOWN, k.LEFT, k.RIGHT,
            k.vec2(1, 1), k.vec2(-1, -1), k.vec2(1, -1), k.vec2(-1, 1),
          ]),
          k.rand(90, 260)
        ),
        k.scale(k.rand(0.5, 1.4)),
        k.opacity(1),
        k.lifespan(1.8, { fade: 0.5 }),
        k.z(9999),
        "sparkle",
      ]);
    }

    k.add([
      k.text(`+ ${rewardText}`, { size: 22, font: "monospace" }),
      k.pos(originX, originY - 60),
      k.color(255, 215, 0),
      k.move(k.UP, 90),
      k.opacity(1),
      k.lifespan(2.5, { fade: 1 }),
      k.anchor("center"),
      k.z(9999),
    ]);
  };

  const awardNpcReward = (npcId: string, nextAppState?: AppScreenState) => {
    const npcInfo = NPC_QUIZ[npcId];
    if (!npcInfo) return;
    const reward = npcInfo.itemReward;
    const newInv =
      reward && reward !== "Izin Masuk" && !inventoryRef.current.includes(reward)
        ? [...inventoryRef.current, reward]
        : inventoryRef.current;

    const flagId =
      npcId === "pengukir_jepara"
        ? "jepara_quiz"
        : npcId === "syahbandar_tuban"
          ? "tuban_quiz"
          : npcId;

    let newCompleted = Array.from(new Set([...completedNpcsRef.current, flagId]));
    const unlockedLaksamana =
      !completedNpcsRef.current.includes("laksamana_pesisir") &&
      newInv.includes("Ukir Kalinyamat") &&
      newInv.includes("Kompas Tuban");
    if (unlockedLaksamana) {
      newCompleted = Array.from(new Set([...newCompleted, "laksamana_pesisir"]));
    }

    setInventory(newInv);
    setCompletedNpcs(newCompleted);
    syncStateToFirebase({
      inventory: newInv,
      completedNpcs: newCompleted,
      ...(nextAppState ? { appState: nextAppState } : {}),
    });

    setRecentReward({ npcName: npcInfo.name, itemReward: reward });
    setTimeout(() => setRecentReward(null), 4500);
    spawnRewardParticles(npcId, reward);

    if (unlockedLaksamana) {
      setTimeout(() => setShowLaksamanaBanner(true), 600);
    }
  };

  const handleStartSail = (dest: HarborDestination) => {
    setShowHarbor(false);
    setSailingDestination(dest);
  };

  const handleSailArrive = (dest: HarborDestination) => {
    setSailingDestination(null);
    const flag = `sail_${dest}`;
    const newCompleted = Array.from(new Set([...completedNpcsRef.current, flag]));
    setCompletedNpcs(newCompleted);
    setPlayerHp(5);
    playerHpRef.current = 5;
    setBossStatus(null);
    setRespawnBanner(false);
    changeAppState(dest);
    syncStateToFirebase({ appState: dest, completedNpcs: newCompleted });
  };

  const handleQuickTravel = (region: RegionId) => {
    setShowHarbor(false);
    setPlayerHp(5);
    playerHpRef.current = 5;
    setBossStatus(null);
    setRespawnBanner(false);
    changeAppState(region);
    syncStateToFirebase({ appState: region });
  };

  const handleMangroveComplete = () => {
    setShowMangrove(false);
    playSound.victory();
    awardNpcReward("kakek_rawa");

    // Sprout extra mangroves on coastal water tiles right away
    if (kRef.current) {
      const k = kRef.current;
      MANGROVE_BONUS_SPOTS.forEach((spot) => {
        k.add([
          k.sprite("bibit_bakau"),
          k.pos(spot.x * TILE_SIZE + TILE_SIZE / 2, spot.y * TILE_SIZE + TILE_SIZE / 2),
          k.anchor("center"),
          k.z(-1),
          k.scale(0.95),
          "mangroveBonus",
        ]);
      });
    }
  };

  const handleSakaTatalComplete = () => {
    setShowSakaTatal(false);
    playSound.victory();
    awardNpcReward("arsitek");
  };

  const handleFishingComplete = () => {
    setShowFishing(false);
    playSound.victory();
    awardNpcReward("mancing");
  };

  const openAction = () => {
    if (!isNearNpcRef.current) return;
    playSound.action();

    const collectedMaterials = inventoryRef.current.filter((i: string) =>
      (REQUIRED_MOSQUE_MATERIALS as readonly string[]).includes(i)
    ).length;

    if (activeNpcId === "arsitek" && collectedMaterials >= 4) {
      playSound.victory();
      changeAppState("victory");
      if (!inventoryRef.current.includes("Surya Majapahit")) {
        const newInv = [...inventoryRef.current, "Surya Majapahit"];
        const newCompleted = Array.from(new Set([...completedNpcsRef.current, "arsitek"]));
        setInventory(newInv);
        setCompletedNpcs(newCompleted);
        syncStateToFirebase({ appState: "victory", inventory: newInv, completedNpcs: newCompleted });
      } else {
        syncStateToFirebase({ appState: "victory" });
      }
      return;
    }

    if (activeNpcId === "mancing") {
      setShowFishing(true);
      if (!completedNpcsRef.current.includes("mancing_tutorial")) {
        setShowFishingTutorial(true);
        const newCompleted = Array.from(new Set([...completedNpcsRef.current, "mancing_tutorial"]));
        setCompletedNpcs(newCompleted);
        syncStateToFirebase({ completedNpcs: newCompleted });
      } else {
        setShowFishingTutorial(false);
      }
      return;
    }

    if (activeNpcId === "kakek_rawa") {
      if (!completedNpcsRef.current.includes("kakek_rawa")) {
        setShowMangrove(true);
      } else {
        setShowChat(true);
      }
      return;
    }

    if (activeNpcId === "kangchill") {
      setShowChat(true);
      if (!completedNpcsRef.current.includes("kangchill")) {
        awardNpcReward("kangchill");
      }
      return;
    }

    if (activeNpcId === "juru_mudi" || activeNpcId === "kembali_dermaga") {
      playSound.wave();
      setShowHarbor(true);
      return;
    }

    setQuizFeedback(null);
    setQuizWrongChoices([]);
    setShowChat(true);
    setTimer(30);
  };

  const handlePilihJawaban = (idx: number, isCorrect: boolean) => {
    if (isCorrect) {
      const activeNpcQuestions = NPC_QUIZ[activeNpcId]?.questions || [];
      setQuizFeedback(null);
      setQuizWrongChoices([]);
      if (currentQuestionIndex === activeNpcQuestions.length - 1) {
        if (activeNpcId === "arsitek") {
          // Smoothly transition from Arsitek's quiz to the hands-on Saka Tatal assembly puzzle
          playSound.success();
          setShowChat(false);
          setCurrentQuestionIndex(0);
          setShowSakaTatal(true);
          return;
        }
        playSound.victory();
        awardNpcReward(activeNpcId);
      } else {
        playSound.success();
        setCurrentQuestionIndex((prev) => prev + 1);
        setTimer(30);
      }
    } else {
      playSound.hint();
      const reply =
        NPC_QUIZ[activeNpcId]?.questions?.[currentQuestionIndex]?.wrongReply ||
        "Belum tepat, pengembara. Coba simak kembali dan pilih jawaban lainnya.";
      setQuizWrongChoices((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
      setQuizFeedback({ reply, timedOut: false });
    }
  };

  const handleRetryQuestion = () => {
    playSound.click();
    setQuizFeedback(null);
    setTimer(30);
  };

  const closeChatDialog = () => {
    playSound.click();
    setShowChat(false);
    setCurrentQuestionIndex(0);
    setQuizFeedback(null);
    setQuizWrongChoices([]);
    setCompletedDialogView("options");
    if (activeNpcId === "kijaga" && appState === "game") {
      changeAppState("open_world");
      syncStateToFirebase({ appState: "open_world" });
    }
  };

  // ==========================================
  // LOGIKA ENGINE KABOOM (TILESET ASSETS)
  // ==========================================
  useEffect(() => {
    if (!isKaboomRunning || !canvasRef.current || !playerAvatar) return;
    if (kRef.current) return;

    const k = kaboom({
      global: false,
      canvas: canvasRef.current,
      width: 1280,
      height: 720,
      stretch: true,
      letterbox: true,
      background: [20, 20, 20],
      pixelDensity: lowGraphics ? 1 : (window.devicePixelRatio > 1 ? 1.5 : 1),
      crisp: true,
      maxFPS: 60,
    });
    kRef.current = k;

    k.loadSprite("playerAsset", playerAvatar);
    k.loadSprite("surya", getAssetUrl("surya"));
    k.loadSprite("medal", "/assets/medal-lowcortisol.jpg");
    k.loadSprite("tikar_santai", "/assets/tikar-santai.jpg");
    k.loadSprite("kangchill", "/assets/kang-chill.png");
    k.loadSprite("kijaga", "/kijaga.png");
    k.loadSprite("dalang", "/dalang.png");
    k.loadSprite("prajurit", "/prajurit.png");
    k.loadSprite("arsitek", "/arsitek.png");
    k.loadSprite("syahbandar", "/syahbandar.png");
    k.loadSprite("kakek_rawa", getEmojiUrl("👴"));
    k.loadSprite("bibit_bakau", getEmojiUrl("🌱"));
    try {
      k.loadSprite("juru_mudi", juruMudiSprite);
    } catch {
      k.loadSprite("juru_mudi", getEmojiUrl("🧑‍✈️"));
    }
    k.loadSprite("kembali_dermaga", getEmojiUrl("⚓"));
    k.loadSprite("pengukir_jepara", getEmojiUrl("🧔"));
    k.loadSprite("syahbandar_tuban", getEmojiUrl("👳"));
    try {
      k.loadSprite("boat_prop", perahuJungSprite);
    } catch {
      k.loadSprite("boat_prop", getEmojiUrl("⛵"));
    }
    k.loadSprite("enemy_raider", getEmojiUrl("🗡️"));
    k.loadSprite("enemy_boss", getEmojiUrl("🏴‍☠️"));
    Object.entries(INVENTORY_DETAILS).forEach(([key, val]) => {
      k.loadSprite("item_" + key, getEmojiUrl(val.icon));
    });

    k.loadSprite("rumput", getAssetUrl("rumput"));
    k.loadSprite("jalan", getAssetUrl("jalan"));
    k.loadSprite("air", getAssetUrl("air"));
    k.loadSprite("pohon", getAssetUrl("pohon"));
    k.loadSprite("joglo", getAssetUrl("joglo"));
    k.loadSprite("jembatan", getAssetUrl("jembatan"));

    const addDropShadow = (characterObject: any, yOffset = 16) => {
        if (lowGraphicsRef.current) return;
        characterObject.add([
            k.circle(10),
            k.scale(1.5, 0.5),
            k.color(0, 0, 0),
            k.opacity(0.3),
            k.pos(0, yOffset),
            k.anchor("center"),
            k.z(-1)
        ]);
    };

    let currentPlayer: any = null;
    let stepTimer = 0;

    k.scene("game", () => {
        const getCamScale = () => {
            if (k.width() < 640) return k.vec2(0.6, 0.6);
            if (k.width() < 1024) return k.vec2(0.8, 0.8);
            return k.vec2(1, 1);
        };
        k.camScale(getCamScale());

        const TILE_SIZE = 64; 

        const getSpriteOrFallback = (spriteName: string, r: number, g: number, b: number) => {
            try {
                if (k.getSprite(spriteName)) return [k.sprite(spriteName, { width: TILE_SIZE, height: TILE_SIZE })];
            } catch (e) {}
            return [k.rect(TILE_SIZE, TILE_SIZE), k.color(r, g, b)];
        };

        k.addLevel(PETA_GATE, {
            tileWidth: TILE_SIZE,
            tileHeight: TILE_SIZE,
            pos: k.vec2(k.center().x - (13 * TILE_SIZE) / 2, k.center().y - (8 * TILE_SIZE) / 2),
            tiles: {
                " ": () => [], 
                "#": () => [...getSpriteOrFallback("pohon", 10, 50, 10), k.area(), k.body({isStatic: true}), k.z(0), "wall"], 
                "=": () => [...getSpriteOrFallback("jalan", 180, 150, 100), k.z(-1), "path"], 
            }
        });
        
        // Optimize: Use single background node for grass instead of individual tiles
        const gateOrigin = k.vec2(k.center().x - (13 * TILE_SIZE) / 2, k.center().y - (8 * TILE_SIZE) / 2);
        k.add([k.rect(13 * TILE_SIZE, 8 * TILE_SIZE), k.color(30, 100, 30), k.pos(gateOrigin), k.z(-3)]);
        try {
            if (k.getSprite("rumput")) k.add([k.sprite("rumput", { tiled: true, width: 13 * TILE_SIZE, height: 8 * TILE_SIZE }), k.pos(gateOrigin), k.z(-2)]);
        } catch(e) {}

        // Add a giant Gate structure 
        k.add([ k.rect(192, 64), k.color(80, 40, 10), k.pos(k.center().x, k.center().y - 64), k.anchor("center"), k.z(10), "gateShape" ]);

        currentPlayer = k.add([
            k.sprite("playerAsset"), k.scale(1.5), k.pos(k.center().x, k.center().y + 100),
            k.area({ shape: new k.Rect(k.vec2(0, 8), 16, 16) }), k.body(), k.anchor("center"), k.z(0), "player"
        ]);
        emitMoveRef.current(currentPlayer.pos.x, currentPlayer.pos.y, true);
        
        const eqNode = currentPlayer.add([
            k.sprite("item_Kayu Jati"),
            k.scale(0.3),
            k.pos(-24, 0),
            k.anchor("center"),
            k.opacity(0),
            "equipmentNode"
        ]);
        currentPlayer.eqNode = eqNode;

        addDropShadow(currentPlayer);

        k.onUpdate(() => {
            k.camScale(getCamScale());
            const ZOOM_LEVEL = k.camScale().x;
            const hVisibleW = k.width() / 2 / ZOOM_LEVEL;
            const hVisibleH = k.height() / 2 / ZOOM_LEVEL;
            const mapWidth = 13 * 64;
            const mapHeight = 8 * 64;
            
            let camX = currentPlayer.pos.x;
            let camY = currentPlayer.pos.y;
            
            const minCamX = (k.center().x - mapWidth / 2) + hVisibleW;
            const maxCamX = (k.center().x + mapWidth / 2) - hVisibleW;
            const minCamY = (k.center().y - mapHeight / 2) + hVisibleH;
            const maxCamY = (k.center().y + mapHeight / 2) - hVisibleH;

            // Only clamp if map is larger than screen
            if (maxCamX > minCamX) camX = Math.max(minCamX, Math.min(maxCamX, camX));
            else camX = k.center().x;
            
            if (maxCamY > minCamY) camY = Math.max(minCamY, Math.min(maxCamY, camY));
            else camY = k.center().y;
            
            k.camPos(camX, camY);
        });

        const npcProps: Record<string, { scale: number, shadowY: number, areaHeight: number, areaOffset: number }> = {
            "kijaga": { scale: 0.15, shadowY: 600, areaHeight: 1200, areaOffset: 400 },
        };
        const activeKijagaProps = npcProps["kijaga"];

        const kijagaComps: any[] = [
            k.pos(k.center().x, k.center().y - 20),
            k.area({ shape: new k.Rect(k.vec2(0, activeKijagaProps.areaOffset), 600, activeKijagaProps.areaHeight) }), k.body({ isStatic: true }), k.anchor("center"), k.z(0), "npc", k.scale(activeKijagaProps.scale),
            { npcId: "kijaga", npcName: "Ki Jaga", originalScale: activeKijagaProps.scale }
        ];
        try {
            kijagaComps.push(k.sprite("kijaga"));
        } catch (e) {
            kijagaComps.push(k.rect(32, 32));
            kijagaComps.push(k.color(200, 50, 50));
        }
        const npc = k.add(kijagaComps);
        addDropShadow(npc, activeKijagaProps.shadowY);

        k.add([ k.rect(k.width(), k.height() / 2 - 40), k.pos(0, 0), k.area(), k.body({ isStatic: true }), k.opacity(0), "wall" ]);

        k.onUpdate("npc", (n: any) => {
            if (lowGraphicsRef.current) {
                if (n.scale && n.originalScale) {
                    n.scale.x = n.originalScale;
                    n.scale.y = n.originalScale;
                }
                return;
            }
            if (!n.scale || !n.originalScale) return;
            n.scale.x = n.originalScale + Math.sin(k.time() * 4) * (0.05 * n.originalScale);
            n.scale.y = n.originalScale - Math.sin(k.time() * 4) * (0.05 * n.originalScale);
        });

        initPlayerMovementAndCamera();
    });

    k.scene("open_world", () => {
        const getCamScale = () => {
            if (k.width() < 640) return k.vec2(0.7, 0.7); 
            if (k.width() < 1024) return k.vec2(0.85, 0.85); 
            return k.vec2(1, 1); 
        };
        k.camScale(getCamScale());
        k.onUpdate(() => { k.camScale(getCamScale()); });

        const getSpriteOrFallback = (spriteName: string, r: number, g: number, b: number) => {
            try {
                if (k.getSprite(spriteName)) return [k.sprite(spriteName, { width: TILE_SIZE, height: TILE_SIZE })];
            } catch (e) {}
            return [k.rect(TILE_SIZE, TILE_SIZE), k.color(r, g, b)];
        };
        
        k.addLevel(PETA_DEMAK, {
            tileWidth: TILE_SIZE,
            tileHeight: TILE_SIZE,
            tiles: {
                " ": () => [], 
                ".": () => [],
                "#": () => [...getSpriteOrFallback("pohon", 10, 50, 10), k.area(), k.body({isStatic: true}), k.z(0), "wall"], 
                "o": () => [...getSpriteOrFallback("pohon", 15, 70, 15), k.area(), k.body({isStatic: true}), k.z(0), "wall"],  
                "J": () => [...getSpriteOrFallback("joglo", 120, 60, 20), k.area(), k.body({isStatic: true}), k.z(0), "wall"], 
                "~": () => [...getSpriteOrFallback("air", 30, 30, 150), k.area(), k.body({isStatic: true}), k.z(-2), "wall", "water", k.color(255, 255, 255)],  
                "=": () => [...getSpriteOrFallback("jalan", 180, 150, 100), k.z(-1), "path"], 
                "+": () => [...getSpriteOrFallback("jembatan", 100, 50, 20), k.z(-1), "path"],  
            }
        });
        
        // Optimize: Use single background node for grass instead of individual tiles
        k.add([k.rect(50 * TILE_SIZE, 30 * TILE_SIZE), k.color(30, 100, 30), k.pos(0,0), k.z(-3)]);
        try {
            if (k.getSprite("rumput")) k.add([k.sprite("rumput", { tiled: true, width: 50 * TILE_SIZE, height: 30 * TILE_SIZE }), k.pos(0,0), k.z(-2)]);
        } catch(e) {}

        // Add ripple animation to water tiles
        k.onUpdate("water", (w) => {
            if (lowGraphicsRef.current) return;
            const t = k.time();
            const offset = (w.pos.x / 64 + w.pos.y / 64) * 0.5;
            const wave = Math.sin(t * 3 + offset); 
            w.color = k.rgb(220 + wave * 20, 235 + wave * 15, 255);
        });

        currentPlayer = k.add([
            k.sprite("playerAsset"), k.scale(1.5), 
            k.pos((24 * TILE_SIZE) + (TILE_SIZE / 2), (26 * TILE_SIZE) + (TILE_SIZE / 2)), 
            k.area({ shape: new k.Rect(k.vec2(0, 8), 16, 16) }), k.body(), k.anchor("center"), k.z(0), "player",
            { afkTimer: 0 }
        ]);
        emitMoveRef.current(currentPlayer.pos.x, currentPlayer.pos.y, true);
        
        const eqNode = currentPlayer.add([
            k.sprite("item_Kayu Jati"),
            k.scale(0.3),
            k.pos(-24, 0),
            k.anchor("center"),
            k.opacity(0),
            "equipmentNode"
        ]);
        currentPlayer.eqNode = eqNode;

        addDropShadow(currentPlayer); 

        const makeFallbackNpc = (x:number, y:number, r:number, g:number, b:number, id:string, name:string) => {
            const npcProps: Record<string, { scale: number, shadowY: number, areaHeight: number, areaOffset: number }> = {
                "arsitek": { scale: 0.08, shadowY: 450, areaHeight: 800, areaOffset: 250 },
                "dalang": { scale: 0.08, shadowY: 450, areaHeight: 800, areaOffset: 250 },
                "kijaga": { scale: 0.08, shadowY: 450, areaHeight: 800, areaOffset: 250 },
                "prajurit": { scale: 0.08, shadowY: 450, areaHeight: 800, areaOffset: 250 },
                "syahbandar": { scale: 0.08, shadowY: 450, areaHeight: 800, areaOffset: 250 },
                "kangchill": { scale: 0.08, shadowY: 450, areaHeight: 800, areaOffset: 250 },
                "mancing": { scale: 0.08, shadowY: 450, areaHeight: 800, areaOffset: 250 },
                "kakek_rawa": { scale: 0.85, shadowY: 26, areaHeight: 40, areaOffset: 8 },
                "juru_mudi": { scale: 0.56, shadowY: 70, areaHeight: 110, areaOffset: 16 },
            };
            const props = npcProps[id] || { scale: 0.08, shadowY: 450, areaHeight: 800, areaOffset: 250 };

            const comps: any[] = [
                k.pos((x * TILE_SIZE) + (TILE_SIZE / 2), (y * TILE_SIZE) + (TILE_SIZE / 2)),
                k.area({ shape: new k.Rect(k.vec2(0, props.areaOffset), id === "kakek_rawa" || id === "juru_mudi" ? 48 : 800, props.areaHeight) }), k.body({isStatic: true}), k.anchor("center"), k.z(0), "npc", k.scale(props.scale),
                { npcId: id, npcName: name, originalScale: props.scale }
            ];
            
            try {
                if (k.getSprite(id)) {
                    comps.push(k.sprite(id));
                } else {
                    comps.push(k.rect(32, 32));
                    comps.push(k.color(r, g, b));
                }
            } catch(e) {
                comps.push(k.rect(32, 32));
                comps.push(k.color(r, g, b));
            }

            const n = k.add(comps);
            addDropShadow(n, props.shadowY);
        };
        makeFallbackNpc(22, 24, 100, 100, 250, "prajurit", "Veteran Malaka");
        makeFallbackNpc(35, 15, 200, 150, 0, "arsitek", "Arsitek Masjid");
        makeFallbackNpc(12, 6, 150, 50, 150, "dalang", "Sang Dalang");
        makeFallbackNpc(15, 6, 50, 200, 200, "syahbandar", "Syahbandar");

        // Tikar at (3, 22) to (6, 24)
        k.add([
            k.sprite("tikar_santai", { width: 4 * TILE_SIZE, height: 3 * TILE_SIZE }),
            k.pos(3 * TILE_SIZE, 22 * TILE_SIZE),
            k.area(), k.z(-2), "npc",
            { npcId: "tikar", npcName: "Tikar Santai" }
        ]);
        
        // Kang Chill & Area Memancing
        makeFallbackNpc(6, 24, 100, 200, 255, "kangchill", "Kang Chill");
        makeFallbackNpc(14, 24, 0, 150, 255, "mancing", "Area Memancing");
        
        // Kakek Rawa at accessible coastal shoreline with mangrove seedlings cleanly aligned over water tiles (~)
        makeFallbackNpc(KAKEK_RAWA_POS.x, KAKEK_RAWA_POS.y, 100, 200, 100, "kakek_rawa", "Kakek Rawa");
        // Dermaga Bintoro Juru Mudi & anchored wooden boat on the peaceful Demak coast
        makeFallbackNpc(DERMAGA_BINTORO_POS.x, DERMAGA_BINTORO_POS.y, 56, 189, 248, "juru_mudi", "Dermaga Bintoro");
        const boatProp = k.add([
            k.sprite("boat_prop"),
            k.pos(DERMAGA_BINTORO_POS.x * TILE_SIZE + TILE_SIZE / 2, (DERMAGA_BINTORO_POS.y + 1.5) * TILE_SIZE),
            k.anchor("center"),
            k.z(-1),
            k.scale(0.62),
            "harborBoat"
        ]);
        boatProp.onUpdate(() => {
            if (lowGraphicsRef.current) return;
            boatProp.pos.y = (DERMAGA_BINTORO_POS.y + 1.5) * TILE_SIZE + Math.sin(k.time() * 2.1) * 4;
        });
        MANGROVE_INITIAL_SPOTS.forEach((spot) => {
            k.add([
                k.sprite("bibit_bakau"),
                k.pos(spot.x * TILE_SIZE + TILE_SIZE / 2, spot.y * TILE_SIZE + TILE_SIZE / 2),
                k.anchor("center"),
                k.z(-1),
                k.scale(0.85),
                "mangroveSeedling"
            ]);
        });
        if (completedNpcsRef.current.includes("kakek_rawa")) {
            MANGROVE_BONUS_SPOTS.forEach((spot) => {
                k.add([
                    k.sprite("bibit_bakau"),
                    k.pos(spot.x * TILE_SIZE + TILE_SIZE / 2, spot.y * TILE_SIZE + TILE_SIZE / 2),
                    k.anchor("center"),
                    k.z(-1),
                    k.scale(0.95),
                    "mangroveBonus"
                ]);
            });
        }

        // Soft dusk fireflies & drifting ambient clouds (skipped automatically in Low Graphics mode)
        const worldW = 50 * TILE_SIZE;
        const worldH = 30 * TILE_SIZE;
        for (let i = 0; i < 6; i++) {
            const cloud = k.add([
                k.rect(220 + (i % 3) * 80, 74 + (i % 2) * 32, { radius: 36 }),
                k.pos((i * 580) % worldW, 180 + (i * 290) % (worldH - 360)),
                k.color(20, 26, 42),
                k.opacity(0.08),
                k.z(850),
                { speed: 14 + (i % 3) * 6 },
                "ambientCloud"
            ]);
            cloud.onUpdate(() => {
                if (lowGraphicsRef.current) {
                    cloud.opacity = 0;
                    return;
                }
                cloud.opacity = 0.08;
                cloud.pos.x += cloud.speed * k.dt();
                if (cloud.pos.x > worldW + 200) {
                    cloud.pos.x = -320;
                }
            });
        }

        const fireflyClusters = [
            { cx: 14, cy: 24 }, // river fishing bank
            { cx: 35, cy: 15 }, // masjid courtyard
            { cx: 42, cy: 24 }, // mangrove coast
            { cx: 12, cy: 7 },  // dalang northern forest
        ];
        fireflyClusters.forEach(({ cx, cy }, cIdx) => {
            for (let f = 0; f < 5; f++) {
                const baseX = (cx + (f - 2) * 1.4) * TILE_SIZE;
                const baseY = (cy + ((f % 2 === 0 ? -1 : 1) * 1.1)) * TILE_SIZE;
                const phase = cIdx * 1.7 + f * 1.3;
                const fly = k.add([
                    k.circle(4),
                    k.pos(baseX, baseY),
                    k.color(255, 224, 128),
                    k.opacity(0.55),
                    k.z(860),
                    { baseX, baseY, phase },
                    "ambientFirefly"
                ]);
                fly.onUpdate(() => {
                    if (lowGraphicsRef.current) {
                        fly.opacity = 0;
                        return;
                    }
                    const t = k.time() + fly.phase;
                    fly.pos.x = fly.baseX + Math.sin(t * 0.7) * 26;
                    fly.pos.y = fly.baseY + Math.cos(t * 0.9) * 18;
                    fly.opacity = 0.25 + (Math.sin(t * 2.2) + 1) * 0.3;
                });
            }
        });

        initPlayerMovementAndCamera();
    });

    const buildHarborScene = (regionId: HarborDestination) => {
        const cfg = REGION_MAPS[regionId];
        const mapW = cfg.width * TILE_SIZE;
        const mapH = cfg.height * TILE_SIZE;

        const getCamScale = () => {
            if (k.width() < 640) return k.vec2(0.7, 0.7);
            if (k.width() < 1024) return k.vec2(0.85, 0.85);
            return k.vec2(1, 1);
        };
        k.camScale(getCamScale());
        k.onUpdate(() => { k.camScale(getCamScale()); });

        const getSpriteOrFallback = (spriteName: string, r: number, g: number, b: number) => {
            try {
                if (k.getSprite(spriteName)) return [k.sprite(spriteName, { width: TILE_SIZE, height: TILE_SIZE })];
            } catch (e) {}
            return [k.rect(TILE_SIZE, TILE_SIZE), k.color(r, g, b)];
        };

        // Ground layer with regional tint (warm teak in Jepara, coastal sandstone in Tuban)
        k.add([
            k.rect(mapW, mapH),
            k.color(regionId === "jepara" ? 45 : 64, regionId === "jepara" ? 96 : 100, regionId === "jepara" ? 42 : 52),
            k.pos(0, 0),
            k.z(-3),
        ]);
        try {
            if (k.getSprite("rumput")) {
                k.add([
                    k.sprite("rumput", { tiled: true, width: mapW, height: mapH }),
                    k.pos(0, 0),
                    k.opacity(0.65),
                    k.z(-2),
                ]);
            }
        } catch (e) {}

        k.addLevel(cfg.grid, {
            tileWidth: TILE_SIZE,
            tileHeight: TILE_SIZE,
            tiles: {
                " ": () => [],
                ".": () => [k.rect(TILE_SIZE, TILE_SIZE), k.color(214, 189, 134), k.z(-2)],
                "#": () => [...getSpriteOrFallback("pohon", 18, 60, 18), k.area(), k.body({ isStatic: true }), k.z(0), "wall"],
                "o": () => [...getSpriteOrFallback("pohon", 20, 72, 22), k.area(), k.body({ isStatic: true }), k.z(0), "wall"],
                "J": () => [...getSpriteOrFallback("joglo", regionId === "jepara" ? 139 : 122, 69, 28), k.area(), k.body({ isStatic: true }), k.z(0), "wall"],
                "~": () => [...getSpriteOrFallback("air", 25, 80, 145), k.area(), k.body({ isStatic: true }), k.z(-2), "wall", "water", k.color(255, 255, 255)],
                "=": () => [...getSpriteOrFallback("jalan", 175, 142, 95), k.z(-1), "path"],
                "+": () => [...getSpriteOrFallback("jembatan", 110, 62, 28), k.z(-1), "path"],
            },
        });

        k.onUpdate("water", (w) => {
            if (lowGraphicsRef.current) return;
            const wave = Math.sin(k.time() * 3 + (w.pos.x / 64 + w.pos.y / 64) * 0.5);
            w.color = k.rgb(210 + wave * 20, 232 + wave * 15, 255);
        });

        const dockWorldX = cfg.dockPos.x * TILE_SIZE + TILE_SIZE / 2;
        const dockWorldY = cfg.dockPos.y * TILE_SIZE + TILE_SIZE / 2;

        // Player spawn safely on dock
        currentPlayer = k.add([
            k.sprite("playerAsset"),
            k.scale(1.5),
            k.pos(dockWorldX, dockWorldY),
            k.area({ shape: new k.Rect(k.vec2(0, 8), 16, 16) }),
            k.body(),
            k.anchor("center"),
            k.opacity(1),
            k.z(0),
            "player",
            { afkTimer: 0 },
        ]);
        emitMoveRef.current(currentPlayer.pos.x, currentPlayer.pos.y, true);
        addDropShadow(currentPlayer);

        // Dock boat prop & return interactable
        const boat = k.add([
            k.sprite("boat_prop"),
            k.pos(dockWorldX, dockWorldY + 1.45 * TILE_SIZE),
            k.anchor("center"),
            k.scale(0.66),
            k.z(-1),
            "harborBoat",
        ]);
        boat.onUpdate(() => {
            if (lowGraphicsRef.current) return;
            boat.pos.y = dockWorldY + 1.45 * TILE_SIZE + Math.sin(k.time() * 2.2) * 4;
        });

        cfg.npcs.forEach((pin) => {
            const spriteName = pin.id === "kembali_dermaga" ? "kembali_dermaga" : pin.id;
            const n = k.add([
                k.sprite(spriteName),
                k.pos(pin.x * TILE_SIZE + TILE_SIZE / 2, pin.y * TILE_SIZE + TILE_SIZE / 2),
                k.area({ shape: new k.Rect(k.vec2(0, 8), 46, 42) }),
                k.body({ isStatic: true }),
                k.anchor("center"),
                k.scale(0.95),
                k.z(0),
                "npc",
                {
                    npcId: pin.id,
                    npcName: pin.id === "kembali_dermaga" ? "Dermaga (Berlayar)" : NPC_QUIZ[pin.id]?.name || pin.label,
                    originalScale: 0.95,
                },
            ]);
            addDropShadow(n, 24);
        });

        // Subtle regional dusk fireflies
        for (let f = 0; f < 10; f++) {
            const bx = (6 + (f * 2.7) % (cfg.width - 10)) * TILE_SIZE;
            const by = (5 + (f * 3.1) % (cfg.height - 8)) * TILE_SIZE;
            const phase = f * 1.4;
            const fly = k.add([
                k.circle(4),
                k.pos(bx, by),
                k.color(regionId === "jepara" ? 255 : 150, regionId === "jepara" ? 215 : 230, regionId === "jepara" ? 120 : 255),
                k.opacity(0.45),
                k.z(860),
                { bx, by, phase },
            ]);
            fly.onUpdate(() => {
                if (lowGraphicsRef.current) { fly.opacity = 0; return; }
                const t = k.time() + fly.phase;
                fly.pos.x = fly.bx + Math.sin(t * 0.8) * 22;
                fly.pos.y = fly.by + Math.cos(t * 1.0) * 16;
                fly.opacity = 0.2 + (Math.sin(t * 2.4) + 1) * 0.28;
            });
        }

        // Combat state local to harbor scene
        let invulnTimer = 0;
        let slashCd = 0;
        let dodgeCd = 0;
        let respawning = false;
        let lastBossShownHp = -1;
        playerHpRef.current = 5;
        setPlayerHp(5);
        setDodgeReady(true);
        setBossStatus(null);
        setRespawnBanner(false);

        const triggerSafeRespawn = () => {
            if (respawning) return;
            respawning = true;
            respawnBannerRef.current = true;
            setRespawnBanner(true);
            playSound.fail();
            setTimeout(() => {
                if (!currentPlayer) return;
                currentPlayer.pos.x = dockWorldX;
                currentPlayer.pos.y = dockWorldY;
                invulnTimer = 1.6;
                playerHpRef.current = 5;
                setPlayerHp(5);
                respawning = false;
                respawnBannerRef.current = false;
                setRespawnBanner(false);
            }, 1350);
        };

        const damagePlayer = (amount: number, fromPos: any) => {
            if (invulnTimer > 0 || respawning) return;
            if (currentPlayer.pos.y >= 18.2 * TILE_SIZE) return; // Safe dock zone
            invulnTimer = 0.9;
            playSound.hurt();
            const nextHp = Math.max(0, playerHpRef.current - amount);
            playerHpRef.current = nextHp;
            setPlayerHp(nextHp);

            // Push player slightly away
            const diff = currentPlayer.pos.sub(fromPos);
            const len = Math.max(1, diff.len());
            currentPlayer.pos.x = Math.max(64, Math.min(mapW - 64, currentPlayer.pos.x + (diff.x / len) * 28));
            currentPlayer.pos.y = Math.max(64, Math.min(mapH - 192, currentPlayer.pos.y + (diff.y / len) * 28));

            k.add([
                k.text(`-${amount} HP`, { size: 20, font: "monospace" }),
                k.pos(currentPlayer.pos.x, currentPlayer.pos.y - 44),
                k.color(255, 90, 90),
                k.move(k.UP, 65),
                k.lifespan(0.7, { fade: 0.3 }),
                k.anchor("center"),
                k.z(9999),
            ]);

            if (nextHp <= 0) {
                triggerSafeRespawn();
            }
        };

        // Spawn regional raiders & 1 Captain mini-boss (boss skipped if already defeated)
        const bossFlag = regionId === "jepara" ? "jepara_boss" : "tuban_boss";
        REGION_ENEMIES[regionId].forEach((spawn) => {
            if (spawn.isBoss && completedNpcsRef.current.includes(bossFlag)) return;

            const startX = spawn.x * TILE_SIZE + TILE_SIZE / 2;
            const startY = spawn.y * TILE_SIZE + TILE_SIZE / 2;
            const enemy = k.add([
                k.sprite(spawn.isBoss ? "enemy_boss" : "enemy_raider"),
                k.pos(startX, startY),
                k.area({ shape: new k.Rect(k.vec2(0, 4), spawn.isBoss ? 48 : 38, spawn.isBoss ? 48 : 38) }),
                k.anchor("center"),
                k.scale(spawn.isBoss ? 1.2 : 0.9),
                k.color(255, 255, 255),
                k.opacity(1),
                k.z(10),
                "enemy",
                {
                    enemyId: spawn.id,
                    enemyName: spawn.name,
                    homeX: startX,
                    homeY: startY,
                    hp: spawn.hp,
                    maxHp: spawn.hp,
                    speed: spawn.speed,
                    damage: spawn.damage,
                    isBoss: Boolean(spawn.isBoss),
                    flashTimer: 0,
                    telegraphTimer: 0,
                    attackCd: 0.6,
                    patrolDir: Math.random() < 0.5 ? -1 : 1,
                },
            ]);
            addDropShadow(enemy, 24);

            enemy.onUpdate(() => {
                if (respawning || showChatRef.current || isPausedRef.current || showHarborRef.current || showMapRef.current) return;

                if (enemy.flashTimer > 0) {
                    enemy.flashTimer -= k.dt();
                    enemy.opacity = enemy.flashTimer > 0 ? 0.55 : 1;
                }
                if (enemy.attackCd > 0) enemy.attackCd -= k.dt();

                const distToPlayer = enemy.pos.dist(currentPlayer.pos);
                const playerInCombatZone = currentPlayer.pos.y < 18.2 * TILE_SIZE;

                if (enemy.isBoss && distToPlayer < 420 && lastBossShownHp !== enemy.hp) {
                    lastBossShownHp = enemy.hp;
                    setBossStatus({ name: enemy.enemyName, hp: enemy.hp, maxHp: enemy.maxHp });
                } else if (enemy.isBoss && distToPlayer >= 520 && lastBossShownHp !== -1) {
                    lastBossShownHp = -1;
                    setBossStatus(null);
                }

                if (playerInCombatZone && distToPlayer < (enemy.isBoss ? 290 : 220)) {
                    if (distToPlayer < 90 && enemy.attackCd <= 0 && enemy.telegraphTimer <= 0) {
                        enemy.telegraphTimer = 0.34;
                        enemy.color = k.rgb(255, 220, 80); // Telegraph pause
                    } else if (enemy.telegraphTimer > 0) {
                        enemy.telegraphTimer -= k.dt();
                        if (enemy.telegraphTimer <= 0) {
                            enemy.color = k.rgb(255, 255, 255);
                            enemy.attackCd = enemy.isBoss ? 1.0 : 1.25;
                            const dir = currentPlayer.pos.sub(enemy.pos).unit();
                            enemy.pos.x += dir.x * 28;
                            enemy.pos.y += dir.y * 28;
                            if (enemy.pos.dist(currentPlayer.pos) < 58) {
                                damagePlayer(enemy.damage, enemy.pos);
                            }
                        }
                    } else {
                        const dir = currentPlayer.pos.sub(enemy.pos).unit();
                        enemy.pos.x += dir.x * enemy.speed * k.dt();
                        enemy.pos.y += dir.y * enemy.speed * k.dt();
                        if (distToPlayer < 42) {
                            damagePlayer(enemy.damage, enemy.pos);
                        }
                    }
                } else {
                    enemy.color = k.rgb(255, 255, 255);
                    enemy.telegraphTimer = 0;
                    enemy.pos.x += enemy.patrolDir * 36 * k.dt();
                    if (Math.abs(enemy.pos.x - enemy.homeX) > 96) {
                        enemy.patrolDir *= -1;
                    }
                }

                // Keep enemies out of safe dock beach
                enemy.pos.x = Math.max(96, Math.min(mapW - 96, enemy.pos.x));
                enemy.pos.y = Math.max(96, Math.min(17.4 * TILE_SIZE, enemy.pos.y));
                enemy.z = enemy.pos.y;
            });
        });

        // Keris Slash & Dodge Dash handlers wired to ref for keyboard + mobile buttons
        const performSlash = () => {
            if (slashCd > 0 || respawning || showChatRef.current || isPausedRef.current || showHarborRef.current) return;
            slashCd = 0.28;
            playSound.slash();

            const fx = playerFacingRef.current.x;
            const fy = playerFacingRef.current.y;
            const norm = Math.hypot(fx, fy) || 1;
            const dirX = fx / norm;
            const dirY = fy / norm;
            const arcX = currentPlayer.pos.x + dirX * 52;
            const arcY = currentPlayer.pos.y + dirY * 52;

            const arc = k.add([
                k.rect(54, 18, { radius: 8 }),
                k.pos(arcX, arcY),
                k.rotate(Math.atan2(dirY, dirX) * (180 / Math.PI) + 90),
                k.color(255, 210, 90),
                k.opacity(0.9),
                k.anchor("center"),
                k.lifespan(0.14, { fade: 0.08 }),
                k.z(999),
            ]);
            void arc;

            k.get("enemy").forEach((enemy: any) => {
                if (enemy.pos.dist(k.vec2(arcX, arcY)) <= (enemy.isBoss ? 78 : 66)) {
                    enemy.hp -= 1;
                    enemy.flashTimer = 0.2;
                    enemy.telegraphTimer = 0;
                    const pushDir = enemy.pos.sub(currentPlayer.pos).unit();
                    enemy.pos.x += pushDir.x * 34;
                    enemy.pos.y += pushDir.y * 34;
                    playSound.hit();

                    k.add([
                        k.text("-1", { size: 22, font: "monospace" }),
                        k.pos(enemy.pos.x, enemy.pos.y - 38),
                        k.color(255, 230, 120),
                        k.move(k.UP, 70),
                        k.lifespan(0.6, { fade: 0.3 }),
                        k.anchor("center"),
                        k.z(9999),
                    ]);

                    if (enemy.isBoss) {
                        lastBossShownHp = Math.max(0, enemy.hp);
                        setBossStatus(
                            enemy.hp > 0
                                ? { name: enemy.enemyName, hp: enemy.hp, maxHp: enemy.maxHp }
                                : null
                        );
                    }

                    if (enemy.hp <= 0) {
                        const deathPos = enemy.pos.clone();
                        const wasBoss = enemy.isBoss;
                        k.destroy(enemy);

                        for (let s = 0; s < (wasBoss ? 22 : 10); s++) {
                            k.add([
                                k.rect(7, 7),
                                k.pos(deathPos.x, deathPos.y),
                                k.color(wasBoss ? 255 : 250, wasBoss ? 215 : 160, 60),
                                k.move(k.rand(0, 360), k.rand(80, 210)),
                                k.lifespan(0.8, { fade: 0.4 }),
                                k.z(999),
                            ]);
                        }

                        if (wasBoss && !completedNpcsRef.current.includes(bossFlag)) {
                            playSound.victory();
                            const newComp = Array.from(new Set([...completedNpcsRef.current, bossFlag]));
                            setCompletedNpcs(newComp);
                            syncStateToFirebase({ completedNpcs: newComp });
                            setRecentReward({
                                npcName: enemy.enemyName,
                                itemReward: `Pelabuhan ${cfg.label} Aman!`,
                            });
                            setTimeout(() => setRecentReward(null), 4500);
                        }
                    }
                }
            });
        };

        const performDodge = () => {
            if (dodgeCd > 0 || respawning || showChatRef.current || isPausedRef.current || showHarborRef.current) return;
            dodgeCd = 1.2;
            invulnTimer = Math.max(invulnTimer, 0.42);
            setDodgeReady(false);
            playSound.dodge();

            const fx = playerFacingRef.current.x;
            const fy = playerFacingRef.current.y;
            const norm = Math.hypot(fx, fy) || 1;
            currentPlayer.pos.x = Math.max(64, Math.min(mapW - 64, currentPlayer.pos.x + (fx / norm) * 124));
            currentPlayer.pos.y = Math.max(64, Math.min(mapH - 192, currentPlayer.pos.y + (fy / norm) * 124));

            k.add([
                k.circle(24),
                k.pos(currentPlayer.pos.x, currentPlayer.pos.y),
                k.color(120, 210, 255),
                k.opacity(0.45),
                k.anchor("center"),
                k.lifespan(0.22, { fade: 0.15 }),
                k.z(2),
            ]);
        };

        combatActionRef.current = { slash: performSlash, dodge: performDodge };

        k.onUpdate(() => {
            if (slashCd > 0) slashCd -= k.dt();
            if (dodgeCd > 0) {
                dodgeCd -= k.dt();
                if (dodgeCd <= 0) setDodgeReady(true);
            }
            if (invulnTimer > 0) {
                invulnTimer -= k.dt();
                if (currentPlayer) {
                    currentPlayer.opacity = Math.floor(k.time() * 16) % 2 === 0 ? 0.55 : 1;
                }
            } else if (currentPlayer) {
                currentPlayer.opacity = 1;
            }
        });

        initPlayerMovementAndCamera();
    };

    k.scene("jepara", () => buildHarborScene("jepara"));
    k.scene("tuban", () => buildHarborScene("tuban"));

    const initPlayerMovementAndCamera = () => {
        k.onDraw(() => {
            Object.values(remotePlayersRef.current).forEach((rp: any) => {
                // Only draw if they are in the same appState (scene)
                if (rp.appState === appStateRef.current) {
                    const spriteName = rp.avatar ? `avatar_${rp.id}` : "playerAsset";
                    const actualSprite = k.getSprite(spriteName) ? spriteName : "playerAsset";
                    
                    k.drawSprite({
                        sprite: actualSprite,
                        pos: k.vec2(rp.x, rp.y),
                        anchor: "center",
                        scale: 1.5,
                    });
                    
                    if (rp.selectedEquipment !== null && rp.selectedEquipment !== undefined && rp.inventory) {
                        const itemName = rp.selectedEquipment;
                        if (itemName && k.getSprite("item_" + itemName)) {
                            k.drawSprite({
                                sprite: "item_" + itemName,
                                pos: k.vec2(rp.x - 30, rp.y), // offset to side
                                anchor: "center",
                                scale: 0.45
                            });
                        }
                    }
                }
            });
        });

        const hintObj = k.add([
            k.text("!", { size: 32, transform: (idx, ch) => ({
                color: k.rgb(255, 200, 50),
            })}),
            k.pos(0, 0),
            k.anchor("center"),
            k.scale(1),
            k.z(1000),
            k.opacity(0),
            "interactionHint"
        ]);
        let hintTime = 0;

        k.onUpdate(() => {
            if (currentPlayer && currentPlayer.eqNode) {
                const eqNode = currentPlayer.eqNode;
                if (selectedEquipmentRef.current !== null && inventoryRef.current.includes(selectedEquipmentRef.current)) {
                        const itemName = selectedEquipmentRef.current;
                        const details = INVENTORY_DETAILS[itemName];
                        if (details) {
                            eqNode.use(k.sprite("item_" + itemName));
                            eqNode.opacity = 1;
                        } else {
                            eqNode.opacity = 0;
                        }
                    } else {
                        eqNode.opacity = 0;
                    }
                }
            
            const allZObjects = [...k.get("player"), ...k.get("npc"), ...k.get("wall")];
            allZObjects.forEach((obj) => {
                if (typeof obj.z !== 'undefined' && obj.pos && obj.npcId !== "tikar") {
                    obj.z = obj.pos.y;
                }
            });

            if (currentPlayer && !showChatRef.current && !isWastedRef.current && !showFishingRef.current && !showMangroveRef.current && !showSakaTatalRef.current) {
                let nearestDist = Infinity;
                let nearestNpc: any = null;
                k.get("npc").forEach((npc) => {
                    if (npc.npcId === "tikar") return; // disable direct interaction with tikar
                    
                    const dist = currentPlayer.pos.dist(npc.pos);
                    if (dist < 80 && dist < nearestDist) {
                        nearestDist = dist;
                        nearestNpc = npc;
                    }
                });

                if (nearestNpc) {
                    isNearNpcRef.current = true;
                    setIsNearNpc(true);
                    setActiveNpcId(nearestNpc.npcId);
                    setActiveNpcName(nearestNpc.npcName);
                    
                    hintObj.opacity = 1;
                    hintObj.pos.x = nearestNpc.pos.x;
                    hintObj.pos.y = nearestNpc.pos.y - 64; 
                    hintTime += k.dt();
                    const scaleFactor = 1 + Math.sin(hintTime * 8) * 0.2;
                    hintObj.scale = k.vec2(scaleFactor, scaleFactor);
                } else {
                    hintObj.opacity = 0;
                    if (isNearNpcRef.current) {
                        isNearNpcRef.current = false;
                        setIsNearNpc(false);
                        setCurrentQuestionIndex(0);
                    }
                }
            } else {
                 hintObj.opacity = 0;
            }

            if (floatingTagsRef.current) {
                let offsetX = 0;
                let offsetY = 0;
                let scaleW = 1;
                let scaleH = 1;
                const currentTagIds = new Set<string>();
                const suryaIconUrl = getAssetUrl("surya");

                const ensureTagEl = (id: string, x: number, y: number): HTMLDivElement => {
                    currentTagIds.add(id);
                    let el = document.getElementById(id) as HTMLDivElement | null;
                    if (!el) {
                        el = document.createElement("div");
                        el.id = id;
                        el.style.position = "absolute";
                        el.style.left = "0";
                        el.style.top = "0";
                        el.style.willChange = "transform";
                        floatingTagsRef.current!.appendChild(el);
                    }
                    el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
                    return el;
                };

                const appendMedals = (container: HTMLElement, hasSurya: boolean, hasCortisol: boolean) => {
                    if (hasSurya) {
                        const img = document.createElement("img");
                        img.src = suryaIconUrl;
                        img.alt = "Surya Majapahit";
                        img.className = "w-8 h-8 object-contain drop-shadow-[0_0_8px_rgba(250,204,21,0.8)] ml-1";
                        container.appendChild(img);
                    }
                    if (hasCortisol) {
                        const img = document.createElement("img");
                        img.src = "/assets/medal-lowcortisol.jpg";
                        img.alt = "Low Cortisol Medal";
                        img.className = "w-8 h-8 rounded-full object-contain drop-shadow-[0_0_8px_rgba(55,148,110,0.8)] ml-1";
                        container.appendChild(img);
                    }
                };

                const buildEmoteBubble = (emoji: string, label: string, borderClass: string, labelClass: string) => {
                    const wrap = document.createElement("div");
                    wrap.className = "mb-1.5 flex justify-center";
                    const inner = document.createElement("div");
                    inner.className = `px-2.5 py-1 bg-[#1A1C2C]/95 border-2 ${borderClass} shadow-md text-lg leading-none flex items-center gap-1 whitespace-nowrap`;
                    const eSpan = document.createElement("span");
                    eSpan.textContent = emoji;
                    const lSpan = document.createElement("span");
                    lSpan.className = `text-[10px] font-mono ${labelClass}`;
                    lSpan.textContent = label;
                    inner.append(eSpan, lSpan);
                    wrap.appendChild(inner);
                    return wrap;
                };

                if (canvasRef.current) {
                    const rect = canvasRef.current.getBoundingClientRect();
                    offsetX = rect.left;
                    offsetY = rect.top;
                    scaleW = rect.width / k.width();
                    scaleH = rect.height / k.height();
                }

                // Player Tag (safe DOM nodes — no innerHTML)
                if (currentPlayer) {
                    const screenPos = k.toScreen(currentPlayer.pos);
                    const cssX = offsetX + screenPos.x * scaleW;
                    const cssY = offsetY + screenPos.y * scaleH;
                    const hasSurya = inventoryRef.current.includes("Surya Majapahit");
                    const hasCompletedAll = hasSurya || (inventoryRef.current.filter(i => ["Batu Karang", "Kayu Jati", "Saka Tatal", "Dana Emas"].includes(i)).length >= 4) || appStateRef.current === "victory";
                    const isAfk = currentPlayer.afkTimer > 30 && hasCompletedAll;
                    const hasCortisol = completedNpcsRef.current.includes("tikar");
                    const levelStr = getPlayerLevelText(inventoryRef.current, completedNpcsRef.current);
                    const levelColor = getPlayerLevelColor(inventoryRef.current, completedNpcsRef.current);

                    const nowMs = Date.now();
                    const localEmote = activeEmotesRef.current["local"];
                    const emoteDef = localEmote && localEmote.expiresAt > nowMs ? EMOTE_BY_ID[localEmote.emoteId] : null;
                    const safeName = sanitizePlayerName(playerName);
                    const signature = `L|${safeName}|${hasSurya ? 1 : 0}|${hasCortisol ? 1 : 0}|${isAfk ? 1 : 0}|${levelStr}|${emoteDef ? emoteDef.id : ""}`;

                    const el = ensureTagEl("tag_local_player", cssX, cssY - 50);
                    if (el.dataset.sig !== signature) {
                        el.dataset.sig = signature;
                        const group = document.createElement("div");
                        group.className = "group";

                        if (emoteDef) {
                            group.appendChild(buildEmoteBubble(emoteDef.emoji, emoteDef.label, "border-[#ffb77d]", "text-[#ffb77d]"));
                        }

                        const lift = document.createElement("div");
                        lift.className = "transform transition-transform group-hover:-translate-y-1";
                        const pill = document.createElement("div");
                        pill.className = "flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-1.5 rounded-md border border-white/10 shadow-lg";
                        const nameSpan = document.createElement("span");
                        nameSpan.className = "font-mono font-bold text-[10px] text-white drop-shadow-[1px_1px_0px_rgba(0,0,0,1)] tracking-widest whitespace-nowrap flex items-center";
                        nameSpan.textContent = safeName;
                        appendMedals(nameSpan, hasSurya, hasCortisol);
                        pill.appendChild(nameSpan);
                        lift.appendChild(pill);
                        group.appendChild(lift);

                        const sub = document.createElement("div");
                        sub.className = isAfk
                            ? "absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap"
                            : "absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap";
                        const subSpan = document.createElement("span");
                        if (isAfk) {
                            subSpan.className = "font-bold text-emerald-500 drop-shadow-[2px_2px_0px_rgba(0,0,0,1)] text-[12px]";
                            subSpan.textContent = "Low Cortisol Mode: Aktif 🧘‍♂️";
                        } else {
                            subSpan.className = `font-bold drop-shadow-[2px_2px_0px_rgba(0,0,0,1)] text-[10px] ${levelColor}`;
                            subSpan.textContent = levelStr;
                        }
                        sub.appendChild(subSpan);
                        group.appendChild(sub);

                        el.replaceChildren(group);
                    }
                }

                // Remote Players Tags (safe DOM nodes — prevents multiplayer XSS)
                const nowRemoteMs = Date.now();
                Object.values(remotePlayersRef.current).forEach((rp: any) => {
                    if (rp.appState === appStateRef.current) {
                        const screenPos = k.toScreen(k.vec2(rp.x, rp.y));
                        const cssX = offsetX + screenPos.x * scaleW;
                        const cssY = offsetY + screenPos.y * scaleH;
                        if (screenPos.x > -100 && screenPos.x < k.width() + 100 && screenPos.y > -100 && screenPos.y < k.height() + 100) {
                            const hasSurya = Boolean(rp.inventory?.includes("Surya Majapahit"));
                            const hasCortisol = Boolean(rp.completedNpcs?.includes("tikar"));
                            const safeName = sanitizePlayerName(rp.name, "Pemain Lain");
                            const safeAvatar = sanitizeAvatarUrl(rp.avatar);
                            const levelStr = getPlayerLevelText(rp.inventory || [], rp.completedNpcs || []);
                            const levelColor = getPlayerLevelColor(rp.inventory || [], rp.completedNpcs || []);
                            const remoteEmote = activeEmotesRef.current[rp.id];
                            const remoteEmoteDef = remoteEmote && remoteEmote.expiresAt > nowRemoteMs ? EMOTE_BY_ID[remoteEmote.emoteId] : null;
                            const signature = `R|${safeName}|${safeAvatar}|${hasSurya ? 1 : 0}|${hasCortisol ? 1 : 0}|${levelStr}|${remoteEmoteDef ? remoteEmoteDef.id : ""}`;

                            const el = ensureTagEl(`tag_remote_${rp.id}`, cssX, cssY - 50);
                            if (el.dataset.sig !== signature) {
                                el.dataset.sig = signature;
                                const group = document.createElement("div");
                                group.className = "group";

                                if (remoteEmoteDef) {
                                    group.appendChild(buildEmoteBubble(remoteEmoteDef.emoji, remoteEmoteDef.label, "border-blue-400", "text-blue-200"));
                                }

                                const lift = document.createElement("div");
                                lift.className = "transform transition-transform group-hover:-translate-y-1";
                                const pill = document.createElement("div");
                                pill.className = "flex items-center justify-center bg-blue-900/60 backdrop-blur-sm px-4 py-1.5 rounded-md border border-blue-500/30 shadow-lg";
                                if (safeAvatar) {
                                    const avImg = document.createElement("img");
                                    avImg.src = safeAvatar;
                                    avImg.alt = safeName;
                                    avImg.referrerPolicy = "no-referrer";
                                    avImg.className = "w-6 h-6 rounded-sm border border-white/50 mr-2";
                                    pill.appendChild(avImg);
                                }
                                const nameSpan = document.createElement("span");
                                nameSpan.className = "font-mono font-bold text-[10px] text-blue-100 drop-shadow-[1px_1px_0px_rgba(0,0,0,1)] tracking-widest whitespace-nowrap flex items-center";
                                nameSpan.textContent = safeName;
                                appendMedals(nameSpan, hasSurya, hasCortisol);
                                pill.appendChild(nameSpan);
                                lift.appendChild(pill);
                                group.appendChild(lift);

                                const sub = document.createElement("div");
                                sub.className = "absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap";
                                const subSpan = document.createElement("span");
                                subSpan.className = `font-bold drop-shadow-[2px_2px_0px_rgba(0,0,0,1)] text-[10px] ${levelColor}`;
                                subSpan.textContent = levelStr;
                                sub.appendChild(subSpan);
                                group.appendChild(sub);

                                el.replaceChildren(group);
                            }
                        }
                    }
                });

                // NPC Tags + Floating Quest Badges (! / ? / checkmark) (safe DOM nodes)
                k.get("npc").forEach(npc => {
                    if (npc.npcId === "tikar") return;
                    const screenPos = k.toScreen(npc.pos);
                    const cssX = offsetX + screenPos.x * scaleW;
                    const cssY = offsetY + screenPos.y * scaleH;
                    if (screenPos.x > -100 && screenPos.x < k.width() + 100 && screenPos.y > -100 && screenPos.y < k.height() + 100) {
                        const completedFlag =
                            npc.npcId === "pengukir_jepara"
                                ? "jepara_quiz"
                                : npc.npcId === "syahbandar_tuban"
                                    ? "tuban_quiz"
                                    : npc.npcId;
                        const isCompleted = completedNpcsRef.current.includes(completedFlag);
                        const isPrimaryTarget = !isCompleted && currentQuestIdRef.current === npc.npcId;
                        const isSideNpc = ["kakek_rawa", "mancing", "kangchill", "juru_mudi", "kembali_dermaga"].includes(npc.npcId);
                        const badgeKind = isPrimaryTarget ? "primary" : (!isCompleted && isSideNpc ? "side" : (isCompleted ? "done" : "none"));
                        const npcLabel = String(npc.npcName || npc.npcId);
                        const signature = `N|${npcLabel}|${badgeKind}`;

                        const el = ensureTagEl(`tag_npc_${npc.npcId}`, cssX, cssY - 64);
                        if (el.dataset.sig !== signature) {
                            el.dataset.sig = signature;
                            const group = document.createElement("div");
                            group.className = "group flex flex-col items-center";

                            if (badgeKind === "primary") {
                                const bw = document.createElement("div");
                                bw.className = "flex justify-center mb-1 animate-bounce";
                                const bs = document.createElement("span");
                                bs.className = "w-6 h-6 rounded-full bg-[#e9c400] border-2 border-[#623200] text-[#1A1C2C] font-black text-sm flex items-center justify-center shadow-[0_2px_8px_rgba(233,196,0,0.8)]";
                                bs.textContent = "!";
                                bw.appendChild(bs);
                                group.appendChild(bw);
                            } else if (badgeKind === "side") {
                                const bw = document.createElement("div");
                                bw.className = "flex justify-center mb-1";
                                const bs = document.createElement("span");
                                bs.className = "w-5 h-5 rounded-full bg-amber-500/90 border-2 border-[#623200] text-[#1A1C2C] font-black text-xs flex items-center justify-center shadow-md";
                                bs.textContent = "?";
                                bw.appendChild(bs);
                                group.appendChild(bw);
                            } else if (badgeKind === "done") {
                                const bw = document.createElement("div");
                                bw.className = "flex justify-center mb-1";
                                const bs = document.createElement("span");
                                bs.className = "w-5 h-5 rounded-full bg-[#37946E] border-2 border-emerald-200 text-white font-black text-[11px] flex items-center justify-center shadow-md";
                                bs.textContent = "✓";
                                bw.appendChild(bs);
                                group.appendChild(bw);
                            }

                            const lift = document.createElement("div");
                            lift.className = "transform transition-transform group-hover:-translate-y-1";
                            const pill = document.createElement("div");
                            pill.className = `flex items-center justify-center bg-[#1A1C2C]/80 backdrop-blur-sm px-3 py-1 rounded-md border ${isPrimaryTarget ? "border-[#e9c400]/80" : isCompleted ? "border-emerald-500/50" : "border-[#ddc1ae]/30"} shadow-lg`;
                            const labelSpan = document.createElement("span");
                            labelSpan.className = `font-mono font-bold text-[10px] ${isCompleted ? "text-emerald-300" : isPrimaryTarget ? "text-amber-300" : "text-[#ffb77d]"} drop-shadow-[1px_1px_0px_rgba(0,0,0,1)] tracking-widest whitespace-nowrap`;
                            labelSpan.textContent = npcLabel;
                            pill.appendChild(labelSpan);
                            lift.appendChild(pill);
                            group.appendChild(lift);

                            el.replaceChildren(group);
                        }
                    }
                });
                
                // Remove unused tags
                Array.from(floatingTagsRef.current.children).forEach((child: any) => {
                    if (!currentTagIds.has(child.id)) {
                        child.remove();
                    }
                });
            }
        });

        currentPlayer.onUpdate(() => {
            // Pause movement if in dialog, mini-game, harbor, respawning, paused, or looking at overlays
            if (isWastedRef.current || respawnBannerRef.current || showChatRef.current || isPausedRef.current || showQuestLogRef.current || showFullInventoryRef.current || showAchievementRef.current || showLoreRef.current || showTutorialRef.current || showFishingRef.current || showMangroveRef.current || showSakaTatalRef.current || showHarborRef.current || Boolean(sailingDestinationRef.current) || showMapRef.current || showLeaderboardRef.current) {
                return;
            }
            
            const SPEED = 320; 
            const m = moveState.current;
            
            let isMoving = false;
            let nx = 0;
            let ny = 0;
            
            if (k.isKeyDown("left") || k.isKeyDown("a") || m.left) { nx -= SPEED; isMoving = true; }
            if (k.isKeyDown("right") || k.isKeyDown("d") || m.right) { nx += SPEED; isMoving = true; }
            if (k.isKeyDown("up") || k.isKeyDown("w") || m.up) { ny -= SPEED; isMoving = true; }
            if (k.isKeyDown("down") || k.isKeyDown("s") || m.down) { ny += SPEED; isMoving = true; }

            if (nx !== 0 && ny !== 0) {
               const length = Math.sqrt(nx * nx + ny * ny);
               nx = (nx / length) * SPEED;
               ny = (ny / length) * SPEED;
            }

            if (isMoving) {
                playerFacingRef.current = { x: nx, y: ny };
                currentPlayer.move(nx, ny);
                stepTimer += k.dt();
                if (stepTimer > 0.3) {
                    playSound.step();
                    stepTimer = 0;
                }
                emitMoveRef.current(currentPlayer.pos.x, currentPlayer.pos.y);
                currentPlayer.afkTimer = 0;
            } else {
                stepTimer = 0.3;
                currentPlayer.afkTimer += k.dt();
            }

            // Bounding box (Blokade) agar player tidak keluar map
            if (appStateRef.current === "game") {
                const mapWidth = 13 * 64;
                const mapHeight = 8 * 64;
                const minX = (k.center().x - mapWidth / 2) + 64;
                const maxX = (k.center().x + mapWidth / 2) - 64;
                const minY = (k.center().y - mapHeight / 2) + 64;
                const maxY = (k.center().y + mapHeight / 2) - 64;
                currentPlayer.pos.x = Math.max(minX, Math.min(maxX, currentPlayer.pos.x));
                currentPlayer.pos.y = Math.max(minY, Math.min(maxY, currentPlayer.pos.y));
            } else if (
                appStateRef.current === "open_world" ||
                appStateRef.current === "jepara" ||
                appStateRef.current === "tuban"
            ) {
                const cfg = REGION_MAPS[appStateRef.current];
                const mapWidth = cfg.width * 64;
                const mapHeight = cfg.height * 64;
                currentPlayer.pos.x = Math.max(64, Math.min(mapWidth - 64, currentPlayer.pos.x));
                currentPlayer.pos.y = Math.max(64, Math.min(mapHeight - 64, currentPlayer.pos.y));

                const ZOOM_LEVEL = k.camScale().x;
                let camX = currentPlayer.pos.x;
                let camY = currentPlayer.pos.y;
                const hVisibleW = k.width() / 2 / ZOOM_LEVEL;
                const hVisibleH = k.height() / 2 / ZOOM_LEVEL;

                if (camX < hVisibleW) camX = hVisibleW;
                if (camX > mapWidth - hVisibleW) camX = mapWidth - hVisibleW;
                if (camY < hVisibleH) camY = hVisibleH;
                if (camY > mapHeight - hVisibleH) camY = mapHeight - hVisibleH;

                k.camPos(k.camPos().lerp(k.vec2(camX, camY), k.dt() * 6));
            }
        });
    };

    k.go(appStateRef.current);

    return () => {
        k.quit();
        kRef.current = null;
    };
  }, [isKaboomRunning, playerAvatar, playerName]); 

  // Watch for appState changes to switch scene without tearing down kaboom
  useEffect(() => {
     if (
       kRef.current &&
       (appState === "game" ||
         appState === "open_world" ||
         appState === "jepara" ||
         appState === "tuban")
     ) {
         kRef.current.go(appState);
     }
  }, [appState]);

  // Track live grid coordinates for the minimap and quest waypoint compass
  useEffect(() => {
    if (
      (appState === "open_world" || appState === "jepara" || appState === "tuban") &&
      kRef.current
    ) {
      const interval = setInterval(() => {
        if (!kRef.current) return;
        const players = kRef.current.get("player");
        if (players && players.length > 0) {
          const gx = Math.round(players[0].pos.x / TILE_SIZE);
          const gy = Math.round(players[0].pos.y / TILE_SIZE);
          setPlayerGridPos((prev) => (prev.x === gx && prev.y === gy ? prev : { x: gx, y: gy }));
        }
      }, 600);
      return () => clearInterval(interval);
    }
  }, [appState, showMap]);

  // ==========================================
  // RENDERING UI
  // ==========================================
  if (authChecking || appState === "loading") {
      return (
        <main className="bg-[#1A1C2C] text-white min-h-screen flex flex-col overflow-hidden relative items-center justify-center font-mono">
          <img
            src={demakHeroBackdrop}
            alt="Panorama Kesultanan Demak"
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d0f1a] via-[#1A1C2C]/70 to-[#0d0f1a]/80 pointer-events-none" />
          <div className="z-20 flex flex-col items-center gap-4 text-center px-4">
            <img
              src={getAssetUrl("surya")}
              alt="Surya Majapahit"
              className="w-16 h-16 drop-shadow-[0_0_20px_rgba(255,183,125,0.65)] animate-[spin_8s_linear_infinite]"
            />
            <h1 className="text-xl sm:text-2xl font-black tracking-[0.22em] text-[#ffb77d] drop-shadow-[0_2px_4px_rgba(0,0,0,1)] uppercase animate-pulse">
              Memuat Tanah Bintoro…
            </h1>
          </div>
        </main>
      );
  }

  if (appState === "intro") {
    return (
      <main className="intro-root bg-[#1A1C2C] text-white min-h-screen flex flex-col overflow-hidden relative items-center justify-center font-mono">
        {/* Generated 16-bit Pixel Art Demak Hero Backdrop */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src={demakHeroBackdrop}
            alt="Panorama 16-bit Kesultanan Demak saat senja"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A1C2C]/65 via-[#1A1C2C]/45 to-[#0d0f1a]/90" />
          <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_180px_rgba(0,0,0,0.85)] z-10" />
        </div>

        {/* Top Right Tab - Mode Pengembaraan */}
        <div className="absolute top-0 right-4 sm:right-8 z-30 bg-[#5c4033]/90 border-x border-b border-[#cd853f]/60 px-3 py-2 sm:px-5 sm:py-3 rounded-b-xl flex items-center gap-2 shadow-[0_4px_15px_rgba(0,0,0,0.6)] backdrop-blur-sm border-t-0">
          <img src={getAssetUrl("surya")} alt="Surya" className="w-5 h-5 sm:w-6 sm:h-6 drop-shadow-[0_0_5px_rgba(255,215,0,0.8)] animate-[spin_10s_linear_infinite]" />
          <span className="text-[#f5deb3] font-serif font-bold uppercase tracking-[0.15em] text-[10px] sm:text-xs text-shadow-sm">Mode Pengembaraan</span>
        </div>

        <div className="relative z-20 flex flex-col items-center justify-center w-full h-full max-h-[100dvh] overflow-y-auto px-4 py-8">
            {/* Top Center Logo */}
            <div className="text-center flex flex-col items-center mb-6 sm:mb-10">
              <h1 className="text-5xl sm:text-6xl md:text-7xl font-serif font-black tracking-[0.1em] text-[#ffb300] drop-shadow-[0_4px_10px_rgba(0,0,0,0.9)] uppercase scale-y-105">
                BINTORO.IO
              </h1>
              <div className="h-0.5 w-3/4 max-w-[300px] bg-gradient-to-r from-transparent via-[#ffd54f]/70 to-transparent mt-4 mb-3 rounded-full" />
              <p className="text-[10px] sm:text-xs md:text-sm text-[#ffe082]/90 tracking-[0.25em] uppercase font-serif drop-shadow-md">
                15th Century Javanese Chronicles
              </p>
            </div>

            {/* Login Panel - Ancient Stone Structure */}
            <div className="p-6 sm:p-8 md:p-10 bg-[#1a1c29] border-[4px] border-[#4a3b2c] rounded-xl shadow-[0_0_40px_rgba(234,88,12,0.15),inset_0_0_30px_rgba(0,0,0,0.8)] relative max-w-[90%] sm:max-w-md w-full flex flex-col items-center backdrop-blur-sm mt-2 sm:mt-4 flex-shrink-0">
              {/* Glowing corner stones */}
              <div className="absolute -top-[6px] -left-[6px] w-4 h-4 bg-orange-500 shadow-[0_0_15px_rgba(234,88,12,0.8)] border border-orange-300" />
              <div className="absolute -top-[6px] -right-[6px] w-4 h-4 bg-orange-500 shadow-[0_0_15px_rgba(234,88,12,0.8)] border border-orange-300" />
              <div className="absolute -bottom-[6px] -left-[6px] w-4 h-4 bg-orange-500 shadow-[0_0_15px_rgba(234,88,12,0.8)] border border-orange-300" />
              <div className="absolute -bottom-[6px] -right-[6px] w-4 h-4 bg-orange-500 shadow-[0_0_15px_rgba(234,88,12,0.8)] border border-orange-300" />
              
              <div className="text-center mb-6 sm:mb-8 relative">
                <span className="material-symbols-outlined text-4xl sm:text-5xl text-orange-400 drop-shadow-[0_0_15px_rgba(234,88,12,0.6)] mb-2">vpn_key</span>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 sm:w-16 sm:h-16 bg-orange-500/20 blur-xl rounded-full -z-10"></div>
                <h2 className="text-slate-300 text-sm sm:text-base uppercase tracking-[0.2em] font-bold mt-2">Gerbang Kadipaten</h2>
              </div>

              {/* Main Button */}
              <button onClick={handleAuth} 
                      className="w-full relative group overflow-hidden bg-gradient-to-b from-amber-500 to-orange-600 rounded-xl border-2 border-orange-300/50 shadow-[0_6px_0_#9a3412,0_15px_20px_rgba(0,0,0,0.6)] active:shadow-[0_0px_0_#9a3412,0_0px_0_rgba(0,0,0,0.6)] active:translate-y-[6px] transition-all p-3 sm:p-5 cursor-pointer">
                  {/* Textured overlay pattern */}
                  <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:4px_4px]" />
                  
                  {/* Subtle glow / shine effect */}
                  <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12" />
                  
                  <div className="flex items-center justify-center gap-3 relative z-10 w-full">
                    <span className="text-white font-black text-xs sm:text-sm uppercase tracking-[0.2em] drop-shadow-[0_2px_2px_rgba(154,52,18,0.9)] max-w-full truncate">
                      Masuk dengan Google
                    </span>
                  </div>
              </button>

              <button
                type="button"
                onClick={handlePlayAsGuest}
                className="mt-3 w-full py-2.5 px-4 bg-[#272939] hover:bg-[#323445] border-2 border-[#564334] rounded-xl text-xs font-bold uppercase tracking-widest text-[#ddc1ae] hover:text-white transition-colors cursor-pointer"
              >
                Main sebagai Tamu (Lokal)
              </button>

              <button
                type="button"
                onClick={() => {
                  playSound.click();
                  setShowLeaderboard(true);
                }}
                className="mt-2.5 w-full py-2 px-4 bg-transparent hover:bg-white/5 border border-[#564334]/70 rounded-xl text-[11px] font-bold uppercase tracking-widest text-[#ffb77d] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">trophy</span>
                Lihat Klasemen
              </button>

              {authNotice && (
                <div className="mt-4 w-full bg-red-950/60 border border-red-400/50 rounded-lg p-3 text-left space-y-2">
                  <p className="text-[11px] text-red-100 leading-relaxed font-sans">
                    {authNotice.message}
                  </p>
                  {authNotice.offerRedirect && (
                    <button
                      type="button"
                      onClick={handleAuthRedirect}
                      className="px-3 py-1.5 bg-orange-600 hover:bg-orange-500 text-white text-[10px] font-bold uppercase tracking-wider rounded cursor-pointer"
                    >
                      Coba Login Redirect
                    </button>
                  )}
                </div>
              )}
              
              <p className="mt-4 text-center text-[10px] sm:text-xs text-orange-200/90 font-sans px-4 py-2 bg-orange-900/30 rounded-lg border border-orange-500/20 leading-relaxed">
                 <b>Info:</b> <b>Login Google</b> dipakai untuk menyimpan progres ke cloud dan masuk <b>Klasemen</b>. Mode <b>Tamu</b> menyimpan progres sementara di browser lokal saja.
              </p>

              {/* Legal & Kebijakan Link */}
              <button 
                onClick={() => setShowLegal(true)}
                className="mt-5 w-full text-center text-[10px] text-slate-500 hover:text-orange-400 transition-colors uppercase tracking-[0.2em] font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                 <span className="material-symbols-outlined text-[12px]">subject</span>
                 Legal & Kebijakan
              </button>
            </div>
        </div>

        {showLegal && <LegalModal onClose={() => setShowLegal(false)} />}
        {showLeaderboard && <LeaderboardModal onClose={() => setShowLeaderboard(false)} currentUserId={currentUser?.uid} />}
      </main>
    );
  }

  if (appState === "setup") {
    return (
      <main className="bg-[#0f172a] text-white min-h-screen flex flex-col items-center justify-center p-8 relative font-mono">
        <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,0.7)] z-10"></div>
        <div className="w-full max-w-lg bg-white/10 backdrop-blur-2xl rounded-3xl border border-white/20 p-8 shadow-2xl z-20">
            <div className="space-y-6">
                {isGuest && (
                  <div className="bg-amber-950/60 border border-amber-400/50 rounded-xl px-4 py-2.5 text-xs text-amber-200 font-sans">
                    <b>Mode Tamu:</b> Progres tidak disimpan ke cloud atau Klasemen.
                  </div>
                )}
                <form onSubmit={masukGame}>
                    <div className="space-y-4 mb-6">
                        <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest">Nama Pengembara</label>
                        <input className="w-full bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl p-4 text-xl text-orange-400 focus:outline-none focus:border-white/20 transition-all shadow-inner" 
                               type="text" required maxLength={15} value={playerName} onChange={(e) => {
                                 setPlayerName(e.target.value);
                                 if (playerNameError) setPlayerNameError("");
                               }} placeholder="Masukkan nama..." />
                        {playerNameError && <p className="text-red-500 font-bold text-sm mt-2">{playerNameError}</p>}
                    </div>
                    <div className="space-y-4 mb-8">
                        <label className="block text-sm font-bold text-slate-400 uppercase tracking-widest">Unggah Avatar (PNG/JPG/WEBP, maks 2 MB)</label>
                        <div className="relative flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 border border-dashed border-white/20 rounded-xl cursor-pointer transition-all shadow-inner overflow-hidden">
                            <input type="file" accept="image/png,image/jpeg,image/webp" required={!playerAvatar} onChange={handleImageUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" title="Klik untuk mengunggah avatar" />
                            <div className="flex items-center gap-3 z-10 pointer-events-none">
                                <span className="material-symbols-outlined text-slate-400">upload</span>
                                <span className="text-slate-400 text-sm font-bold uppercase tracking-widest">{playerAvatar ? 'Ubah Avatar' : 'Pilih Gambar...'}</span>
                            </div>
                            {isSafeAvatarUrl(playerAvatar) && <img src={playerAvatar} alt="Preview Avatar" className="w-16 h-16 border-2 border-white shadow-lg rounded-sm object-cover relative z-10 pointer-events-none" />}
                        </div>
                        {avatarError && <p className="text-red-400 font-bold text-xs mt-1">{avatarError}</p>}
                    </div>
                    <button type="submit" disabled={isSubmittingSetup} className="w-full bg-orange-500 hover:bg-orange-600 disabled:opacity-60 disabled:cursor-wait rounded-full border-4 border-orange-400 shadow-2xl py-4 flex items-center justify-center text-white font-black text-lg active:scale-95 transition-transform uppercase tracking-widest cursor-pointer">
                        {isSubmittingSetup ? "Menyimpan..." : "Siap Melangkah"}
                    </button>
                    {isGuest && (
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="mt-3 w-full py-2 text-xs text-slate-300 hover:text-white uppercase tracking-widest font-bold cursor-pointer"
                      >
                        Kembali ke Beranda
                      </button>
                    )}
                    
                    <div className="mt-6 flex justify-center">
                       <button 
                         type="button"
                         onClick={() => setShowLegal(true)}
                         className="text-[10px] text-slate-500 hover:text-orange-400 transition-colors uppercase tracking-[0.2em] font-bold flex items-center gap-2 cursor-pointer"
                       >
                          <span className="material-symbols-outlined text-[12px]">subject</span>
                          Legal & Kebijakan
                       </button>
                    </div>
                </form>
            </div>
        </div>
        {showLegal && <LegalModal onClose={() => setShowLegal(false)} />}
      </main>
    );
  }

  if (appState === "victory") {
    return (
      <VictoryScreen
        playerName={playerName}
        playTimeSeconds={playTimeSeconds}
        completedQuestsCount={QUESTS.filter((q) => q.completed).length}
        totalQuestsCount={QUESTS.length}
        inventoryCount={inventory.length}
        rankLabel={getPlayerLevelText(inventory, completedNpcs)}
        onContinue={() => changeAppState("open_world")}
      />
    );
  }

  return (
    <main className={`relative w-full h-screen bg-[#0f172a] text-white font-mono overflow-hidden select-none touch-none ${lowGraphics ? 'low-graphics' : ''}`}>
      
      <div className="fixed inset-0 z-[100] bg-[#0f172a] flex flex-col items-center justify-center p-6 text-center portrait:flex landscape:hidden backdrop-blur-3xl">
        <div className="relative w-16 h-28 md:w-24 md:h-40 border-4 md:border-[6px] border-orange-500/80 rounded-xl md:rounded-2xl mb-8 animate-[rotateDevice_3s_ease-in-out_infinite] shadow-[0_0_30px_rgba(249,115,22,0.3)] bg-black/40 overflow-hidden flex items-center justify-center">
            {/* Screen content representation to make it look like a game */}
            <div className="w-full h-full opacity-30 bg-[radial-gradient(#f97316_1px,transparent_1px)] [background-size:8px_8px]"></div>
            <span className="absolute material-symbols-outlined text-orange-400 text-3xl md:text-5xl drop-shadow-md">screen_rotation</span>
        </div>
        <h2 className="text-orange-500 font-bold text-lg md:text-2xl uppercase tracking-widest leading-relaxed drop-shadow-[0_2px_10px_rgba(249,115,22,0.8)]">
            Putar Perangkatmu<br/>
            <span className="text-sm md:text-base text-orange-200/80">ke Mode Horizontal (Lanskap)</span>
        </h2>
      </div>

      {/* CINEMATIC TRANSITION OVERLAY */}
      <div 
        className={`fixed inset-0 z-[999] bg-black transition-opacity duration-500 ease-in-out flex flex-col items-center justify-center ${
          transitionState === "fading_out" ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
      </div>

      <canvas ref={canvasRef} className="block relative z-0"></canvas>
      
      {/* FLOATING NAME TAGS CONTAINER */}
      <div ref={floatingTagsRef} className="fixed inset-0 z-10 pointer-events-none overflow-hidden"></div>
      
      {/* SIDE NAVIGATION TOGGLE */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className={`fixed top-24 z-50 p-2 bg-[#181a2a]/90 border-2 border-[#564334] rounded-r-lg text-[#ffb77d] hover:text-white transition-all hidden md:block backdrop-blur-sm pointer-events-auto ${isSidebarOpen ? 'left-64 hidden' : 'left-0'}`}
      >
        <span className="material-symbols-outlined">
          {isSidebarOpen ? 'chevron_left' : 'chevron_right'}
        </span>
      </button>

      {/* SIDE NAVIGATION */}
      <aside className={`fixed left-0 top-0 h-full flex flex-col p-4 z-40 bg-[#181a2a]/90 backdrop-blur-sm border-r-4 border-[#564334] w-64 pt-24 hidden md:flex font-mono pointer-events-auto transition-transform duration-300 overflow-y-auto overflow-x-hidden ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <button
          onClick={() => setIsSidebarOpen(false)}
          className="absolute top-24 right-4 text-[#ffb77d] hover:text-white"
        >
          <span className="material-symbols-outlined">chevron_left</span>
        </button>
        <div className="mb-8 mt-4">
          <div className="text-[#ffb77d] font-bold text-lg mb-1 uppercase tracking-widest">Bintoro.io</div>
          <div className={`text-sm font-bold ${getPlayerLevelColor(inventory, completedNpcs)}`}>{getPlayerLevelText(inventory, completedNpcs)}</div>
        </div>
        <nav className="flex flex-col gap-2 flex-grow">
          <div className="flex items-center gap-3 text-[#ddc1ae] p-2 hover:bg-[#272939] transition-all cursor-pointer">
            <span className="material-symbols-outlined">person</span>
            <span className="text-sm uppercase tracking-wider font-mono">{playerName}</span>
          </div>
          <div 
            onClick={() => { playSound.click(); setShowFullInventory(true); }}
            className="flex items-center gap-3 text-[#ddc1ae] p-2 hover:bg-[#272939] transition-all cursor-pointer group">
            <span className="material-symbols-outlined group-hover:text-amber-400 transition-colors">inventory_2</span>
            <span className="text-sm uppercase tracking-wider group-hover:text-amber-100 transition-colors">Inventory</span>
          </div>
          <div 
            onClick={() => { playSound.click(); setShowQuestLog(true); }}
            className="flex items-center gap-3 text-[#ddc1ae] p-2 hover:bg-[#272939] transition-all cursor-pointer group"
          >
            <span className="material-symbols-outlined group-hover:text-[#ffb77d]">scrollable_header</span>
            <span className="text-sm uppercase tracking-wider group-hover:text-[#ffb77d]">Quests</span>
          </div>
          <div 
            onClick={() => { playSound.click(); setShowMap(true); setIsSidebarOpen(false); }}
            className="flex items-center gap-3 text-[#ddc1ae] p-2 hover:bg-[#272939] transition-all cursor-pointer group"
          >
            <span className="material-symbols-outlined group-hover:text-[#ffb77d]">map</span>
            <span className="text-sm uppercase tracking-wider group-hover:text-[#ffb77d]">Map</span>
          </div>
          <div 
            onClick={() => { playSound.click(); setShowTutorial(true); setTutorialStep(0); setIsSidebarOpen(false); }}
            className="flex items-center gap-3 text-[#ddc1ae] p-2 hover:bg-[#272939] transition-all cursor-pointer group"
          >
            <span className="material-symbols-outlined group-hover:text-[#ffb77d]">help</span>
            <span className="text-sm uppercase tracking-wider group-hover:text-[#ffb77d]">Tutorial (Bantuan)</span>
          </div>
          <div 
            onClick={() => { playSound.click(); setShowLore(true); setIsSidebarOpen(false); }}
            className="flex items-center gap-3 text-[#ddc1ae] p-2 hover:bg-[#272939] transition-all cursor-pointer group"
          >
            <span className="material-symbols-outlined group-hover:text-[#ffb77d]">menu_book</span>
            <span className="text-sm uppercase tracking-wider group-hover:text-[#ffb77d]">Sejarah</span>
          </div>
          <div 
            onClick={() => { playSound.click(); setShowLeaderboard(true); setIsSidebarOpen(false); }}
            className="flex items-center gap-3 text-[#ddc1ae] p-2 hover:bg-[#272939] transition-all cursor-pointer group"
          >
            <span className="material-symbols-outlined group-hover:text-[#ffb77d]">trophy</span>
            <span className="text-sm uppercase tracking-wider group-hover:text-[#ffb77d]">Klasemen</span>
          </div>
        </nav>
        <div className="mt-auto border-t-2 border-[#564334] pt-4">
          <button 
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 text-[#ddc1ae] p-2 hover:bg-red-900/50 hover:text-red-400 w-full transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined">logout</span>
            <span className="text-sm uppercase tracking-wider">{isGuest ? "Keluar (Tamu)" : "Keluar"}</span>
          </button>
        </div>
      </aside>

      {/* UI TOP BAR */}
      <div className="absolute top-0 inset-x-0 h-20 flex items-center justify-between px-8 bg-gradient-to-b from-black/80 to-transparent z-20 pointer-events-none transition-all">
        <div className="flex flex-col">
          <h1 className="text-3xl font-black tracking-[0.2em] text-orange-500 drop-shadow-[0_2px_4px_rgba(0,0,0,1)] uppercase">BINTORO.IO</h1>
          <div className="flex flex-col gap-1 mt-1">
            <span className="text-[10px] uppercase tracking-widest text-slate-400 font-bold flex items-center gap-2">
                PENGEMBARA: <span className="font-mono">{playerName}</span>
                {inventory.includes("Surya Majapahit") && <img src={`data:image/svg+xml;base64,${btoa('<svg width="64" height="64" xmlns="http://www.w3.org/2000/svg"><g transform="translate(32,32)"><polygon points="0,-28 6,-10 28,0 6,10 0,28 -6,10 -28,0 -6,-10" fill="#ffd700" /><polygon points="0,-20 5,-7 20,0 5,7 0,20 -5,7 -20,0 -5,-7" fill="#ffa500" transform="rotate(45)" /><circle cx="0" cy="0" r="10" fill="#ff8c00" /><circle cx="0" cy="0" r="5" fill="#ffd700" /></g></svg>')}`} className="w-8 h-8 object-contain drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]" />}
                {completedNpcs.includes("tikar") && <img src="/assets/medal-lowcortisol.jpg" alt="Medal" className="w-8 h-8 object-contain rounded-full drop-shadow-[0_0_8px_rgba(55,148,110,0.8)]" />}
            </span>
            <div
              className={`flex items-center gap-1.5 bg-black/50 px-2 py-0.5 rounded border w-fit tabular-nums ${
                connectionStatus === "online"
                  ? "border-emerald-500/35 text-emerald-300"
                  : connectionStatus === "connecting"
                    ? "border-amber-500/35 text-amber-300"
                    : "border-red-500/35 text-red-300"
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  connectionStatus === "online"
                    ? "bg-emerald-400"
                    : connectionStatus === "connecting"
                      ? "bg-amber-400 animate-pulse"
                      : "bg-red-400"
                }`}
              />
              <span className="material-symbols-outlined text-[12px]">
                {connectionStatus === "online" ? "signal_cellular_alt" : connectionStatus === "connecting" ? "sync" : "wifi_off"}
              </span>
              <span className="text-[10px] font-mono font-bold">
                {connectionStatus === "online"
                  ? pingMs !== null
                    ? `Online · ${pingMs} ms · ${onlineCount} pemain`
                    : `Online · ${onlineCount} pemain`
                  : connectionStatus === "connecting"
                    ? "Menghubungkan…"
                    : "Offline"}
              </span>
            </div>
          </div>
        </div>

        {/* PROGRESS MASJID DEMAK (Open World) */}
        {appState === "open_world" && !showChat && (
          <div className="flex flex-col flex-1 mx-2 md:mx-6 max-w-[200px] md:max-w-[300px]">
            <div className="w-full flex justify-between items-center mb-1">
              <span className="text-[10px] md:text-[11px] text-amber-500 uppercase tracking-widest font-bold drop-shadow-[0_0_5px_rgba(245,158,11,0.8)]">Progres Masjid</span>
              <span className="text-[11px] md:text-sm font-bold tabular-nums drop-shadow-md text-amber-400">
                {(inventory.filter(i => ["Batu Karang", "Kayu Jati", "Saka Tatal", "Dana Emas"].includes(i)).length >= 4 || inventory.includes("Surya Majapahit")) ? 'SELESAI' : `${Math.round((inventory.filter(i => ["Batu Karang", "Kayu Jati", "Saka Tatal", "Dana Emas"].includes(i)).length / 4) * 100)}%`}
              </span>
            </div>
            <div className="w-full h-2.5 md:h-3.5 bg-black/60 rounded-full border border-amber-500/30 overflow-hidden shadow-inner relative">
               <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(255,255,255,0.1)_4px,rgba(255,255,255,0.1)_8px)] pointer-events-none"></div>
               <div 
                   className="h-full rounded-full transition-all duration-1000 ease-linear shadow-[0_0_10px_rgba(245,158,11,0.8)] relative z-10 bg-gradient-to-r from-amber-600 to-yellow-400" 
                   style={{ width: `${(inventory.filter(i => ["Batu Karang", "Kayu Jati", "Saka Tatal", "Dana Emas"].includes(i)).length >= 4 || inventory.includes("Surya Majapahit")) ? 100 : (inventory.filter(i => ["Batu Karang", "Kayu Jati", "Saka Tatal", "Dana Emas"].includes(i)).length / 4) * 100}%` }}
               ></div>
            </div>
          </div>
        )}

        {/* HP HEARTS & CAPTAIN HP BAR (Jepara & Tuban only — Demak stays 100% peaceful) */}
        {isCombatRegion && !showChat && (
          <div className="flex flex-col items-center flex-1 mx-2 md:mx-6 max-w-[260px] gap-1">
            <div className="flex items-center gap-1 bg-black/65 px-2.5 py-1 border border-red-400/50">
              {[0, 1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className={`text-xs md:text-sm leading-none ${
                    i < playerHp ? "text-red-500" : "text-slate-600 opacity-50"
                  }`}
                >
                  {i < playerHp ? "❤️" : "🖤"}
                </span>
              ))}
              <span className="text-[10px] md:text-xs font-bold text-red-200 tabular-nums ml-1">
                HP: {playerHp}/5
              </span>
            </div>
            {bossStatus && (
              <div className="w-full max-w-[220px]">
                <div className="flex justify-between text-[9px] text-amber-300 font-bold uppercase tabular-nums">
                  <span className="truncate">{bossStatus.name}</span>
                  <span>{bossStatus.hp}/{bossStatus.maxHp}</span>
                </div>
                <div className="w-full h-2 bg-black/75 border border-red-500/70 overflow-hidden">
                  <div
                    className="h-full bg-red-600 transition-all duration-150"
                    style={{ width: `${(bossStatus.hp / bossStatus.maxHp) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* TIMER */}
        {showChat && !completedNpcs.includes(activeNpcId) && (
          <div className="flex flex-col flex-1 mx-2 md:mx-6 max-w-[200px] md:max-w-[250px]">
            <div className="w-full flex justify-between items-center mb-1">
              <span className="text-[10px] md:text-[11px] text-slate-400 uppercase tracking-widest font-bold">Waktu</span>
              <span className={`text-[11px] md:text-sm font-bold tabular-nums drop-shadow-md ${timer <= 5 ? 'text-red-500 animate-pulse' : 'text-orange-500'}`}>
                00:{timer < 10 ? `0${timer}` : timer}
              </span>
            </div>
            <div className="w-full h-2.5 md:h-3.5 bg-black/60 rounded-full border border-white/10 overflow-hidden shadow-inner relative">
               <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(255,255,255,0.1)_4px,rgba(255,255,255,0.1)_8px)] pointer-events-none"></div>
               <div 
                  className={`h-full rounded-full transition-all duration-1000 ease-linear shadow-[0_0_10px_rgba(249,115,22,0.8)] relative z-10 ${timer > 10 ? 'bg-gradient-to-r from-orange-600 to-orange-400' : 'bg-gradient-to-r from-red-600 to-red-500 animate-pulse'}`}
                  style={{ width: `${(timer / 30) * 100}%` }}
               ></div>
            </div>
          </div>
        )}

        {/* INVENTORY & MENU */}
        <div className="flex items-center gap-2 md:gap-4 z-50 pointer-events-auto">
          <div className="flex gap-1 md:gap-2">
            {Array.from({length: 4}).map((_, i) => {
               const recentItems = [...inventory].reverse().slice(0, 4);
               const hasItem = i < recentItems.length;
               const itemName = recentItems[i];
               const details = hasItem && INVENTORY_DETAILS[itemName] ? INVENTORY_DETAILS[itemName] : null;

               return (
                 <div key={i} onClick={() => { playSound.click(); if (hasItem) setSelectedEquipment(selectedEquipment === itemName ? null : itemName); }} className={`group relative w-10 h-10 md:w-14 md:h-14 ${hasItem ? 'bg-white/20 backdrop-blur-xl border-2 border-orange-500 text-orange-400 cursor-pointer' : 'bg-white/5 backdrop-blur-md border border-white/10 text-white/20'} ${selectedEquipment === itemName ? 'scale-[1.15] shadow-[0_0_25px_rgba(250,204,21,0.6)] border-yellow-300 !bg-white/30 z-10' : 'shadow-[0_0_15px_rgba(249,115,22,0.3)] hover:scale-110'} rounded flex items-center justify-center flex-col transition-all duration-300`}>
                   {hasItem && details ? (
                      <>
                        <span className="text-lg md:text-xl">{details.icon}</span>
                        <span className="hidden md:block text-[8px] font-bold uppercase mt-1 text-center leading-tight">{details.name}</span>
                        
                        {/* Tooltip Description */}
                        <div className="absolute top-[calc(100%+12px)] right-0 md:left-1/2 md:-translate-x-1/2 w-56 p-4 bg-[#1a1a1a]/95 backdrop-blur-2xl rounded-2xl border border-orange-500/40 opacity-0 group-hover:opacity-100 transition-all pointer-events-none shadow-[0_10px_40px_rgba(0,0,0,0.8)] z-50 hidden group-hover:block scale-95 group-hover:scale-100 origin-top text-left">
                          <div className="absolute -top-2 right-4 md:left-1/2 md:-translate-x-1/2 border-8 border-transparent border-b-orange-500/40"></div>
                          <div className="absolute -top-[7px] right-4 md:left-1/2 md:-translate-x-1/2 border-8 border-transparent border-b-[#1a1a1a]/95"></div>
                          <h4 className="text-orange-400 font-black text-sm uppercase tracking-widest mb-2 flex items-center gap-2">
                             <span className="text-lg">{details.icon}</span> {itemName}
                          </h4>
                          <p className="text-slate-300 text-xs leading-relaxed font-serif italic pb-1">{details.desc}</p>
                        </div>
                      </>
                   ) : hasItem ? (
                      <span className="text-[6px] md:text-[8px] font-bold uppercase truncate px-1 text-center leading-tight max-w-[40px] md:max-w-[50px]">{itemName}</span>
                   ) : (
                      <span className="text-[8px] md:text-[10px]">EMPTY</span>
                   )}
                 </div>
               )
            })}
          </div>

          {/* AVATAR */}
          {isSafeAvatarUrl(playerAvatar) && (
            <div 
               onClick={() => {
                   playSound.click();
                   setShowAvatarConfirm(true);
               }}
               className="w-10 h-10 md:w-14 md:h-14 rounded overflow-hidden border-2 border-[#101222] shadow-[0_0_0_2px_rgba(249,115,22,0.8)] pointer-events-auto cursor-pointer focus:outline-none transition-transform hover:scale-105"
            >
              <img src={playerAvatar} alt={playerName} className="w-full h-full object-cover" />
            </div>
          )}

          <button 
             onClick={toggleFullscreen}
             className="w-10 h-10 md:w-14 md:h-14 bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/20 rounded flex items-center justify-center text-slate-300 hover:text-white transition-all active:scale-95 group shadow-lg"
          >
             <span className="material-symbols-outlined text-xl md:text-2xl group-hover:scale-110 transition-transform duration-300 font-bold">
               {isFullscreen ? "fullscreen_exit" : "fullscreen"}
             </span>
          </button>

          <button 
             onClick={() => { playSound.click(); setIsPaused(true); }}
             className="w-10 h-10 md:w-14 md:h-14 bg-white/5 backdrop-blur-md border border-white/10 hover:bg-white/20 rounded flex items-center justify-center text-slate-300 hover:text-white transition-all active:scale-95 group shadow-lg"
          >
             <span className="material-symbols-outlined text-xl md:text-2xl group-hover:rotate-45 transition-transform duration-300 font-bold">settings</span>
          </button>
        </div>
      </div>

      {/* QUEST TRACKER HUD WITH COMPASS */}
      {showQuestTracker && !showChat && !isWasted && !respawnBanner && !showQuestLog && !showLore && !showMap && !showFishing && !showMangrove && !showSakaTatal && !showHarbor && !sailingDestination && (
        <div className={`absolute top-24 ${isSidebarOpen ? 'md:left-72' : 'left-8'} z-20 pointer-events-auto transition-all duration-300 font-mono hidden sm:flex flex-col`}>
          <div className="bg-[#181a2a]/85 backdrop-blur-md border-2 border-[#564334] p-3 w-64 shadow-[4px_4px_0_0_rgba(0,0,0,0.5)]">
            <div className="flex justify-between items-start mb-1.5">
              <h3 className="text-[#ffb77d] text-[10px] md:text-xs font-bold uppercase tracking-widest leading-none">Tujuan Saat Ini</h3>
              <button type="button" onClick={() => setShowQuestTracker(false)} className="text-[#ffb77d]/60 hover:text-[#ffb77d] -mt-1 -mr-1 cursor-pointer">
                <span className="material-symbols-outlined text-[14px]">close</span>
              </button>
            </div>
            <p className="text-white text-[11px] md:text-sm leading-tight font-bold">{currentQuest.title}</p>
            <p className="text-[#ddc1ae]/80 text-[10px] mt-1 leading-tight">{currentQuest.desc}</p>
            {(appState === "open_world" || appState === "jepara" || appState === "tuban") && !currentQuest.completed && (() => {
              const regionNpcs = REGION_MAPS[appState].npcs;
              const target = regionNpcs.find((n) => n.id === currentQuest.id);
              if (!target) return null;
              const dx = target.x - playerGridPos.x;
              const dy = target.y - playerGridPos.y;
              const dist = Math.round(Math.hypot(dx, dy));
              let arrow = "•";
              if (dist > 0) {
                const angle = Math.atan2(dy, dx) * (180 / Math.PI);
                if (angle >= -22.5 && angle < 22.5) arrow = "→";
                else if (angle >= 22.5 && angle < 67.5) arrow = "↘";
                else if (angle >= 67.5 && angle < 112.5) arrow = "↓";
                else if (angle >= 112.5 && angle < 157.5) arrow = "↙";
                else if (angle >= -67.5 && angle < -22.5) arrow = "↗";
                else if (angle >= -112.5 && angle < -67.5) arrow = "↑";
                else if (angle >= -157.5 && angle < -112.5) arrow = "↖";
                else arrow = "←";
              }
              return (
                <div className="mt-2 pt-1.5 border-t border-[#564334]/60 flex items-center justify-between text-[11px] text-emerald-300 tabular-nums">
                  <span>Arah: {arrow} {target.label}</span>
                  <span>{dist} tile</span>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {isNearNpc && !showChat && !isWasted && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 md:-translate-x-[calc(50%-128px)] bg-black/40 backdrop-blur-md px-6 py-2 rounded-full border border-white/10 text-sm font-bold tracking-widest text-slate-200 animate-pulse z-20 pointer-events-none">
          📢 Tekan AKSI untuk bicara dengan <span className="text-orange-400">{activeNpcName}</span>
        </div>
      )}

      {!showChat && !isWasted && !respawnBanner && (
        <div className="absolute bottom-4 right-4 sm:bottom-6 sm:right-6 md:bottom-8 md:right-8 flex items-end gap-2 sm:gap-3 z-30 pointer-events-auto">
          {isCombatRegion && (
            <>
              <button
                type="button"
                onPointerDown={() => combatActionRef.current.dodge()}
                className={`w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full border-2 md:border-4 shadow-xl flex flex-col items-center justify-center font-black text-[9px] sm:text-[10px] uppercase active:scale-90 transition-all cursor-pointer ${
                  dodgeReady
                    ? "bg-sky-700/90 hover:bg-sky-600 border-sky-300 text-sky-50"
                    : "bg-slate-800/70 border-slate-500 text-slate-400 opacity-65"
                }`}
              >
                <span className="material-symbols-outlined text-base sm:text-lg leading-none">
                  directions_run
                </span>
                <span>HINDAR</span>
              </button>
              <button
                type="button"
                onPointerDown={() => combatActionRef.current.slash()}
                className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-red-700/95 hover:bg-red-600 border-2 md:border-4 border-amber-300 rounded-full shadow-2xl flex flex-col items-center justify-center text-amber-50 font-black text-[10px] sm:text-xs uppercase active:scale-90 transition-transform cursor-pointer"
              >
                <span className="text-base sm:text-lg leading-none">🗡️</span>
                <span>TEBAS</span>
              </button>
            </>
          )}
          <div className="flex flex-col items-end">
            {isNearNpc && <span className="text-[9px] sm:text-[10px] text-orange-400 font-bold uppercase tracking-widest animate-pulse mb-1">Interaksi Tersedia</span>}
            <button
              type="button"
              onPointerDown={openAction}
              className={`w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 ${isNearNpc ? 'bg-orange-500 hover:bg-orange-600 border-orange-400' : 'bg-white/10 hover:bg-white/20 border-white/20 backdrop-blur-md opacity-60'} rounded-full border-4 md:border-8 shadow-2xl flex items-center justify-center text-white font-black text-sm sm:text-base md:text-xl active:scale-90 transition-transform uppercase cursor-pointer`}
            >
              AKSI
            </button>
          </div>
        </div>
      )}

      {/* CHAT DIALOG OVERLAY (Frosted Glass) */}
      {showChat && !isWasted && (
        <div className={`fixed inset-0 ${isSidebarOpen ? 'md:pl-64' : ''} transition-all duration-300 flex items-center justify-center z-[70] p-4 pointer-events-auto font-mono`}>
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={closeChatDialog} onPointerDown={closeChatDialog}></div>
          <div className="w-full max-w-[800px] bg-[#1a1a1a]/95 backdrop-blur-2xl rounded-3xl border border-orange-500/20 shadow-[0_20px_50px_rgba(0,0,0,0.8)] flex flex-col p-6 md:p-8 overflow-hidden relative max-h-[90vh] overflow-y-auto">
            <button 
                onClick={closeChatDialog}
                onPointerDown={closeChatDialog}
                className="absolute top-4 right-4 md:top-6 md:right-6 w-8 h-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-red-500/20 text-white/50 hover:text-red-400 transition-all border border-transparent hover:border-red-500/30"
            >
                <span className="material-symbols-outlined font-bold text-lg">close</span>
            </button>
            
            {(() => {
              const reqMap: Record<string, string> = {
                 "prajurit": "kijaga",
                 "dalang": "prajurit",
                 "syahbandar": "dalang",
                 "arsitek": "syahbandar"
              };
              const prevId = reqMap[activeNpcId];
              if (prevId && !completedNpcs.includes(prevId)) {
                 const prevName = NPC_QUIZ[prevId as keyof typeof NPC_QUIZ]?.name || prevId;
                 return (
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center text-lg shadow-[inset_0_-2px_10px_rgba(0,0,0,0.3)]">🔒</div>
                        <div className="flex-1">
                          <h2 className="text-red-500 font-bold text-lg md:text-xl uppercase tracking-widest">{activeNpcName}</h2>
                          <div className="h-px w-full bg-gradient-to-r from-red-500/50 to-transparent mt-1"></div>
                        </div>
                      </div>
                      <p className="text-lg md:text-xl text-slate-200 leading-relaxed my-6 md:my-8 italic font-serif text-center px-4">
                        "Maaf pengembara, kamu harus menyelesaikan urusan dengan <b>{prevName}</b> terlebih dahulu sebelum berbicara denganku."
                      </p>
                      <button 
                        onClick={closeChatDialog}
                        onPointerDown={closeChatDialog}
                        className="w-full py-4 px-6 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold transition-all hover:scale-[1.01] active:scale-95 uppercase tracking-widest text-red-400/90 shadow-sm"
                      >
                        Kembali
                      </button>
                    </div>
                 );
              }

              if (
                completedNpcs.includes(
                  activeNpcId === "pengukir_jepara"
                    ? "jepara_quiz"
                    : activeNpcId === "syahbandar_tuban"
                      ? "tuban_quiz"
                      : activeNpcId
                )
              ) {
                return (
                  <div className="flex flex-col flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-lg shadow-[inset_0_-2px_10px_rgba(0,0,0,0.3)]">✔️</div>
                      <div className="flex-1">
                        <h2 className="text-orange-500 font-bold text-lg md:text-xl uppercase tracking-widest">{activeNpcName}</h2>
                        <div className="h-px w-full bg-gradient-to-r from-orange-500/50 to-transparent mt-1"></div>
                      </div>
                    </div>

                    {completedDialogView === "options" ? (
                      <div className="flex flex-col gap-3 my-4">
                          <div className="bg-[#1e2235] border border-[#564334] shadow-[inset_0_0_15px_rgba(0,0,0,0.5)] rounded-2xl p-4 md:p-5 mb-2 relative overflow-hidden">
                             <p className="text-sm md:text-base text-[#ddc1ae] leading-relaxed italic font-serif text-center relative z-10">
                               "{activeNpcId === 'kijaga' ? 'Selamat datang kembali, pengembara! Izin masukmu sudah tercatat.' : 
                                 activeNpcId === 'prajurit' ? 'Selamat datang kembali, pahlawan! Batumu sangat berguna untuk fondasi masjid.' :
                                 activeNpcId === 'arsitek' ? 'Selamat datang kembali! Masjid ini hampir tegak berdiri berkat bantuanmu.' :
                                 activeNpcId === 'syahbandar' ? 'Ah, pengembara! Emasmu sudah tersalurkan dengan baik.' :
                                 activeNpcId === 'dalang' ? 'Salam rahayu, pengembara. Saka Tatal dari Sunan Kalijaga berkat laku lampahmu.' :
                                 activeNpcId === 'kakek_rawa' ? 'Lahan basah ini semakin hijau berkat kepedulianmu, anak muda. Jaga terus alam ini.' :
                                 activeNpcId === 'pengukir_jepara' ? 'Dermaga Jepara kini tenang kembali. Ukir Kalinyamat menandai persaudaraan kita!' :
                                 activeNpcId === 'syahbandar_tuban' ? 'Bandar Tuban kembali ramai kapal rempah berkat keberanianmu!' :
                                 'Selamat datang kembali, pengembara! Bantuanmu sebelumnya sangat berarti bagi kami.'}"
                             </p>
                          </div>
                          
                          <button 
                            onClick={() => { playSound.click(); setCompletedDialogView("whats_new"); }}
                            className="w-full py-4 px-6 bg-white/5 hover:bg-white/10 hover:border-orange-500/50 border border-white/10 rounded-2xl text-left text-base font-bold transition-all hover:scale-[1.02] active:scale-95 text-slate-200"
                          >
                            <span className="text-orange-500 mr-2">🗣️</span> Apa kabar?
                          </button>
                          
                          <button 
                            onClick={() => { playSound.click(); setCompletedDialogView("progress"); }}
                            className="w-full py-4 px-6 bg-white/5 hover:bg-white/10 hover:border-emerald-500/50 border border-white/10 rounded-2xl text-left text-base font-bold transition-all hover:scale-[1.02] active:scale-95 text-slate-200"
                          >
                            <span className="text-emerald-500 mr-2">📈</span> Cek progres saya
                          </button>
                          
                          {NPC_QUIZ[activeNpcId as keyof typeof NPC_QUIZ]?.extraDialogue && (
                            <button 
                              onClick={() => { 
                                playSound.click();
                                const extra = NPC_QUIZ[activeNpcId as keyof typeof NPC_QUIZ]?.extraDialogue;
                                if (extra?.text === "TOGGLE_CORTISOL") {
                                    const isCortisolActive = completedNpcs.includes("tikar");
                                    const newCompleted = isCortisolActive 
                                        ? completedNpcs.filter(id => id !== "tikar") 
                                        : [...completedNpcs, "tikar"];
                                    setCompletedNpcs(newCompleted);
                                    syncStateToFirebase({ completedNpcs: newCompleted });
                                    closeChatDialog();
                                    if (!isCortisolActive) {
                                        setShowAchievement(true);
                                    }
                                } else {
                                    setCompletedDialogView("extra"); 
                                }
                              }}
                              className="w-full py-4 px-6 bg-white/5 hover:bg-white/10 hover:border-blue-500/50 border border-white/10 rounded-2xl text-left text-base font-bold transition-all hover:scale-[1.02] active:scale-95 text-slate-200"
                            >
                              <span className="text-blue-500 mr-2">ℹ️</span> 
                              {NPC_QUIZ[activeNpcId as keyof typeof NPC_QUIZ]?.extraDialogue?.text === "TOGGLE_CORTISOL" 
                                  ? (completedNpcs.includes("tikar") ? "Nonaktifkan Mode Low Cortisol" : "Aktifkan Mode Low Cortisol") 
                                  : NPC_QUIZ[activeNpcId as keyof typeof NPC_QUIZ]?.extraDialogue?.label}
                            </button>
                          )}
                      </div>
                    ) : completedDialogView === "progress" ? (
                      <div className="bg-[#1e2235] border-2 border-[#564334] shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] rounded-2xl p-4 md:p-6 mb-6 my-4 relative overflow-hidden">
                         <span className="material-symbols-outlined absolute top-2 left-2 text-[#564334] opacity-20 text-6xl pointer-events-none">format_quote</span>
                         <p className="text-lg md:text-xl text-[#ddc1ae] leading-relaxed italic font-serif text-center relative z-10">
                            {inventory.includes("Surya Majapahit")
                              ? `"Kamu sudah selesai! Selamat dan terimakasih telah berjuang membangun Masjid Agung Demak yang kokoh. Perjuanganmu tidak akan dilupakan!"`
                              : `"Progres pembangunan Masjid Agung Demak saat ini mencapai ${Math.round((inventory.filter(i => ["Batu Karang", "Kayu Jati", "Saka Tatal", "Dana Emas"].includes(i)).length / 4) * 100)}%. ${(inventory.filter(i => ["Batu Karang", "Kayu Jati", "Saka Tatal", "Dana Emas"].includes(i)).length >= 4) ? 'Semua bahan sudah lengkap! Bicaralah dengan Arsitek.' : 'Kumpulkan sisa bahan dari penduduk di sekitar sini.'}"`
                            }
                         </p>
                      </div>
                    ) : completedDialogView === "extra" ? (
                      <div className="bg-[#1e2235] border-2 border-[#564334] shadow-[inset_0_0_20px_rgba(0,0,0,0.5)] rounded-2xl p-4 md:p-6 mb-6 my-4 relative overflow-hidden">
                         <span className="material-symbols-outlined absolute top-2 left-2 text-[#564334] opacity-20 text-6xl pointer-events-none">format_quote</span>
                         <p className="text-lg md:text-xl text-[#ddc1ae] leading-relaxed italic font-serif text-center px-4 relative z-10">"{NPC_QUIZ[activeNpcId as keyof typeof NPC_QUIZ]?.extraDialogue?.text}"</p>
                      </div>
                    ) : (
                      <div className="bg-[#181a2a] border border-[#564334]/50 shadow-xl rounded-2xl p-0 mb-6 my-4 relative overflow-hidden flex flex-col sm:flex-row items-stretch">
                         {/* Left Column - Meta & Decorative */}
                         <div className="bg-[#1e2235] w-full sm:w-1/3 p-4 sm:p-6 flex flex-col justify-center items-center sm:items-start border-b sm:border-b-0 sm:border-r border-[#564334]/50 relative z-10 shrink-0">
                            <div className="w-12 h-12 bg-orange-900/30 rounded-full flex items-center justify-center mb-3 text-orange-400 border border-orange-500/20 shadow-[0_0_15px_rgba(234,88,12,0.2)]">
                               <span className="material-symbols-outlined">newspaper</span>
                            </div>
                            <h3 className="text-[#ffb77d] font-bold uppercase tracking-widest text-[10px] sm:text-xs mb-1.5 text-center sm:text-left drop-shadow-md">Kabar Terbaru</h3>
                            <div className="flex flex-row sm:flex-col items-center sm:items-start gap-4 sm:gap-1.5 text-[10px] lg:text-xs font-mono text-slate-400 w-full justify-center sm:justify-start">
                               <span className="flex items-center gap-1.5 line-clamp-1"><span className="material-symbols-outlined text-[13px]">person</span>{activeNpcName}</span>
                               <span className="flex items-center gap-1.5 whitespace-nowrap"><span className="material-symbols-outlined text-[13px]">calendar_today</span>Abad Ke-15 M</span>
                            </div>
                         </div>
                         
                         {/* Right Column - Content */}
                         <div className="w-full sm:w-2/3 p-5 sm:p-6 lg:p-8 relative flex items-center bg-gradient-to-br from-[#1A1C2C] to-[#181a2a]">
                            <span className="material-symbols-outlined absolute top-4 right-4 text-[#564334] opacity-20 text-5xl sm:text-7xl pointer-events-none transform rotate-180">format_quote</span>
                            <div className="relative z-10 w-full mt-2 sm:mt-0">
                               <p className="text-sm sm:text-base lg:text-lg text-[#e1e1f7] leading-relaxed font-serif italic text-center sm:text-left drop-shadow-sm">
                                  "{NPC_QUIZ[activeNpcId as keyof typeof NPC_QUIZ]?.completedText}"
                               </p>
                            </div>
                         </div>
                      </div>
                    )}
                    
                    <button 
                      onClick={completedDialogView === "options" ? closeChatDialog : () => { playSound.click(); setCompletedDialogView("options"); }}
                      className="mt-auto w-full py-4 px-6 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl font-bold transition-all hover:scale-[1.01] active:scale-95 uppercase tracking-widest text-orange-400/90 shadow-sm"
                    >
                      {completedDialogView === "options" ? "Tutup" : "Kembali"}
                    </button>
                  </div>
                );
              }

              return (
                <div className="relative flex-1 flex flex-col">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 md:mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center text-lg shadow-inner border border-slate-600 shrink-0">🗣️</div>
                      <div>
                        <h2 className="text-orange-500 font-bold text-lg md:text-xl uppercase tracking-widest">
                          {activeNpcName}
                        </h2>
                        <div className="h-px w-full bg-gradient-to-r from-orange-500/50 to-transparent mt-1"></div>
                      </div>
                    </div>
                    
                    {(NPC_QUIZ[activeNpcId as keyof typeof NPC_QUIZ]?.questions?.length || 0) > 0 && (
                      <div className="flex items-center gap-1.5 bg-black/40 px-3 py-2 rounded-xl border border-white/5 shrink-0 self-start sm:self-auto shadow-inner w-full sm:w-auto overflow-x-auto">
                         {Array.from({length: NPC_QUIZ[activeNpcId as keyof typeof NPC_QUIZ]?.questions?.length || 0}).map((_, i) => {
                            const isPast = i < currentQuestionIndex;
                            const isCurrent = i === currentQuestionIndex;
                            
                            return (
                              <div 
                                 key={i} 
                                 className={`w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 rounded flex items-center justify-center text-[10px] md:text-xs font-bold transition-all duration-300 shrink-0 ${
                                    isPast ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 
                                    isCurrent ? 'bg-orange-500/20 text-orange-400 border border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.4)] animate-pulse scale-110' : 
                                    'bg-white/5 text-slate-500 border border-white/10'
                                 }`}
                              >
                                 {isPast ? <span className="material-symbols-outlined text-[14px]">check</span> : i + 1}
                              </div>
                            )
                         })}
                      </div>
                    )}
                  </div>
                  
                  <div className="bg-black/30 rounded-2xl p-4 md:p-6 mb-5 border border-white/5 shadow-inner">
                     <p className="text-lg md:text-xl text-slate-100 leading-relaxed italic font-serif">"{NPC_QUIZ[activeNpcId as keyof typeof NPC_QUIZ]?.questions?.[currentQuestionIndex]?.q || NPC_QUIZ[activeNpcId as keyof typeof NPC_QUIZ]?.completedText}"</p>
                  </div>

                  {quizFeedback && (
                    <div className="mb-5 p-4 rounded-2xl bg-amber-950/60 border border-amber-400/50 text-amber-100 flex flex-col gap-3">
                      <div className="flex items-start gap-3">
                        <span className="material-symbols-outlined text-amber-300 shrink-0 mt-0.5">lightbulb</span>
                        <div>
                          <p className="text-[11px] uppercase tracking-widest font-bold text-amber-300 mb-1">
                            {quizFeedback.timedOut ? "Waktu Membaca Habis — Santai Saja" : "Petunjuk dari " + activeNpcName}
                          </p>
                          <p className="text-sm md:text-base italic font-serif leading-relaxed text-amber-50">
                            "{quizFeedback.reply}"
                          </p>
                        </div>
                      </div>
                      {quizFeedback.timedOut && (
                        <button
                          type="button"
                          onClick={handleRetryQuestion}
                          className="self-start px-4 py-2 bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/60 rounded-xl text-xs font-bold uppercase tracking-wider text-amber-200 transition-colors cursor-pointer"
                        >
                          Lanjut Mencoba
                        </button>
                      )}
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                    {NPC_QUIZ[activeNpcId as keyof typeof NPC_QUIZ]?.questions?.[currentQuestionIndex]?.choices?.map((choice, idx) => {
                        const isCorrect = idx === NPC_QUIZ[activeNpcId as keyof typeof NPC_QUIZ]?.questions[currentQuestionIndex].correctIdx;
                        const wasWrong = quizWrongChoices.includes(idx);
                        const letters = ["A", "B", "C"];
                        return (
                            <button 
                                key={idx}
                                type="button"
                                disabled={wasWrong}
                                onClick={() => handlePilihJawaban(idx, isCorrect)}
                                className={`py-3 px-5 border rounded-xl text-left text-base font-bold transition-all ${
                                  wasWrong
                                    ? "bg-red-950/35 border-red-500/35 text-slate-400 line-through cursor-not-allowed opacity-70"
                                    : "bg-white/5 hover:bg-white/20 hover:border-orange-500/50 border-white/10 hover:scale-[1.01] active:scale-95 text-slate-200 cursor-pointer"
                                }`}
                            >
                                <span className={`${wasWrong ? "text-red-400/70" : "text-orange-500"} mr-2`}>[{letters[idx]}]</span> {choice}
                            </button>
                        );
                    })}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* QUEST COMPLETE CELEBRATORY BANNER */}
      {recentReward && (
        <div className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center p-4">
            <div className="w-full max-w-sm md:max-w-md bg-gradient-to-br from-green-500/90 to-emerald-700/90 backdrop-blur-md rounded-2xl border-2 border-emerald-300/50 p-6 flex flex-col items-center text-center shadow-[0_0_50px_rgba(16,185,129,0.5)] animate-[popIn_0.5s_ease-out_forwards]">
               <div className="w-16 h-16 md:w-20 md:h-20 bg-white/20 rounded-full flex items-center justify-center text-4xl md:text-5xl mb-3 shadow-[inset_0_2px_10px_rgba(255,255,255,0.3)] animate-pulse">
                  {INVENTORY_DETAILS[recentReward.itemReward]?.icon || "⭐"}
               </div>
               <h3 className="text-white font-black text-xl md:text-2xl uppercase tracking-widest mb-1 drop-shadow-md">
                 {recentReward.npcName === "Area Memancing" ? "Tangkapan Berhasil!" : "Kuis Diselesaikan!"}
               </h3>
               <p className="text-emerald-100/90 text-sm md:text-base italic mb-3">
                 {recentReward.npcName === "Area Memancing" ? "Kau mendapatkan sesuatu dari sungai." : `${recentReward.npcName} terkesan dengan pengetahuanmu.`}
               </p>
               <div className="bg-black/30 w-full rounded-xl py-3 px-4 flex flex-col border border-black/20">
                 <span className="text-xs md:text-sm text-white/50 uppercase tracking-widest mb-0.5">Hadiah Baru</span>
                 <span className="text-white font-bold text-lg md:text-xl text-orange-200">
                   {recentReward.itemReward}
                 </span>
               </div>
            </div>
        </div>
      )}

      {/* D-PAD HUD */}
      {!showChat && !isWasted && (
      <>
        <div className={`absolute bottom-4 left-4 sm:bottom-6 sm:left-6 md:bottom-8 ${isSidebarOpen ? 'md:left-[280px]' : 'md:left-8'} transition-all duration-300 flex flex-col items-center z-20 pointer-events-auto`}>
          <div className="grid grid-cols-3 gap-1 opacity-70">
            <div />
            <button type="button" aria-label="Atas" onPointerDown={() => moveState.current.up = true} onPointerUp={() => moveState.current.up = false} onPointerLeave={() => moveState.current.up = false} 
                    className="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 bg-white/10 backdrop-blur-md rounded border border-white/20 flex items-center justify-center text-lg md:text-xl hover:bg-white/20 active:scale-95 transition-all outline-none">
              <span className="material-symbols-outlined select-none pointer-events-none text-lg md:text-2xl">arrow_upward</span>
            </button>
            <div />
            <button type="button" aria-label="Kiri" onPointerDown={() => moveState.current.left = true} onPointerUp={() => moveState.current.left = false} onPointerLeave={() => moveState.current.left = false} 
                    className="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 bg-white/10 backdrop-blur-md rounded border border-white/20 flex items-center justify-center text-lg md:text-xl hover:bg-white/20 active:scale-95 transition-all outline-none">
              <span className="material-symbols-outlined select-none pointer-events-none text-lg md:text-2xl">arrow_back</span>
            </button>
            <button type="button" aria-label="Bawah" onPointerDown={() => moveState.current.down = true} onPointerUp={() => moveState.current.down = false} onPointerLeave={() => moveState.current.down = false} 
                    className="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 bg-white/10 backdrop-blur-md rounded border border-white/20 flex items-center justify-center text-lg md:text-xl hover:bg-white/20 active:scale-95 transition-all outline-none">
              <span className="material-symbols-outlined select-none pointer-events-none text-lg md:text-2xl">arrow_downward</span>
            </button>
            <button type="button" aria-label="Kanan" onPointerDown={() => moveState.current.right = true} onPointerUp={() => moveState.current.right = false} onPointerLeave={() => moveState.current.right = false} 
                    className="w-10 h-10 sm:w-11 sm:h-11 md:w-12 md:h-12 bg-white/10 backdrop-blur-md rounded border border-white/20 flex items-center justify-center text-lg md:text-xl hover:bg-white/20 active:scale-95 transition-all outline-none">
              <span className="material-symbols-outlined select-none pointer-events-none text-lg md:text-2xl">arrow_forward</span>
            </button>
          </div>
        </div>
        
        {/* QUICK EMOTE BAR + CONSTRUCTION METER */}
        <div className="absolute bottom-3 sm:bottom-5 md:bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 md:gap-2 pointer-events-none">
          <EmoteBar disabled={emoteCooldownActive} onSendEmote={sendEmote} />
          <div className="w-[240px] md:w-[320px] hidden md:block">
            <div className="bg-[#323445] border-4 border-[#a48c7a] p-1.5 flex gap-1 shadow-lg">
              <div className={`flex-1 h-3 transition-colors ${(inventory.includes('Batu Karang') || inventory.includes('Surya Majapahit')) ? 'bg-[#37946E]' : 'bg-[#29366F]'}`}></div>
              <div className={`flex-1 h-3 transition-colors ${(inventory.includes('Kayu Jati') || inventory.includes('Surya Majapahit')) ? 'bg-[#37946E]' : 'bg-[#29366F]'}`}></div>
              <div className={`flex-1 h-3 transition-colors ${(inventory.includes('Saka Tatal') || inventory.includes('Surya Majapahit')) ? 'bg-[#37946E]' : 'bg-[#29366F]'}`}></div>
              <div className={`flex-1 h-3 transition-colors ${(inventory.includes('Dana Emas') || inventory.includes('Surya Majapahit')) ? 'bg-[#37946E]' : 'bg-[#29366F]'}`}></div>
            </div>
            <div className="flex justify-between mt-1 px-1">
              <span className="font-mono text-[10px] text-[#ddc1ae] uppercase tracking-widest font-bold">Fondasi</span>
              <span className="font-mono text-[10px] text-[#ddc1ae] uppercase tracking-widest font-bold">Masjid</span>
            </div>
          </div>
        </div>
      </>
      )}

      {/* MINI-GAMES OVERLAYS */}
      {showFishing && (
        <FishingGame
          isSidebarOpen={isSidebarOpen}
          showTutorialInitial={showFishingTutorial}
          onCatchComplete={handleFishingComplete}
          onClose={() => setShowFishing(false)}
        />
      )}

      {showMangrove && (
        <MangroveGame
          isSidebarOpen={isSidebarOpen}
          onComplete={handleMangroveComplete}
          onClose={() => setShowMangrove(false)}
        />
      )}

      {showSakaTatal && (
        <SakaTatalGame
          isSidebarOpen={isSidebarOpen}
          onComplete={handleSakaTatalComplete}
          onClose={() => setShowSakaTatal(false)}
        />
      )}

      {showHarbor && (
        <HarborModal
          isSidebarOpen={isSidebarOpen}
          currentRegion={appState === "jepara" || appState === "tuban" ? appState : "open_world"}
          hasSuryaMajapahit={hasSuryaMajapahit}
          completedNpcs={completedNpcs}
          inventory={inventory}
          onStartSail={handleStartSail}
          onQuickTravel={handleQuickTravel}
          onClose={() => setShowHarbor(false)}
        />
      )}

      {sailingDestination && (
        <PerahuSailingGame
          destination={sailingDestination}
          isSidebarOpen={isSidebarOpen}
          onArrive={handleSailArrive}
          onClose={() => setSailingDestination(null)}
        />
      )}

      {respawnBanner && (
        <div className="fixed inset-0 z-[95] bg-[#1A1C2C]/85 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 font-mono pointer-events-auto">
          <div className="text-4xl mb-3">⚓</div>
          <h2 className="text-xl font-bold text-[#ffb77d] uppercase tracking-wider mb-1">
            Beristirahat di Dermaga…
          </h2>
          <p className="text-xs text-[#ddc1ae]/85 max-w-sm">
            Tenagamu dipulihkan penuh ke 5/5 HP tanpa kehilangan barang atau progres.
          </p>
        </div>
      )}

      {showLaksamanaBanner && (
        <div className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 font-mono pointer-events-auto">
          <section className="w-full max-w-md bg-[#1A1C2C] border-4 border-sky-400 shadow-[8px_8px_0_0_rgba(0,0,0,0.75)] p-6 text-center space-y-4">
            <div className="text-5xl">🧭</div>
            <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-300">
              Gelar Baru Diraih
            </div>
            <h2 className="text-2xl font-black text-[#ffb77d] uppercase tracking-wider">
              Laksamana Pesisir
            </h2>
            <p className="text-xs text-[#e1e1f7]/90 leading-relaxed">
              Kamu telah mempersatukan Demak, Jepara, dan Tuban dengan membawa{" "}
              <strong>Surya Majapahit</strong>, <strong>Ukir Kalinyamat</strong>, dan{" "}
              <strong>Kompas Tuban</strong>!
            </p>
            <div className="flex flex-wrap gap-2 justify-center pt-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Aku baru meraih gelar Laksamana Pesisir di Bintoro.io! Berhasil menuntaskan Masjid Agung Demak serta ekspedisi Pelabuhan Jepara & Tuban.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 min-h-[44px] bg-[#37946E] hover:bg-[#2d7a5b] text-white font-bold text-xs uppercase border-2 border-emerald-300 inline-flex items-center gap-1.5"
              >
                Bagikan via WhatsApp
              </a>
              <button
                type="button"
                onClick={() => {
                  playSound.click();
                  setShowLaksamanaBanner(false);
                }}
                className="px-5 py-2.5 min-h-[44px] bg-[#272939] hover:bg-[#323445] text-[#e1e1f7] font-bold text-xs uppercase border-2 border-[#564334] cursor-pointer"
              >
                Lanjutkan
              </button>
            </div>
          </section>
        </div>
      )}

      {/* MAP OVERLAY */}
      {showMap && (
        <MapModal
          isSidebarOpen={isSidebarOpen}
          appState={appState}
          playerGridPos={playerGridPos}
          playerAvatar={playerAvatar || ""}
          completedNpcs={completedNpcs}
          currentQuestId={currentQuest.id}
          hasSuryaMajapahit={hasSuryaMajapahit}
          remotePlayers={mapPeers}
          onClose={() => setShowMap(false)}
        />
      )}

      {/* AVATAR CONFIRM OVERLAY */}
      {showAvatarConfirm && (
        <AvatarConfirmModal
          playerName={playerName}
          playerAvatar={playerAvatar || ""}
          onCancel={() => setShowAvatarConfirm(false)}
          onConfirm={() => {
            setShowAvatarConfirm(false);
            changeAppState("setup");
          }}
        />
      )}

      {/* TUTORIAL OVERLAY */}
      {showTutorial && (
        <TutorialModal
          step={tutorialStep}
          onPrev={() => setTutorialStep((prev) => Math.max(0, prev - 1))}
          onNext={() => setTutorialStep((prev) => prev + 1)}
          onFinish={() => {
            setShowTutorial(false);
            syncStateToFirebase({ hasSeenTutorial: true });
          }}
        />
      )}

      {/* FULL INVENTORY OVERLAY */}
      {showFullInventory && (
        <FullInventoryModal
          isSidebarOpen={isSidebarOpen}
          inventory={inventory}
          onEquipItem={equipItemToQuickSlot}
          onClose={() => setShowFullInventory(false)}
        />
      )}

      {/* QUEST LOG OVERLAY */}
      {showQuestLog && (
        <QuestLogModal
          isSidebarOpen={isSidebarOpen}
          quests={QUESTS}
          onClose={() => setShowQuestLog(false)}
        />
      )}

      {/* PUSTAKA SEJARAH (LORE) OVERLAY */}
      {showLore && (
        <LoreModal
          isSidebarOpen={isSidebarOpen}
          completedNpcs={completedNpcs}
          onClose={() => setShowLore(false)}
        />
      )}

      {/* PAUSE MENU OVERLAY */}
      {isPaused && (
        <PauseModal
          isSidebarOpen={isSidebarOpen}
          showSettings={showSettings}
          isFullscreen={isFullscreen}
          lowGraphics={lowGraphics}
          volume={volume}
          bgmEnabled={bgmEnabled}
          sfxEnabled={sfxEnabled}
          playTimeSeconds={playTimeSeconds}
          completedQuestsCount={QUESTS.filter((q) => q.completed).length}
          totalQuestsCount={QUESTS.length}
          onClose={() => setIsPaused(false)}
          onToggleSettings={() => setShowSettings((prev) => !prev)}
          onToggleFullscreen={toggleFullscreen}
          onToggleLowGraphics={() => setLowGraphics((prev) => !prev)}
          onChangeVolume={setVolume}
          onToggleBgm={() => setBgmEnabled((prev) => !prev)}
          onToggleSfx={() => setSfxEnabled((prev) => !prev)}
          onOpenQuestLog={() => { setIsPaused(false); setShowQuestLog(true); }}
          onOpenMap={() => { setIsPaused(false); setShowMap(true); }}
          onOpenLeaderboard={() => { setIsPaused(false); setShowLeaderboard(true); }}
          onOpenLore={() => { setIsPaused(false); setShowLore(true); }}
          onResetToGate={() => {
            setIsPaused(false);
            setInventory([]);
            setCompletedNpcs([]);
            changeAppState("game");
            syncStateToFirebase({ appState: "game", inventory: [], completedNpcs: [] });
          }}
        />
      )}

      {/* ACHIEVEMENT OVERLAY */}
      {showAchievement && (
        <div className="absolute inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm pointer-events-auto font-sans" onClick={() => { playSound.click(); setShowAchievement(false); }}>
          <div className="w-[90%] max-w-[600px] p-6 bg-[#1A1C2C]/95 backdrop-blur-xl rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] flex flex-row items-center gap-6 border border-[#ddc1ae]/20 text-left relative overflow-hidden animate-[scaleIn_0.3s_ease-out_forwards]" onClick={e => e.stopPropagation()}>
            <div className="relative shrink-0 hidden sm:block">
              <div className="absolute inset-0 bg-[#37946E]/30 blur-2xl rounded-full"></div>
              <img alt="Glowing Green Medal" className="relative w-24 h-24 md:w-32 md:h-32 drop-shadow-[0_0_15px_rgba(55,148,110,0.8)] rounded-full" src="/assets/medal-lowcortisol.jpg"/>
            </div>
            <div className="flex-1 flex flex-col justify-center">
              <div className="mb-2">
                <div className="flex items-center gap-2 mb-2">
                    <img alt="Glowing Green Medal" className="w-8 h-8 rounded-full sm:hidden" src="/assets/medal-lowcortisol.jpg"/>
                    <span className="inline-block px-3 py-1 bg-[#37946E]/10 text-[#37946E] text-[10px] font-bold tracking-[0.2em] rounded-full uppercase">
                      Achievement Unlocked
                    </span>
                </div>
                <h1 className="text-white font-extrabold text-xl md:text-2xl leading-tight tracking-tight mb-2">
                  LOW CORTISOL LIFESTYLE
                </h1>
                <p className="text-slate-400 text-xs md:text-sm leading-relaxed">
                  Kamu memilih jalan damai. Hormon stresmu menurun drastis di pinggir sungai Bintoro.
                </p>
              </div>
              <div className="mt-4">
                <button onClick={() => { playSound.click(); setShowAchievement(false); }} className="w-full sm:w-auto bg-[#37946E] hover:bg-emerald-600 text-white font-bold py-2.5 px-6 rounded-xl transition-all duration-300 transform active:scale-95 shadow-[0_8px_20px_-6px_rgba(55,148,110,0.6)] flex items-center justify-center gap-2 cursor-pointer">
                  Lanjut Santai
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showLegal && <LegalModal onClose={() => setShowLegal(false)} />}
      {showLeaderboard && <LeaderboardModal onClose={() => setShowLeaderboard(false)} currentUserId={currentUser?.uid} />}

      {/* VIGNETTE OVERLAY */}
      <div className="absolute inset-0 pointer-events-none shadow-[inset_0_0_150px_rgba(0,0,0,0.7)] z-10"></div>
    </main>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppInner />
    </ErrorBoundary>
  );
}

