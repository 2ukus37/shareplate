

import React, { useState, useEffect, useRef } from 'react';
import ReactDOM from 'react-dom/client';
import { FoodPost } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { LocationMarkerIcon } from './Icons';

// Declare Leaflet's global object 'L' to satisfy TypeScript.
declare const L: any;

interface MapViewProps {
  posts: FoodPost[];
  onClaim: (post: FoodPost) => void;
}

interface UserLocation {
    latitude: number;
    longitude: number;
}

// A custom component to render inside the Leaflet Popup
const LeafletPopup: React.FC<{ post: FoodPost; onClaim: () => void }> = ({ post, onClaim }) => {
    const { t } = useLanguage();
    return (
        <div className="p-0 font-sans" style={{ color: "var(--color-text-primary)"}}>
            <p className="font-bold text-md mb-1">{post.title}</p>
            <p className="text-xs text-[var(--color-text-secondary)] mb-2">{t('pickup_at')}: {post.location}</p>
            <button
                onClick={onClaim}
                className="w-full bg-[var(--color-accent)] text-[var(--color-text-inverted)] font-bold py-1.5 px-3 rounded-md text-sm hover:bg-[var(--color-accent-hover)] transition"
            >
                {t('claim_now')}
            </button>
        </div>
    );
};


const MapPostListItem: React.FC<{post: FoodPost; index: number; onClaim: (post: FoodPost) => void;}> = ({ post, index, onClaim }) => {
    const { t } = useLanguage();
    return (
        <div className="flex items-center gap-4 p-3 bg-[var(--color-tertiary)] rounded-lg">
            <span className="flex items-center justify-center w-8 h-8 text-sm font-bold rounded-full bg-[var(--color-border)] text-[var(--color-text-primary)]">
                {index + 1}
            </span>
            <div className="flex-1">
                <p className="font-bold text-[var(--color-text-primary)]">{post.title}</p>
                <p className="text-xs text-[var(--color-text-secondary)]">{t('pickup_at')}: {post.location}</p>
            </div>
            <button
                onClick={() => onClaim(post)}
                className="bg-[var(--color-accent)] text-[var(--color-text-inverted)] font-bold py-2 px-3 rounded-lg text-sm hover:bg-[var(--color-accent-hover)] transition"
            >
                {t('claim_now')}
            </button>
        </div>
    );
};

export const MapView: React.FC<MapViewProps> = ({ posts, onClaim }) => {
  const { t } = useLanguage();
  const { theme } = useTheme();
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any | null>(null);
  const tileLayerRef = useRef<any | null>(null);
  const markersLayerRef = useRef<any | null>(null);

  const postsWithCoords = posts.filter(p => p.latitude && p.longitude);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
          setLocationError(null);
        },
        () => {
          setLocationError(t('location_unavailable'));
        }
      );
    } else {
      setLocationError("Geolocation is not supported by this browser.");
    }
  }, [t]);

  useEffect(() => {
    if (!mapRef.current || !userLocation || typeof L === 'undefined') return;
    
    // Initialize map on first render
    if (!mapInstanceRef.current) {
        const map = L.map(mapRef.current, {
            zoomControl: false, // Add it later manually
        }).setView([userLocation.latitude, userLocation.longitude], 13);
        L.control.zoom({ position: 'topright' }).addTo(map);

        mapInstanceRef.current = map;

        // Add user location marker
        L.circleMarker([userLocation.latitude, userLocation.longitude], {
            radius: 8,
            fillColor: 'var(--color-accent-secondary)',
            color: 'white',
            weight: 2,
            opacity: 1,
            fillOpacity: 1
        }).bindPopup(t('user_location')).addTo(map);

        // Custom function to create cluster icons
        const createClusterIcon = (cluster: any) => {
            const count = cluster.getChildCount();
            let sizeClass = 'marker-cluster-small';
            if (count > 20) sizeClass = 'marker-cluster-medium';
            if (count > 50) sizeClass = 'marker-cluster-large';

            return L.divIcon({
                html: `<div><span>${count}</span></div>`,
                className: `custom-marker-cluster ${sizeClass}`,
                iconSize: L.point(40, 40)
            });
        };
        
        markersLayerRef.current = L.markerClusterGroup({
            iconCreateFunction: createClusterIcon,
            spiderfyOnMaxZoom: true,
            showCoverageOnHover: true,
            zoomToBoundsOnClick: true,
        }).addTo(map);

        // Cleanup on component unmount
        return () => {
            map.remove();
            mapInstanceRef.current = null;
        };
    }

    const map = mapInstanceRef.current;

    // --- Tile Layer Management ---
    const tileProviders = {
        light: {
            url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
            options: { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }
        },
        dark: {
            url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
            options: { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>' }
        },
        ocean: {
            url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
            options: { attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>' }
        }
    };
    
    const currentProvider = tileProviders[theme] || tileProviders.dark;
    
    if (tileLayerRef.current) {
        map.removeLayer(tileLayerRef.current);
    }
    
    tileLayerRef.current = L.tileLayer(currentProvider.url, currentProvider.options).addTo(map);


    // --- Marker Management ---
    if (markersLayerRef.current) {
        markersLayerRef.current.clearLayers();
        postsWithCoords.forEach((post, index) => {
            const icon = L.divIcon({
                className: 'leaflet-div-icon',
                html: `<div class="custom-marker">${index + 1}</div>`,
                iconSize: [32, 32],
                iconAnchor: [16, 16],
            });

            const marker = L.marker([post.latitude!, post.longitude!], { icon });
            marker.addTo(markersLayerRef.current);

            marker.on('click', () => {
                const popupNode = document.createElement('div');
                const root = ReactDOM.createRoot(popupNode);
                root.render(
                    <LeafletPopup post={post} onClaim={() => {
                        onClaim(post);
                        map.closePopup();
                    }} />
                );
                marker.bindPopup(popupNode).openPopup();
                
                // Cleanup React root when popup is closed
                map.once('popupclose', () => {
                    root.unmount();
                });
            });
        });
    }

  }, [userLocation, postsWithCoords, t, onClaim, theme]);


  if (locationError) {
    return (
      <div className="text-center py-10 bg-[var(--color-secondary)] rounded-lg">
        <LocationMarkerIcon className="w-12 h-12 text-[var(--color-danger)] mx-auto mb-4" />
        <p className="text-[var(--color-danger)] font-semibold">{t('location_unavailable')}</p>
      </div>
    );
  }

  if (!userLocation) {
    return (
      <div className="text-center py-10 bg-[var(--color-secondary)] rounded-lg">
        <p className="text-[var(--color-text-primary)] font-semibold">{t('finding_location')}</p>
      </div>
    );
  }
  
  if (postsWithCoords.length === 0) {
      return (
        <div className="text-center py-10 bg-[var(--color-secondary)] rounded-lg">
            <p className="text-[var(--color-text-primary)] font-semibold">{t('no_available_food')}</p>
            <p className="text-sm text-[var(--color-text-secondary)] mt-2">{t('check_back_later')}</p>
        </div>
      )
  }

  return (
    <div className="bg-[var(--color-secondary)] rounded-lg shadow-lg overflow-hidden">
      <style>{`
        .leaflet-div-icon {
            background-color: transparent;
            border: none;
        }
        .custom-marker {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background-color: var(--color-danger);
            color: white;
            font-weight: bold;
            font-size: 14px;
            border: 2px solid white;
            box-shadow: 0 2px 5px var(--color-shadow);
        }
        .leaflet-popup-content-wrapper {
            background-color: var(--color-secondary);
            color: var(--color-text-primary);
            border-radius: 8px;
            box-shadow: 0 4px 12px var(--color-shadow);
        }
        .leaflet-popup-content {
            margin: 12px;
        }
        .leaflet-popup-tip {
            background-color: var(--color-secondary);
        }
        .leaflet-popup-close-button {
            color: var(--color-text-secondary) !important;
            padding: 4px 4px 0 0 !important;
        }
        .leaflet-popup-close-button:hover {
            color: var(--color-text-primary) !important;
        }
        /* Marker Cluster Styles */
        .custom-marker-cluster {
            background-clip: padding-box;
            border-radius: 50%;
            transition: background-color 0.2s ease-in-out;
        }
        .custom-marker-cluster div {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 32px;
            height: 32px;
            margin-left: 4px;
            margin-top: 4px;
            font-weight: bold;
            font-size: 14px;
            border-radius: 50%;
            color: var(--color-text-inverted);
            background-color: var(--color-accent);
            border: 2px solid color-mix(in srgb, var(--color-accent-hover) 80%, white);
        }
        .marker-cluster-small {
            background-color: color-mix(in srgb, var(--color-accent) 30%, transparent);
        }
        .marker-cluster-medium {
             background-color: color-mix(in srgb, var(--color-accent) 50%, transparent);
        }
        .marker-cluster-large {
             background-color: color-mix(in srgb, var(--color-accent) 70%, transparent);
        }
        .leaflet-cluster-spider-leg {
            stroke: var(--color-accent);
            stroke-width: 2px;
            stroke-dasharray: 5, 5;
        }
      `}</style>
      <div className="p-4 border-b border-[var(--color-border)]">
        <h2 className="text-xl font-bold text-center text-[var(--color-text-primary)]">{t('map_view_title')}</h2>
      </div>
      
      <div ref={mapRef} style={{ width: '100%', height: '400px' }} className="bg-[var(--color-tertiary)]" />

      <div className="p-4 space-y-3 max-h-96 overflow-y-auto">
        {postsWithCoords.map((post, index) => (
            <MapPostListItem key={post.id} post={post} index={index} onClaim={onClaim} />
        ))}
      </div>
    </div>
  );
};