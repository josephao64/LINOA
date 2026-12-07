# Guía de Despliegue, Producción y Rollback — LINOA Studio

## 1. Checklist previo al lanzamiento (Datos por confirmar con el negocio)
- [ ] Logotipo oficial en formato SVG (`public/images/logo.svg`)
- [ ] Fotografías reales aprobadas de mobiliario (reemplazar referencias demo)
- [ ] Catálogo oficial con SKU, medidas estándar, grosor de melamina, acabados y precios confirmados
- [ ] Número comercial de WhatsApp (`502XXXXXXXX`), correo y redes sociales oficiales
- [ ] Dirección/cobertura de entrega, plazos, garantías y políticas de cambio/devolución
- [ ] Aprobación legal del Aviso de Privacidad y Términos (`policiesStatus: "approved"`)
- [ ] Proyecto Firebase (Auth, Firestore, Storage), dominio personalizado y cuenta de hosting (Vercel o Netlify)

## 2. Despliegue de reglas e índices Firebase
```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

## 3. Variables de entorno en producción
Configurar en Vercel / Netlify (nunca commitear en Git):
- `NUXT_PUBLIC_SITE_URL=https://tu-dominio.com`
- `NUXT_SESSION_SECRET=<secreto aleatorio de 64+ caracteres>`
- `NUXT_DEV_AUTH_ENABLED=false`
- `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_STORAGE_BUCKET`
- `NUXT_PUBLIC_FIREBASE_API_KEY`, `NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NUXT_PUBLIC_FIREBASE_PROJECT_ID`

## 4. Build y despliegue
```bash
npm ci
npm run typecheck
npm run test:unit
npm run build
```

## 5. Procedimiento de Rollback
1. **Aplicación (Vercel/Netlify)**: Promover inmediatamente el deployment estable anterior desde el panel del proveedor o revertir el commit en Git (`git revert <sha>`) y desplegar.
2. **Reglas de Firestore/Storage**: Restaurar la versión previa de `firestore.rules` / `storage.rules` desde Git y ejecutar `firebase deploy --only firestore:rules,storage`.
3. **Datos**: Restaurar desde el respaldo automático diario de Firestore (PITR / export programado en Cloud Storage).
