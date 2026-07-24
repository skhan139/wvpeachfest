import React, { useEffect, useRef, useState } from 'react';
import { collection, getDocs, updateDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { db, auth, storage } from '../utils/firebase';
import { ref as storageRef, uploadBytes, getDownloadURL } from 'firebase/storage';
import { VendorRegistration } from '../utils/types';
import './FairgroundsMap.css';
import { onAuthStateChanged, User } from 'firebase/auth';

// react-leaflet
import { MapContainer, TileLayer, CircleMarker, useMapEvents, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

// Workaround: some build environments/type versions cause JSX prop typing issues for react-leaflet.
// Cast these components to `any` wrappers so TSX prop checks don't fail during CI builds.
const MapContainerAny: any = MapContainer as any;
const TileLayerAny: any = TileLayer as any;
const CircleMarkerAny: any = CircleMarker as any;

type VendorWithId = VendorRegistration & { id: string };

const FairgroundsMap: React.FC = () => {
  const [vendors, setVendors] = useState<VendorWithId[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mapImageUrl, setMapImageUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [selectedVendorToPlace, setSelectedVendorToPlace] = useState<string | null>(null);
  const [mapInstance, setMapInstance] = useState<any>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      // Simple check: if signed in, treat as admin. Replace with role check if available.
      setIsAdmin(!!u);
    });
    const load = async () => {
      try {
        setLoading(true);
        const q = collection(db, 'vendors');
        const snap = await getDocs(q);
        const list: VendorWithId[] = [];
        snap.forEach((d) => list.push({ ...(d.data() as VendorRegistration), id: d.id } as VendorWithId));
        setVendors(list);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load vendors');
      } finally {
        setLoading(false);
      }
    };

    const loadMapSettings = async () => {
      try {
        const mapDoc = await getDoc(doc(db, 'settings', 'map'));
        if (mapDoc.exists()) {
          const data = mapDoc.data() as any;
          if (data.imageUrl) setMapImageUrl(data.imageUrl);
        }
      } catch (err) {
        console.warn('Failed to load map settings', err);
      }
    };

    load();
    loadMapSettings();

    return () => unsub();
  }, []);

  const handleSelectMapFile = async (file: File | null) => {
    if (!file) return;
    if (!isAdmin) {
      alert('Only admins can upload a map image');
      return;
    }

    setUploading(true);
    try {
      const storagePath = `maps/fairgrounds-${Date.now()}-${file.name}`;
      const r = storageRef(storage, storagePath);
      await uploadBytes(r, file);
      const url = await getDownloadURL(r);
      await setDoc(doc(db, 'settings', 'map'), { imageUrl: url });
      setMapImageUrl(url);
      alert('Map image uploaded and saved.');
    } catch (err) {
      console.error(err);
      alert('Failed to upload map image.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveMapImage = async () => {
    if (!isAdmin) return;
    if (!window.confirm('Remove the custom map image? This cannot be undone from the UI.')) return;
    try {
      await setDoc(doc(db, 'settings', 'map'), { imageUrl: '' });
      setMapImageUrl(null);
      alert('Map image removed.');
    } catch (err) {
      console.error(err);
      alert('Failed to remove map image.');
    }
  };

  // Map center - Mineral County Fairgrounds, Fort Ashby, WV (approx)
  const defaultCenter = { lat: 39.554, lng: -78.824 };

  function MapClickHandler() {
    useMapEvents({
      click: async (e) => {
        if (!selectedVendorToPlace) return;
        const { lat, lng } = e.latlng;
        // update local state
        setVendors(prev => prev.map(v => v.id === selectedVendorToPlace ? { ...v, geoPosition: { lat, lng } } : v));
        // persist to firestore
        try {
          await updateDoc(doc(db, 'vendors', selectedVendorToPlace), { geoPosition: { lat, lng } });
          alert('Vendor placed on map.');
        } catch (err) {
          console.error('Failed to save geoPosition', err);
          alert('Failed to save vendor position.');
        }
        setSelectedVendorToPlace(null);
      }
    });
    return null;
  }

  function ZoomControls() {
    const map = useMap();
    setMapInstance(map);
    return (
      <div className="leaflet-custom-zoom">
        <button onClick={() => map.zoomIn()} className="btn-small">+</button>
        <button onClick={() => map.zoomOut()} className="btn-small">−</button>
      </div>
    );
  }

  const getAutoPosition = (index: number) => {
    const cols = 6;
    const col = index % cols;
    const row = Math.floor(index / cols);
    const horizontalPadding = 10; // percent
    const verticalPadding = 8;
    const usableWidth = 100 - horizontalPadding * 2;
    const usableHeight = 100 - verticalPadding * 2;
    const x = horizontalPadding + (col / Math.max(1, cols - 1)) * usableWidth;
    const y = verticalPadding + row * 12; // 12% per row
    return { x, y };
  };

  const vendorPosition = (vendor: VendorWithId, index: number) => {
    if (vendor.mapPosition && typeof vendor.mapPosition.x === 'number' && typeof vendor.mapPosition.y === 'number') {
      return vendor.mapPosition;
    }
    return getAutoPosition(index);
  };

  const startDrag = (e: React.MouseEvent | React.TouchEvent, id: string) => {
    if (!editMode) return;
    e.preventDefault();
    setDraggingId(id);

    const move = (ev: MouseEvent | TouchEvent) => {
      const canvas = mapRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      let clientX: number;
      let clientY: number;
      if (ev instanceof TouchEvent) {
        clientX = ev.touches[0]?.clientX ?? 0;
        clientY = ev.touches[0]?.clientY ?? 0;
      } else {
        clientX = (ev as MouseEvent).clientX;
        clientY = (ev as MouseEvent).clientY;
      }

      const x = Math.min(98, Math.max(2, ((clientX - rect.left) / rect.width) * 100));
      const y = Math.min(98, Math.max(2, ((clientY - rect.top) / rect.height) * 100));

      setVendors(prev => prev.map(v => v.id === id ? { ...v, mapPosition: { x, y } } : v));
    };

    const up = async (ev: MouseEvent | TouchEvent) => {
      // save the position to firestore
      const v = vendors.find(item => item.id === id);
      if (v && v.mapPosition) {
        try {
          await updateDoc(doc(db, 'vendors', id), { mapPosition: v.mapPosition });
        } catch (err) {
          console.error('Failed to save map position', err);
        }
      }
      setDraggingId(null);
      window.removeEventListener('mousemove', move as any);
      window.removeEventListener('touchmove', move as any);
      window.removeEventListener('mouseup', up as any);
      window.removeEventListener('touchend', up as any);
    };

    window.addEventListener('mousemove', move as any);
    window.addEventListener('touchmove', move as any, { passive: false } as any);
    window.addEventListener('mouseup', up as any);
    window.addEventListener('touchend', up as any);
  };

  const hoveredVendor = vendors.find(v => v.id === hoveredId) || null;

  return (
    <div className="fairgrounds-map-page">
      <header className="map-header">
        <h1>Mineral County Fairgrounds — Interactive Map</h1>
        <p className="map-subtitle">Hover markers to view vendor locations. Positions can be set on vendor records using `mapPosition` (x/y percent).</p>
      </header>

      <div className="map-content">
        {loading ? (
          <div>Loading map...</div>
        ) : error ? (
          <div className="error-message">{error}</div>
        ) : (
          <div className="map-container">
            <div className={`map-canvas ${editMode ? 'editing' : ''}`} style={{ position: 'relative' }}>
              {/* If a static map image exists, show it as background behind the real map */}
              {mapImageUrl && (
                <div className="map-image-backdrop" style={{ backgroundImage: `url(${mapImageUrl})`, position: 'absolute', inset: 0, backgroundSize: 'cover', backgroundPosition: 'center', zIndex: 0 }} />
              )}

              <MapContainerAny center={[defaultCenter.lat, defaultCenter.lng]} zoom={17} style={{ height: '640px', width: '100%', zIndex: 1 }}>
                <TileLayerAny
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <MapClickHandler />
                <ZoomControls />

                {vendors.map((v) => (
                  v.geoPosition ? (
                    <CircleMarkerAny
                      key={v.id}
                      center={[v.geoPosition.lat, v.geoPosition.lng]}
                      radius={8}
                      pathOptions={{ color: '#FB7A00', fillColor: '#FF9A3C', fillOpacity: 0.9 }}
                      eventHandlers={{
                        mouseover: () => setHoveredId(v.id),
                        mouseout: () => setHoveredId(null),
                      }}
                    />
                  ) : null
                ))}
              </MapContainerAny>
            </div>
            {/* Map controls (edit toggle) */}
            <div className="map-controls">
              {isAdmin && (
                <div className="edit-controls">
                  <button className={`map-edit-btn ${editMode ? 'active' : ''}`} onClick={() => setEditMode((s) => !s)}>
                    {editMode ? 'Finish Editing' : 'Edit Map'}
                  </button>
                  {editMode && <div className="edit-hint">Drag markers to reposition vendors. Positions save on drop.</div>}

                  <div style={{ marginTop: 8 }}>
                    <label className="btn-small" style={{ display: 'inline-block', cursor: 'pointer' }}>
                      {uploading ? 'Uploading...' : 'Upload Map Image'}
                      <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => handleSelectMapFile(e.target.files?.[0] ?? null)} />
                    </label>
                    {mapImageUrl && <button className="btn-small" style={{ marginLeft: 8 }} onClick={handleRemoveMapImage}>Remove Map</button>}
                  </div>
                </div>
              )}
            </div>
            <aside className="map-legend">
              <h3>Vendors ({vendors.length})</h3>
              <ul>
                {vendors.map((v, i) => (
                    <li
                      key={v.id}
                      className="legend-item"
                      onMouseEnter={() => setHoveredId(v.id)}
                      onMouseLeave={() => setHoveredId(null)}
                      onClick={() => {
                        // Go to vendor location on the map when clicked
                        if (v.geoPosition && mapInstance) {
                          mapInstance.flyTo([v.geoPosition.lat, v.geoPosition.lng], 18);
                          setHoveredId(v.id);
                        } else if (v.geoPosition && !mapInstance) {
                          setHoveredId(v.id);
                          alert('Map not ready yet.');
                        } else {
                          alert('This vendor has no pinned geo coordinates. Use "Place on map" to set a location.');
                        }
                      }}
                    >
                    <span className="legend-dot" />
                    <div className="legend-info">
                      <div className="legend-name">{v.businessName || v.ownerFullName}</div>
                      <div className="legend-email">{v.email}</div>
                    </div>
                    <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                      {isAdmin && (
                        <button
                          className="btn-small"
                          onClick={() => {
                            setSelectedVendorToPlace(v.id);
                            alert('Click on the map to place or reposition this vendor.');
                          }}
                        >
                          {v.geoPosition ? 'Reposition' : 'Place on map'}
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default FairgroundsMap;
