// Componente de Mapa usando react-leaflet
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Leaflet necesita iconos específicos, los configuramos aquí
// Por defecto Leaflet busca iconos en una ruta que puede no existir
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

/**
 * Componente MapComponent
 * Muestra un mapa interactivo de Leaflet
 * 
 * @param {number} lat - Latitud de la ubicación
 * @param {number} lon - Longitud de la ubicación
 * @param {string} locationName - Nombre de la ubicación para mostrar en el marcador
 */
function MapComponent({ lat, lon, locationName }) {
  // useRef nos permite guardar una referencia al contenedor del mapa
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)

  useEffect(() => {
    // Solo creamos el mapa si tenemos coordenadas válidas
    if (!lat || !lon) return

    // Si el mapa ya existe, solo actualizamos su posición
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView([lat, lon], mapInstanceRef.current.getZoom())
      
      // Actualizamos el marcador si existe
      if (mapInstanceRef.current.marker) {
        mapInstanceRef.current.marker.setLatLng([lat, lon])
      }
      return
    }

    // Si no existe el mapa, lo creamos
    if (mapRef.current && !mapInstanceRef.current) {
      // Creamos el mapa en el div con ref="mapRef"
      // [lat, lon] = coordenadas iniciales
      // 13 = nivel de zoom inicial (más alto = más cerca)
      const map = L.map(mapRef.current).setView([lat, lon], 13)

      // Agregamos las capas de tiles (las imágenes del mapa)
      // OpenStreetMap es gratuito y no requiere API key
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map)

      // Agregamos un marcador en la ubicación
      const marker = L.marker([lat, lon]).addTo(map)
      
      // Agregamos un popup al marcador con el nombre de la ubicación
      if (locationName) {
        marker.bindPopup(`<b>${locationName}</b>`).openPopup()
      }

      // Guardamos la instancia del mapa y el marcador para poder actualizarlos
      mapInstanceRef.current = map
      mapInstanceRef.current.marker = marker
    }

    // Cleanup: cuando el componente se desmonta, eliminamos el mapa
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [lat, lon, locationName]) // Se ejecuta cuando cambian las coordenadas o el nombre

  // Retornamos el div donde se renderizará el mapa
  // Es importante que tenga una altura definida (se define en CSS)
  return <div ref={mapRef} className="leaflet-map-container" />
}

export default MapComponent
