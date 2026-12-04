/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter Tight', 'system-ui', 'sans-serif'],
        mono: ['IBM Plex Mono', 'ui-monospace', 'monospace'],
      },
      colors: {
        // Warm greys with the faintest red in them: the red belongs to the
        // accent, not to the surfaces, so text and cards read cleanly. The
        // ladder steps by perceived lightness, each surface apart from the
        // one under it.
        vex: {
          bg: '#141313',
          surface: '#1E1B1C',
          border: '#353031',
          'border-soft': '#2A2627',
          'border-faint': '#1F1C1D',
          // The accent. Kept under its old name so every component follows;
          // it is Houdini's red now, not orange.
          orange: '#FF5A67',
          'orange-dim': '#2E2A2B',
          'orange-dark': '#C41E2B',
          'orange-light': '#FF7B85',
          green: '#32D74B',
          'green-dim': '#0C2414',
          'green-dark': '#28B83F',
          red: '#FF453A',
          'red-dim': '#331517',
          blue: '#7FB2F0',
          'blue-light': '#A8CBF0',
          purple: '#C792EA',
          'purple-dark': '#8E6AB0',
          'purple-light': '#DDB8F5',
          yellow: '#E8C547',
          text: '#FFFFFF',
          'text-secondary': '#D8D3D3',
          muted: '#ADA6A7',
          'muted-2': '#948D8E',
          'muted-3': '#948D8E',
          'muted-4': '#544D4E',
          'muted-5': '#3A3536',
          // editor/panel surfaces, darkest first
          panel: '#191717',
          'panel-2': '#1B1919',
          editor: '#100F0F',
          'editor-2': '#0F0E0E',
          // Secondary buttons: a grey block, lighter than the card it sits on.
          button: '#2E2A2B',
          'button-hover': '#3A3536',
        },
      },
      borderRadius: {
        // Short corners everywhere: one radius, small enough to read as precise.
        sm: '4px',
        DEFAULT: '6px',
        md: '6px',
        lg: '6px',
        xl: '8px',
        '2xl': '10px',
      },
      boxShadow: {
        'vex-card': '0 12px 30px -18px rgba(0,0,0,.8)',
        'vex-card-active': '0 18px 50px -22px rgba(0,0,0,.75), 0 8px 24px -16px rgba(0,0,0,.8)',
        'vex-glow-node': '0 3px 12px -3px rgba(0,0,0,.85)',
        'vex-glow-purple': '0 3px 12px -3px rgba(0,0,0,.85)',
        'vex-glow-logo': '0 6px 18px -6px rgba(0,0,0,.7)',
        'vex-panel': '0 18px 50px -24px rgba(0,0,0,.8)',
      },
      animation: {
        'bounce-once': 'bounce 0.5s ease 1',
        'pulse-fast': 'pulse 0.8s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'slide-in': 'slideIn 0.3s ease-out',
        'shake': 'shake 0.4s ease',
        'vd-rise': 'vdRise 0.22s ease',
        'vd-pop': 'vdPop 0.32s ease',
      },
      keyframes: {
        slideIn: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px)' },
          '40%': { transform: 'translateX(6px)' },
          '60%': { transform: 'translateX(-4px)' },
          '80%': { transform: 'translateX(4px)' },
        },
        vdRise: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        vdPop: {
          '0%': { transform: 'scale(0.7)' },
          '60%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
