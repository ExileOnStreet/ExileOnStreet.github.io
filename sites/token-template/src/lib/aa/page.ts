import { maxTextLength, renderAa } from "./generator";
import { aaStyles, defaultStyleId, findStyle } from "./styles";

const maxLogLines = 60;
const maxArtFontPx = 30;
const help = [
  "type text to draw it in the hero; Enter keeps it",
  "/styles          list the styles",
  "/style <name>    switch style (or click a tag)",
  "/random          pick another style",
  "/copy            copy the art",
  "/save            download the art as .txt",
  "/clear           clear the screen and show the portrait",
];

/** Wires the Generator section's tags and terminal to the hero's art slot. Runs on every `astro:page-load`. */
export function initAaGenerator(): void {
  const slot = document.getElementById("aa-slot");
  const output = document.getElementById("aa-art");
  const input = document.getElementById("aa-input");
  const log = document.getElementById("aa-log");

  if (!slot || !output || !(input instanceof HTMLInputElement) || !log) {
    return;
  }

  const tags = [...document.querySelectorAll<HTMLButtonElement>("[data-aa-style]")];
  const params = new URLSearchParams(window.location.search);
  const history: string[] = [];
  let historyIndex = 0;
  let styleId = findStyle(params.get("style") ?? "") ? (params.get("style") as string) : defaultStyleId;
  let text = (params.get("text") ?? "").slice(0, maxTextLength);
  let art = "";
  let missing: string[] = [];
  let renderId = 0;
  let cellRatio = 0.5;

  const print = (line: string, kind: "out" | "in" | "error" = "out") => {
    const row = document.createElement("p");
    row.textContent = kind === "in" ? `❯ ${line}` : `  ${line}`;
    row.className = kind === "error" ? "text-white/60 whitespace-pre-wrap" : "whitespace-pre-wrap";
    log.append(row);
    while (log.childElementCount > maxLogLines) {
      log.firstElementChild?.remove();
    }
    log.scrollTop = log.scrollHeight;
  };

  const fit = () => {
    if (!art) {
      return;
    }
    const lines = art.split("\n");
    const columns = Math.max(...lines.map((line) => [...line].length));
    const box = slot.getBoundingClientRect();
    const size = Math.min(maxArtFontPx, (box.width * 0.94) / (columns * cellRatio), (box.height * 0.94) / lines.length);
    output.style.fontSize = `${Math.max(1, size).toFixed(2)}px`;
  };

  const show = () => {
    if (art) {
      output.textContent = art;
      output.setAttribute("aria-label", `"${text}" drawn in the ${styleId} style`);
      slot.dataset.showing = "art";
      fit();
    } else {
      output.textContent = "";
      output.removeAttribute("aria-label");
      delete slot.dataset.showing;
    }
  };

  const syncUrl = () => {
    const url = new URL(window.location.href);
    if (text.trim()) {
      url.searchParams.set("text", text);
      url.searchParams.set("style", styleId);
    } else {
      url.searchParams.delete("text");
      url.searchParams.delete("style");
    }
    // Keep the router's state, which Astro's ClientRouter stores in history.state.
    window.history.replaceState(window.history.state, "", url);
  };

  const draw = async (): Promise<boolean> => {
    const id = ++renderId;

    if (text.trim() === "") {
      art = "";
      missing = [];
      show();
      syncUrl();
      return true;
    }

    try {
      const result = await renderAa(text, styleId);
      if (id !== renderId) {
        return false;
      }
      art = result.art;
      missing = result.missing;
      show();
      syncUrl();
      return true;
    } catch {
      if (id === renderId) {
        print(`couldn't load the ${styleId} style; try again`, "error");
      }
      return false;
    }
  };

  const setStyle = (id: string) => {
    styleId = id;
    for (const tag of tags) {
      tag.setAttribute("aria-pressed", String(tag.dataset.aaStyle === id));
    }
    print(`style → ${id}`);
    void draw();
  };

  const reportDrawn = () => {
    if (art) {
      const lines = art.split("\n");
      const columns = Math.max(...lines.map((line) => [...line].length));
      print(`drew "${text}" in ${styleId} · ${lines.length} rows × ${columns} cols`);
    }
    if (missing.length > 0) {
      print(`${styleId} can't draw ${missing.map((char) => `"${char}"`).join(", ")}; left out`, "error");
    }
  };

  const copy = async () => {
    if (!art) {
      print("nothing to copy yet", "error");
      return;
    }
    try {
      await navigator.clipboard.writeText(art);
      print("copied");
    } catch {
      print("the browser blocked copying; select the art and copy it by hand", "error");
    }
  };

  const save = () => {
    if (!art) {
      print("nothing to save yet", "error");
      return;
    }
    const name = `${text.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "art"}-${styleId}.txt`;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([`${art}\n`], { type: "text/plain;charset=utf-8" }));
    link.download = name;
    link.click();
    URL.revokeObjectURL(link.href);
    print(`saved ${name}`);
  };

  /** Scrolls the input to the bottom of the screen if that leaves the art (or the slot's middle) visible above. */
  const keepArtInView = () => {
    const navBottom = document.querySelector("header")?.getBoundingClientRect().bottom ?? 0;
    const slotBox = slot.getBoundingClientRect();
    const artTop = art ? output.getBoundingClientRect().top : slotBox.top + slotBox.height / 2 - 100;
    const viewport = window.visualViewport?.height ?? window.innerHeight;
    const delta = input.getBoundingClientRect().bottom + 16 - viewport;

    if (artTop - delta < navBottom) {
      return false;
    }
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    window.scrollBy({ top: delta, behavior });
    return true;
  };

  const run = async (line: string) => {
    const [command, ...args] = line.slice(1).trim().split(/\s+/);

    switch (command) {
      case "help":
        help.forEach((row) => print(row));
        break;
      case "styles":
        print(aaStyles.map((style) => (style.id === styleId ? `[${style.id}]` : style.id)).join("  "));
        break;
      case "style": {
        const id = args[0] ?? "";
        if (findStyle(id)) {
          setStyle(id);
        } else {
          print(`no style "${id}"; try /styles`, "error");
        }
        break;
      }
      case "random": {
        const others = aaStyles.filter((style) => style.id !== styleId);
        setStyle(others[Math.floor(Math.random() * others.length)].id);
        break;
      }
      case "copy":
        await copy();
        break;
      case "save":
        save();
        break;
      case "clear":
        log.replaceChildren();
        text = "";
        await draw();
        break;
      default:
        print(`unknown command /${command}; try /help`, "error");
    }
  };

  const submit = async () => {
    const line = input.value.trim();
    input.value = "";

    if (!line) {
      return;
    }
    history.push(line);
    historyIndex = history.length;
    print(line, "in");

    if (line.startsWith("/")) {
      await run(line);
      return;
    }

    text = line;
    if (await draw()) {
      reportDrawn();
    }
    // On small screens the art and the terminal don't fit together, so show the result after Enter.
    if (!keepArtInView()) {
      slot.scrollIntoView({ block: "center" });
    }
  };

  input.addEventListener("input", () => {
    if (input.value.startsWith("/")) {
      return;
    }
    text = input.value;
    void draw();
  });

  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      void submit();
    } else if (event.key === "ArrowUp" && history.length > 0) {
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex] ?? "";
    } else if (event.key === "ArrowDown" && history.length > 0) {
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] ?? "";
    }
  });

  input.addEventListener("focus", keepArtInView);

  for (const tag of tags) {
    tag.addEventListener("click", () => {
      if (tag.dataset.aaStyle && tag.dataset.aaStyle !== styleId) {
        setStyle(tag.dataset.aaStyle);
      }
    });
  }

  for (const button of document.querySelectorAll<HTMLButtonElement>("[data-aa-action]")) {
    button.addEventListener("click", () => {
      if (button.dataset.aaAction === "copy") {
        void copy();
      } else {
        save();
      }
    });
  }

  new ResizeObserver(fit).observe(slot);

  void measureCellRatio(output).then((ratio) => {
    cellRatio = ratio;
    fit();
  });

  for (const tag of tags) {
    tag.setAttribute("aria-pressed", String(tag.dataset.aaStyle === styleId));
  }
  input.disabled = false;
  input.value = text;
  void draw();
}

/** Width of one art character relative to the font size, measured once the art font has loaded. */
async function measureCellRatio(output: HTMLElement): Promise<number> {
  const family = window.getComputedStyle(output).fontFamily;

  try {
    await document.fonts.load(`100px ${family}`, "█");
  } catch {
    // Measure with whatever font is in use.
  }

  const probe = document.createElement("pre");
  probe.className = output.className;
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = "position:absolute;visibility:hidden;font-size:100px;left:-9999px;top:0";
  probe.textContent = "█".repeat(20);
  document.body.append(probe);
  const ratio = probe.getBoundingClientRect().width / 20 / 100;
  probe.remove();

  return ratio > 0 ? ratio : 0.5;
}
