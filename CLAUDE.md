# ATHOS — athosrun.co

SPA Vite + React 19 + TypeScript publicada en Vercel desde `main`. Supabase `beiatvntfbmdafhjpwyn`
(distinto del de eMedical). Repo **público** `athosprocol-netizen/athos-running-store`.

## Reglas
- `git` no está en el PATH (usar el de GitHub Desktop) y no hay Node: se prueba con un preview de
  Vercel desde una rama. El push lo hace el usuario desde GitHub Desktop.
- El repo es público: no agregar secretos. El `.env` ya está versionado (pendiente de resolver).
- Cambios de la base: archivo SQL que el usuario corre en Supabase → SQL Editor; pasárselo con
  `Set-Clipboard`.
- Pendiente de seguridad: el bucket `payment-proofs` es público (comprobantes de pago).
