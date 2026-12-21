import { effectsConfig } from "../../../config";
import { type BannerArt, bannerFrame } from "./frame";

const glitchRetryMs = 60;

/**
 * Types and erases the banner words from `data-banner` in turn. While a word is being typed or erased the hero
 * carries `data-banner-typing="busy"`, which keeps the glitch away; frames wait for a running glitch burst to end,
 * because the burst restores `data-ascii-text` when it finishes.
 */
export function initHomeBannerTyping(): void {
  const config = effectsConfig.homeBannerTyping;

  if (!config.enable || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }

  const hero = document.querySelector<HTMLElement>(".ascii-hero");
  const base = document.getElementById("home-ascii");
  const art = parseArt(base?.dataset.banner);

  if (!(hero instanceof HTMLElement) || !(base instanceof HTMLElement) || !art || art.words.length < 2) {
    return;
  }

  let wordIndex = 0;
  let typed = art.words[0].cuts.length;
  let cursorOn = true;

  const show = () => {
    const frame = bannerFrame(art, art.words[wordIndex], typed, cursorOn);
    base.textContent = frame;
    base.dataset.asciiText = frame;
  };

  const after = (delayMs: number, action: () => void) => {
    window.setTimeout(() => {
      if (hero.classList.contains("is-glitching")) {
        after(glitchRetryMs, action);
        return;
      }
      action();
    }, delayMs);
  };

  const hold = (remainingMs: number, next: () => void) => {
    if (typed > 0) {
      delete hero.dataset.bannerTyping;
    }

    if (remainingMs <= 0) {
      hero.dataset.bannerTyping = "busy";
      cursorOn = true;
      next();
      return;
    }

    const blinkMs = Math.min(config.cursorBlinkMs, remainingMs);
    after(blinkMs, () => {
      cursorOn = !cursorOn;
      show();
      hold(remainingMs - blinkMs, next);
    });
  };

  const erase = () => {
    after(config.eraseMs, () => {
      typed -= 1;
      show();
      if (typed > 0) {
        erase();
      } else {
        hold(config.emptyMs, typeNextWord);
      }
    });
  };

  const type = () => {
    after(randomBetween(config.typeMinMs, config.typeMaxMs), () => {
      typed += 1;
      show();
      if (typed < art.words[wordIndex].cuts.length) {
        type();
      } else {
        hold(config.holdMs, erase);
      }
    });
  };

  const typeNextWord = () => {
    wordIndex = (wordIndex + 1) % art.words.length;
    type();
  };

  show();
  hold(config.holdMs, erase);
}

function parseArt(json: string | undefined): BannerArt | undefined {
  if (!json) {
    return undefined;
  }

  try {
    return JSON.parse(json) as BannerArt;
  } catch {
    return undefined;
  }
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}
