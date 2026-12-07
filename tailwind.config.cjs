/** @type {import('tailwindcss').Config} */
module.exports = {
  future: { hoverOnlyWhenSupported: true },
  content: [
    './app/**/*.{vue,js,ts}',
    './app/components/**/*.{vue,js,ts}',
    './app/layouts/**/*.vue',
    './app/pages/**/*.vue',
    './app/error.vue'
  ],
  theme: {
    extend: {
      colors: {
        linoa: {
          paper: '#FCF8F3',
          ivory: '#F7ECE0',
          sand: '#E4D4C3',
          gold: '#C9A46A',
          ink: '#392415',
          olive: '#858970',
          muted: '#6B5849',
          line: '#D8C9B8',
          hover: '#573923'
        }
      },
      fontFamily: {
        serif: ['"Bodoni Moda"', 'Didot', '"Times New Roman"', 'serif'],
        sans: ['"Jost"', 'system-ui', '-apple-system', 'sans-serif']
      },
      maxWidth: {
        editorial: '1280px',
        hero: '1600px'
      },
      borderRadius: {
        subtle: '2px',
        card: '4px'
      },
      transitionDuration: {
        editorial: '220ms'
      }
    }
  },
  plugins: []
}
