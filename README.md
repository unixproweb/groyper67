# GROYPER67 — Digital Frontier
Vite + React + TypeScript + React Three Fiber.

    npm install
    npm run dev      # desarrollo
    npm run build    # producción (carpeta dist)

Todo el contenido (correo, redes, proyectos, Lab) está en `src/config.ts`.
La escena 3D está en `src/components/Scene.tsx` y se carga bajo demanda (lazy).
Sin WebGL se muestra un degradado estático y el resto de la página funciona igual.
