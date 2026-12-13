/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        linen: '#F4EEE4',
        paper: '#FBF7F0',
        ink: '#1C1712',
        muted: '#6F675D',
        clay: '#C45C3E',
        claydeep: '#9C3F28',
        sage: '#6E8B74',
        gold: '#C6A15B',
        mist: '#E7E1D6',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Outfit', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        ticket: '0 18px 50px rgba(28, 23, 18, 0.12)',
        lift: '0 8px 30px rgba(196, 92, 62, 0.16)',
      },
      backgroundImage: {
        grain:
          "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.35'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
};
