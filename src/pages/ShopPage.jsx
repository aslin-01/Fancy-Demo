import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Check, ChevronDown, SlidersHorizontal } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatINR } from "@/lib/utils";
import { ProductCard } from "@/components/common/ProductCard";
import { ZariDivider } from "@/components/common/ZariDivider";
import { Slider } from "@/components/ui/slider";
import { theme } from "@/theme";

const sortOptions = [
  { value: "popularity", label: "Popularity" },
  { value: "newest", label: "Newest Arrivals" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];
const PAGE_SIZE = 8;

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

function hexToReadableColorName(hexStr) {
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

function resolveColorHex(rawValue, explicitCode = null) {
  if (explicitCode && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(String(explicitCode).trim())) {
    return String(explicitCode).trim();
  }
  const s = String(rawValue || "").trim();
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)) return s;
  const match = COLOR_KEYWORD_HEX.find(([re]) => re.test(s));
  return match ? match[1] : "#B87D14";
}

const collectUniqueValues = (products, extractFn) => {
  const map = new Map();
  (products || []).forEach((p) => {
    extractFn(p).forEach((raw) => {
      const val = String(raw || "").trim();
      if (!val) return;
      const key = val.toLowerCase();
      if (!map.has(key)) map.set(key, val);
    });
  });
  return Array.from(map.values());
};

function FilterCheckbox({ checked, onChange, label }) {
  return (
    <label className={theme.forms.checkboxLabel}>
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={
          checked ? theme.forms.checkboxBoxChecked : theme.forms.checkboxBox
        }
      >
        {checked && <Check className="h-3 w-3 stroke-[2.5]" />}
      </span>
      <span
        className={
          checked ? theme.forms.checkboxTextChecked : theme.forms.checkboxText
        }
      >
        {label}
      </span>
    </label>
  );
}

export function ShopPage() {
  const { products, productsLoaded } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get("category") || "";
  const subcategoryParam = searchParams.get("subcategory") || "";
  const queryParam = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || "popularity";

  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedOccasions, setSelectedOccasions] = useState([]);
  const [priceRange, setPriceRange] = useState(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [colorTrayExpanded, setColorTrayExpanded] = useState(false);
  const sortRef = useRef(null);
  const colorRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false);
      }
      if (colorRef.current && !colorRef.current.contains(e.target)) {
        setColorTrayExpanded(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setSortOpen(false);
        setColorTrayExpanded(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const categoryNames = useMemo(
    () => collectUniqueValues(products, (p) => (p.category ? [p.category] : [])),
    [products]
  );

  const scopedProducts = useMemo(() => {
    let list = [...(products || [])];
    if (categoryParam) {
      const catLower = categoryParam.toLowerCase().replace(/-/g, " ").trim();
      list = list.filter((p) => {
        const pCat = String(p.category || "").toLowerCase().replace(/-/g, " ").trim();
        return pCat && (pCat === catLower || pCat.includes(catLower) || catLower.includes(pCat));
      });
    }
    if (subcategoryParam) {
      const subLower = subcategoryParam.toLowerCase().trim();
      list = list.filter((p) => {
        const pSub = String(p.subcategory || "").toLowerCase();
        const pName = String(p.name || "").toLowerCase();
        const pFabric = String(p.fabric || "").toLowerCase();
        const pDesc = String(p.description || "").toLowerCase();
        return (
          (pSub && pSub.includes(subLower)) ||
          (pName && pName.includes(subLower)) ||
          (pFabric && pFabric.includes(subLower)) ||
          (pDesc && pDesc.includes(subLower))
        );
      });
    }
    if (queryParam) {
      const q = queryParam.toLowerCase();
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.fabric?.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.color?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [products, categoryParam, subcategoryParam, queryParam]);

  const availableOccasions = useMemo(
    () =>
      collectUniqueValues(products, (p) =>
        p.occasion && typeof p.occasion === "string"
          ? p.occasion.split(",")
          : []
      ),
    [products]
  );

  const priceBounds = useMemo(() => {
    const prices = (products || [])
      .map((p) => Number(p.price))
      .filter((n) => Number.isFinite(n) && n >= 0);
    if (prices.length === 0) return { min: 0, max: 0, hasPrices: false };
    return {
      min: Math.min(...prices),
      max: Math.max(...prices),
      hasPrices: true,
    };
  }, [products]);

  const activePriceRange = useMemo(() => {
    if (!priceBounds.hasPrices) return [0, 0];
    if (!priceRange) return [priceBounds.min, priceBounds.max];
    const clampedMin = Math.max(priceBounds.min, Math.min(priceRange[0], priceBounds.max));
    const clampedMax = Math.min(priceBounds.max, Math.max(priceRange[1], clampedMin));
    return [clampedMin, clampedMax];
  }, [priceRange, priceBounds]);

  const productsBeforeColor = useMemo(() => {
    let list = [...scopedProducts];
    if (selectedOccasions.length) {
      list = list.filter((p) => {
        if (!p.occasion) return false;
        const pOccasions = String(p.occasion)
          .split(",")
          .map((s) => s.trim().toLowerCase());
        return selectedOccasions.some((so) =>
          pOccasions.includes(so.toLowerCase())
        );
      });
    }
    if (priceRange && priceBounds.hasPrices) {
      list = list.filter(
        (p) =>
          Number(p.price) >= activePriceRange[0] &&
          Number(p.price) <= activePriceRange[1]
      );
    }
    if (inStockOnly) {
      list = list.filter((p) => p.inStock);
    }
    return list;
  }, [
    scopedProducts,
    selectedOccasions,
    priceRange,
    priceBounds,
    activePriceRange,
    inStockOnly,
  ]);

  const availableColors = useMemo(() => {
    const map = new Map();
    productsBeforeColor.forEach((p) => {
      if (Array.isArray(p.colors)) {
        p.colors.forEach((c) => {
          const val = String(c?.name || c?.code || "").trim();
          if (!val) return;
          const key = val.toLowerCase();
          if (!map.has(key)) {
            const hex = resolveColorHex(val, c?.code);
            const label = val.startsWith("#") ? hexToReadableColorName(val) : val;
            map.set(key, { value: val, hex, label });
          }
        });
      }
      if (p.color && typeof p.color === "string") {
        p.color.split(",").forEach((raw) => {
          const val = raw.trim();
          if (!val) return;
          const key = val.toLowerCase();
          if (!map.has(key)) {
            const hex = resolveColorHex(val);
            const label = val.startsWith("#") ? hexToReadableColorName(val) : val;
            map.set(key, { value: val, hex, label });
          }
        });
      }
    });
    return Array.from(map.values());
  }, [productsBeforeColor]);

  useEffect(() => {
    const validKeys = new Set(availableColors.map((c) => c.value));
    setSelectedColors((prev) => {
      const next = prev.filter((v) => validKeys.has(v));
      return next.length === prev.length ? prev : next;
    });
  }, [availableColors]);

  const updateSearchParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  const filtered = useMemo(() => {
    let list = [...productsBeforeColor];
    if (selectedColors.length) {
      list = list.filter((p) => {
        if (!p.color && !p.colors) return false;
        const pColors = Array.isArray(p.colors)
          ? p.colors.flatMap((c) =>
            [c?.name, c?.code].filter(Boolean).map((v) => String(v).toLowerCase())
          )
          : [];
        const pColorStr = String(p.color || "").toLowerCase();
        return selectedColors.some((sc) => {
          const scLower = sc.toLowerCase();
          return pColorStr.includes(scLower) || pColors.includes(scLower);
        });
      });
    }
    switch (sort) {
      case "newest":
        list.sort(
          (a, b) =>
            Number(b.isNew ?? false) - Number(a.isNew ?? false) ||
            new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );
        break;
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      default:
        list.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    }
    return list;
  }, [productsBeforeColor, selectedColors, sort]);

  const toggle = (arr, v, set) =>
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const filterPanel = (
    <div className="space-y-7">
      {categoryNames.length > 0 && (
        <div>
          <h3 className={theme.typography.h3Sidebar}>Category</h3>
          <ul className="mt-3 space-y-2">
            {categoryNames.map((c) => {
              const isSelected = categoryParam.toLowerCase() === c.toLowerCase();
              return (
                <li key={c}>
                  <button
                    onClick={() =>
                      updateSearchParam("category", isSelected ? null : c)
                    }
                    className={`text-sm transition-colors hover:text-[#B87D14] cursor-pointer ${isSelected
                      ? "font-semibold text-[#B87D14]"
                      : "text-muted-foreground"
                      }`}
                  >
                    {c}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {availableColors.length > 0 && (
        <div ref={colorRef}>
          <div className="flex items-center justify-between gap-2">
            <h3 className={theme.typography.h3Sidebar}>Color</h3>
            {selectedColors.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedColors([])}
                className="text-[11px] font-medium text-[#B87D14] hover:underline cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
          <div
            onClick={(e) => {
              if (!e.target.closest("button[data-color-dot]")) {
                setColorTrayExpanded((prev) => !prev);
              }
            }}
            title={colorTrayExpanded ? "Click outer box to minimize" : "Click outer box to enlarge colors"}
            className={`mt-3 transition-all duration-200 cursor-pointer border bg-white ${
              colorTrayExpanded
                ? "flex flex-wrap items-center gap-2.5 w-full rounded-2xl border-[#B87D14] p-3 shadow-md"
                : `inline-flex flex-wrap items-center gap-1.5 border-[#E6D5B8] px-2.5 py-1.5 shadow-2xs hover:border-[#B87D14] ${
                    availableColors.length > 5 ? "rounded-2xl" : "rounded-full"
                  }`
            }`}
          >
            {availableColors.map((c) => {
              const isSelected = selectedColors.includes(c.value);
              return (
                <button
                  key={c.value}
                  type="button"
                  data-color-dot="true"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggle(selectedColors, c.value, setSelectedColors);
                  }}
                  title={c.label}
                  aria-label={`Filter by ${c.label}`}
                  aria-pressed={isSelected}
                  className="group/color relative inline-flex items-center justify-center rounded-full cursor-pointer focus:outline-none"
                >
                  <span
                    className={`rounded-full border border-black/15 transition-all duration-200 shrink-0 ${
                      colorTrayExpanded
                        ? isSelected
                          ? "h-7 w-7 ring-2 ring-[#B87D14] ring-offset-2 shadow-sm"
                          : "h-6 w-6 hover:scale-110"
                        : isSelected
                          ? "h-4 w-4 ring-2 ring-[#B87D14] ring-offset-1 shadow-xs"
                          : "h-3.5 w-3.5 hover:scale-115"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                  <span
                    role="tooltip"
                    className={`${theme.badges.tooltip} group-hover/color:opacity-100`}
                  >
                    {c.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {priceBounds.hasPrices && (
        <div>
          <div className="flex items-center justify-between gap-2">
            <h3 className={theme.typography.h3Sidebar}>Price</h3>
            {priceRange && (
              <button
                type="button"
                onClick={() => setPriceRange(null)}
                className="text-[11px] font-medium text-[#B87D14] underline underline-offset-2 cursor-pointer hover:text-[#4D3004] transition-colors"
              >
                Reset
              </button>
            )}
          </div>
          {priceBounds.max > priceBounds.min ? (
            <div className="space-y-2">
              <p className={theme.slider.rangeLabel}>
                {formatINR(activePriceRange[0])} &ndash;{" "}
                {formatINR(activePriceRange[1])}
                {activePriceRange[1] >= priceBounds.max ? "+" : ""}
              </p>
              <Slider
                min={priceBounds.min}
                max={priceBounds.max}
                step={1}
                minStepsBetweenThumbs={1}
                value={activePriceRange}
                formatValue={(v, idx) =>
                  `${formatINR(v)}${idx === 1 && v >= priceBounds.max ? "+" : ""}`
                }
                onValueChange={(val) => {
                  if (val[0] <= priceBounds.min && val[1] >= priceBounds.max) {
                    setPriceRange(null);
                  } else {
                    setPriceRange(val);
                  }
                }}
              />
            </div>
          ) : (
            <p className="mt-2 text-sm font-medium text-foreground">
              {formatINR(priceBounds.min)}
            </p>
          )}
        </div>
      )}

      {availableOccasions.length > 0 && (
        <div>
          <h3 className={theme.typography.h3Sidebar}>Occasion</h3>
          <ul className="mt-3 space-y-2.5">
            {availableOccasions.map((o) => (
              <li key={o}>
                <FilterCheckbox
                  checked={selectedOccasions.includes(o)}
                  onChange={() =>
                    toggle(selectedOccasions, o, setSelectedOccasions)
                  }
                  label={o}
                />
              </li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <FilterCheckbox
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          label="In stock only"
        />
      </div>
    </div>
  );

  return (
    <div className={theme.layout.pageContainer}>
      <div className="mb-8 text-center">
        <p className={theme.typography.cursiveEyebrow}>Our Collection</p>
        <h1 className={`mt-1 ${theme.typography.h1Page}`}>
          {categoryParam || "Shop All Sarees"}
        </h1>
        <ZariDivider className="mx-auto mt-3.5 max-w-xs sm:max-w-sm" />
        {subcategoryParam && (
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5A922]/20 px-3 py-1 text-xs font-medium text-[#B87D14]">
              Subcategory: <strong>{subcategoryParam}</strong>
              <button
                type="button"
                onClick={() => updateSearchParam("subcategory", null)}
                className="ml-1 text-foreground/60 hover:text-foreground font-bold"
                aria-label="Remove subcategory filter"
              >
                ✕
              </button>
            </span>
          </div>
        )}
        {queryParam && (
          <p className="mt-2 text-sm text-muted-foreground">
            Results for "{queryParam}" — {filtered.length} found
          </p>
        )}
      </div>

      <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
        {/* Desktop filters */}
        <aside className="hidden lg:block">{filterPanel}</aside>

        <div>
          {/* Toolbar */}
          <div className="mb-6 flex items-center justify-between gap-4">
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={`flex items-center gap-2 lg:hidden ${theme.buttons.secondarySm}`}
            >
              <SlidersHorizontal className="h-4 w-4" /> Filters
            </button>
            <p className="hidden text-sm text-muted-foreground sm:block">
              Showing {Math.min(visible, filtered.length)} of {filtered.length}{" "}
              items
            </p>
            <div className="relative" ref={sortRef}>
              <button
                type="button"
                onClick={() => setSortOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={sortOpen}
                className={`flex min-w-[195px] items-center justify-between gap-3 rounded-lg border bg-white px-4 py-2 text-sm font-medium text-foreground shadow-xs transition-all cursor-pointer ${sortOpen
                  ? "border-[#B87D14] ring-2 ring-[#E5A922]/15"
                  : "border-[#E6D5B8] hover:border-[#B87D14]"
                  }`}
              >
                <span>
                  {sortOptions.find((o) => o.value === sort)?.label || "Popularity"}
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-[#B87D14] transition-transform duration-200 ${sortOpen ? "rotate-180" : ""
                    }`}
                />
              </button>

              {sortOpen && (
                <div
                  role="listbox"
                  className="absolute right-0 top-full z-40 mt-1.5 w-full min-w-[210px] overflow-hidden rounded-xl border border-[#E6D5B8] bg-[#FFFDF9] p-1.5 shadow-xl animate-in fade-in slide-in-from-top-1 duration-150"
                >
                  {sortOptions.map((o) => {
                    const isSelected = o.value === sort;
                    return (
                      <button
                        key={o.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          updateSearchParam("sort", o.value);
                          setSortOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors cursor-pointer ${isSelected
                          ? `${theme.badges.goldShade} font-semibold`
                          : "text-foreground/85 hover:bg-[#FAF7F2] hover:text-[#B87D14]"
                          }`}
                      >
                        <span>{o.label}</span>
                        {isSelected && <Check className="h-3.5 w-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {filtersOpen && (
            <div className={`mb-8 lg:hidden ${theme.cards.padded}`}>
              {filterPanel}
            </div>
          )}

          {!productsLoaded && products.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-20 text-center">
              <p className="font-display text-2xl">Loading sarees...</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Fetching latest catalog from store.
              </p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border py-20 text-center">
              <p className="font-display text-2xl">No sarees found</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Try adjusting your filters or search.
              </p>
            </div>
          ) : (
            <>
              <div className={theme.layout.grid3Cols}>
                {filtered.slice(0, visible).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {visible < filtered.length && (
                <div className="mt-10 text-center">
                  <button
                    onClick={() => setVisible((v) => v + PAGE_SIZE)}
                    className={theme.buttons.primary}
                  >
                    Load More
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ShopPage;
