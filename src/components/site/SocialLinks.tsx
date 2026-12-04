import { Instagram, Send } from "lucide-react";

export const INSTAGRAM_URL = "https://www.instagram.com/synthesialabs";
export const INSTAGRAM_HANDLE = "@synthesialabs";
export const TELEGRAM_URL = "https://t.me/synthesialabs";
export const TELEGRAM_HANDLE = "@synthesialabs";

export function SocialButtons() {
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Follow us on Instagram"
        className="flex items-center gap-2 rounded-full bg-primary px-4 py-3 font-display text-sm font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-105"
      >
        <Instagram className="size-5" />
        <span className="hidden sm:inline">Instagram</span>
      </a>
      <a
        href={TELEGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Message us on Telegram"
        className="flex items-center gap-2 rounded-full bg-telegram px-4 py-3 font-display text-sm font-semibold text-telegram-foreground shadow-lg transition-transform hover:scale-105"
      >
        <Send className="size-5" />
        <span className="hidden sm:inline">Telegram</span>
      </a>
    </div>
  );
}
