/**
 * CF Handlooms Design System - Unified Theme Tokens & Reusable Tailwind Utilities
 * Aligned with the CF Handlooms Heritage Emblem & Saree Virtual Drape section palette:
 * - Heritage Gold:     #B87D14
 * - Bright Gold:       #E5A922
 * - Deep Gold:         #8B5E0B
 * - Foreground White:  #FFFFFF
 * - Warm Ivory BG:     #FAF7F2
 * - Champagne Neutral: #F8F0E3  (matches Saree Virtual Drape #F4EAD6/55)
 */

const GOLD_PILL_GRADIENT =
  "rounded-full border border-[#B87D14]/60 bg-[linear-gradient(90deg,#FAF7F2_0%,#ECD7AC_25%,#C89B49_50%,#ECD7AC_75%,#FAF7F2_100%)] bg-[length:200%_100%] bg-[position:0%_0%] hover:bg-[position:100%_0%] font-body font-semibold text-[#4D3004] shadow-xs transition-[background-position,border-color,box-shadow,transform] duration-500 ease-out hover:border-[#8B5E0B] hover:shadow-md active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer text-center";

const GOLD_STATIC_SHADE =
  "border border-[#B87D14]/60 bg-[linear-gradient(90deg,#FAF7F2_0%,#ECD7AC_50%,#C89B49_100%)] text-[#4D3004] shadow-2xs";

const GOLD_HOVER_SHADE =
  "hover:border-[#8B5E0B] hover:bg-[linear-gradient(90deg,#FAF7F2_0%,#ECD7AC_50%,#C89B49_100%)] hover:text-[#4D3004]";

export const theme = {
  // 1. Color Palette Tokens
  colors: {
    // Extracted Palette Raw Values
    logoPink: "#B87D14",
    logoPinkBright: "#E5A922",
    logoPinkDeep: "#8B5E0B",
    logoOnyx: "#12100D",
    logoIvory: "#FAF7F2",
    logoChampagne: "#F8F0E3",

    // Semantic Mapping
    primary: "var(--primary)",               // Brand Pink (#B87D14)
    primaryForeground: "var(--primary-foreground)", // White (#FFFFFF)
    secondary: "var(--secondary)",           // Soft Rose (#F5EEDB)
    secondaryForeground: "var(--secondary-foreground)",
    accent: "var(--gold)",                   // Bright Pink (#E5A922) — kept as --gold for compatibility
    accentForeground: "var(--gold-foreground)",
    background: "var(--background)",         // Soft Rose Ivory (#FAF7F2)
    surface: "var(--card)",                  // White (#FFFFFF)
    textPrimary: "var(--foreground)",        // Dark Rose (#12100D)
    textSecondary: "var(--muted-foreground)", // Muted Rose (#6E5D47)
    border: "var(--border)",                 // Soft Pink (#E6D5B8)
    ring: "var(--ring)",                     // Bright Pink (#E5A922)
    buttonPrimary: "#B87D14",               // Brand Pink
    buttonHover: "#E5A922",                 // Bright Pink
    active: "#8B5E0B",
    focus: "#B87D14",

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

    // Status colors
    status: {
      success: "text-emerald-800 bg-emerald-50 border-emerald-200",
      warning: "text-amber-800 bg-amber-50 border-amber-200",
      error: "text-rose-800 bg-rose-50 border-rose-200",
      info: "text-sky-800 bg-sky-50 border-sky-200",
    },
  },

  // 2. Typography Styles
  typography: {
    fontDisplay: "font-display",
    fontBody: "font-body",
    fontCursive: "font-cursive",

    // Cursive flourishes & subtitles
    cursiveEyebrow: "font-cursive text-2xl text-[#B87D14]",
    cursiveBanner: "font-cursive text-3xl text-gold sm:text-4xl",
    cursiveBrand: "font-cursive text-3xl leading-none text-[#B87D14]",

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
    priceBig: "text-3xl font-semibold text-[#12100D]",
    priceStrike: "text-lg text-muted-foreground line-through",
    priceStrikethrough: "text-lg text-muted-foreground line-through",
    priceDisplay: "font-display text-3xl font-semibold text-[#12100D]",
    bodyMuted: "text-sm text-muted-foreground",
    bodyBase: "text-sm leading-relaxed text-foreground/80",
    heroLead: "text-sm sm:text-base text-white/85 leading-relaxed font-light",
    itemTitle: "text-sm font-semibold text-foreground",
    linkGold: "hover:text-[#B87D14] transition-colors",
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
    glowGold:
      "shadow-[0_16px_40px_-16px_rgba(184,125,20,0.25)]",
    glowMaroon:
      "shadow-[0_16px_40px_-16px_rgba(184,125,20,0.25)]",
  },

  // 4. Layouts & Section Containers
  layout: {
    pageContainer: "mx-auto max-w-7xl px-4 py-10",
    sectionContainer: "mx-auto max-w-7xl px-4 py-12 sm:py-20",
    sectionCompact: "mx-auto max-w-7xl px-4 py-12 sm:py-16 lg:py-20",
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
    gridFeaturesResponsive: "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4 lg:gap-8",
    splitWorkspace: "py-4 sm:py-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-8 items-stretch",
    formGrid2: "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5",
    stackEqualCol: "flex flex-col gap-6 h-full",
    actionRowResponsive: "flex flex-col sm:flex-row gap-3",
  },

  // 5. Buttons & Interactive Controls
  buttons: {
    primary: `group inline-flex items-center justify-center gap-2 px-7 py-3 text-xs sm:text-sm tracking-[0.06em] uppercase ${GOLD_PILL_GRADIENT}`,
    primaryWide: `group w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm tracking-[0.06em] uppercase ${GOLD_PILL_GRADIENT}`,
    primarySm: `group inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs tracking-[0.05em] uppercase ${GOLD_PILL_GRADIENT}`,
    gold: `group inline-flex items-center justify-center gap-2 px-7 py-3 text-xs sm:text-sm tracking-[0.06em] uppercase ${GOLD_PILL_GRADIENT}`,
    outlineMaroon:
      `group inline-flex items-center justify-center gap-2 rounded-full border border-[#B87D14] px-8 py-3 text-sm font-medium tracking-[0.08em] uppercase text-[#B87D14] bg-transparent transition-all duration-200 ${GOLD_HOVER_SHADE} hover:shadow-md active:scale-[0.98] cursor-pointer text-center`,
    outline:
      `group inline-flex items-center justify-center gap-2 rounded-full border border-[#B87D14] px-8 py-3 text-sm font-medium tracking-[0.08em] uppercase text-[#B87D14] bg-transparent transition-all duration-200 ${GOLD_HOVER_SHADE} hover:shadow-md active:scale-[0.98] cursor-pointer text-center`,
    outlineLight:
      "group inline-flex items-center justify-center gap-2 rounded-full border border-[#ECD7AC]/75 bg-white/10 backdrop-blur-sm px-8 py-3.5 text-sm font-medium tracking-[0.08em] uppercase text-[#FAF7F2] transition-all duration-200 hover:border-[#8B5E0B] hover:bg-[linear-gradient(90deg,#FAF7F2_0%,#ECD7AC_50%,#C89B49_100%)] hover:text-[#4D3004] hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer text-center",
    actionCard: `group w-full flex h-9 items-center justify-center gap-2 px-3.5 text-[13px] tracking-[0.04em] ${GOLD_PILL_GRADIENT}`,
    actionDark: `group w-full flex h-9 items-center justify-center gap-2 px-3.5 text-[13px] tracking-[0.04em] ${GOLD_PILL_GRADIENT}`,
    inputSubmit:
      "group shrink-0 inline-flex items-center justify-center px-6 border-l border-[#B87D14]/60 bg-[linear-gradient(90deg,#FAF7F2_0%,#ECD7AC_25%,#C89B49_50%,#ECD7AC_75%,#FAF7F2_100%)] bg-[length:200%_100%] bg-[position:0%_0%] hover:bg-[position:100%_0%] font-body text-xs sm:text-sm font-semibold tracking-[0.06em] uppercase text-[#4D3004] transition-[background-position,box-shadow] duration-500 ease-out cursor-pointer",
    iconRound:
      `group grid place-items-center rounded-full bg-card/90 shadow-md backdrop-blur-sm transition-all duration-200 cursor-pointer ${GOLD_HOVER_SHADE} hover:scale-110`,
    secondarySm:
      "group rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground transition-all duration-200 hover:border-[#B87D14] hover:text-[#B87D14] hover:shadow-sm active:scale-[0.98] cursor-pointer",
    dangerOutlineSm:
      "group inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-semibold text-destructive transition-colors hover:border-destructive/60 hover:bg-destructive/5 cursor-pointer",
  },

  // 6. Form Elements
  forms: {
    input:
      "w-full rounded-sm border border-input bg-card px-3 py-2.5 text-sm outline-none focus:border-[#B87D14] focus:ring-1 focus:ring-[#E5A922]",
    inputError:
      "w-full rounded-sm border border-destructive bg-card px-3 py-2.5 text-sm outline-none focus:border-destructive",
    textarea:
      "w-full rounded-sm border border-input bg-card px-3 py-2.5 text-sm outline-none focus:border-[#B87D14] focus:ring-1 focus:ring-[#E5A922]",
    textareaError:
      "w-full rounded-sm border border-destructive bg-card px-3 py-2.5 text-sm outline-none focus:border-destructive",
    select:
      "appearance-none rounded-sm border border-border bg-card py-2 pr-9 pl-4 text-sm outline-none focus:border-[#B87D14] cursor-pointer",
    radio: "accent-[#B87D14] cursor-pointer",
    checkbox: "accent-[#B87D14] cursor-pointer",
    checkboxLabel:
      "group/check flex cursor-pointer items-center gap-2.5 select-none text-sm",
    checkboxBox:
      "grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border-[1.5px] border-[#D4BE98] bg-white transition-all duration-150 group-hover/check:border-[#B87D14] peer-focus-visible:ring-2 peer-focus-visible:ring-[#E5A922]/40",
    checkboxBoxChecked:
      "grid h-4 w-4 shrink-0 place-items-center rounded-[5px] border border-[#B87D14]/70 bg-[linear-gradient(135deg,#FAF7F2_0%,#ECD7AC_50%,#C89B49_100%)] text-[#4D3004] transition-all duration-150 peer-focus-visible:ring-2 peer-focus-visible:ring-[#E5A922]/40",
    checkboxText:
      "text-muted-foreground transition-colors group-hover/check:text-foreground",
    checkboxTextChecked: "font-medium text-foreground transition-colors",
    label: "text-xs font-semibold tracking-[0.15em] uppercase text-foreground",
    errorText: "mt-1 text-xs text-destructive",
  },

  slider: {
    root: "relative flex w-full touch-none select-none items-center py-2.5",
    track:
      "relative h-1 w-full grow overflow-hidden rounded-full bg-[#EFE4D0]",
    range:
      "absolute h-full rounded-full bg-[linear-gradient(90deg,#C89B49_0%,#B87D14_100%)]",
    thumb:
      "group/thumb relative block h-4 w-4 rounded-full border-[1.5px] border-[#B87D14] bg-white shadow-none transition-transform duration-150 hover:scale-110 hover:border-[#8B5E0B] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 cursor-grab active:cursor-grabbing",
    thumbTooltip: `pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full ${GOLD_STATIC_SHADE} px-2 py-0.5 text-[10px] font-medium tabular-nums opacity-0 transition-opacity duration-150 group-hover/thumb:opacity-100 group-focus-visible/thumb:opacity-100`,
    rangeLabel:
      "mt-2 text-sm sm:text-[15px] font-medium text-foreground tabular-nums tracking-wide",
  },

  // 7. Cards, Modals & Tables
  cards: {
    base: "rounded-lg border border-border bg-card",
    padded: "rounded-lg border border-border bg-card p-6",
    paddedEqual: "rounded-lg border border-border bg-card p-5 sm:p-6 flex flex-col h-full",
    champagneEqual: "rounded-lg border border-border bg-[#F8F0E3]/70 p-5 sm:p-6 flex flex-1 flex-col justify-between",
    interactive:
      "group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-shadow duration-300 hover:shadow-[0_16px_40px_-16px_rgba(184,125,20,0.25)]",
    feature:
      "rounded-lg border border-border bg-card p-6 text-center transition-shadow hover:shadow-lg hover:border-[#E6D5B8]",
  },
  modal: {
    backdrop: "fixed inset-0 z-50 bg-black/70 backdrop-blur-sm",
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

  // 8. Badges & Chips
  badges: {
    discount: `rounded-full ${GOLD_STATIC_SHADE} px-2.5 py-0.5 text-[11px] font-semibold tracking-wide`,
    newArrival: `rounded-full ${GOLD_STATIC_SHADE} px-2.5 py-0.5 text-[11px] font-bold tracking-wide`,
    goldShade: GOLD_STATIC_SHADE,
    goldHover: GOLD_HOVER_SHADE,
    goldBar: "bg-[linear-gradient(90deg,#ECD7AC_0%,#C89B49_100%)]",
    tooltip: `pointer-events-none absolute bottom-full left-1/2 z-30 mb-2 -translate-x-1/2 whitespace-nowrap rounded-full ${GOLD_STATIC_SHADE} px-2.5 py-0.5 text-[11px] font-semibold opacity-0 shadow-md transition-opacity duration-150`,
    outOfStock:
      "absolute inset-x-0 bottom-0 bg-[#12100D]/80 py-2 text-center text-xs tracking-widest text-[#FAF7F2] uppercase",
    counterMaroon: `absolute -top-2 -right-2 grid h-4 w-4 place-items-center rounded-full ${GOLD_STATIC_SHADE} text-[10px] font-bold`,
    counterGold: `absolute -top-2 -right-2 grid h-4 w-4 place-items-center rounded-full ${GOLD_STATIC_SHADE} text-[10px] font-bold`,
    filterChipActive: `rounded-full px-3 py-1 text-xs ${GOLD_PILL_GRADIENT}`,
    filterChipInactive:
      "rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:border-[#B87D14] hover:text-[#4D3004] transition-colors cursor-pointer",
    heroPill:
      "inline-flex items-center gap-2 rounded-full border border-[#E6D5B8]/40 bg-white/10 px-3.5 sm:px-4 py-1 text-[11px] sm:text-xs font-semibold tracking-widest text-[#E6D5B8] backdrop-blur-md",
  },

  // 9. Dividers
  dividers: {
    gold: "divider-gold w-24",
    goldCentered: "divider-gold mx-auto mt-4 w-24",
    goldLeft: "divider-gold mt-3 w-24",
  },

  // 10. Page Sections & Icon Wrappers
  sections: {
    pageRoot: "bg-[#FAF7F2] text-foreground",
    heroDark:
      "relative overflow-hidden bg-[#0C0A07] text-white py-12 sm:py-16 lg:py-20 min-h-[310px] sm:min-h-[350px] lg:min-h-[390px] flex items-center border-b border-[#E6D5B8]/30",
    heroDarkOverlay:
      "absolute inset-0 bg-gradient-to-r from-[#0C0A07] via-[#1C150C]/90 to-[#2A1E10]/70",
    champagneBand: "bg-[#F8F0E3] border-b border-[#E6D5B8]/60",
    sectionHeaderCenter: "text-center max-w-2xl mx-auto mb-8 sm:mb-12",
    cardHeaderBordered: "border-b border-border pb-4 mb-5 sm:mb-6",
    cardFooterBordered: "mt-auto pt-4 sm:pt-5 border-t border-border",
  },

  icons: {
    circleGold:
      "mx-auto grid h-12 w-12 sm:h-14 sm:w-14 place-items-center rounded-full bg-[#F5EEDB] border border-[#E6D5B8]",
    goldListIcon: "h-5 w-5 text-[#B87D14] shrink-0 mt-0.5",
    arrowForward:
      "arrow-slide arrow-slide-right transition-transform duration-200 ease-out group-hover:translate-x-1",
    arrowBack:
      "arrow-slide arrow-slide-left transition-transform duration-200 ease-out group-hover:-translate-x-1",
  },

  // 11. Customer Auth Modal & Account Gates
  auth: {
    modalBackdrop:
      "fixed inset-0 z-[90] flex items-center justify-center bg-[#0C0A07]/75 p-4 backdrop-blur-sm",
    modalPanel:
      "relative w-full max-w-md overflow-hidden rounded-xl border border-[#E6D5B8] bg-card shadow-2xl",
    modalHeader:
      "bg-[#FAF7F2] px-5 py-5 sm:px-6 border-b border-border flex items-start justify-between gap-3",
    modalBody: "p-5 sm:p-6 space-y-5",
    otpInput:
      "w-full rounded-sm border border-input bg-[#FAF7F2] px-4 py-3 text-center font-mono text-xl sm:text-2xl font-bold tracking-[0.45em] text-[#12100D] outline-none focus:border-[#B87D14] focus:ring-1 focus:ring-[#E5A922]",
    noticeBanner:
      "rounded-sm border border-[#E6D5B8] bg-[#FAF7F2] px-3.5 py-2.5 text-xs text-foreground/85 leading-relaxed flex items-start gap-2.5",
    gateContainer: "mx-auto max-w-lg px-4 py-14 sm:py-20",
    gateCard:
      "rounded-xl border border-border bg-card p-6 sm:p-8 text-center shadow-sm space-y-5",
    verifiedBadge:
      "inline-flex items-center gap-1.5 rounded-full border border-[#B87D14]/55 bg-[linear-gradient(90deg,#FAF7F2_0%,#F4E6CE_55%,#ECD7AC_100%)] px-3 py-1 text-xs font-medium text-[#6B4506]",
  },
};

export default theme;
