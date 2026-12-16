/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        clinical: {
          white: '#FFFFFF',
          surface: '#FAFAFA',
          tint: '#FEF2F2',
          crimson: '#991B1B',
          glow: '#DC2626',
          rose: '#FCA5A5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'blood-glow': '0 0 24px rgba(220, 38, 38, 0.45), 0 8px 20px -4px rgba(153, 27, 27, 0.35)',
        'clinical-card': '0 10px 30px -10px rgba(153, 27, 27, 0.12), 0 2px 10px -2px rgba(15, 23, 42, 0.05)',
      },
    },
  },
  plugins: [],
};
