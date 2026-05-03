import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import './RouteMap.css';

// Fix para los íconos de leaflet en React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Coordenadas fijas para ciudades de Bolivia
const CITY_COORDS = {
  'SUCRE': [-19.0333, -65.2627],
  'COCHABAMBA': [-17.3895, -66.1568],
  'LA PAZ': [-16.5000, -68.1193],
  'SANTA CRUZ': [-17.8146, -63.1361],
  'ORURO': [-17.9833, -67.1500],
  'POTOSI': [-19.5836, -65.7531],
  'TARIJA': [-21.5355, -64.7296]
};

const DEFAULT_CENTER = [-17.0, -65.0]; // Centro de Bolivia

// Componente utilitario para auto-ajustar el mapa a la ruta
const MapBounds = ({ bounds }) => {
  const map = useMap();
  useEffect(() => {
    if (bounds && bounds.length > 0) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [bounds, map]);
  return null;
};

const RouteMap = ({ viajes }) => {
  // Extraemos todas las rutas únicas de los viajes para dibujarlas
  const routesToDraw = viajes.map(v => {
    const orig = v.ruta?.origen?.toUpperCase();
    const dest = v.ruta?.destino?.toUpperCase();
    return {
      id: v.id,
      origen: orig,
      destino: dest,
      coordsO: CITY_COORDS[orig],
      coordsD: CITY_COORDS[dest]
    };
  }).filter(r => r.coordsO && r.coordsD);

  const allBounds = [];
  routesToDraw.forEach(r => {
    allBounds.push(r.coordsO);
    allBounds.push(r.coordsD);
  });

  return (
    <div className="route-map-wrapper">
      <MapContainer 
        center={DEFAULT_CENTER} 
        zoom={6} 
        scrollWheelZoom={false}
        className="leaflet-map-container"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        {routesToDraw.map((route, i) => (
          <React.Fragment key={`route-${i}`}>
            <Marker position={route.coordsO}>
              <Popup><strong>Origen:</strong> {route.origen}</Popup>
            </Marker>
            <Marker position={route.coordsD}>
              <Popup><strong>Destino:</strong> {route.destino}</Popup>
            </Marker>
            <Polyline 
              positions={[route.coordsO, route.coordsD]} 
              color="var(--primary-color)" 
              weight={4} 
              opacity={0.7}
              dashArray="10, 10" 
            />
          </React.Fragment>
        ))}

        {allBounds.length > 0 && <MapBounds bounds={allBounds} />}
      </MapContainer>
    </div>
  );
};

export default RouteMap;
