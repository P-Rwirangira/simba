/** @type {import('tailwindcss').Config} */
/*
  Tailwind configuration updated to reflect the 2026 design tokens:
  - Color tokens (forest / fresh / sunset / cloud / deep charcoal / pale-teal / slate / alert)
  - Typography tokens (Plus Jakarta Sans, Inter)
  - Design tokens exposed as Tailwind theme values:
      --radius-card  -> theme.borderRadius.radiusCard
      --shadow-card  -> theme.boxShadow.shadowCard
  Notes:
  - Use the `font-display` and `font-body` families in your components.
  - Colors are provided with both descriptive and utility-friendly keys (e.g. 'primary' and 'forestGreen').
*/

import tailwindScrollbar from 'tailwind-scrollbar';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    // Primary font stacks
    fontFamily: {
      // Display / Hero headings
      display: ["'Plus Jakarta Sans'", "'Inter'", 'system-ui', 'sans-serif'],
      // Body text and UI labels
      body: ["'Inter'", 'system-ui', 'sans-serif'],
      // For backwards compatibility with older classes in the codebase
      roboto: ['Roboto', 'Arial', 'sans-serif'],
    },

    // Core color tokens mapped from the design system
    colors: {
      // Preserve default colors you still use (if any)
      transparent: 'transparent',
      current: 'currentColor',

      // Design token palette
      forestGreen: '#1A7A3C', // primary brand / nav / trust
      primary: '#1A7A3C', // alias
      freshGreen: '#4CAF50', // CTA buttons / add-to-cart
      cta: '#4CAF50', // alias
      sunsetOrange: '#E65C00', // promo tags / urgency / deals
      promo: '#E65C00', // alias
      cloudCream: '#FBF7F0', // page background (warm off-white)
      bg: '#FBF7F0', // alias
      deepCharcoal: '#1E2A20', // body text / headings
      text: '#1E2A20', // alias
      paleTealMint: '#EAF4EC', // card / section backgrounds
      slateGray: '#6B7280', // captions / secondary text
      alertRed: '#DC2626', // stock warnings / errors

      // Keep some legacy tokens for compatibility with existing classes
      greenColor: '#007A7A',
      darkGreen: '#006262',
      whiteColor: '#ffffff',
      blackColor: '#000000',
      grayColor: '#DADADA',
      redColor: '#ce0202',
      overlay: '#000000c9',
      skyBlue: '#EFF4FE',
      skyBlueText: '#1877F2',
    },

    extend: {
      // Border radius tokens
      borderRadius: {
        // bento-style rounded cards
        'radius-card': '16px',
      },

      // Shadow tokens
      boxShadow: {
        // subtle green-tinted card shadow per design token
        'shadow-card': '0 2px 16px rgba(26,122,60,0.08)',
        // keep existing customShadow for compatibility (if used)
        'customShadow': '2px 3px 12px -6px rgba(0,0,0,0.94)',
      },

      // Provide semantic spacing / sizing if needed later
      spacing: {
        'card-pad': '1rem',
      },

      // Provide additional font sizes for Display / Hero using the design recommendation
      fontSize: {
        // Hero / Display sizes (examples, can be used with the 'font-display' family)
        'display-4xl': ['72px', { lineHeight: '1' }],
        'display-3xl': ['56px', { lineHeight: '1.05' }],
        'display-2xl': ['48px', { lineHeight: '1.1' }],
        // Headings
        'h1': ['40px', { lineHeight: '1.15' }],
        'h2': ['32px', { lineHeight: '1.2' }],
        'h3': ['28px', { lineHeight: '1.25' }],
      },

      // zIndex, grid utilities, etc. can be extended here if needed
    },
  },

  // Plugins
  plugins: [tailwindScrollbar],
};
