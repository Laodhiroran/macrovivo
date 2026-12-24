# MacroVivo: Diario de Macros y Recetas (Web + Android APK)

Aplicación autónoma disponible en la nube y como **Android APK instalable** para consultar calorías, proteínas, carbohidratos, grasas y fibra de cualquier comida, armar recetas con los insumos que tienes en casa y llevar tu diario desde celular, tablet o computadora.

## Funciones principales

- Búsqueda con cantidades naturales (`200g pechuga de pollo`, `2 huevos`, `1 taza arroz blanco`, `1/2 palta`, `1 scoop whey`) y códigos de barras.
- Base nutricional verificada 100% offline (205 alimentos y platos cotidianos, incluyendo gastronomía peruana y opciones sin gluten, sin lactosa y vegetales) más consulta en vivo a Open Food Facts con detección offline y reintento.
- Recetas en Casa: 94 insumos agrupados con buscador rápido, 5 despensas predefinidas (básica, económica, vegetariana/vegana, sin gluten/sin lácteos y alta proteína), 8 filtros por necesidad alimentaria y 70 recetas calibrables con gramos exactos.
- Entrada múltiple ("Varios a la vez") y comparador Comida X vs Comida Y cara a cara.
- Diario visual con hidratación, tendencia semanal, calculadora Mifflin-St Jeor, alimentos personalizados, modo claro/oscuro automático, snackbar con opción Deshacer y respaldo JSON compartible.
- Interfaz pulida bajo los criterios de **Impeccable** y **Anti-Slop** (`DESIGN.md`): paleta Botanical Mineral WCAG AA, tipografías `Newsreader` + `Figtree` autocontenidas para funcionamiento offline, riel de navegación en tablet (768 a 1024px) y barra inferior Material 3 con objetivos táctiles de 48dp en móvil.

## Aplicación Android (APK)

- **Paquete:** `com.macrovivo.app` (`minSdk 23` / Android 6.0+, `targetSdk 35` / Android 15).
- **Integración nativa (Capacitor 7):** manejo nativo de `WindowInsets` (barra de estado `#113B28`, recortes de pantalla, barra de gestos y teclado), pila del botón *Atrás*, iconos adaptativos + capa monocroma Material You y funcionamiento offline completo.
- **Compilación local:**
  ```bash
  npm install
  npm run cap:sync
  ./android/gradlew -p android assembleRelease
  ```
- **Descarga directa:** el `.apk` firmado se publica en la sección **Releases** de este repositorio.

## Fuentes de datos

- [USDA FoodData Central](https://fdc.nal.usda.gov/) y Tablas Peruanas de Composición de Alimentos (CENAN)
- [Open Food Facts](https://world.openfoodfacts.org/) (licencia ODbL)
