/** Health Connect · Tailwind CSS v3 config
 *  Mirrors handoff/tokens.css (source: StyleGuide.dc.html).
 *  Next.js App Router project. Usage: bg-hc-primary, text-hc-muted, rounded-hc-md, shadow-hc-card …
 *  Keep tokens.css imported in app/globals.css for the :focus-visible and skeleton rules.
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    // Tailwind default sm (640) kept; md/lg/xl match the design breakpoints. 360 is the smallest supported width (no prefix needed, mobile-first).
    screens: {
      xs: '360px',
      sm: '640px',
      md: '768px',
      lg: '1024px',
      xl: '1280px',
    },
    extend: {
      colors: {
        hc: {
          ink: '#14231B',
          body: '#3F4D45',
          muted: '#636F68',
          primary: '#1E6B43',
          'primary-hover': '#17573A',
          deep: '#123A29',
          brand: '#37B34A', // logo only
          brandRed: '#E3262B', // cart button (desktop) + cart count pill (mobile) + logo only → bg-hc-brandRed
          'brand-red': '#E3262B', // kebab alias → bg-hc-brand-red
          brandRedInk: '#C81E24', // count text on the white pill in the red cart button; cart hover bg
          tint: '#EEF4EF',
          page: '#F7F7F4',
          surface: '#FFFFFF',
          line: '#E6E8E2',
          'line-soft': '#D6E2D8',
          well: '#F0F1EC',
          scrim: 'rgba(20, 35, 27, 0.5)',
          'on-deep': '#E6F2E8',
          'on-deep-muted': '#CFE6D5',
          'accent-on-deep': '#7FD38C',
          sale: { bg: '#FBEEEA', fg: '#A3341F' },
          error: { DEFAULT: '#A3341F', border: '#EFD3CC' },
          rx: { DEFAULT: '#8E2A1E', border: '#EFD3CC' },
          warning: { bg: '#FBF4E4', fg: '#7A5300' },
          info: { bg: '#EEF2F7', fg: '#2E4A6B' },
          neutral: { bg: '#F1F2EE', fg: '#4D5A52' },
          success: { bg: '#EEF4EF', fg: '#1E6B43' },
        },
      },
      fontFamily: {
        sans: ['Inter', '"Hind Siliguri"', 'system-ui', 'sans-serif'],
        bn: ['"Hind Siliguri"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'Menlo', 'monospace'],
      },
      fontSize: {
        // [size, { lineHeight, letterSpacing, fontWeight }]
        'hc-h1': ['clamp(30px, 4.2vw, 46px)', { lineHeight: '1.12', letterSpacing: '-0.02em', fontWeight: '700' }],
        'hc-h2': ['clamp(22px, 2.4vw, 28px)', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '700' }],
        'hc-h3': ['18px', { lineHeight: '1.35', letterSpacing: '-0.01em', fontWeight: '700' }],
        'hc-lead': ['18px', { lineHeight: '1.55' }],
        'hc-body': ['16px', { lineHeight: '1.55' }],
        'hc-ui': ['15px', { lineHeight: '1.4' }],
        'hc-ui-sm': ['14px', { lineHeight: '1.45' }],
        'hc-small': ['13px', { lineHeight: '1.45' }],
        'hc-label': ['12px', { lineHeight: '1.4', letterSpacing: '0.04em', fontWeight: '700' }], // minimum size
        'hc-price': ['18px', { lineHeight: '1.2', fontWeight: '800' }],
        'hc-bn-display': ['28px', { lineHeight: '1.3', fontWeight: '700' }],
      },
      spacing: {
        // design scale 4/8/12/16/20/24/32/48 already exists in Tailwind as 1/2/3/4/5/6/8/12; named aliases:
        'hc-1': '4px',
        'hc-2': '8px',
        'hc-3': '12px',
        'hc-4': '16px',
        'hc-5': '20px',
        'hc-6': '24px',
        'hc-8': '32px',
        'hc-12': '48px',
        'hc-touch': '44px',
        'hc-btn-md': '50px',
        'hc-btn-lg': '54px',
        'hc-bottom-nav': '76px',
      },
      maxWidth: {
        'hc-container': '1280px',
        'hc-dialog': '440px',
      },
      minHeight: { 'hc-touch': '44px' },
      minWidth: { 'hc-touch': '44px' },
      borderRadius: {
        'hc-xs': '6px',
        'hc-sm': '12px',
        'hc-md': '14px',
        'hc-lg': '18px',
        'hc-xl': '20px',
        'hc-2xl': '24px',
        'hc-pill': '999px',
      },
      boxShadow: {
        'hc-card': '0 1px 2px rgba(20, 35, 27, 0.04)',
        'hc-popover': '0 12px 32px rgba(20, 35, 27, 0.08)',
        'hc-bottom-nav': '0 -8px 24px rgba(20, 35, 27, 0.06)',
        'hc-segment': '0 1px 2px rgba(20, 35, 27, 0.08)',
        'hc-knob': '0 1px 2px rgba(20, 35, 27, 0.2)',
        'hc-input-focus': '0 0 0 4px rgba(30, 107, 67, 0.14)',
      },
      outlineColor: {
        'hc-focus': '#1E6B43',
        'hc-focus-deep': '#7FD38C',
      },
      keyframes: {
        'hc-pulse': { '0%, 100%': { opacity: '1' }, '50%': { opacity: '.55' } },
      },
      animation: {
        'hc-pulse': 'hc-pulse 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
