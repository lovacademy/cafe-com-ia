# LovAcademy — Design system v3
White editorial UI, black #080808 text, Nimbus Waterline glass. One semantic foundation in src/styles/design-tokens.css; layout in news.css; glass variants/states in liquid-glass.css. Do not reintroduce page-specific colors or duplicate arbitrary font sizes.

## Typography and spacing
TwitterChirp is the first choice globally, including native inputs, dock and tooltips. Currently no licensed webfont is present in the repository. Local Chirp faces (regular 400, medium 500, bold 700) resolve where installed; Helvetica Neue/Arial are fallbacks. Once authorized WOFF2 files are supplied, add self-hosted @font-face sources to design-tokens.css. Do not copy fonts from X CDN without confirmed permission.
Scale: 12 metadata/chip, 14 action/secondary, 16 base/mobile article, 18 desktop article/feed heading, 20 card title, 24 section, 32 mobile display, 40 desktop display; body line height 1.5, reading 1.7, heading 1.2. Use weights 400/500/700 only.
Spacing: multiples of 4 (4,8,12,16,20,24,32,40,48,64). Gutters 32 desktop/16 mobile. Control 36 compact desktop, 44 standard/mobile icon, 48 fields. Radii 12/16/24/32/pill. Reading max 720px, editorial content 1200px.
Color: #FFFFFF surfaces, #080808 text, neutral gray borders. Highlight only the home phrase "resumo de IA" with linear-gradient(90deg,#F79EF3 0%,#FD2683 50%,#F79EF3 100%); never blanket pink backgrounds or small gradient text. Provide solid black in forced/high contrast. Cover and reading titles on white beneath images.

## Reference implementation
- HeroUI v3 https://github.com/heroui-inc/heroui — packages/styles/components/button.css, card.css, input.css, chip.css: semantic variant tokens, explicit size tiers, rounded compound surfaces, focus/disabled/pressed states, reduced motion.
- assistant-ui https://github.com/assistant-ui/assistant-ui — packages/ui/src/components/react/assistant-ui/elements/tooltip-icon-button.tsx and thread.aui.tsx: compact labeled icon actions, discreet action bars, constrained reading width, generous vertical rhythm and bordered search composer. Implemented using existing Radix Tooltip, native controls and local CSS, not adding the full packages or a chat runtime. Source licenses Apache-2.0 and MIT respectively; implementation is original adaptation.
- Nimbus Waterline: retain supplied shader, interaction physics, fallback, and attribution. Neutral tint; one persistent dock. Optical CSS for other controls.
Use GlassIconButton and GlassTooltipProvider for icon actions; nimbus-pill, nimbus-badge, nimbus-field, nimbus-surface for other controls. All routes share root-loaded styles. Preserve content, routes, accessibility and noindex preview. Direct GitHub changes only; Lovable for sync/publish.
