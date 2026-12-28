# CB415 · Repaso Interactivo & Simulacros (FIC–UNI)

Guía interactiva y generador de simulacros en Lenguaje C para el examen final/sustitutorio de **CB415** (*Programación Digital Aplicada a la Ingeniería Civil*).

- **Demo en vivo (Cloudflare Workers):** https://repaso-progra-cb415.franz1005zzz.workers.dev
- **Privacidad:** sitio 100 % estático. Cada usuario guarda su progreso únicamente en su propio navegador (`localStorage`), con botón global para reiniciar progreso.

## Qué incluye
1. **Radiografía del examen (`20 pts`):** patrón fijo `LEER` (`4`) / `CALCULAR` (`6`) / `ORDENAR` (`5`) / `REPORTE` (`5`).
2. **Fundamentos (`0/6`):** 6 lecciones desde cero con analogías, pizarra visual, código C anotado, receta de 15 minutos y **8 retos interactivos** (sensibles a mayúsculas/minúsculas).
3. **Generador / Quiz (`35 preguntas`):** filtros por tema, dificultad, cantidad, solo falladas y cronómetro de reloj real (`15 min` / `110 min`).
4. **Exámenes reales 2026-1 (`CB415-K` y `CB415-L`):** código completo en C + Mini-Lab en vivo (`kb[2][2]` y fuerza axial).
5. **Repaso rápido (`6 módulos`)** y **3 Simulacros predictivos `.C`** con ejemplo de entrada/salida y autoevaluación sobre 20.

## Verificación local (QA)
```powershell
python tests/verify_app.py
python tests/qa_egm_fixes.py
```

## Despliegue
```powershell
npx wrangler deploy --dry-run
npx wrangler deploy
```

> Los PDFs originales de estudio se mantienen fuera de Git en `_material_drive/` (excluido en `.gitignore`).
