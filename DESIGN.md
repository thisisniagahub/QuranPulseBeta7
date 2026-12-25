# QuranPulse Design System (Open Design Protocol)

## 1. Core Aesthetic
- **Theme**: Premium OLED Dark Mode.
- **Style**: Glassmorphism, Bento Box Grids, Highly Aesthetic UI.
- **Protocol**: Anti-AI Slop (No generic gradients, no default browser styling, no emojis for primary UI).

## 2. Color Palette
- **Background Base**: Pure Black (`#000000`) or Matte Dark Grey (`#111111` to `#18181b`).
- **Primary Accent**: Elegant Gold / Champagne (`#d4af37`).
- **Secondary Accent**: Deep Royal Purple (`#4a4aa6`) or Neon Cyan for tech elements.
- **Text**: `text-white` for primary headings, `text-zinc-400` for secondary text.

## 3. Typography
- **Primary UI Font**: Inter, Roboto, or system sans-serif (Clean & Modern).
- **Arabic Font**: KFGQPC Uthmanic Script (Traditional & Authentic).

## 4. Component Architecture
- **Bento Boxes**: 
  - Use `rounded-2xl` or `rounded-xl`.
  - Borders: `border border-white/10` or tinted borders like `border-[#d4af37]/20`.
  - Backgrounds: Subtle linear gradients combined with `backdrop-blur-md`.
- **Images/Assets**: 
  - Absolute positioning with `mix-blend-luminosity`, `mix-blend-overlay`, or `mix-blend-screen`.
  - Opacity restricted to `10% - 30%` for backgrounds to ensure text readability.
- **Icons**: Lucide React (stroke-width: 1.5 for elegance).

## 5. Interaction & Animation
- **Library**: Framer Motion (`framer-motion`).
- **Micro-interactions**: Hover scale (`whileHover={{ scale: 1.02 }}`), subtle tap effects.
- **Entrance**: Staggered fade-in and slide-up animations for list items and Bento cards.
