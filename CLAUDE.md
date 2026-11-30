# CLAUDE.md — Alimentación (menú semanal)

## Quién soy y cómo trabajar conmigo
- Soy Fabio, el dueño. NO programo: habla en español y explica sin jerga, con
  comandos exactos para copiar y qué debería ver.
- La app la usamos Ainhoa y yo, con un «hogar» compartido. No propongas más
  usuarios, roles ni medidas de seguridad que las de `CONTEXTO.md`.

## Antes de empezar
1. Lee `CONTEXTO.md` entero (es corto): estado, decisiones, datos y tokens.
2. Una tarea por sesión. Lee solo los archivos que necesites.
3. No leas lo generado: `node_modules`, `dist`, `dev-dist`,
   `package-lock.json` ni `.env` (bloqueados en `.claude/settings.json`).
4. Antes de crear una función o clase CSS, busca con grep que no exista.

## Reglas fijas
- Stack: Vite + React + vite-plugin-pwa, Firebase Auth (Google), Firestore con
  caché sin conexión y Firebase Hosting. No lo cambies sin explicarlo antes.
- Coste cero: nada de servicios de pago ni que pidan tarjeta.
- Colores, tipos, espacios, radios y movimiento: solo en
  `src/estilos/tokens.css`. El resto del CSS usa variables.
- Datos: las pantallas importan solo de `src/datos/index.js`.
- Ids con `crypto.randomUUID()`.
- Las decisiones de diseño están en `docs/DISENO_ANALISIS.md` y no se cambian
  sin preguntarme.
- Todos los archivos en LF.

## Al terminar cada tarea
- Comprueba con lint y build. Commit pequeño en `main`; push solo con mi sí.
- Actualiza `CONTEXTO.md` (estado y siguiente paso), breve.
- Resumen corto: archivos tocados, qué cambia en pantalla y qué probar.
