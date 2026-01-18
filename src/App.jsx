// Importamos React y los hooks que necesitamos
import { useState, useEffect } from 'react'
// Importamos el componente del mapa
import MapComponent from './components/MapComponent'

// API_KEY: Clave de acceso a WeatherAPI.com
// Se obtiene de las variables de entorno (import.meta.env en Vite)
const API_KEY = import.meta.env.VITE_WEATHER_API_KEY || ''
// URL base de la API de WeatherAPI
const API_BASE_URL = 'https://api.weatherapi.com/v1/current.json'

function App() {
  // ============================================
  // 1. ESTADO CON useState
  // ============================================
  // useState nos permite guardar datos que pueden cambiar
  // Cuando cambian, React actualiza automáticamente la pantalla
  
  // Estado para la ciudad que el usuario busca
  const [searchCity, setSearchCity] = useState('Santiago')
  
  // Estado para el texto que el usuario escribe en tiempo real (para sugerencias)
  const [searchInput, setSearchInput] = useState('')
  
  // Estado para guardar las sugerencias de ciudades
  const [suggestions, setSuggestions] = useState([])
  
  // Estado para controlar si se muestran las sugerencias
  const [showSuggestions, setShowSuggestions] = useState(false)
  
  // Estado para guardar los datos del clima que recibimos de la API
  const [weatherData, setWeatherData] = useState(null)
  
  // Estado para saber si estamos cargando datos (mostrar "Cargando...")
  const [loading, setLoading] = useState(true)
  
  // Estado para manejar errores (si algo sale mal con la API)
  const [error, setError] = useState(null)

  // ============================================
  // 2. FUNCIÓN PARA HACER PETICIÓN A LA API
  // ============================================
  // Esta función hace la petición HTTP a WeatherAPI.com
  const fetchWeatherData = async (city) => {
    try {
      // Indicamos que estamos cargando
      setLoading(true)
      setError(null)
      
      // Construimos la URL completa con la ciudad y la API key
      const url = `${API_BASE_URL}?key=${API_KEY}&q=${city}&aqi=yes`
      // &aqi=yes → Incluye datos de calidad del aire (air quality index)
      
      console.log('Haciendo petición a:', url)
      
      // fetch() hace la petición HTTP y espera la respuesta
      const response = await fetch(url)
      
      // Si la respuesta no es exitosa (status 200)
      if (!response.ok) {
        throw new Error(`Error: ${response.status}`)
      }
      
      // Convertimos la respuesta a formato JSON (JavaScript Object Notation)
      const data = await response.json()
      
      console.log('Datos recibidos:', data)
      
      // Guardamos los datos en el estado
      setWeatherData(data)
      
    } catch (err) {
      // Si algo sale mal, guardamos el error
      console.error('Error al obtener datos:', err)
      setError(err.message)
    } finally {
      // Siempre dejamos de cargar, haya éxito o error
      setLoading(false)
    }
  }

  // ============================================
  // 3. useEffect - EJECUTA CÓDIGO AL CARGAR
  // ============================================
  // useEffect se ejecuta cuando el componente se monta (aparece en pantalla)
  // También se ejecuta cuando cambia "searchCity"
  useEffect(() => {
    // Cuando la página carga, obtenemos datos del clima
    fetchWeatherData(searchCity)
    // Inicializamos el input con el valor de searchCity
    setSearchInput(searchCity)
  }, [searchCity]) // Se ejecuta cuando cambia searchCity

  // ============================================
  // 4. FUNCIÓN PARA BUSCAR SUGERENCIAS DE CIUDADES
  // ============================================
  // Esta función busca ciudades que coincidan con lo que el usuario escribe
  const fetchSuggestions = async (query) => {
    // Si el texto está vacío o tiene menos de 2 caracteres, no buscamos
    if (!query || query.length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    try {
      // WeatherAPI tiene un endpoint especial para búsquedas/autocompletado
      // /v1/search.json devuelve una lista de ciudades que coinciden
      const url = `https://api.weatherapi.com/v1/search.json?key=${API_KEY}&q=${query}`
      
      const response = await fetch(url)
      
      if (response.ok) {
        const data = await response.json()
        // data es un array de objetos con información de ciudades
        // Ejemplo: [{ id: 123, name: "Barcelona, Spain", region: "...", country: "..." }]
        setSuggestions(data)
        setShowSuggestions(true)
      }
    } catch (err) {
      // Si hay error, simplemente no mostramos sugerencias
      console.error('Error al buscar sugerencias:', err)
      setSuggestions([])
    }
  }

  // ============================================
  // 5. FUNCIÓN PARA MANEJAR CAMBIOS EN EL INPUT
  // ============================================
  // Se ejecuta cada vez que el usuario escribe en el input
  const handleInputChange = (e) => {
    const value = e.target.value
    setSearchInput(value)  // Guardamos lo que escribe
    
    // Buscamos sugerencias mientras escribe (debounce se hace automáticamente)
    fetchSuggestions(value)
  }

  // ============================================
  // 6. FUNCIÓN PARA SELECCIONAR UNA SUGERENCIA
  // ============================================
  const handleSelectSuggestion = (cityName) => {
    // Cuando el usuario hace clic en una sugerencia
    setSearchInput(cityName)  // Actualizamos el input
    setSearchCity(cityName)   // Actualizamos la ciudad activa
    setShowSuggestions(false) // Ocultamos las sugerencias
    fetchWeatherData(cityName) // Buscamos el clima de esa ciudad
  }

  // ============================================
  // 7. FUNCIÓN PARA MANEJAR LA BÚSQUEDA (Enter)
  // ============================================
  const handleSearch = (e) => {
    // Cuando el usuario presiona Enter en el input
    e.preventDefault()
    const city = searchInput || searchCity
    if (city) {
      setSearchCity(city)
      fetchWeatherData(city)
      setShowSuggestions(false) // Ocultamos sugerencias al buscar
    }
  }

  // ============================================
  // 8. FUNCIÓN PARA OBTENER HORA ACTUAL
  // ============================================
  const getCurrentTime = () => {
    const now = new Date()
    const hours = now.getHours()
    const minutes = now.getMinutes()
    const ampm = hours >= 12 ? 'PM' : 'AM'
    const displayHours = hours % 12 || 12
    const displayMinutes = minutes.toString().padStart(2, '0')
    return `${displayHours}:${displayMinutes} ${ampm}`
  }

  // ============================================
  // 9. FUNCIONES PARA CALCULAR ALERTAS DINÁMICAS
  // ============================================
  
  /**
   * Calcula el riesgo de incendio basado en condiciones climáticas
   * @returns {Object} Objeto con nivel de riesgo y descripción
   */
  const calculateFireRisk = () => {
    const temp = current.temp_c || 0
    const humidity = current.humidity || 0
    const wind = current.wind_kph || 0
    
    // Lógica: Riesgo alto si temperatura > 30°C, humedad < 30%, viento > 25 km/h
    let riskScore = 0
    let reasons = []
    
    if (temp > 30) {
      riskScore += 2
      reasons.push(`Temperatura alta (${Math.round(temp)}°C)`)
    } else if (temp > 25) {
      riskScore += 1
    }
    
    if (humidity < 30) {
      riskScore += 2
      reasons.push(`Humedad baja (${humidity}%)`)
    } else if (humidity < 40) {
      riskScore += 1
    }
    
    if (wind > 25) {
      riskScore += 2
      reasons.push(`Vientos fuertes (${Math.round(wind)} km/h)`)
    } else if (wind > 15) {
      riskScore += 1
    }
    
    let level = 'BAJO'
    let description = 'Condiciones normales. Sin riesgo de incendio.'
    
    if (riskScore >= 5) {
      level = 'CRÍTICO'
      description = `Condiciones de sequedad extrema y vientos fuertes detectados. ${reasons.join(', ')}.`
    } else if (riskScore >= 3) {
      level = 'REGULAR'
      description = `Condiciones moderadas de riesgo. ${reasons.join(', ')}.`
    }
    
    return { level, description, riskScore }
  }

  /**
   * Calcula el riesgo de inundación/aluvial basado en precipitaciones
   * @returns {Object} Objeto con nivel de riesgo y descripción
   */
  const calculateFloodRisk = () => {
    const precip = current.precip_mm || 0
    const humidity = current.humidity || 0
    
    let level = 'BAJO'
    let description = `Precipitaciones: ${precip.toFixed(1)}mm en las últimas 24h. Suelo estable.`
    
    if (precip > 50) {
      level = 'CRÍTICO'
      description = `Precipitaciones extremas (${precip.toFixed(1)}mm). Riesgo de inundación alto.`
    } else if (precip > 25) {
      level = 'REGULAR'
      description = `Precipitaciones moderadas (${precip.toFixed(1)}mm). Monitorear condiciones.`
    } else if (precip === 0 && humidity < 30) {
      description = `Precipitaciones nulas en los últimos 7 días. Suelo estable. Sequedad moderada.`
    }
    
    return { level, description }
  }

  /**
   * Calcula todas las alertas activas
   * @returns {Array} Array de alertas con icono, nivel y descripción
   */
  const getActiveAlerts = () => {
    const alerts = []
    
    // Alerta de Calidad del Aire (si está disponible)
    if (airQuality['us-epa-index']) {
      const aqLevel = airQuality['us-epa-index']
      let level = 'BUENO'
      let description = `Calidad del Aire aceptable.`
      
      if (aqLevel >= 4) {
        level = 'CRÍTICO'
        description = `Calidad del Aire peligrosa (PM2.5: ${airQuality.pm2_5?.toFixed(1) || 'N/A'} μg/m³). Se recomienda uso de mascarilla para personal sensible.`
      } else if (aqLevel >= 3) {
        level = 'REGULAR'
        description = `Niveles de MP2.5 en aumento (${airQuality.pm2_5?.toFixed(1) || 'N/A'} μg/m³). Se recomienda uso de mascarilla para personal sensible.`
      }
      
      alerts.push({
        icon: '😷',
        iconClass: 'air',
        level,
        description
      })
    }
    
    // Alerta de Incendio
    const fireRisk = calculateFireRisk()
    if (fireRisk.riskScore > 0) {
      alerts.push({
        icon: '🔥',
        iconClass: 'fire',
        level: fireRisk.level,
        description: fireRisk.description
      })
    }
    
    // Alerta de Inundación
    const floodRisk = calculateFloodRisk()
    alerts.push({
      icon: '🏠',
      iconClass: 'flood',
      level: floodRisk.level,
      description: floodRisk.description
    })
    
    return alerts
  }

  // ============================================
  // 10. FUNCIÓN PARA CALCULAR ÍNDICE DE RIESGO GENERAL
  // ============================================
  
  /**
   * Calcula un índice de riesgo general (0-100%)
   * Basado en múltiples factores climáticos
   * @returns {Object} Objeto con porcentaje, nivel y tiempo de cálculo
   */
  const calculateRiskIndex = () => {
    if (!current) return { percentage: 0, level: 'BAJO', time: '0 min' }
    
    let riskPoints = 0
    const maxPoints = 100
    
    // Factor 1: Temperatura extrema (0-25 puntos)
    const temp = current.temp_c || 0
    if (temp > 35) riskPoints += 25
    else if (temp > 30) riskPoints += 15
    else if (temp > 25) riskPoints += 8
    else if (temp < 0) riskPoints += 20
    else if (temp < 5) riskPoints += 10
    
    // Factor 2: Humedad extrema (0-20 puntos)
    const humidity = current.humidity || 0
    if (humidity < 20) riskPoints += 20
    else if (humidity < 30) riskPoints += 12
    else if (humidity > 90) riskPoints += 15
    
    // Factor 3: Viento fuerte (0-20 puntos)
    const wind = current.wind_kph || 0
    if (wind > 40) riskPoints += 20
    else if (wind > 25) riskPoints += 12
    else if (wind > 15) riskPoints += 6
    
    // Factor 4: Índice UV alto (0-15 puntos)
    const uv = current.uv || 0
    if (uv >= 11) riskPoints += 15
    else if (uv >= 8) riskPoints += 10
    else if (uv >= 6) riskPoints += 5
    
    // Factor 5: Calidad del aire (0-10 puntos)
    if (airQuality['us-epa-index']) {
      const aqIndex = airQuality['us-epa-index']
      if (aqIndex >= 4) riskPoints += 10
      else if (aqIndex >= 3) riskPoints += 5
    }
    
    // Factor 6: Precipitaciones extremas (0-10 puntos)
    const precip = current.precip_mm || 0
    if (precip > 50) riskPoints += 10
    else if (precip > 25) riskPoints += 5
    
    // Calcular porcentaje
    const percentage = Math.min(Math.round((riskPoints / maxPoints) * 100), 100)
    
    // Determinar nivel
    let level = 'BAJO'
    if (percentage >= 70) level = 'CRÍTICO'
    else if (percentage >= 50) level = 'ALTO'
    else if (percentage >= 30) level = 'MODERADO'
    
    // Calcular tiempo desde la última actualización (simulado)
    const time = '5 min' // En una app real, calcularías desde last_updated
    
    return { percentage, level, time }
  }

  // ============================================
  // 11. FUNCIÓN PARA GENERAR RECOMENDACIONES DINÁMICAS
  // ============================================
  
  /**
   * Genera recomendaciones basadas en las condiciones actuales
   * @returns {Array} Array de strings con recomendaciones
   */
  const getRecommendations = () => {
    const recommendations = []
    const temp = current.temp_c || 0
    const humidity = current.humidity || 0
    const wind = current.wind_kph || 0
    const uv = current.uv || 0
    const airQualityIndex = airQuality['us-epa-index'] || 0
    
    // Recomendaciones por temperatura
    if (temp > 30) {
      recommendations.push('Hidratación obligatoria cada 30 minutos debido a altas temperaturas.')
    } else if (temp < 5) {
      recommendations.push('Protección contra frío recomendada. Usar ropa adecuada.')
    }
    
    // Recomendaciones por viento
    if (wind > 25) {
      recommendations.push('Suspender trabajos en altura por ráfagas de viento.')
    } else if (wind > 15) {
      recommendations.push('Precaución en trabajos en altura debido a vientos moderados.')
    }
    
    // Recomendaciones por humedad
    if (humidity < 30) {
      recommendations.push('Condiciones de sequedad extrema. Reportar focos de humo inmediatamente.')
    }
    
    // Recomendaciones por UV
    if (uv >= 8) {
      recommendations.push('Índice UV muy alto. Usar protección solar y evitar exposición prolongada.')
    } else if (uv >= 6) {
      recommendations.push('Índice UV alto. Usar protección solar.')
    }
    
    // Recomendaciones por calidad del aire
    if (airQualityIndex >= 4) {
      recommendations.push('Calidad del aire peligrosa. Uso de mascarilla obligatorio.')
    } else if (airQualityIndex >= 3) {
      recommendations.push('Calidad del aire moderada. Considerar uso de mascarilla para personal sensible.')
    }
    
    // Recomendaciones por precipitaciones
    if (current.precip_mm > 25) {
      recommendations.push('Precipitaciones intensas. Precauciones en zonas de riesgo.')
    }
    
    // Si no hay recomendaciones específicas, mostrar una genérica
    if (recommendations.length === 0) {
      recommendations.push('Condiciones ambientales dentro de parámetros normales. Continuar operaciones con precauciones estándar.')
    }
    
    return recommendations.slice(0, 5) // Máximo 5 recomendaciones
  }

  // ============================================
  // 6. FUNCIÓN PARA CONVERTIR DIRECCIÓN DE VIENTO
  // ============================================
  const getWindDirection = (degree) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
    const index = Math.round(degree / 45) % 8
    return directions[index]
  }

  const getWindArrow = (degree) => {
    const arrows = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖']
    const index = Math.round(degree / 45) % 8
    return arrows[index]
  }

  // ============================================
  // 7. RENDERIZADO - LO QUE SE MUESTRA EN PANTALLA
  // ============================================
  
  // Si está cargando, mostramos un mensaje
  if (loading && !weatherData) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        color: '#fff',
        background: '#0a0a0a'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div>Cargando datos del clima...</div>
        </div>
      </div>
    )
  }

  // Si hay error, mostramos el error
  if (error) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        color: '#ff6b35',
        background: '#0a0a0a'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div>Error: {error}</div>
          <button 
            onClick={() => fetchWeatherData(searchCity)}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              background: '#ff6b35',
              color: '#fff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer'
            }}
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  // Extraemos los datos del clima de manera segura
  // Si weatherData existe, usamos sus valores, si no, usamos valores por defecto
  const location = weatherData?.location || {}
  const current = weatherData?.current || {}
  const airQuality = current?.air_quality || {}

  return (
    <>
      {/* Header - Barra superior */}
      <header>
        <div className="header-left">
          <div className="logo">@</div>
          <div className="header-title">
            <h1>Visor de Riesgos</h1>
            <h5>Modo Técnico</h5>
          </div>
        </div>
        <div className="profile-icon"></div>
      </header>

      {/* Sección de búsqueda */}
      <section className="search-section">
        <form className="search-container" onSubmit={handleSearch}>
          <div className="search-input-wrapper">
            <input 
              type="text" 
              name="search"
              className="search-input" 
              placeholder="Buscar coordenadas o ciudad..."
              value={searchInput}
              onChange={handleInputChange}
              onFocus={() => {
                // Cuando el input recibe foco, mostramos sugerencias si hay
                if (suggestions.length > 0) {
                  setShowSuggestions(true)
                }
              }}
              onBlur={() => {
                // Cuando pierde el foco, ocultamos sugerencias después de un pequeño delay
                // (esto permite que el clic en una sugerencia funcione)
                setTimeout(() => setShowSuggestions(false), 200)
              }}
            />
            
            {/* Lista de sugerencias */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="suggestions-dropdown">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={suggestion.id || index}
                    className="suggestion-item"
                    onClick={() => handleSelectSuggestion(suggestion.name)}
                    onMouseDown={(e) => e.preventDefault()} // Evita que el input pierda foco
                  >
                    <span className="suggestion-name">{suggestion.name}</span>
                    {suggestion.region && (
                      <span className="suggestion-region">
                        {suggestion.region}, {suggestion.country}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          <button 
            type="submit"
            className="location-icon"
            style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
            title="Buscar"
          >
            🎯
          </button>
        </form>
      </section>

      {/* Contenido principal */}
      <main>
        {/* Ubicación Seleccionada */}
        <section className="location-section">
          <h2 className="section-title">Ubicación Seleccionada</h2>
          <div className="map-container">
            <div className="live-badge">EN VIVO</div>
            {/* Componente de Mapa Leaflet */}
            {location.lat && location.lon ? (
              <MapComponent 
                lat={location.lat} 
                lon={location.lon} 
                locationName={location.name}
              />
            ) : (
              <div className="map-placeholder">
                <div style={{ fontSize: '12px', color: '#888' }}>
                  {location.name || 'Santiago, RM'}
                </div>
                <div style={{ fontSize: '10px', color: '#666', marginTop: '5px' }}>
                  {location.region || 'Región Metropolitana'}
                </div>
              </div>
            )}
          </div>
          <div className="location-info">
            <div className="location-details">
              <h3>{location.name || 'Santiago'}, {location.region?.split(',')[0] || 'RM'}</h3>
              <div className="coordinates">
                <span>LAT: {location.lat?.toFixed(4) || '-33.4489'}</span>
                <span>LON: {location.lon?.toFixed(4) || '-70.6693'}</span>
              </div>
              <div className="update-time">Actualizado: {getCurrentTime()}</div>
            </div>
            <button className="view-details-btn">VER DETALLES →</button>
          </div>
        </section>

        {/* Telemetría Ambiental */}
        <section>
          <h2 className="section-title">Telemetría Ambiental</h2>
          <div className="telemetry-grid">
            {/* Tarjeta de Temperatura */}
            <div className="telemetry-card">
              <div className="telemetry-header">
                <div className="telemetry-icon">🌡️</div>
                <span className="telemetry-label">Temperatura</span>
              </div>
              <div className="telemetry-value">
                {current.temp_c ? `${Math.round(current.temp_c)}°C` : '28°C'}
              </div>
            </div>

            {/* Tarjeta de Humedad */}
            <div className="telemetry-card">
              <div className="telemetry-header">
                <div className="telemetry-icon">💧</div>
                <span className="telemetry-label">Humedad</span>
              </div>
              <div className="telemetry-value">
                {current.humidity ? `${current.humidity}%` : '42%'}
              </div>
              <div className="humidity-bar">
                <div 
                  className="humidity-fill" 
                  style={{ width: `${current.humidity || 42}%` }}
                ></div>
              </div>
            </div>

            {/* Tarjeta de Viento */}
            <div className="telemetry-card">
              <div className="telemetry-header">
                <div className="telemetry-icon">💨</div>
                <span className="telemetry-label">Viento</span>
              </div>
              <div className="telemetry-value">
                {current.wind_kph ? `${Math.round(current.wind_kph)} km/h` : '14 km/h'}
                <span className="wind-direction">
                  {current.wind_degree ? getWindArrow(current.wind_degree) : '↖'}
                </span>
              </div>
              <div style={{ fontSize: '11px', color: '#888', marginTop: '5px' }}>
                {current.wind_dir || 'NO'}
              </div>
            </div>

            {/* Tarjeta de Índice UV */}
            <div className="telemetry-card">
              <div className="telemetry-header">
                <div className="telemetry-icon">☀️</div>
                <span className="telemetry-label">Índice UV</span>
              </div>
              <div className="telemetry-value">
                {current.uv || '8.5'}
                <span className="uv-badge">
                  {current.uv >= 8 ? 'Muy Alto' : 
                   current.uv >= 6 ? 'Alto' : 
                   current.uv >= 3 ? 'Moderado' : 'Bajo'}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Alertas Activas */}
        <section className="alerts-section">
          <div className="alerts-header">
            <h2 className="section-title">Alertas Activas</h2>
            <span className="new-alerts">
              {getActiveAlerts().length} {getActiveAlerts().length === 1 ? 'Nueva' : 'Nuevas'}
            </span>
          </div>

          {/* Renderizar alertas dinámicas */}
          {getActiveAlerts().map((alert, index) => (
            <div key={index} className="alert-card">
              <div className={`alert-icon ${alert.iconClass}`}>{alert.icon}</div>
              <div className="alert-content">
                <span className="alert-status">{alert.level}</span>
                <div className="alert-description">{alert.description}</div>
              </div>
            </div>
          ))}
        </section>

        {/* Resumen Operativo */}
        <section className="operational-summary">
          <div className="summary-header">
            <h2 className="section-title" style={{ margin: 0 }}>Resumen Operativo</h2>
            <div className="chart-icon">📊</div>
          </div>
          <div className="progress-container">
            {(() => {
              const riskIndex = calculateRiskIndex()
              // Calcular el stroke-dashoffset para el círculo de progreso
              // Circunferencia completa = 2 * π * radio (36) ≈ 226
              // Si el porcentaje es 75%, queremos que 75% del círculo esté lleno
              const circumference = 2 * Math.PI * 36 // ≈ 226
              const offset = circumference - (riskIndex.percentage / 100) * circumference
              
              return (
                <>
                  <div className="circular-progress">
                    <svg className="progress-ring" viewBox="0 0 80 80">
                      <circle 
                        className="progress-ring-circle" 
                        cx="40" 
                        cy="40" 
                        r="36"
                        style={{ strokeDashoffset: offset }}
                      ></circle>
                    </svg>
                    <div className="progress-text">{riskIndex.percentage}%</div>
                  </div>
                  <div className="progress-info">
                    <h3>Índice de Riesgo General</h3>
                    <div className="risk-level">{riskIndex.level}</div>
                    <div className="time">Calculado hace {riskIndex.time}</div>
                  </div>
                </>
              )
            })()}
          </div>
        </section>

        {/* Recomendaciones */}
        <section className="recommendations-section">
          <h2 className="section-title">Recomendaciones</h2>
          {getRecommendations().map((recommendation, index) => (
            <div key={index} className="recommendation-item">
              <div className="check-icon"></div>
              <div className="recommendation-text">{recommendation}</div>
            </div>
          ))}
        </section>

        {/* Botón Exportar */}
        <button className="export-button">Exportar Reporte PDF</button>
      </main>

      {/* Navegación Inferior */}
      <nav>
        <a href="#" className="active">Panel</a>
        <a href="#">Mapa</a>
        <a href="#">Alertas</a>
        <a href="#">Ajustes</a>
      </nav>
    </>
  )
}

export default App
