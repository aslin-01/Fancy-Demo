import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const formatINR = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

const EXACT_HEX_NAMES = {
  "#000000": "Black",
  "#ffffff": "White",
  "#ff0000": "Red",
  "#800000": "Maroon",
  "#dc143c": "Crimson Red",
  "#9b111e": "Ruby Red",
  "#e0115f": "Rani Pink",
  "#ffc0cb": "Pink",
  "#ff00ff": "Magenta",
  "#722f37": "Wine",
  "#800020": "Burgundy",
  "#005f73": "Peacock Blue",
  "#4169e1": "Royal Blue",
  "#000080": "Navy Blue",
  "#2279a5": "Cerulean Blue",
  "#87ceeb": "Sky Blue",
  "#40e0d0": "Turquoise",
  "#008080": "Teal",
  "#004225": "Bottle Green",
  "#50c878": "Emerald Green",
  "#93c572": "Pista Green",
  "#8a9a5b": "Mehendi Green",
  "#808000": "Olive Green",
  "#e1ad01": "Mustard Yellow",
  "#ffd700": "Gold",
  "#b87d14": "Heritage Gold",
  "#c89b49": "Antique Gold",
  "#b87333": "Copper",
  "#b76e79": "Rose Gold",
  "#b7410e": "Rust",
  "#ffa500": "Orange",
  "#ff7f50": "Coral",
  "#ffe5b4": "Peach",
  "#800080": "Purple",
  "#e6e6fa": "Lavender",
  "#ee82ee": "Violet",
  "#faf7f2": "Off White",
  "#fffdd0": "Cream",
  "#f5f5dc": "Beige",
  "#c0c0c0": "Silver",
  "#808080": "Grey",
  "#6e685e": "Stone Grey",
};

const COLOR_KEYWORD_HEX = [
  [/maroon|crimson|burgundy|ruby|wine/i, "#7A1C24"],
  [/emerald|bottle green|peacock green|green|olive|sage|pista|mehendi/i, "#1D6A42"],
  [/navy|indigo|midnight/i, "#1E2F5C"],
  [/blue|sapphire|teal|turquoise|cerulean/i, "#1D568F"],
  [/plum|purple|violet|magenta/i, "#6D286B"],
  [/pink|rose|rani|coral/i, "#C22568"],
  [/mustard|turmeric|saffron|yellow|gold/i, "#D49B27"],
  [/ivory|cream|off-white|pearl|white|kasavu|beige/i, "#EAE0CC"],
  [/silver|grey|gray|stone/i, "#8A847A"],
  [/black|charcoal|obsidian/i, "#1E1B18"],
  [/red/i, "#C62828"],
];

/** Convert a hex string into a human-readable color label. */
export function hexToReadableColorName(hexStr) {
  let clean = String(hexStr || "").trim().toLowerCase();
  if (!clean.startsWith("#")) clean = `#${clean}`;
  if (clean.length === 4) {
    clean = `#${clean[1]}${clean[1]}${clean[2]}${clean[2]}${clean[3]}${clean[3]}`;
  }
  if (EXACT_HEX_NAMES[clean]) return EXACT_HEX_NAMES[clean];
  const m = clean.match(/^#([0-9a-f]{6})$/);
  if (!m) return clean;
  const r = parseInt(m[1].slice(0, 2), 16) / 255;
  const g = parseInt(m[1].slice(2, 4), 16) / 255;
  const b = parseInt(m[1].slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;

  if (l <= 0.12) return "Black";
  if (l >= 0.92 && d < 0.08) return "Off White";
  if (d < 0.12) {
    if (l < 0.35) return "Charcoal Grey";
    if (l < 0.6) return r > b + 0.02 ? "Warm Grey" : "Slate Grey";
    return "Silver Grey";
  }

  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
  else if (max === g) h = ((b - r) / d + 2) * 60;
  else h = ((r - g) / d + 4) * 60;

  if (h < 15 || h >= 345) return l < 0.35 ? "Maroon" : "Red";
  if (h < 38) return l < 0.45 ? "Rust Brown" : "Orange";
  if (h < 58) return l < 0.5 ? "Antique Gold" : "Yellow Gold";
  if (h < 80) return "Olive Green";
  if (h < 160) return l < 0.35 ? "Dark Green" : "Emerald Green";
  if (h < 195) return "Teal Blue";
  if (h < 250) return l < 0.35 ? "Navy Blue" : "Blue";
  if (h < 295) return "Purple";
  return "Pink";
}

/** Resolve a swatch hex code from a color name/hex value and optional explicit code. */
export function resolveColorHex(rawValue, explicitCode = null) {
  if (explicitCode && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(explicitCode).trim())) {
    return String(explicitCode).trim();
  }
  const s = String(rawValue || "").trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)) return s;
  const firstPart = s.split(",")[0]?.trim() || s;
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(firstPart)) return firstPart;
  const match = COLOR_KEYWORD_HEX.find(([re]) => re.test(s));
  return match ? match[1] : "#B87D14";
}

/** Return the primary swatch hex and readable color label for a product. */
export function getProductColorDisplay(product) {
  const firstColorObj =
    Array.isArray(product?.colors) && product.colors.length > 0
      ? product.colors[0]
      : null;

  const rawPrimary = firstColorObj?.name || firstColorObj?.code || product?.color || "";
  const hex = resolveColorHex(rawPrimary, firstColorObj?.code);

  const labelParts = [];
  if (Array.isArray(product?.colors) && product.colors.length > 0) {
    product.colors.forEach((c) => {
      const val = String(c?.name || c?.code || "").trim();
      if (!val) return;
      const readable = val.startsWith("#") ? hexToReadableColorName(val) : val;
      if (readable && !labelParts.includes(readable)) labelParts.push(readable);
    });
  } else if (product?.color && typeof product.color === "string") {
    product.color.split(",").forEach((raw) => {
      const val = raw.trim();
      if (!val) return;
      const readable = val.startsWith("#") ? hexToReadableColorName(val) : val;
      if (readable && !labelParts.includes(readable)) labelParts.push(readable);
    });
  }

  return {
    hex,
    label: labelParts.length > 0 ? labelParts.join(", ") : "Heritage Gold",
  };
}
