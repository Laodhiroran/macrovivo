# MacroVivo: Diario de Macros y Recetas (Web + Android APK con OTA)

Aplicación autónoma disponible en la nube y como **Android APK autoactualizable** para consultar calorías, proteínas, carbohidratos, grasas y fibra de cualquier comida, armar recetas con los insumos que tienes en casa y llevar tu diario desde celular, tablet o computadora.

## Funciones principales

- Búsqueda con cantidades naturales (`200g pechuga de pollo`, `2 huevos`, `1 taza arroz blanco`, `1/2 palta`, `1 scoop whey`) y códigos de barras.
- Base nutricional verificada 100% offline (205 alimentos y platos cotidianos, incluyendo gastronomía peruana y opciones sin gluten, sin lactosa y vegetales) más consulta en vivo a Open Food Facts con detección offline y reintento.
- Recetas en Casa: 94 insumos agrupados con buscador rápido, 5 despensas predefinidas (básica, económica, vegetariana/vegana, sin gluten/sin lácteos y alta proteína), 8 filtros por necesidad alimentaria y 70 recetas calibrables con gramos exactos.
- Entrada múltiple ("Varios a la vez") y comparador Comida X vs Comida Y cara a cara.
- Diario visual con hidratación, tendencia semanal, calculadora Mifflin-St Jeor, alimentos personalizados, modo claro/oscuro automático, snackbar con opción Deshacer y respaldo JSON compartible.

## Aplicación Android (APK) y Actualizaciones Automáticas OTA

- **Paquete:** `com.macrovivo.app` (`minSdk 23` / Android 6.0+, `targetSdk 35` / Android 15).
- **Actualizaciones OTA sin reinstalar el APK:** el plugin nativo `OtaUpdaterPlugin` comprueba `ota/manifest.json` en GitHub Pages, descarga `ota/bundle.zip` (~350 KB) en segundo plano, valida su firma **SHA-256** (con protección contra Zip Slip y recuperación automática al bundle interno si algo falla) y aplica la nueva versión manteniendo intactos tus datos locales en `https://localhost`.
- **Integración nativa (Capacitor 7):** manejo nativo de `WindowInsets` (barra de estado `#113B28`, recortes de pantalla, barra de gestos y teclado), pila del botón *Atrás*, iconos adaptativos + capa monocroma Material You y funcionamiento 100% offline.
- **Comandos de desarrollo y publicación:**
  ```bash
  npm test                   # Pruebas unitarias (OTA, nutrición y recetas)
  npm run build:ota          # Genera ota/bundle.zip y ota/manifest.json (SHA-256)
  npm run cap:sync           # Sincroniza activos web con Android
  ./android/gradlew -p android assembleRelease
  ```

## Skills de ingeniería y diseño integradas

- **ECC (`affaan-m/ecc` v2.2.3):** instalada mediante el adaptador oficial `antigravity-project` en `.agents/` (reglas comunes, JavaScript/TypeScript y Java, flujo TDD y verificación en 6 fases).
- **Impeccable (`pbakaus/impeccable`):** instalada en `.agent/skills/impeccable/` con dirección documentada en `DESIGN.md` y verificación en vivo mediante `npm run impeccable:detect`.

## Fuentes de datos

- [USDA FoodData Central](https://fdc.nal.usda.gov/) y Tablas Peruanas de Composición de Alimentos (CENAN)
- [Open Food Facts](https://world.openfoodfacts.org/) (licencia ODbL)
