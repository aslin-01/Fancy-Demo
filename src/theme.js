/**
 * CF Handlooms Admin Design System - Unified Theme Tokens & Reusable Tailwind Utilities
 * Matched to Ecommerce - Website (User Page) Heritage Gold & Warm Ivory Palette:
 * - Heritage Gold:    #B87D14  (warm metallic gold — primary)
 * - Bright Gold:      #E5A922  (luminous metallic highlight)
 * - Deep Gold:        #8B5E0B  (antique bronze-gold shade)
 * - Foreground White: #FFFFFF
 * - Warm Ivory BG:    #FAF7F2  (soft parchment ivory)
 * - Champagne Neutral:#F5EEDB  (warm gold-tinted cream)
 * - Border Neutral:   #E6D5B8
 * - Destructive:      #B3261E
 */

export const theme = {
  // 1. Color Palette Tokens matched to Ecommerce - Website
  colors: {
    // Extracted Logo Raw Values
    logoGold: "#B87D14",
    logoGoldBright: "#E5A922",
    logoGoldDeep: "#8B5E0B",
    logoBronze: "#12100D",
    logoIvory: "#FAF7F2",
    logoChampagne: "#F5EEDB",

    // Semantic Mapping
    primary: "var(--primary)", // Heritage Gold (#B87D14)
    primaryForeground: "var(--primary-foreground)", // White (#FFFFFF)
    secondary: "var(--secondary)", // Warm Champagne (#F5EEDB)
    secondaryForeground: "var(--secondary-foreground)",
    accent: "var(--gold)", // Heritage Gold (#B87D14)
    accentForeground: "var(--gold-foreground)", // White (#FFFFFF)
    background: "var(--background)", // Warm Ivory (#FAF7F2)
    surface: "var(--card)", // White (#FFFFFF)
    textPrimary: "var(--foreground)", // Obsidian Ink (#12100D)
    textSecondary: "var(--muted-foreground)", // Muted Gold-Bronze (#6E5D47)
    border: "var(--border)", // Warm Champagne Border (#E6D5B8)
    ring: "var(--ring)", // Bright Gold (#E5A922)
    buttonPrimary: "#B87D14",
    buttonHover: "#E5A922",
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

    // Status colors (Exact website definitions)
    status: {
      success: "text-emerald-800 bg-emerald-50 border-emerald-200",
      warning: "text-amber-800 bg-amber-50 border-amber-200",
      error: "text-rose-800 bg-rose-50 border-rose-200",
      info: "text-sky-800 bg-sky-50 border-sky-200",
    },
  },

  // Common Font Families (Inter unified sans typography)
  fonts: {
    display: "font-display",
    body: "font-body",
  },

  // 2. Typography Styles
  typography: {
    fontDisplay: "font-display",
    fontBody: "font-body",
    display: "font-display",
    body: "font-body",
    fontCursive: "font-display italic",

    // Semantic Page / Card / Form Headings
    pageTitle: "font-display text-xl sm:text-2xl font-semibold text-[#12100D] tracking-tight",
    detailTitle: "font-display text-lg sm:text-xl font-semibold text-[#12100D] tracking-tight",
    pageSubtitle: "text-xs text-[#6E5D47] font-body mt-0.5",
    eyebrow: "text-[10px] font-bold uppercase tracking-widest text-[#8B5E0B]",
    sectionHeading: "text-[10px] font-bold uppercase tracking-wider text-[#6E5D47]",
    sectionHeadingLg: "text-[11px] font-bold uppercase tracking-wider text-[#6E5D47]",
    cardTitle: "font-display text-base font-semibold text-[#12100D]",
    sectionTitle: "font-display text-xl font-semibold text-[#12100D]",
    subSectionTitle: "font-display text-lg font-semibold text-[#12100D]",
    formSection: "font-display text-sm font-bold uppercase tracking-wider text-[#12100D]",
    kpiLabel: "text-[11px] font-bold uppercase tracking-[0.15em] text-[#6E5D47]",
    kpiValue: "font-display text-3xl font-semibold text-[#12100D]",
    emptyTitle: "font-display text-xl font-semibold text-[#12100D] mb-1",

    // Flourishes & subtitles
    cursiveEyebrow: "font-display italic text-2xl text-[#8B5E0B]",
    cursiveBanner: "font-display italic text-3xl text-gold sm:text-4xl",
    cursiveBrand: "font-display text-3xl leading-none text-[#8B5E0B]",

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
    priceBig: "text-3xl font-semibold text-[#8B5E0B]",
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
    glowGold: "shadow-[0_16px_40px_-16px_rgba(184,125,20,0.25)]",
    glowMaroon: "shadow-[0_16px_40px_-16px_rgba(184,125,20,0.25)]",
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
      "inline-flex items-center justify-center rounded-md bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white font-semibold border border-[#B87D14]/70 px-8 py-3.5 text-sm font-medium tracking-[0.08em] uppercase transition-all duration-200 hover:from-[#C98704] hover:to-[#7A5108] hover:shadow-lg hover:shadow-[#8B5E0B]/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] cursor-pointer text-center shadow-md",
    primaryWide:
      "w-full inline-flex items-center justify-center rounded-md bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white font-semibold border border-[#B87D14]/70 py-3.5 text-sm font-medium tracking-[0.08em] uppercase transition-all duration-200 hover:from-[#C98704] hover:to-[#7A5108] hover:shadow-lg hover:shadow-[#8B5E0B]/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] cursor-pointer text-center shadow-md",
    gold:
      "inline-flex items-center justify-center rounded-md bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white font-semibold border border-[#B87D14]/70 px-8 py-3.5 text-sm font-medium tracking-[0.08em] uppercase transition-all duration-200 hover:from-[#C98704] hover:to-[#7A5108] hover:shadow-lg hover:shadow-[#8B5E0B]/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] cursor-pointer text-center shadow-md",
    outlineMaroon:
      "inline-flex items-center justify-center rounded-md border border-[#8B5E0B] px-8 py-3 text-sm font-medium tracking-[0.08em] uppercase text-[#8B5E0B] bg-transparent transition-all duration-200 hover:bg-[#B87D14] hover:text-white hover:shadow-md hover:shadow-[#8B5E0B]/25 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer text-center",
    outline:
      "inline-flex items-center justify-center rounded-md border border-[#8B5E0B] px-8 py-3 text-sm font-medium tracking-[0.08em] uppercase text-[#8B5E0B] bg-transparent transition-all duration-200 hover:bg-[#B87D14] hover:text-white hover:shadow-md hover:shadow-[#8B5E0B]/25 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer text-center",
    outlineLight:
      "inline-flex items-center justify-center rounded-md border border-white/60 bg-white/10 backdrop-blur-sm px-8 py-3.5 text-sm font-medium tracking-[0.08em] uppercase text-white transition-all duration-200 hover:bg-white hover:text-[#8B5E0B] hover:border-white hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer text-center",
    actionCard:
      "flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white font-semibold border border-[#B87D14]/70 py-2.5 text-xs font-medium tracking-[0.08em] uppercase transition-all duration-200 hover:from-[#C98704] hover:to-[#7A5108] hover:shadow-lg hover:shadow-[#8B5E0B]/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer shadow-md",
    actionDark:
      "flex items-center justify-center gap-2 rounded-md bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white font-semibold border border-[#B87D14]/70 py-2.5 text-xs font-medium tracking-[0.08em] uppercase transition-all duration-200 hover:from-[#C98704] hover:to-[#7A5108] hover:shadow-lg hover:shadow-[#8B5E0B]/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer shadow-md",
    iconRound:
      "grid place-items-center rounded-full bg-card/90 border border-[#E6D5B8] backdrop-blur-sm transition-all duration-200 cursor-pointer hover:bg-[#B87D14] hover:text-white hover:border-[#8B5E0B] hover:scale-110",
    secondarySm:
      "rounded-md border border-border bg-card px-4 py-2 text-sm text-foreground transition-all duration-200 hover:border-[#8B5E0B] hover:text-[#8B5E0B] hover:shadow-sm active:scale-[0.98] cursor-pointer",

    // Unified Flat Admin Buttons
    solidGold:
      "inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-[#B87D14] hover:bg-[#8B5E0B] px-4 text-xs font-semibold text-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed",
    solidGoldLg:
      "inline-flex items-center justify-center gap-2 h-10 rounded-lg bg-[#B87D14] hover:bg-[#8B5E0B] px-5 text-xs font-semibold tracking-wider uppercase text-white transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap",
    outlineGold:
      "inline-flex items-center justify-center gap-1.5 h-8 rounded-lg bg-[#FAF7F2] border border-[#8B5E0B] px-2.5 text-xs font-semibold text-[#8B5E0B] hover:bg-[#B87D14] hover:text-white transition-colors cursor-pointer disabled:opacity-50",
    neutral:
      "inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-[#E6D5B8] bg-white px-3.5 text-xs font-semibold text-[#4A3E2D] hover:border-[#B87D14] hover:bg-[#FAF7F2] hover:text-[#8B5E0B] transition-colors cursor-pointer shrink-0",
    neutralCompact:
      "inline-flex items-center justify-center gap-1.5 h-8 rounded-lg border border-[#E6D5B8] bg-white px-3 text-xs font-medium text-[#4A3E2D] hover:border-[#B87D14] hover:bg-[#FAF7F2] hover:text-[#8B5E0B] transition-colors cursor-pointer",
    toolbar:
      "h-10 px-3.5 rounded-lg border border-[#E6D5B8] bg-[#FAF7F2] hover:border-[#B87D14] text-xs font-medium text-[#4A3E2D] hover:text-[#8B5E0B] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0",
    dangerSoft:
      "inline-flex items-center justify-center gap-1.5 h-9 rounded-lg border border-rose-200 bg-rose-50 px-4 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer disabled:opacity-50",
    iconSquare:
      "inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E6D5B8] bg-white hover:border-[#B87D14] hover:bg-[#FAF7F2] text-[#6E5D47] hover:text-[#8B5E0B] transition-colors cursor-pointer",
    iconCircle:
      "inline-flex items-center justify-center w-7 h-7 rounded-full border border-[#E6D5B8] bg-white hover:border-[#B87D14] hover:bg-[#FAF7F2] text-[#6E5D47] hover:text-[#8B5E0B] transition-colors cursor-pointer",
    iconCircleToggleActive:
      "inline-flex items-center justify-center w-7 h-7 rounded-full border border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-400 hover:bg-emerald-100 transition-colors cursor-pointer",
    iconCircleDanger:
      "inline-flex items-center justify-center w-7 h-7 rounded-full border border-red-300 bg-red-50 hover:border-red-500 hover:bg-red-100 text-red-800 hover:text-red-900 transition-colors cursor-pointer",
    iconDanger:
      "inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E6D5B8] bg-white hover:border-rose-400 hover:bg-rose-50 text-[#6E5D47] hover:text-rose-600 transition-colors cursor-pointer",
    outlineGoldMd:
      "inline-flex items-center justify-center gap-1.5 h-10 px-4 rounded-lg border border-[#B87D14] text-[#8B5E0B] hover:bg-[#B87D14] hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer",
    linkAction:
      "text-xs font-semibold text-[#8B5E0B] hover:underline inline-flex items-center gap-1 cursor-pointer",
    badgeAdd:
      "inline-flex items-center gap-1 rounded-full bg-[#F7F1E5] border border-[#E6D5B8] px-2.5 py-0.5 text-[11px] font-semibold text-[#8B5E0B] hover:bg-[#F5EEDB] hover:border-[#B87D14] transition-colors cursor-pointer",
  },

  // 6. Form Elements
  forms: {
    input:
      "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm outline-none focus:outline-none focus:border-[#B87D14] focus:ring-0 focus:shadow-none transition-colors",
    inputError:
      "w-full rounded-lg border border-destructive bg-card px-3 py-2.5 text-sm outline-none focus:outline-none focus:border-destructive focus:ring-0 focus:shadow-none transition-colors",
    textarea:
      "w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm outline-none focus:outline-none focus:border-[#B87D14] focus:ring-0 focus:shadow-none transition-colors",
    textareaError:
      "w-full rounded-lg border border-destructive bg-card px-3 py-2.5 text-sm outline-none focus:outline-none focus:border-destructive focus:ring-0 focus:shadow-none transition-colors",
    select:
      "appearance-none rounded-lg border border-[#E6D5B8] bg-[#FFFFFF] py-2.5 pr-10 pl-3.5 text-sm text-[#12100D] font-body outline-none focus:outline-none focus:border-[#B87D14] focus:ring-1 focus:ring-[#B87D14] hover:border-[#8B5E0B] hover:bg-[#F5EEDB] cursor-pointer transition-colors",
    radio: "accent-[#8B5E0B] cursor-pointer",
    label: "block text-base font-bold text-[#12100D] font-display mb-1.5",
    labelInline: "text-base font-bold text-[#12100D] font-display",
    filled: "bg-[#FAF7F2]",
    errorText: "mt-1 text-xs text-destructive",

    // Shared Search & Flat Inputs
    searchWrap: "relative w-full sm:w-48 xl:w-52",
    searchIcon: "w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#6E5D47] pointer-events-none",
    searchInput:
      "w-full h-10 pl-8 pr-3 rounded-lg bg-white border border-[#E6D5B8] text-xs text-[#12100D] placeholder:text-[#6E5D47]/70 focus:outline-none focus:border-[#B87D14] transition-colors font-body",
    controlInput:
      "w-full h-10 rounded-lg border border-[#E6D5B8] bg-white px-3.5 text-xs font-medium text-[#12100D] placeholder:text-[#6E5D47]/70 focus:border-[#B87D14] outline-none transition-colors",
    controlTextarea:
      "w-full rounded-lg border border-[#E6D5B8] bg-white px-3.5 py-2.5 text-xs text-[#12100D] placeholder:text-[#6E5D47]/70 focus:border-[#B87D14] outline-none transition-colors",
    fieldLabel: "block text-xs font-bold text-[#12100D] mb-1.5 uppercase tracking-wider",
    fieldInput:
      "w-full px-3.5 py-2.5 rounded-lg border border-[#E6D5B8] bg-white text-sm text-[#12100D] placeholder:text-[#6E5D47]/70 focus:outline-none focus:border-[#B87D14] transition-colors",
    fieldTextarea:
      "w-full px-3.5 py-2.5 rounded-lg border border-[#E6D5B8] bg-white text-sm text-[#12100D] placeholder:text-[#6E5D47]/70 focus:outline-none focus:border-[#B87D14] transition-colors",
    fieldSelect:
      "w-full px-3.5 py-2.5 rounded-lg border border-[#E6D5B8] text-sm text-[#12100D] bg-white focus:outline-none focus:border-[#B87D14] cursor-pointer",
  },

  // 7. Custom Dropdown & Calendar UI
  dropdown: {
    triggerBase:
      "w-full h-11 px-3.5 rounded-lg border bg-white text-[#12100D] text-sm font-medium transition-colors cursor-pointer flex items-center justify-between gap-2 select-none shadow-none",
    triggerOpen: "border-[#B87D14] bg-white",
    triggerIdle: "border-[#E6D5B8] hover:border-[#B87D14]",
    menuPortal: "rounded-xl border border-[#E6D5B8] bg-white p-1.5 shadow-none",
    menuInline:
      "absolute left-0 min-w-full w-max max-w-[280px] top-full mt-1.5 z-50 rounded-xl border border-[#E6D5B8] bg-white p-1.5 shadow-none animate-in fade-in slide-in-from-top-1 duration-150",
    menuList:
      "max-h-80 overflow-y-auto space-y-0.5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]",
    optionBase:
      "w-full text-left px-3 py-2 rounded-lg text-xs sm:text-sm flex items-center cursor-pointer transition-colors duration-150",
    optionActive: "bg-[#F7F1E5] text-[#8B5E0B] font-semibold",
    optionIdle: "text-[#4A3E2D] font-medium hover:bg-[#FAF7F2] hover:text-[#12100D]",
  },
  calendar: {
    trigger:
      "w-full h-10 px-3.5 rounded-lg border bg-white text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer select-none",
    popover:
      "absolute right-0 top-full mt-1.5 z-50 w-[19.5rem] rounded-xl border border-[#E6D5B8] bg-white p-4 shadow-none",
    navBtn:
      "w-7 h-7 rounded-full border border-transparent hover:border-[#E6D5B8] hover:bg-[#FAF7F2] text-[#8B5E0B] flex items-center justify-center transition-colors cursor-pointer",
    dayBase:
      "w-8 h-8 aspect-square shrink-0 rounded-full text-xs font-medium transition-colors cursor-pointer flex items-center justify-center tabular-nums leading-none",
    dayActive: "bg-[#8B5E0B] text-white font-semibold",
    dayToday: "bg-[#F7F1E5] border border-[#E6D5B8] text-[#8B5E0B] font-semibold hover:bg-[#F5EEDB]",
    dayIdle: "text-[#12100D] hover:bg-[#FAF7F2]",
  },

  // 8. Cards, Modals & Tables
  cards: {
    base: "rounded-lg border border-border bg-card shadow-sm",
    padded: "rounded-lg border border-border bg-card p-6 shadow-sm",
    interactive:
      "group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all duration-200 hover:border-[#8B5E0B] hover:shadow-[0_16px_40px_-16px_rgba(184,125,20,0.2)]",
    feature:
      "rounded-lg border border-border bg-card p-6 text-center transition-all duration-200 hover:border-[#8B5E0B] hover:shadow-md",

    // Unified Flat Admin Cards
    unified: "bg-white rounded-xl border border-[#E6D5B8] overflow-visible shadow-none",
    unifiedClipped: "bg-white rounded-xl border border-[#E6D5B8] overflow-hidden shadow-none",
    headerRow:
      "px-5 py-4 border-b border-[#E6D5B8]/80 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4",
    detailHeaderRow:
      "px-6 py-4 border-b border-[#E6D5B8] bg-[#FAF7F2] flex flex-wrap items-center justify-between gap-4",
    detailHeaderGrid:
      "px-6 py-4 border-b border-[#E6D5B8] bg-[#FAF7F2] grid grid-cols-1 md:grid-cols-3 items-center gap-4",
    detailFooterRow:
      "px-6 py-3.5 border-t border-[#E6D5B8] bg-[#FAF7F2] flex flex-wrap items-center justify-between gap-3 text-xs",
    detailSubcard: "rounded-xl border border-[#E6D5B8] bg-[#FAF7F2]/60 p-4 space-y-1.5",
    detailWhiteBox: "rounded-xl border border-[#E6D5B8] bg-white overflow-hidden",
    footerBar: "px-5 py-3 border-t border-[#E6D5B8]/80 flex items-center justify-between bg-white",
    workflowStrip:
      "px-5 py-2.5 bg-[#FAF7F2]/75 border-b border-[#E6D5B8]/60 flex items-start sm:items-center gap-2.5",
    section: "bg-white rounded-xl border border-[#E6D5B8] p-6 shadow-none",
    kpi: "bg-white rounded-xl border border-[#E6D5B8] p-5 flex flex-col justify-between gap-3 hover:border-[#B87D14] transition-colors shadow-none",
    kpiIcon:
      "w-9 h-9 rounded-lg bg-[#F7F1E5] border border-[#E6D5B8] flex items-center justify-center text-[#8B5E0B] transition-colors",
    softTile: "rounded-lg border border-[#E6D5B8] bg-[#FAF7F2] px-3.5 py-3",
    formCard: "bg-white rounded-xl border border-[#E6D5B8] p-6 space-y-6 shadow-none",
    formSectionBar: "flex items-center gap-2 pb-2 border-b border-[#E6D5B8]",
    formFooterBar: "pt-4 border-t border-[#E6D5B8] flex items-center justify-end gap-3",
  },
  modal: {
    backdrop: "fixed inset-0 z-50 bg-[#4A3E2D]/70 backdrop-blur-sm",
    container:
      "fixed left-1/2 top-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-lg border border-border bg-card p-6 shadow-xl",
    title: "font-display text-2xl font-semibold text-foreground",
    description: "text-sm text-muted-foreground",
  },
  table: {
    container: "w-full overflow-x-auto",
    table: "w-full text-left text-sm",
    th: "border-b border-border py-3 px-4 text-[13px] font-semibold uppercase tracking-wider text-muted-foreground",
    td: "border-b border-border py-3 px-4 text-sm text-foreground",
    trHover: "transition-colors hover:bg-secondary/40",

    // Unified Flat Admin Tables
    wrapper: "rounded-b-xl overflow-hidden",
    scroll: "w-full overflow-x-auto",
    cleanTable: "w-full text-left border-collapse text-xs",
    headRow:
      "bg-[#FAF7F2] border-b border-[#E6D5B8] text-[#6E5D47] uppercase tracking-wider font-bold text-[13px]",
    headCell: "py-2.5 px-4 whitespace-nowrap",
    headCellFirst: "py-2.5 pl-5 pr-4 whitespace-nowrap",
    headCellLast: "py-2.5 pl-4 pr-5 text-right whitespace-nowrap",
    body: "divide-y divide-[#E6D5B8]/60 text-[#12100D]",
    rowHover: "hover:bg-[#FAF7F2]/70 transition-colors",
    cell: "py-2.5 px-4 align-middle",
    cellFirst: "py-2.5 pl-5 pr-4 align-middle",
    cellLast: "py-2.5 pl-4 pr-5 align-middle text-right whitespace-nowrap",
    cellPrimary: "font-semibold text-xs text-[#12100D] leading-snug",
    cellAmount: "py-2.5 px-4 align-middle font-semibold text-xs text-[#12100D] tabular-nums whitespace-nowrap",
  },

  // 9. Badges & Chips
  badges: {
    discount:
      "rounded-sm bg-[#F7F1E5] text-[#8B5E0B] border border-[#E6D5B8] px-2 py-1 text-[11px] font-semibold tracking-wide",
    newArrival:
      "rounded-sm bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white px-2 py-1 text-[11px] font-bold tracking-wide shadow-sm",
    outOfStock:
      "absolute inset-x-0 bottom-0 bg-[#8B5E0B]/85 py-2 text-center text-xs tracking-widest text-[#FAF7F2] uppercase",
    counterMaroon:
      "absolute -top-2 -right-2 grid h-4 w-4 place-items-center rounded-full bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-[10px] font-bold text-white shadow",
    counterGold:
      "absolute -top-2 -right-2 grid h-4 w-4 place-items-center rounded-full bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-[10px] font-bold text-white shadow",
    filterChipActive:
      "rounded-full border border-[#8B5E0B] bg-gradient-to-r from-[#B87D14] to-[#8B5E0B] text-white px-3 py-1 text-xs font-medium transition-colors cursor-pointer shadow-sm",
    filterChipInactive:
      "rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:border-[#8B5E0B] hover:text-[#8B5E0B] transition-colors cursor-pointer",

    // Shared Summary Pills & Status Tones
    pill: "inline-flex items-center gap-1.5 rounded-full bg-[#FAF7F2] border border-[#E6D5B8] px-2.5 py-0.5 text-[11px] font-medium text-[#4A3E2D]",
    pillAmber:
      "inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-medium text-amber-800",
    pillEmerald:
      "inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700",
    pillRose:
      "inline-flex items-center gap-1 rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-medium text-rose-700",
    pillViolet:
      "inline-flex items-center gap-1 rounded-full bg-violet-50 border border-violet-200 px-2.5 py-0.5 text-[11px] font-medium text-violet-700",
    tagGold:
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#FAF7F2] border border-[#E6D5B8] text-[#8B5E0B]",
    paymentTag:
      "inline-flex items-center uppercase text-[11px] font-semibold tracking-wide px-2.5 py-1 rounded-full bg-[#FAF7F2] text-[#4A3E2D] border border-[#E6D5B8]",
    activePill:
      "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200",
    mutedPill:
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-neutral-100 text-neutral-600 border border-neutral-300",
    tagCode:
      "font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-[#FAF7F2] text-[#8B5E0B] border border-[#E6D5B8] inline-flex items-center gap-1",
    statusTones: {
      Pending: "!bg-amber-50 !text-amber-800 !border-amber-200 hover:!border-amber-300",
      Processing: "!bg-sky-50 !text-sky-800 !border-sky-200 hover:!border-sky-300",
      Shipped: "!bg-indigo-50 !text-indigo-800 !border-indigo-200 hover:!border-indigo-300",
      Delivered: "!bg-emerald-50 !text-emerald-800 !border-emerald-200 hover:!border-emerald-300",
      Cancelled: "!bg-rose-50 !text-rose-800 !border-rose-200 hover:!border-rose-300",
    },
  },

  // 9. Dividers
  dividers: {
    gold: "divider-gold w-24",
    goldCentered: "divider-gold mx-auto mt-4 w-24",
    goldLeft: "divider-gold mt-3 w-24",
  },

  // 10. Sidebar Navigation
  sidebar: {
    container:
      "w-64 shrink-0 bg-[#FFFFFF] text-[#12100D] flex flex-col justify-between border-r border-[#E6D5B8] select-none h-screen sticky top-0 z-30",
    brandBox: "h-14 px-3 flex items-center border-b border-[#E6D5B8] bg-[#F5EEDB]",
    brandRow: "flex items-center gap-2.5 w-full",
    brandLogo:
      "h-9 w-9 object-contain rounded-lg bg-[#12100D] border border-[#B87D14]/40 shrink-0",
    brandTextWrap: "min-w-0 flex-1 overflow-visible",
    brandTitleRow: "flex items-center gap-2 overflow-visible",
    brandTitle:
      "font-['Cormorant_Garamond',serif] font-bold text-[22px] leading-none bg-gradient-to-r from-[#6E4907] via-[#B87D14] to-[#8B5E0B] bg-clip-text text-transparent tracking-[0.05em] whitespace-nowrap overflow-visible",
    nav: "px-3 py-2 space-y-1.5",
    menuHeading:
      "px-3 py-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#6E5D47]",
    itemBase:
      "w-full flex items-center justify-between px-3.5 py-3 rounded-lg text-xs tracking-wide uppercase font-semibold transition-colors duration-150 cursor-pointer border border-l-4",
    itemActive: "bg-[#F7F1E5]/70 text-[#8B5E0B] border-[#E6D5B8] border-l-[#B87D14]",
    itemIdle:
      "text-[#4A3E2D] border-transparent border-l-transparent hover:bg-[#F5EEDB] hover:text-[#8B5E0B]",
    itemLabelGroup: "flex items-center gap-3",
    iconBase: "w-4 h-4 shrink-0 transition-colors",
    iconActive: "text-[#8B5E0B]",
    iconIdle: "text-[#6E5D47]",
    badgeBase: "text-[10px] px-2 py-0.5 rounded-full font-bold transition-colors",
    badgeActive: "bg-[#F7F1E5] text-[#8B5E0B] border border-[#E6D5B8]",
    badgeIdle: "bg-[#F5EEDB] text-[#8B5E0B] border border-[#E6D5B8]",
    footer: "h-14 px-3 flex items-center border-t border-[#E6D5B8] bg-[#F5EEDB]",
    profileRow: "flex items-center gap-2.5 w-full",
    avatar:
      "w-8 h-8 rounded-full bg-white border border-[#8B5E0B] flex items-center justify-center text-xs font-bold text-[#8B5E0B]",
    profileInfo: "flex-1 min-w-0",
    profileName: "text-xs font-semibold text-[#12100D] truncate",
    profileRole: "text-[10px] uppercase tracking-wider text-[#6E5D47] truncate",
  },
};

export const fonts = theme.fonts;
export const typography = theme.typography;
export const forms = theme.forms;

export default theme;
