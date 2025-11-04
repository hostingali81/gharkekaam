'use client';

import { useState, useCallback } from 'react';
import { MapPin, Navigation } from 'lucide-react';
import Button from './ui/Button';

interface MapPickerProps {
  onLocationSelect: (lat: number, lng: number, address: string) => void;
  initialLat?: number;
  initialLng?: number;
}

export default function MapPicker({ onLocationSelect, initialLat = 28.6139, initialLng = 77.2090 }: MapPickerProps) {
  const [selectedLocation, setSelectedLocation] = useState({ lat: initialLat, lng: initialLng });
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);

  const getCurrentLocation = useCallback(() => {
    setLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setSelectedLocation({ lat: latitude, lng: longitude });
          reverseGeocode(latitude, longitude);
          setLoading(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to get your location. Please select manually on map.');
          setLoading(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser');
      setLoading(false);
    }
  }, []);

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      // Using OpenStreetMap Nominatim for reverse geocoding (free, no API key needed)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      if (data.display_name) {
        setAddress(data.display_name);
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
    }
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Simple coordinate calculation (this is a simplified version)
    // In production, use actual Google Maps API
    const lat = selectedLocation.lat + (y - 200) / 1000;
    const lng = selectedLocation.lng + (x - 200) / 1000;
    
    setSelectedLocation({ lat, lng });
    reverseGeocode(lat, lng);
  };

  const handleConfirm = () => {
    onLocationSelect(selectedLocation.lat, selectedLocation.lng, address);
  };

  const openGoogleMaps = () => {
    window.open(
      `https://www.google.com/maps/@${selectedLocation.lat},${selectedLocation.lng},15z`,
      '_blank'
    );
  };

  return (
    <div className="space-y-4">
      {/* Map Display */}
      <div className="relative">
        <div
          onClick={handleMapClick}
          className="w-full h-64 bg-gray-200 rounded-lg overflow-hidden cursor-crosshair relative border-2 border-gray-300"
          style={{
            backgroundImage: `url(https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/${selectedLocation.lng},${selectedLocation.lat},13,0/400x300@2x?access_token=pk.eyJ1IjoibWFwYm94IiwiYSI6ImNpejY4NXVycTA2emYycXBndHRqcmZ3N3gifQ.rJcFIG214AriISLbB6B5aw)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          {/* Center Marker */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-full">
            <MapPin className="h-10 w-10 text-red-600 drop-shadow-lg" fill="currentColor" />
          </div>
          
          {/* Overlay */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-4">
            <p className="text-white text-sm">Click on map to select location</p>
          </div>
        </div>
      </div>

      {/* Coordinates Display */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <p className="text-sm text-gray-600 mb-2">Selected Location:</p>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-gray-500">Latitude:</span>
            <span className="ml-2 font-semibold">{selectedLocation.lat.toFixed(6)}</span>
          </div>
          <div>
            <span className="text-gray-500">Longitude:</span>
            <span className="ml-2 font-semibold">{selectedLocation.lng.toFixed(6)}</span>
          </div>
        </div>
        {address && (
          <p className="text-sm text-gray-700 mt-2">
            <span className="text-gray-500">Address:</span> {address}
          </p>
        )}
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-4">
        <Button onClick={getCurrentLocation} loading={loading} variant="secondary">
          <Navigation className="h-4 w-4 mr-2" />
          Use Current Location
        </Button>
        <Button onClick={openGoogleMaps} variant="secondary">
          <MapPin className="h-4 w-4 mr-2" />
          Open in Google Maps
        </Button>
      </div>

      <Button onClick={handleConfirm} fullWidth>
        Confirm Location
      </Button>

      {/* Info */}
      <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
        <p className="text-xs text-blue-800">
          💡 <strong>Tip:</strong> Click "Use Current Location" for automatic detection, 
          or click on the map to manually select your location. You can also open Google Maps for precise selection.
        </p>
      </div>
    </div>
  );
}
