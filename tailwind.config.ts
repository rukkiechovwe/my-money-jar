import type { Config } from 'tailwindcss';
const { nextui } = require('@nextui-org/react');

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
    './src/lib/**/*.{js,ts,jsx,tsx,mdx}',
    './node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      screens: {
        sm: '385px',
      },
      animation: {
        scaleAndFadeIn: 'scale-and-fade-in 150ms cubic-bezier(.25, .75, .6, .98)',
        scaleAndFadeOut: 'scale-and-fade-out 75ms ease-out',
        slideUp: 'slide-up  300ms cubic-bezier(0.87, 0, 0.13, 1)',
        slideDown: 'slide-down 300ms cubic-bezier(0.87, 0, 0.13, 1)',
        // Page fade-in and sheet slide-up (previously done with framer-motion).
        fadeIn: 'fade-in 500ms ease-out',
        sheetUp: 'sheet-up 300ms ease-out',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' } },
        'sheet-up': { from: { opacity: '0', transform: 'translateY(90px)' } },
      },
      colors: {
        white: '#FFFFFF',
        black: {
          100: '',
          800: '#2D2D2D',
          900: '#121212',
          970: '#070D04',
          950: '#000000',
        },
        gray: {
          50: '#FAFAFA',
          100: '#F7F7F9',
          200: '#EFEFF0',
          300: '#707170',
          400: '#828282',
          500: '#645D72',
          600: '#575757',
          700: '#474747',
        },
        green: {
          600: '#006D00',
        },

        // Main brand colour (purple). Use primary-600 for actions and active states.
        primary: {
          50: '#F5F3FF',
          100: '#EDE9FE',
          200: '#DDD6FE',
          300: '#C4B5FD',
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
          700: '#6D28D9',
          800: '#5B21B6',
          900: '#4C1D95',
          950: '#2E1065',
        },
        // Complementary accent used for expenses in charts.
        accent: {
          100: '#FCE7F3',
          500: '#EC4899',
          600: '#DB2777',
        },

        success: {
          500: '#219653',
          900: '#089E05',
        },
        red: { 100: '#FEE7E3', 200: '#FBEDEF', 500: '#F5365C', 600: '#D2303E' },
        orange: { 100: '#F9DFD8', 500: '#FB8417', 600: '#E24526' },
      },
      // Type scale. Sizes come from CSS variables in globals.css: phones keep
      // Tailwind's default sizes, desktop (lg) steps each one up.
      fontSize: Object.fromEntries(
        ['2xs', 'xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl'].map((step) => [
          step,
          [`var(--text-${step})`, { lineHeight: `var(--leading-${step})` }],
        ]),
      ),
      // Shared spacing, also from globals.css (bigger on desktop):
      // page = page edges, section = between sections, card = inside cards,
      // stack = between items in a list or row.
      spacing: {
        page: 'var(--space-page)',
        section: 'var(--space-section)',
        card: 'var(--space-card)',
        stack: 'var(--space-stack)',
      },
      transitionDuration: {
        DEFAULT: '75ms',
      },
      boxShadow: {
        md: '0 2px 4px rgba(0, 0, 0, 0.2)',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'app-gradient': 'linear-gradient(20deg, #7C3AED 15%, #4C1D95 75%)',
        'header-gradient':
          'radial-gradient(316.4% 252.92% at 50% 263.33%, #DDD6FE 20%, #FFFFFF 100%)',
        'planned-vs-actual': 'linear-gradient(180deg, #7544D4 -6.35%, #C09FFF 140.43%)',
        'top-expenses': 'linear-gradient(180deg, #8D2A7B 0%, #D877C6 100%)',
        'top-expenses-border':
          'linear-gradient(180deg, rgba(255, 168, 239, 0.24) 0%, rgba(216, 129, 200, 0.46) 100%)',
        'top-expenses-bar1': 'linear-gradient(180deg, #7AD3FF 0%, #4FBAF0 100%)',
        'top-expenses-bar2': 'linear-gradient(180deg, #FF9364 0%, #F25F33 100%)',
        'top-expenses-bar3': 'linear-gradient(180deg, #FFD572 0%, #FEBD38 100%)',
        'best-performing': 'linear-gradient(20deg, #7C3AED 15%, #4C1D95 75%)',
        'worst-performing': 'linear-gradient(180deg, #1850A8 0%, #4780DB 100%)',
        subscription: 'linear-gradient(180deg, #9D174D 0%, #DB2777 100%)',
        'spedning-trends': 'linear-gradient(180deg, #00BFE2 0%, #0BABC6 100%)',
        'income-breakdown': 'linear-gradient(180deg, #D2303E 0%, #6C1920 100%)',
        'expenses-breakdown': 'linear-gradient(180deg, #5856D6 0%, #5856D6 100%)',
      },
    },
  },
  darkMode: 'class',
  plugins: [
    nextui({
      // NextUI components (tabs, inputs, modals) follow the same type scale.
      layout: {
        fontSize: {
          tiny: 'var(--text-xs)',
          small: 'var(--text-sm)',
          medium: 'var(--text-base)',
          large: 'var(--text-lg)',
        },
        lineHeight: {
          tiny: 'var(--leading-xs)',
          small: 'var(--leading-sm)',
          medium: 'var(--leading-base)',
          large: 'var(--leading-lg)',
        },
      },
    }),
  ],
};
export default config;
