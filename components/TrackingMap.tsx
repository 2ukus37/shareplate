import React, { useState, useEffect, useRef } from 'react';
import { FoodPost } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
// FIX: Import the missing TrackIcon component.
import { VanIcon, UserIcon, XCircleIcon, TrackIcon } from './Icons';

// Declare Leaflet's global object 'L' to satisfy TypeScript.
declare const L: any;

interface TrackingMapProps {
  post: FoodPost;
  onClose: () => void;
  isLive: boolean;
}

type Position = { lat: number; lng: number };

export const TrackingMap: React.FC<TrackingMapProps> = ({ post, onClose, isLive }) => {
    const { t } = useLanguage();
    const { theme } = useTheme();

    const mapRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any | null>(null);
    const tileLayerRef = useRef<any | null>(null);
    const donorMarkerRef = useRef<any | null>(null);
    const receiverMarkerRef = useRef<any | null>(null);
    // FIX: The return type of setInterval in the browser is 'number', not 'NodeJS.Timeout'.
    const simulationIntervalRef = useRef<number | null>(null);
    const watchIdRef = useRef<number | null>(null);
    
    const [donorPosition, setDonorPosition] = useState<Position | null>(post.latitude && post.longitude ? { lat: post.latitude, lng: post.longitude } : null);
    const [receiverPosition, setReceiverPosition] = useState<Position | null>(null);
    const [locationError, setLocationError] = useState<string | null>(null);

    // Get Receiver's location
    useEffect(() => {
        if (!isLive) return;

        watchIdRef.current = navigator.geolocation.watchPosition(
            (position) => {
                setReceiverPosition({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                });
                setLocationError(null);
            },
            () => setLocationError(t('location_unavailable')),
            { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
        );
        
        return () => {
             if (watchIdRef.current) {
                navigator.geolocation.clearWatch(watchIdRef.current);
            }
        };
    }, [isLive, t]);

    // Simulate Donor's movement
    useEffect(() => {
        if (!isLive || !donorPosition) return;
        
        simulationIntervalRef.current = setInterval(() => {
            setDonorPosition(prev => {
                if (!prev) return prev;
                return {
                    lat: prev.lat + (Math.random() - 0.5) * 0.0002,
                    lng: prev.lng + (Math.random() - 0.5) * 0.0002,
                };
            });
        }, 3000);

        return () => {
            if (simulationIntervalRef.current) {
                clearInterval(simulationIntervalRef.current);
            }
        };
    }, [isLive, donorPosition]);
    
    // Initialize and update map
    useEffect(() => {
        if (!mapRef.current || typeof L === 'undefined' || !donorPosition || !isLive) return;

        // Initialize map
        if (!mapInstanceRef.current) {
            const map = L.map(mapRef.current).setView([donorPosition.lat, donorPosition.lng], 15);
            mapInstanceRef.current = map;
        }
        
        const map = mapInstanceRef.current;
        
        // Update tile layer based on theme
        const tileProviders = {
            light: { url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png' },
            dark: { url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' },
            ocean: { url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png' }
        };
        const currentProvider = tileProviders[theme] || tileProviders.dark;
        if (tileLayerRef.current) {
            map.removeLayer(tileLayerRef.current);
        }
        tileLayerRef.current = L.tileLayer(currentProvider.url).addTo(map);

        // FIX: Use raw SVG strings for icons to avoid runtime errors from rendering React components to string.
        const vanIconSVG = `<svg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M20 18.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM9 18.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z' /><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 11h14.5a2.5 2.5 0 012.5 2.5v0a2.5 2.5 0 01-2.5 2.5H9' /><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M16.5 16H2V6a1 1 0 011-1h11a1 1 0 011 1v2.5' /><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M14.5 5H22v5.5' /></svg>`;
        const userIconSVG = `<svg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='currentColor'><path stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' /></svg>`;
        
        const donorIcon = L.divIcon({ className: 'custom-icon-donor', html: `<div class="marker-wrapper"><div class="marker-pulse"></div><div class="marker-icon">${vanIconSVG}</div></div>`, iconSize: [40, 40], iconAnchor: [20, 20] });
        const receiverIcon = L.divIcon({ className: 'custom-icon-receiver', html: `<div class="marker-wrapper"><div class="marker-icon">${userIconSVG}</div></div>`, iconSize: [40, 40], iconAnchor: [20, 20] });
        
        if (donorMarkerRef.current) {
            donorMarkerRef.current.setLatLng([donorPosition.lat, donorPosition.lng]);
        } else {
            donorMarkerRef.current = L.marker([donorPosition.lat, donorPosition.lng], { icon: donorIcon }).addTo(map).bindPopup(t('donor_location'));
        }
        
        if (receiverPosition) {
            if (receiverMarkerRef.current) {
                receiverMarkerRef.current.setLatLng([receiverPosition.lat, receiverPosition.lng]);
            } else {
                receiverMarkerRef.current = L.marker([receiverPosition.lat, receiverPosition.lng], { icon: receiverIcon }).addTo(map).bindPopup(t('your_location'));
            }
            
            const bounds = L.latLngBounds([donorPosition.lat, donorPosition.lng], [receiverPosition.lat, receiverPosition.lng]);
            map.fitBounds(bounds, { padding: [50, 50] });
        } else {
            map.setView([donorPosition.lat, donorPosition.lng], 15);
        }
        
        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
            }
        };

    }, [donorPosition, receiverPosition, theme, t, isLive]);

    return (
         <div className="fixed inset-0 bg-[var(--color-primary)] bg-opacity-95 z-50 flex flex-col p-4">
             <style>{`
                .custom-icon-donor .marker-wrapper, .custom-icon-receiver .marker-wrapper {
                    position: relative;
                    width: 40px;
                    height: 40px;
                }
                .custom-icon-donor .marker-icon, .custom-icon-receiver .marker-icon {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    border: 2px solid white;
                    box-shadow: 0 2px 5px var(--color-shadow);
                    position: relative;
                    z-index: 2;
                }
                .custom-icon-donor .marker-icon {
                    background-color: var(--color-accent);
                    color: white;
                }
                .custom-icon-receiver .marker-icon {
                    background-color: var(--color-accent-secondary);
                    color: white;
                }
                .custom-icon-donor .marker-icon svg, .custom-icon-receiver .marker-icon svg {
                    width: 20px;
                    height: 20px;
                }
                .custom-icon-donor .marker-pulse {
                    position: absolute;
                    width: 100%;
                    height: 100%;
                    border-radius: 50%;
                    background-color: var(--color-accent);
                    animation: pulse 1.5s infinite;
                    z-index: 1;
                }
                @keyframes pulse {
                    0% { transform: scale(1); opacity: 0.5; }
                    100% { transform: scale(2); opacity: 0; }
                }
                .leaflet-popup-content-wrapper, .leaflet-popup-tip {
                    background-color: var(--color-secondary);
                    color: var(--color-text-primary);
                }
            `}</style>
             <header className="flex-shrink-0 flex items-center justify-between pb-4">
                <div className="text-center flex-1">
                    <h2 className="text-xl font-bold text-[var(--color-text-primary)]">{t('live_tracking_title')}</h2>
                    <p className="text-sm text-[var(--color-text-secondary)]">{post.title}</p>
                </div>
                <button onClick={onClose} className="text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition">
                    <XCircleIcon className="w-8 h-8"/>
                </button>
             </header>

            <main className="flex-1 bg-[var(--color-secondary)] rounded-lg overflow-hidden relative">
                 {!isLive ? (
                     <div className="w-full h-full flex flex-col items-center justify-center text-center p-4">
                        <TrackIcon className="w-16 h-16 text-[var(--color-text-secondary)] mb-4" />
                        <p className="font-semibold text-[var(--color-text-primary)]">{t('donor_not_sharing')}</p>
                     </div>
                 ) : locationError ? (
                     <div className="w-full h-full flex flex-col items-center justify-center text-center p-4">
                        <UserIcon className="w-16 h-16 text-[var(--color-danger)] mb-4" />
                        <p className="font-semibold text-[var(--color-danger)]">{locationError}</p>
                     </div>
                 ) : !receiverPosition ? (
                     <div className="w-full h-full flex flex-col items-center justify-center text-center p-4">
                        <UserIcon className="w-16 h-16 text-[var(--color-text-secondary)] animate-pulse mb-4" />
                        <p className="font-semibold text-[var(--color-text-primary)]">{t('waiting_for_location')}</p>
                     </div>
                 ) : (
                    <div ref={mapRef} className="w-full h-full" />
                 )}
            </main>
         </div>
    );
};