import 'leaflet/dist/leaflet.css';

import L from 'leaflet';
import { useEffect, useRef } from 'react';

export interface MapMarker {
    lat: number;
    lng: number;
    title: string;
    subtitle?: string;
}

interface MapViewProps {
    markers: MapMarker[];
    /** When given, clicking the map reports the clicked coordinates, as in a location picker. */
    onPick?: (lat: number, lng: number) => void;
    className?: string;
}

const damascus: L.LatLngTuple = [33.5138, 36.2765];

export default function MapView({ markers, onPick, className = 'h-80' }: MapViewProps) {
    const container = useRef<HTMLDivElement>(null);
    const map = useRef<L.Map | null>(null);
    const layer = useRef<L.LayerGroup | null>(null);
    const pick = useRef(onPick);
    pick.current = onPick;

    useEffect(() => {
        if (!container.current) {
            return;
        }

        map.current = L.map(container.current).setView(damascus, 12);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap',
        }).addTo(map.current);
        layer.current = L.layerGroup().addTo(map.current);
        map.current.on('click', (event: L.LeafletMouseEvent) => pick.current?.(event.latlng.lat, event.latlng.lng));

        return () => {
            map.current?.remove();
            map.current = null;
        };
    }, []);

    useEffect(() => {
        if (!map.current || !layer.current) {
            return;
        }

        layer.current.clearLayers();
        markers.forEach((marker) => {
            const popup = marker.subtitle
                ? `<strong>${marker.title}</strong><br>${marker.subtitle}`
                : `<strong>${marker.title}</strong>`;
            L.circleMarker([marker.lat, marker.lng], {
                radius: 8,
                color: '#0d1117',
                weight: 2,
                fillColor: '#0ea5e9',
                fillOpacity: 1,
            })
                .bindPopup(popup)
                .addTo(layer.current!);
        });

        if (markers.length === 1) {
            map.current.setView([markers[0].lat, markers[0].lng], 14);
        } else if (markers.length > 1) {
            map.current.fitBounds(L.latLngBounds(markers.map((marker) => [marker.lat, marker.lng])), {
                padding: [24, 24],
            });
        }
    }, [markers]);

    return (
        <div ref={container} className={`w-full overflow-hidden rounded-lg border border-velvet-border ${className}`} />
    );
}
