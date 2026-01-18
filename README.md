# Visor de Riesgos - React

Aplicación React para el análisis de riesgos ambientales en modo técnico.

## 🚀 Instalación y Uso

### 1. Instalar dependencias

Primero, instala las dependencias necesarias:

```bash
npm install
```

### 1.5. Configurar variables de entorno

Crea un archivo `.env` en la raíz del proyecto con tu API key de WeatherAPI:

```bash
VITE_WEATHER_API_KEY=tu_api_key_aqui
```

Obtén tu API key gratuita en: https://www.weatherapi.com/

### 2. Ejecutar en modo desarrollo

Para iniciar el servidor de desarrollo:

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

### 3. Construir para producción

Para crear una versión optimizada para producción:

```bash
npm run build
```

Los archivos estarán en la carpeta `dist/`

### 4. Previsualizar build de producción

Para ver cómo se verá la aplicación en producción:

```bash
npm run preview
```

## 📁 Estructura del Proyecto

```
proyecto-futuro/
├── src/
│   ├── App.jsx          # Componente principal
│   ├── main.jsx         # Punto de entrada de React
│   └── styles.css       # Estilos CSS
├── index.html           # HTML base para React
├── package.json         # Dependencias y scripts
└── vite.config.js       # Configuración de Vite
```

## 🔑 Conceptos Clave de React

### Componentes
Los componentes son funciones que retornan JSX. En este proyecto:
- `App.jsx` es nuestro componente principal que contiene toda la UI

### JSX vs HTML
- `class` → `className` (en React usamos className)
- `style="color: red"` → `style={{ color: 'red' }}` (objeto JavaScript)
- Comentarios: `{/* comentario */}` en lugar de `<!-- comentario -->`

### Importaciones
```jsx
import React from 'react'  // Importar React
import './styles.css'      // Importar estilos CSS
```

## 📚 Próximos Pasos

- [ ] Separar en componentes más pequeños
- [ ] Agregar funcionalidad con hooks (useState, useEffect)
- [ ] Conectar con API para datos reales
- [ ] Agregar navegación entre páginas
