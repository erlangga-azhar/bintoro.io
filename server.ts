import express from "express";
import path from "path";
import http from "http";
import { Server } from "socket.io";
import helmet from "helmet";
import {
  MAX_REMOTE_AVATAR_LEN,
  sanitizeAvatarUrl,
  sanitizePlayerName,
} from "./src/lib/safeUrl";

const IS_PROD = process.env.NODE_ENV === "production";

const parseAllowedOrigins = (): Set<string> => {
  const raw = process.env.ALLOWED_ORIGINS || "";
  const set = new Set<string>();
  for (const entry of raw.split(",")) {
    const trimmed = entry.trim().replace(/\/+$/, "");
    if (trimmed) set.add(trimmed);
  }
  return set;
};

const isOriginAllowed = (
  origin: string | undefined,
  hostHeader: string | undefined,
  allowedOrigins: Set<string>
): boolean => {
  // Same-origin non-CORS or server-side probes without Origin header
  if (!origin) return true;
  const normalized = origin.trim().replace(/\/+$/, "");
  if (allowedOrigins.size > 0 && allowedOrigins.has(normalized)) {
    return true;
  }
  if (!hostHeader) return false;
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    // Allow strict same-host match (works behind proxies via x-forwarded-host)
    return parsed.host.toLowerCase() === hostHeader.toLowerCase();
  } catch {
    return false;
  }
};

async function startServer() {
  const app = express();
  const allowedOrigins = parseAllowedOrigins();

  app.disable("x-powered-by");

  // Security headers with CSP in report-only mode first so Firebase Auth popups / Kaboom are not disrupted
  app.use(
    helmet({
      contentSecurityPolicy: {
        reportOnly: true,
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://apis.google.com", "https://www.gstatic.com"],
          styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
          fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
          imgSrc: ["'self'", "data:", "blob:", "https:"],
          connectSrc: [
            "'self'",
            "ws:",
            "wss:",
            "https://*.googleapis.com",
            "https://*.firebaseio.com",
            "https://*.firebaseapp.com",
            "https://*.gstatic.com",
            "https://identitytoolkit.googleapis.com",
            "https://securetoken.googleapis.com",
          ],
          frameSrc: [
            "'self'",
            "https://*.firebaseapp.com",
            "https://accounts.google.com",
          ],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
        },
      },
      crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" },
      crossOriginEmbedderPolicy: false,
      frameguard: process.env.STRICT_FRAME_OPTIONS === "true" ? { action: "sameorigin" } : false,
    })
  );

  const PORT = Number(process.env.PORT) || 3000;
  const server = http.createServer(app);
  const io = new Server(server, {
    maxHttpBufferSize: 160 * 1024, // 160 KB cap for join avatar + state JSON
    allowRequest: (req, callback) => {
      const origin = req.headers.origin;
      const forwardedHost = Array.isArray(req.headers["x-forwarded-host"])
        ? req.headers["x-forwarded-host"][0]
        : req.headers["x-forwarded-host"];
      const host = (forwardedHost || req.headers.host || "").split(",")[0].trim();
      const ok = isOriginAllowed(origin, host, allowedOrigins);
      callback(ok ? null : "Origin not allowed", ok);
    },
  });

  // Track players, per-IP counts, and per-socket rate limits
  interface PlayerRecord {
    id: string;
    name: string;
    avatar: string;
    x: number;
    y: number;
    appState: string;
    inventory: string[];
    completedNpcs: string[];
    selectedEquipment: string | null;
  }

  const players = new Map<string, PlayerRecord>();
  const ipConnectionCounts = new Map<string, number>();
  const emoteCooldowns = new Map<string, number>();
  const joinCooldowns = new Map<string, number>();
  const moveCooldowns = new Map<string, number>();
  const stateCooldowns = new Map<string, number>();
  const sceneSwitchCooldowns = new Map<string, number>();
  const pingCooldowns = new Map<string, number>();

  const ALLOWED_EMOTES = new Set(["wave", "salam", "smile", "fish", "mosque"]);
  const ALLOWED_SCENES = new Set(["game", "open_world", "victory", "jepara", "tuban"]);

  const MAX_TOTAL_CONNECTIONS = 300;
  const MAX_CONNECTIONS_PER_IP = 12;
  const EMOTE_COOLDOWN_MS = 1500;
  const JOIN_COOLDOWN_MS = 5000;
  const MOVE_COOLDOWN_MS = 40;
  const STATE_COOLDOWN_MS = 250;
  const SCENE_SWITCH_COOLDOWN_MS = 250;
  const PING_COOLDOWN_MS = 1500;
  const MAX_COORD = 4000;

  const sanitizeStringList = (val: unknown): string[] => {
    if (!Array.isArray(val)) return [];
    return val
      .filter((item): item is string => typeof item === "string" && item.length > 0 && item.length <= 40)
      .slice(0, 20);
  };

  const clampCoord = (val: unknown): number => {
    if (typeof val !== "number" || !Number.isFinite(val)) return 0;
    return Math.max(-500, Math.min(MAX_COORD, Math.round(val)));
  };

  const getRoomPlayers = (scene: string): PlayerRecord[] => {
    const list: PlayerRecord[] = [];
    for (const p of players.values()) {
      if (p.appState === scene) list.push(p);
    }
    return list;
  };

  io.use((socket, next) => {
    if (io.engine.clientsCount >= MAX_TOTAL_CONNECTIONS) {
      return next(new Error("Server penuh, silakan coba beberapa saat lagi."));
    }
    const clientIp = socket.handshake.address || "unknown";
    const current = ipConnectionCounts.get(clientIp) || 0;
    if (current >= MAX_CONNECTIONS_PER_IP) {
      return next(new Error("Terlalu banyak koneksi dari alamat ini."));
    }
    return next();
  });

  io.on("connection", (socket) => {
    const clientIp = socket.handshake.address || "unknown";
    ipConnectionCounts.set(clientIp, (ipConnectionCounts.get(clientIp) || 0) + 1);

    if (!IS_PROD) {
      console.log("Player connected:", socket.id);
    }

    socket.on("ping:check", (_clientTs: number, ack?: (serverTs: number) => void) => {
      const now = Date.now();
      const lastPing = pingCooldowns.get(socket.id) || 0;
      if (now - lastPing < PING_COOLDOWN_MS) return;
      pingCooldowns.set(socket.id, now);
      if (typeof ack === "function") {
        ack(now);
      }
    });

    socket.on("join", (data) => {
      if (!data || typeof data !== "object") return;
      const now = Date.now();
      const lastJoin = joinCooldowns.get(socket.id) || 0;
      if (now - lastJoin < JOIN_COOLDOWN_MS) return;
      joinCooldowns.set(socket.id, now);

      const safeName = sanitizePlayerName(data.name);
      const safeAvatar = sanitizeAvatarUrl(data.avatar, MAX_REMOTE_AVATAR_LEN);
      const safeScene =
        typeof data.appState === "string" && ALLOWED_SCENES.has(data.appState)
          ? data.appState
          : "game";

      const prev = players.get(socket.id);
      if (prev && prev.appState !== safeScene) {
        socket.leave(prev.appState);
        socket.to(prev.appState).emit("playerLeft", socket.id);
      }

      const playerRecord: PlayerRecord = {
        id: socket.id,
        name: safeName,
        avatar: safeAvatar,
        x: clampCoord(data.x),
        y: clampCoord(data.y),
        appState: safeScene,
        inventory: sanitizeStringList(data.inventory),
        completedNpcs: sanitizeStringList(data.completedNpcs),
        selectedEquipment:
          typeof data.selectedEquipment === "string" && data.selectedEquipment.length <= 40
            ? data.selectedEquipment
            : null,
      };
      players.set(socket.id, playerRecord);
      socket.join(safeScene);

      // Sync only players in the same scene room
      socket.emit("currentPlayers", getRoomPlayers(safeScene));
      socket.to(safeScene).emit("playerJoined", playerRecord);
    });

    socket.on("move", (pos) => {
      if (!pos || typeof pos !== "object") return;
      const now = Date.now();
      const lastMove = moveCooldowns.get(socket.id) || 0;
      if (now - lastMove < MOVE_COOLDOWN_MS) return;
      moveCooldowns.set(socket.id, now);

      const p = players.get(socket.id);
      if (!p) return;
      p.x = clampCoord(pos.x);
      p.y = clampCoord(pos.y);
      socket.to(p.appState).emit("playerMoved", { id: socket.id, x: p.x, y: p.y });
    });

    socket.on("updateState", (data) => {
      if (!data || typeof data !== "object") return;
      const p = players.get(socket.id);
      if (!p) return;

      const now = Date.now();
      const requestedScene =
        typeof data.appState === "string" && ALLOWED_SCENES.has(data.appState)
          ? data.appState
          : p.appState;
      const isSceneSwitch = requestedScene !== p.appState;

      if (isSceneSwitch) {
        const lastSwitch = sceneSwitchCooldowns.get(socket.id) || 0;
        if (now - lastSwitch < SCENE_SWITCH_COOLDOWN_MS) return;
        sceneSwitchCooldowns.set(socket.id, now);
      } else {
        const lastState = stateCooldowns.get(socket.id) || 0;
        if (now - lastState < STATE_COOLDOWN_MS) return;
        stateCooldowns.set(socket.id, now);
      }

      if (data.inventory !== undefined) p.inventory = sanitizeStringList(data.inventory);
      if (data.completedNpcs !== undefined) p.completedNpcs = sanitizeStringList(data.completedNpcs);
      if (data.selectedEquipment !== undefined) {
        p.selectedEquipment =
          typeof data.selectedEquipment === "string" && data.selectedEquipment.length <= 40
            ? data.selectedEquipment
            : null;
      }

      if (isSceneSwitch) {
        const oldScene = p.appState;
        socket.leave(oldScene);
        socket.to(oldScene).emit("playerLeft", socket.id);

        p.appState = requestedScene;
        socket.join(requestedScene);

        // Send room roster to switching player and announce player to the new room
        socket.emit("currentPlayers", getRoomPlayers(requestedScene));
        socket.to(requestedScene).emit("playerJoined", p);
      } else {
        socket.to(p.appState).emit("playerUpdated", {
          id: socket.id,
          inventory: p.inventory,
          completedNpcs: p.completedNpcs,
          appState: p.appState,
          selectedEquipment: p.selectedEquipment,
        });
      }
    });

    socket.on("emote:send", (data) => {
      if (!data || typeof data !== "object") return;
      const p = players.get(socket.id);
      if (!p) return;

      const emoteId = typeof data.emoteId === "string" ? data.emoteId : "";
      if (!ALLOWED_EMOTES.has(emoteId)) return;

      const now = Date.now();
      const lastSent = emoteCooldowns.get(socket.id) || 0;
      if (now - lastSent < EMOTE_COOLDOWN_MS) return;

      emoteCooldowns.set(socket.id, now);
      socket.to(p.appState).emit("emote:show", {
        id: socket.id,
        emoteId,
        at: now,
      });
    });

    socket.on("disconnect", () => {
      if (!IS_PROD) {
        console.log("Player left:", socket.id);
      }
      const p = players.get(socket.id);
      if (p) {
        socket.to(p.appState).emit("playerLeft", socket.id);
      }
      players.delete(socket.id);
      emoteCooldowns.delete(socket.id);
      joinCooldowns.delete(socket.id);
      moveCooldowns.delete(socket.id);
      stateCooldowns.delete(socket.id);
      sceneSwitchCooldowns.delete(socket.id);
      pingCooldowns.delete(socket.id);

      const remaining = (ipConnectionCounts.get(clientIp) || 1) - 1;
      if (remaining <= 0) {
        ipConnectionCounts.delete(clientIp);
      } else {
        ipConnectionCounts.set(clientIp, remaining);
      }
    });
  });

  // API routes FIRST
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  // Vite middleware for development (dynamic import so production builds never require devDependencies)
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Generic Express error handler (avoid leaking stack traces)
  app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    if (!IS_PROD) {
      console.error("Express error:", err);
    }
    res.status(500).json({ error: "Internal server error" });
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
