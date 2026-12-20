import { useCallback, useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { ALLOWED_EMOTE_IDS, AppScreenState } from "../data/gameData";
import { sanitizeAvatarUrl, sanitizePlayerName } from "../lib/safeUrl";

export type ConnectionStatus = "connecting" | "online" | "offline";

export type RemotePlayer = {
  id: string;
  name: string;
  avatar?: string;
  x: number;
  y: number;
  appState: AppScreenState;
  inventory?: string[];
  completedNpcs?: string[];
  selectedEquipment?: string | null;
};

export type ActiveEmote = {
  emoteId: string;
  expiresAt: number;
};

interface UseMultiplayerOptions {
  enabled: boolean;
  playerName: string;
  playerAvatar: string;
  appState: AppScreenState;
  inventory: string[];
  completedNpcs: string[];
  selectedEquipment: string | null;
  onRemoteSpriteNeeded?: (playerId: string, avatar: string) => void;
  onRemoteLeft?: (playerId: string) => void;
}

const EMOTE_DURATION_MS = 3500;
const EMOTE_COOLDOWN_MS = 1600;
const MOVE_THROTTLE_MS = 60;
const PING_INTERVAL_MS = 5000;

export function useMultiplayer({
  enabled,
  playerName,
  playerAvatar,
  appState,
  inventory,
  completedNpcs,
  selectedEquipment,
  onRemoteSpriteNeeded,
  onRemoteLeft,
}: UseMultiplayerOptions) {
  const socketRef = useRef<Socket | null>(null);
  const remotePlayersRef = useRef<Record<string, RemotePlayer>>({});
  const activeEmotesRef = useRef<Record<string, ActiveEmote>>({});
  const lastMoveEmitRef = useRef<number>(0);
  const lastEmoteAtRef = useRef<number>(0);

  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>("connecting");
  const [pingMs, setPingMs] = useState<number | null>(null);
  const [onlineCount, setOnlineCount] = useState<number>(1);
  const [emoteCooldownActive, setEmoteCooldownActive] = useState(false);

  const latestRef = useRef({
    playerName,
    playerAvatar,
    appState,
    inventory,
    completedNpcs,
    selectedEquipment,
    onRemoteSpriteNeeded,
    onRemoteLeft,
  });

  useEffect(() => {
    latestRef.current = {
      playerName,
      playerAvatar,
      appState,
      inventory,
      completedNpcs,
      selectedEquipment,
      onRemoteSpriteNeeded,
      onRemoteLeft,
    };
  }, [
    playerName,
    playerAvatar,
    appState,
    inventory,
    completedNpcs,
    selectedEquipment,
    onRemoteSpriteNeeded,
    onRemoteLeft,
  ]);

  useEffect(() => {
    if (!enabled || !playerAvatar) return;
    if (socketRef.current) return;

    const configuredSocketUrl = (import.meta.env.VITE_SOCKET_URL as string | undefined)?.trim() || "";
    const hostname = typeof window !== "undefined" ? window.location.hostname : "";
    const isLocalhost =
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname === "[::1]";

    // On production (non-localhost) without an explicit VITE_SOCKET_URL, run cleanly in single-player mode
    // instead of spamming 404 requests to window.location.origin/socket.io/.
    if (!configuredSocketUrl && !isLocalhost) {
      setConnectionStatus("offline");
      setPingMs(null);
      setOnlineCount(1);
      return;
    }

    setConnectionStatus("connecting");
    const socketOptions = {
      reconnectionAttempts: 12,
      reconnectionDelay: 1500,
      reconnectionDelayMax: 15000,
    };
    const socket = configuredSocketUrl
      ? io(configuredSocketUrl, socketOptions)
      : io(socketOptions);
    socketRef.current = socket;

    const measurePing = () => {
      if (!socket.connected) return;
      const sentAt = Date.now();
      socket.timeout(4000).emit("ping:check", sentAt, (err: Error | null) => {
        if (!err && socket.connected) {
          const rtt = Math.max(1, Date.now() - sentAt);
          setPingMs(rtt);
        }
      });
    };

    const emitJoin = () => {
      const latest = latestRef.current;
      socket.emit("join", {
        name: latest.playerName,
        avatar: latest.playerAvatar,
        appState: latest.appState,
        inventory: latest.inventory,
        completedNpcs: latest.completedNpcs,
        selectedEquipment: latest.selectedEquipment,
        x: 0,
        y: 0,
      });
    };

    socket.on("connect", () => {
      setConnectionStatus("online");
      setOnlineCount(1 + Object.keys(remotePlayersRef.current).length);
      emitJoin();
      measurePing();
    });

    socket.on("disconnect", () => {
      setConnectionStatus("offline");
      setPingMs(null);
      setOnlineCount(1);
    });

    socket.on("connect_error", () => {
      setConnectionStatus("offline");
      setPingMs(null);
      setOnlineCount(1);
    });

    socket.on("currentPlayers", (players: RemotePlayer[]) => {
      const prevIds = new Set(Object.keys(remotePlayersRef.current));
      const nextMap: Record<string, RemotePlayer> = {};
      players.forEach((p) => {
        if (p && p.id && p.id !== socket.id) {
          const safeAvatar = sanitizeAvatarUrl(p.avatar);
          const safePlayer: RemotePlayer = {
            ...p,
            name: sanitizePlayerName(p.name, "Pemain Lain"),
            avatar: safeAvatar,
          };
          nextMap[p.id] = safePlayer;
          prevIds.delete(p.id);
          if (safeAvatar) {
            latestRef.current.onRemoteSpriteNeeded?.(p.id, safeAvatar);
          }
        }
      });
      // Remove sprites & emotes for players left behind in previous room
      prevIds.forEach((staleId) => {
        delete activeEmotesRef.current[staleId];
        latestRef.current.onRemoteLeft?.(staleId);
      });
      remotePlayersRef.current = nextMap;
      setOnlineCount(1 + Object.keys(nextMap).length);
    });

    socket.on("playerJoined", (p: RemotePlayer) => {
      if (!p || !p.id || p.id === socket.id) return;
      const safeAvatar = sanitizeAvatarUrl(p.avatar);
      remotePlayersRef.current[p.id] = {
        ...p,
        name: sanitizePlayerName(p.name, "Pemain Lain"),
        avatar: safeAvatar,
      };
      setOnlineCount(1 + Object.keys(remotePlayersRef.current).length);
      if (safeAvatar) {
        latestRef.current.onRemoteSpriteNeeded?.(p.id, safeAvatar);
      }
    });

    socket.on("playerUpdated", (data: Partial<RemotePlayer> & { id: string }) => {
      const existing = remotePlayersRef.current[data.id];
      if (!existing) return;
      if (data.inventory !== undefined) existing.inventory = data.inventory;
      if (data.completedNpcs !== undefined) existing.completedNpcs = data.completedNpcs;
      if (data.appState !== undefined) existing.appState = data.appState;
      if (data.selectedEquipment !== undefined) existing.selectedEquipment = data.selectedEquipment;
    });

    socket.on("playerMoved", (data: { id: string; x: number; y: number }) => {
      const existing = remotePlayersRef.current[data.id];
      if (existing) {
        existing.x = data.x;
        existing.y = data.y;
      }
    });

    socket.on("emote:show", (data: { id: string; emoteId: string }) => {
      if (!data || !data.id || !ALLOWED_EMOTE_IDS.includes(data.emoteId)) return;
      if (!remotePlayersRef.current[data.id]) return;
      activeEmotesRef.current[data.id] = {
        emoteId: data.emoteId,
        expiresAt: Date.now() + EMOTE_DURATION_MS,
      };
    });

    socket.on("playerLeft", (id: string) => {
      delete remotePlayersRef.current[id];
      delete activeEmotesRef.current[id];
      setOnlineCount(1 + Object.keys(remotePlayersRef.current).length);
      latestRef.current.onRemoteLeft?.(id);
    });

    const pingTimer = setInterval(measurePing, PING_INTERVAL_MS);

    return () => {
      clearInterval(pingTimer);
      socket.disconnect();
      socketRef.current = null;
      remotePlayersRef.current = {};
      activeEmotesRef.current = {};
      setOnlineCount(1);
    };
  }, [enabled, playerAvatar]);

  // Sync gameplay state updates whenever relevant slices change
  useEffect(() => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit("updateState", {
        inventory,
        completedNpcs,
        selectedEquipment,
        appState,
      });
    }
  }, [inventory, completedNpcs, selectedEquipment, appState]);

  const emitMove = useCallback((x: number, y: number, force = false) => {
    const socket = socketRef.current;
    if (!socket || !socket.connected) return;
    const now = Date.now();
    if (!force && now - lastMoveEmitRef.current < MOVE_THROTTLE_MS) return;
    lastMoveEmitRef.current = now;
    socket.emit("move", { x, y });
  }, []);

  const sendEmote = useCallback((emoteId: string) => {
    if (!ALLOWED_EMOTE_IDS.includes(emoteId)) return false;
    const now = Date.now();
    if (now - lastEmoteAtRef.current < EMOTE_COOLDOWN_MS) return false;
    lastEmoteAtRef.current = now;

    // Optimistic local bubble
    activeEmotesRef.current["local"] = {
      emoteId,
      expiresAt: now + EMOTE_DURATION_MS,
    };

    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit("emote:send", { emoteId });
    }

    setEmoteCooldownActive(true);
    setTimeout(() => setEmoteCooldownActive(false), EMOTE_COOLDOWN_MS);
    return true;
  }, []);

  return {
    socketRef,
    remotePlayersRef,
    activeEmotesRef,
    connectionStatus,
    pingMs,
    onlineCount,
    emoteCooldownActive,
    emitMove,
    sendEmote,
  };
}
