import type { Config } from 'tailwindcss'
import defaultTheme from 'tailwindcss/defaultTheme'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    screens: {
      xs: '400px',
      ...defaultTheme.screens,
    },
    extend: {
      colors: {
        // Luxury Brand Primary (Royal Wine / Velvet Plum)
        brand: {
          50: '#fdf4ff',
          100: '#fae8ff',
          200: '#f5d0fe',
          300: '#f0abfc',
          400: '#e879f9',
          500: '#d946ef',
          600: '#a21caf',
          700: '#86198f',
          800: '#701a75',
          900: '#581c87',
          950: '#3b0764',
        },
        // Clothes & Saree Theme - Regal Velvet Plum / Imperial Gold
        saree: {
          primary: '#86198F',
          secondary: '#D4AF37',
          accent: '#DB2777',
          light: '#FDF4FF',
          dark: '#4A044E',
        },
        // Cocopeat & Agriculture Theme - Botanical Forest & Earth
        cocopeat: {
          primary: '#047857',
          secondary: '#92400E',
          accent: '#10B981',
          light: '#F0FDF4',
          dark: '#064E3B',
        },
        // Imperial Gold Accents
        gold: {
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FBBF24',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
        },
        // Luxury Surface Neutrals
        surface: {
          50: '#FAF9F6',
          100: '#F5F4F0',
          200: '#EBE9E2',
          300: '#DDD9CF',
          800: '#1E1B24',
          900: '#120F18',
          950: '#0B0813',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'Inter', 'sans-serif'],
        serif: ['var(--font-playfair)', 'Playfair Display', 'serif'],
        display: ['var(--font-playfair)', 'Playfair Display', 'serif'],
      },
      backgroundImage: {
        'saree-gradient': 'linear-gradient(135deg, #701a75 0%, #a21caf 50%, #d4af37 100%)',
        'cocopeat-gradient': 'linear-gradient(135deg, #064e3b 0%, #047857 50%, #92400e 100%)',
        'luxury-gold': 'linear-gradient(135deg, #fbbf24 0%, #d97706 60%, #b45309 100%)',
        'hero-gradient': 'linear-gradient(180deg, rgba(15,10,25,0.7) 0%, rgba(15,10,25,0.2) 50%, rgba(15,10,25,0.85) 100%)',
        'glass': 'linear-gradient(135deg, rgba(255,255,255,0.8), rgba(255,255,255,0.4))',
        'mesh-light': 'radial-gradient(at 0% 0%, rgba(217, 70, 239, 0.04) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(245, 158, 11, 0.04) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(16, 185, 129, 0.04) 0px, transparent 50%), radial-gradient(at 0% 100%, rgba(99, 102, 241, 0.04) 0px, transparent 50%), #FAF9F6',
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
        'luxury': '0 10px 30px -10px rgba(0, 0, 0, 0.08), 0 4px 6px -2px rgba(0, 0, 0, 0.03)',
        'luxury-hover': '0 20px 45px -12px rgba(0, 0, 0, 0.14), 0 8px 12px -4px rgba(0, 0, 0, 0.05)',
        'product': '0 4px 20px rgba(0, 0, 0, 0.05)',
        'product-hover': '0 16px 36px -8px rgba(0, 0, 0, 0.12)',
        'saree': '0 16px 40px -10px rgba(162, 28, 175, 0.35)',
        'cocopeat': '0 16px 40px -10px rgba(4, 120, 87, 0.35)',
        'glow-gold': '0 0 25px rgba(245, 158, 11, 0.35)',
      },
      animation: {
        'float': 'float 4s ease-in-out infinite',
        'shimmer': 'shimmer 2.5s linear infinite',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        'slideUp': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1)',
        'fade-in': 'fadeIn 0.5s ease-out',
        'fadeIn': 'fadeIn 0.5s ease-out',
        'scale-in': 'scaleIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        'scaleIn': 'scaleIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-glow': 'pulseGlow 3s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        slideUp: {
          '0%': { transform: 'translateY(24px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.96)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 15px rgba(162,28,175,0.2)' },
          '50%': { boxShadow: '0 0 35px rgba(245,158,11,0.35)' },
        },
      },
    },
  },
  plugins: [
    require('tailwindcss-animate'),
    require('@tailwindcss/typography'),
    require('@tailwindcss/forms')({
      strategy: 'class', // avoid conflicts with custom form inputs
    }),
    require('@tailwindcss/aspect-ratio'),
  ],
}
export default config
