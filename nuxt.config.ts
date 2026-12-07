export default defineNuxtConfig({
  compatibilityDate: '2025-01-15',
  devtools: { enabled: false },
  future: {
    compatibilityVersion: 4
  },
  modules: [
    '@pinia/nuxt'
  ],
  postcss: {
    plugins: {
      tailwindcss: { config: './tailwind.config.cjs' },
      autoprefixer: {}
    }
  },
  vite: {
    vue: {
      template: {
        transformAssetUrls: false
      }
    },
    server: {
      fs: {
        strict: false
      }
    }
  },
  app: {
    head: {
      htmlAttrs: { lang: 'es' },
      title: 'LINOA Studio | La elegancia de lo simple',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#392415' },
        {
          name: 'description',
          content: 'Muebles de melamina con diseño minimalista, elegante y funcional en Jalapa, Guatemala. Escritorios, tocadores y organización.'
        }
      ],
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400&family=Jost:wght@400;500;600&display=swap'
        }
      ],
      script: [
        {
          innerHTML:
            "try{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('motion-ok');}}catch(e){}"
        }
      ]
    }
  },
  runtimeConfig: {
    sessionSecret: process.env.NUXT_SESSION_SECRET || 'linoa-dev-session-secret-change-in-production',
    devAuthEnabled: process.env.NUXT_DEV_AUTH_ENABLED !== 'false',
    firebaseProjectId: process.env.FIREBASE_PROJECT_ID || '',
    firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL || '',
    firebasePrivateKey: process.env.FIREBASE_PRIVATE_KEY || '',
    firebaseStorageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
    cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    cloudinaryApiKey: process.env.CLOUDINARY_API_KEY || '',
    cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET || '',
    cloudinaryFolder: process.env.CLOUDINARY_FOLDER || 'linoa-studio',
    dataFilePath: process.env.LINOA_DATA_FILE || '',
    public: {
      siteUrl: process.env.NUXT_PUBLIC_SITE_URL || 'http://localhost:3000',
      firebaseApiKey: process.env.NUXT_PUBLIC_FIREBASE_API_KEY || '',
      firebaseAuthDomain: process.env.NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN || '',
      firebaseProjectId: process.env.NUXT_PUBLIC_FIREBASE_PROJECT_ID || '',
      devAuthEnabled: process.env.NUXT_DEV_AUTH_ENABLED !== 'false'
    }
  },
  routeRules: {
    '/admin/**': {
      ssr: false
    }
  },
  typescript: {
    strict: true,
    typeCheck: false
  }
})
