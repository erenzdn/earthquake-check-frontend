import React, { useEffect } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const pinIcon = L.divIcon({
  className: "map-pin",
  iconSize: [26, 34],
  iconAnchor: [13, 34]
});

// Konum izni verilmezse harita İstanbul'dan başlar.
const defaultCenter = { lat: 41.052228, lng: 28.929618 }; 

function LocationMarker({ position, setPosition }) {
  const map = useMapEvents({
    click: (e) => {
      setPosition(e.latlng);
      map.flyTo(e.latlng, map.getZoom());
    },
  });

  return position === null ? null : (
    <Marker 
      position={position}
      icon={pinIcon}
      interactive={false}
    />
  );
}

function Map({ selectedPosition, setSelectedPosition }) {
  // Konum izni verilirse ve henüz bir yer seçilmediyse haritayı oradan başlat.
  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      ({ coords }) => {
        setSelectedPosition((current) => current || { lat: coords.latitude, lng: coords.longitude });
      },
      () => {}
    );
  }, [setSelectedPosition]);

  return (
    <MapContainer
      center={selectedPosition || defaultCenter}
      zoom={13}
      scrollWheelZoom={true}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <LocationMarker position={selectedPosition} setPosition={setSelectedPosition} />
    </MapContainer>
  );
}

export default Map;
