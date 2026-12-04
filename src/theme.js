/**
 * Madha Fancy Admin Design System - Unified Theme Tokens & Reusable Tailwind Utilities
 * Option 6: Pure White + Dark Metallic Gold (No Black Surfaces):
 * - Dark Metallic Gold: #B8860B → #926806 (primary buttons & accents)
 * - Highlight Gold:     #D4A017 (focus ring & glow)
 * - Snow Canvas BG:     #F8FAFC (crisp clean off-white)
 * - Pure White Card:    #FFFFFF
 * - Slate Neutral:      #F1F5F9 / #FEF9E7 (header/footer & sunlit active pills)
 * - Slate Border:       #E2E8F0
 * - Destructive:        #B3261E
 */

export const theme = {
  // 1. Color Palette Tokens based on Option 6 (Pure White + Dark Gold)
  colors: {
    // Extracted Logo Raw Values
    logoGold: "#B8860B",
    logoGoldBright: "#B8860B",
    logoGoldDeep: "#926806",
    logoBronze: "#1E293B",
    logoIvory: "#F8FAFC",
    logoChampagne: "#F1F5F9",

    // Semantic Mapping
    primary: "var(--primary)", // Brand Gold (#926806)
    primaryForeground: "var(--primary-foreground)", // White (#FFFFFF)
    secondary: "var(--secondary)", // Champagne Gold (#F1F5F9)
    secondaryForeground: "var(--secondary-foreground)",
    accent: "var(--gold)", // Brand Gold (#926806)
    accentForeground: "var(--gold-foreground)", // White (#FFFFFF)
    background: "var(--background)", // Warm Ivory (#F8FAFC)
    surface: "var(--card)", // White (#FFFFFF)
    textPrimary: "var(--foreground)", // Deep Bronze (#1E293B)
    textSecondary: "var(--muted-foreground)", // Muted Gold-Bronze (#64748B)
    border: "var(--border)", // Brushed Gold (#E2E8F0)
    ring: "var(--ring)", // Bright Gold (#B8860B)
    buttonPrimary: "#926806", // Brand Gold
    buttonHover: "#B8860B", // Bright Gold
    active: "#926806",
    focus: "#926806",

    // Theme references
    gold: "var(--gold)",
    goldLight: "var(--gold-light)",
    goldDeep: "var(--gold-deep)",
    onyx: "var(--onyx)",
    onyxDeep: "var(--onyx-deep)",
    ivory: "var(--ivory)",
    beige: "var(--beige)",

    // Compatibility aliases
    maroon: "var(--maroon)",
    maroonDeep: "var(--maroon-deep)",

    // Status colors (Exact website definitions)
    status: {
      success: "text-emerald-800 bg-emerald-50 border-emerald-200",
      warning: "text-amber-800 bg-amber-50 border-amber-200",
      error: "text-rose-800 bg-rose-50 border-rose-200",
      info: "text-sky-800 bg-sky-50 border-sky-200",
    },
  },

  // Common Font Families (Exclusively Cormorant Garamond & Jost)
  fonts: {
    display: "font-display", // Cormorant Garamond (Headings, titles, brand display)
    body: "font-body",       // Jost (Body text, forms, inputs, tables, labels)
  },

  // 2. Typography Styles
  typography: {
    fontDisplay: "font-display",
    fontBody: "font-body",
    display: "font-display",
    body: "font-body",
    fontCursive: "font-display italic",

    // Flourishes & subtitles
    cursiveEyebrow: "font-display italic text-2xl text-[#926806]",
    cursiveBanner: "font-display italic text-3xl text-gold sm:text-4xl",
    cursiveBrand: "font-display text-3xl leading-none text-[#926806]",

    // Headings
    h1Page: "font-display text-4xl font-semibold text-foreground",
    h1Hero:
      "font-display text-4xl leading-tight font-semibold text-primary-foreground sm:text-6xl",
    h2Section:
      "font-display text-3xl font-semibold text-foreground sm:text-4xl",
    h2Banner:
      "font-display text-4xl font-semibold text-primary-foreground sm:text-5xl",
    h3Card: "font-display text-xl font-semibold text-foreground",
    h3Sidebar:
      "text-xs font-semibold tracking-[0.2em] uppercase text-foreground",

    // Meta & details
    metaFabric: "text-[11px] tracking-[0.2em] uppercase text-muted-foreground",
    metaMuted: "text-xs tracking-widest uppercase text-muted-foreground",
    metaSku: "text-xs tracking-[0.25em] uppercase text-muted-foreground",
    priceBig: "text-3xl font-semibold text-[#926806]",
    priceStrike: "text-lg text-muted-foreground line-through",
    bodyMuted: "text-sm text-muted-foreground",
    bodyBase: "text-sm leading-relaxed text-foreground/80",
  },

  // 3. Spacing, Radius & Shadows
  spacing: {
    sectionPadding: "py-20",
    pagePadding: "py-10",
    cardPadding: "p-6",
    containerGap: "gap-8",
  },

  borderRadius: {
    sm: "rounded-sm",
    md: "rounded-md",
    lg: "rounded-lg",
    full: "rounded-full",
  },

  shadows: {
    subtle: "shadow-sm",
    card: "shadow",
    hover: "hover:shadow-lg transition-shadow",
    glowGold: "shadow-[0_16px_40px_-16px_rgba(184,134,11,0.25)]",
    glowMaroon: "shadow-[0_16px_40px_-16px_rgba(184,134,11,0.25)]",
  },

  // 4. Layouts & Section Containers
  layout: {
    pageContainer: "mx-auto max-w-7xl px-4 py-10",
    sectionContainer: "mx-auto max-w-7xl px-4 py-20",
    narrowContainer: "mx-auto max-w-2xl px-4 py-20 text-center",
    emptyState: "mx-auto max-w-2xl px-4 py-24 text-center",

    // Flexbox & Grid helpers
    flexCenter: "flex items-center justify-center",
    flexBetween: "flex items-center justify-between",
    gridCenter: "grid place-items-center",

    // Reusable Grids
    grid4Cols: "grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4",
    grid3Cols: "grid grid-cols-2 gap-4 sm:gap-6 xl:grid-cols-3",
    gridFeatures: "grid gap-8 sm:grid-cols-2 lg:grid-cols-4",
  },

  // 5. Buttons & Interactive Controls (Matched to Ecommerce - Website Pink/Rose Gradient)
  buttons: {
    primary:
      "inline-flex items-center justify-center rounded-md bg-gradient-to-r from-[#EFE3C2] to-[#DEC68B] text-[#4A3508] font-semibold border border-[#C9AE6A]/70 px-8 py-3.5 text-sm font-medium tracking-[0.08em] uppercase transition-all duration-200 hover:from-[#F5ECDA] hover:to-[#E6D19D] hover:shadow-lg hover:shadow-[#926806]/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] cursor-pointer text-center shadow-md",
    primaryWide:
      "w-full inline-flex items-center justify-center rounded-md bg-gradient-to-r from-[#EFE3C2] to-[#DEC68B] text-[#4A3508] font-semibold border border-[#C9AE6A]/70 py-3.5 text-sm font-medium tracking-[0.08em] uppercase transition-all duration-200 hover:from-[#F5ECDA] hover:to-[#E6D19D] hover:shadow-lg hover:shadow-[#926806]/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] cursor-pointer text-center shadow-md",
    gold:
      "inline-flex items-center justify-center rounded-md bg-gradient-to-r from-[#EFE3C2] to-[#DEC68B] text-[#4A3508] font-semibold border border-[#C9AE6A]/70 px-8 py-3.5 text-sm font-medium tracking-[0.08em] uppercase transition-all duration-200 hover:from-[#F5ECDA] hover:to-[#E6D19D] hover:shadow-lg hover:shadow-[#926806]/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] cursor-pointer text-center shadow-md",
    outlineMaroon:
      "inline-flex items-center justify-center rounded-md border border-[#926806] px-8 py-3 text-sm font-medium tracking-[0.08em] uppercase text-[#926806] bg-transparent transition-all duration-200 hover:bg-[#DEC68B] hover:text-[#4A3508] hover:shadow-md hover:shadow-[#926806]/25 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer text-center",
    outline:
      "inline-flex items-center justify-center rounded-md border border-[#926806] px-8 py-3 text-sm font-medium tracking-[0.08em] uppercase text-[#926806] bg-transparent transition-all duration-200 hover:bg-[#DEC68B] hover:text-[#4A3508] hover:shadow-md hover:shadow-[#926806]/25 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer text-center",
    outlineLight:
      "inline-flex items-center justify-center rounded-md border border-white/60 bg-white/10 backdrop-blur-sm px-8 py-3.5 text-sm font-medium tracking-[0.08em] uppercase text-white transition-all duration-200 hover:bg-white hover:text-[#926806] hover:border-white hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer text-center",
    actionCard:
      "flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#EFE3C2] to-[#DEC68B] text-[#4A3508] font-semibold border border-[#C9AE6A]/70 py-2.5 text-xs font-medium tracking-[0.08em] uppercase transition-all duration-200 hover:from-[#F5ECDA] hover:to-[#E6D19D] hover:shadow-lg hover:shadow-[#926806]/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer shadow-md",
    actionDark:
      "flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#EFE3C2] to-[#DEC68B] text-[#4A3508] font-semibold border border-[#C9AE6A]/70 py-2.5 text-xs font-medium tracking-[0.08em] uppercase transition-all duration-200 hover:from-[#F5ECDA] hover:to-[#E6D19D] hover:shadow-lg hover:shadow-[#926806]/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer shadow-md",
    iconRound:
      "grid place-items-center rounded-full bg-card/90 border border-[#E2E8F0] backdrop-blur-sm transition-all duration-200 cursor-pointer hover:bg-[#DEC68B] hover:text-[#4A3508] hover:border-[#926806] hover:scale-110",
    secondarySm:
      "rounded-md border border-border bg-card px-4 py-2 text-sm text-foreground transition-all duration-200 hover:border-[#926806] hover:text-[#926806] hover:shadow-sm active:scale-[0.98] cursor-pointer",
  },

  // 6. Form Elements
  forms: {
    input:
      "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm outline-none focus:outline-none focus:border-[#B8860B] focus:ring-0 focus:shadow-none transition-colors",
    inputError:
      "w-full rounded-lg border border-destructive bg-card px-3 py-2.5 text-sm outline-none focus:outline-none focus:border-destructive focus:ring-0 focus:shadow-none transition-colors",
    textarea:
      "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm outline-none focus:outline-none focus:border-[#B8860B] focus:ring-0 focus:shadow-none transition-colors",
    textareaError:
      "w-full rounded-lg border border-destructive bg-card px-3 py-2.5 text-sm outline-none focus:outline-none focus:border-destructive focus:ring-0 focus:shadow-none transition-colors",
    select:
      "appearance-none rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] py-2.5 pr-10 pl-3.5 text-sm text-[#1E293B] font-body outline-none focus:outline-none focus:border-[#B8860B] focus:ring-1 focus:ring-[#B8860B] hover:border-[#926806] hover:bg-[#F1F5F9] cursor-pointer transition-colors",
    radio: "accent-[#926806] cursor-pointer",
    label: "block text-base font-bold text-[#1E293B] font-display mb-1.5",
    labelInline: "text-base font-bold text-[#1E293B] font-display",
    filled: "bg-[#F8FAFC]",
    errorText: "mt-1 text-xs text-destructive",
  },

  // 7. Cards, Modals & Tables
  cards: {
    base: "rounded-lg border border-border bg-card shadow-sm",
    padded: "rounded-lg border border-border bg-card p-6 shadow-sm",
    interactive:
      "group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-200 hover:border-[#926806] hover:shadow-[0_16px_40px_-16px_rgba(184,134,11,0.2)]",
    feature:
      "rounded-lg border border-border bg-card p-6 text-center transition-all duration-200 hover:border-[#926806] hover:shadow-md",
  },
  modal: {
    backdrop: "fixed inset-0 z-50 bg-[#475569]/70 backdrop-blur-sm",
    container:
      "fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-6 shadow-xl",
    title: "font-display text-2xl font-semibold text-foreground",
    description: "text-sm text-muted-foreground",
  },
  table: {
    container: "w-full overflow-x-auto",
    table: "w-full text-left text-sm",
    th: "border-b border-border py-3 px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground",
    td: "border-b border-border py-3 px-4 text-sm text-foreground",
    trHover: "transition-colors hover:bg-secondary/40",
  },

  // 8. Badges & Chips (Matching Madha Fancy Rose & Pink)
  badges: {
    discount:
      "rounded-sm bg-[#FEF9E7] text-[#926806] border border-[#E2E8F0] px-2 py-1 text-[11px] font-semibold tracking-wide",
    newArrival:
      "rounded-sm bg-gradient-to-r from-[#EFE3C2] to-[#DEC68B] text-[#4A3508] px-2 py-1 text-[11px] font-bold tracking-wide shadow-sm",
    outOfStock:
      "absolute inset-x-0 bottom-0 bg-[#926806]/85 py-2 text-center text-xs tracking-widest text-[#F8FAFC] uppercase",
    counterMaroon:
      "absolute -top-2 -right-2 grid h-4 w-4 place-items-center rounded-full bg-gradient-to-r from-[#EFE3C2] to-[#DEC68B] text-[10px] font-bold text-[#4A3508] shadow",
    counterGold:
      "absolute -top-2 -right-2 grid h-4 w-4 place-items-center rounded-full bg-gradient-to-r from-[#EFE3C2] to-[#DEC68B] text-[10px] font-bold text-[#4A3508] shadow",
    filterChipActive:
      "rounded-full border border-[#926806] bg-gradient-to-r from-[#EFE3C2] to-[#DEC68B] text-[#4A3508] px-3 py-1 text-xs font-medium transition-colors cursor-pointer shadow-sm",
    filterChipInactive:
      "rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:border-[#926806] hover:text-[#926806] transition-colors cursor-pointer",
  },

  // 9. Dividers
  dividers: {
    gold: "divider-gold w-24",
    goldCentered: "divider-gold mx-auto mt-4 w-24",
    goldLeft: "divider-gold mt-3 w-24",
  },
};

export const fonts = theme.fonts;
export const typography = theme.typography;
export const forms = theme.forms;

export default theme;
