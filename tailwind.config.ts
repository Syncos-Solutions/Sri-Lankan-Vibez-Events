import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        orange: { DEFAULT: '#eb5a02', hover: '#d45000' },
        dark:  { bg: '#000000', surface: '#0f0f0f', card: '#161616', border: 'rgba(255,255,255,0.08)' },
        light: { bg: '#ffffff', surface: '#f5f5f5', card: '#ffffff', border: 'rgba(0,0,0,0.08)' },
      },
      fontFamily: {
        display: ['var(--font-playfair)', 'serif'],
        body:    ['var(--font-dm-sans)', 'sans-serif'],
      },
      keyframes: {
        fadeIn:    { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp:   { from: { transform: 'translateY(20px)', opacity: '0' }, to: { transform: 'translateY(0)', opacity: '1' } },
        float:     { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
      },
      animation: {
        fadeIn:  'fadeIn 0.3s ease',
        slideUp: 'slideUp 0.4s cubic-bezier(0.34,1.56,0.64,1)',
        float:   'float 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
export default config
