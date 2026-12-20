import React from "react";
import { EMOTES } from "../data/gameData";
import { playSound } from "../lib/audio";

interface EmoteBarProps {
  disabled: boolean;
  onSendEmote: (emoteId: string) => void;
}

export default function EmoteBar({ disabled, onSendEmote }: EmoteBarProps) {
  return (
    <div
      className="flex items-center gap-1.5 bg-[#181a2a]/85 backdrop-blur-md border-2 border-[#564334] p-1.5 shadow-[4px_4px_0_0_rgba(0,0,0,0.45)] pointer-events-auto"
      role="toolbar"
      aria-label="Sapaan Cepat"
    >
      {EMOTES.map((emote) => (
        <button
          key={emote.id}
          type="button"
          disabled={disabled}
          title={`${emote.label} [${emote.key}]`}
          aria-label={`Kirim emote ${emote.label}`}
          onClick={() => {
            playSound.click();
            onSendEmote(emote.id);
          }}
          className={`relative w-11 h-11 flex items-center justify-center border border-[#564334]/80 bg-[#272939] text-xl transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff8c00] ${
            disabled
              ? "opacity-45 cursor-not-allowed"
              : "hover:bg-[#323445] hover:border-[#ffb77d] hover:-translate-y-0.5 active:translate-y-0 active:scale-95 cursor-pointer"
          }`}
        >
          <span aria-hidden="true">{emote.emoji}</span>
          <span className="hidden sm:block absolute bottom-0.5 right-1 text-[9px] font-mono tabular-nums text-[#ddc1ae]/70 leading-none">
            {emote.key}
          </span>
        </button>
      ))}
    </div>
  );
}
