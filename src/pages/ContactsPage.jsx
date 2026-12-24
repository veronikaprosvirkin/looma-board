import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Calendar, ExternalLink } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
import { postsService } from '../services/postsService';
import PostPreviewModal from '../components/board/PostPreviewModal';
import './ContactsPage.scss';
import MarkerClusterGroup from 'react-leaflet-cluster';

function createClusterIcon(cluster) {
  const count = cluster.getChildCount();
  return L.divIcon({
    html: `<span class="custom-cluster-pin__badge">${count}</span>`,
    className: 'custom-cluster-pin',
    iconSize: L.point(34, 34, true),
  });
}

function createMarkerIcon(status) {
  const cls = status === 'memory' ? 'is-memory' : 'is-plan';
  return L.divIcon({
    className: 'custom-map-pin',
    html: `<span class="custom-map-pin__dot ${cls}"></span>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
    popupAnchor: [0, -12],
  });
}

function MapFlyTo({ target }) {
  const map = useMap();

  useEffect(() => {
    if (target) {
      map.flyTo([target.lat, target.lng], 12, { duration: 0.8 });
    }
  }, [target, map]);

  return null;
}

export default function ContactsPage() {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPost, setSelectedPost] = useState(null);
  const [focusLocation, setFocusLocation] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'memory' | 'plan'

  useEffect(() => {
    async function loadPosts() {
      try {
        setIsLoading(true);
        const data = await postsService.getAllPosts();
        setPosts(data);
      } finally {
        setIsLoading(false);
      }
    }
    loadPosts();
  }, []);

  const locatedPosts = useMemo(
  () =>
    posts.filter(
      (post) =>
        post.status !== 'idea' &&
        typeof post.lat === 'number' &&
        typeof post.lng === 'number'
    ),
  [posts]
);

  const filteredPosts = useMemo(() => {
    if (statusFilter === 'all') return locatedPosts;
    return locatedPosts.filter((post) => post.status === statusFilter);
  }, [locatedPosts, statusFilter]);

  useEffect(() => {
    if (
      focusLocation &&
      statusFilter !== 'all' &&
      focusLocation.status !== statusFilter
    ) {
      setFocusLocation(null);
    }
  }, [statusFilter, focusLocation]);

  const defaultCenter = [49.4, 28.5]; // центр України

  if (isLoading) {
    return <div className="contacts-page">Завантаження мапи...</div>;
  }

  return (
    <div className="contacts-page">
      <div className="contacts-page__header">
        <div className="contacts-page__title-wrap">
          <h2>Мапа локацій</h2>
          <span className="contacts-page__count">
            {filteredPosts.length}{' '}
            {filteredPosts.length === 1 ? 'місце' : 'місць'}
          </span>
        </div>

        <div className="contacts-page__filters">
          <button
            type="button"
            className={statusFilter === 'all' ? 'is-active' : ''}
            onClick={() => setStatusFilter('all')}
          >
            Усі ({locatedPosts.length})
          </button>
          <button
            type="button"
            className={`is-memory ${statusFilter === 'memory' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('memory')}
          >
            Спогади ({locatedPosts.filter((p) => p.status === 'memory').length})
          </button>
          <button
            type="button"
            className={`is-plan ${statusFilter === 'plan' ? 'is-active' : ''}`}
            onClick={() => setStatusFilter('plan')}
          >
            Плани ({locatedPosts.filter((p) => p.status === 'plan').length})
          </button>
        </div>
      </div>

      <div className="contacts-page__layout">
        <div className="contacts-page__map-wrap">
          <MapContainer
            center={defaultCenter}
            zoom={6}
            className="contacts-page__map"
            scrollWheelZoom
          >
            <TileLayer
              attribution="Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ"
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}"
            />
            <TileLayer url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}" />

            <MapFlyTo target={focusLocation} />

            <MarkerClusterGroup
              chunkedLoading
              iconCreateFunction={createClusterIcon}
              maxClusterRadius={45}
            >
              {filteredPosts.map((post) => (
                <Marker
                  key={post.id}
                  position={[post.lat, post.lng]}
                  icon={createMarkerIcon(post.status)}
                >
                  <Popup className="map-popup">
                    <div className="map-popup__card">
                      {post.imageUrl && (
                        <img
                          src={post.imageUrl}
                          alt={post.title}
                          className="map-popup__img"
                        />
                      )}
                      <h4 className="map-popup__title">{post.title}</h4>
                      <p className="map-popup__meta">
                        <MapPin size={13} />
                        <span>{post.location}</span>
                      </p>
                      <p className="map-popup__meta">
                        <Calendar size={13} />
                        <span>{post.date}</span>
                      </p>
                      <button
                        type="button"
                        className="map-popup__btn"
                        onClick={() => setSelectedPost(post)}
                      >
                        <ExternalLink size={13} />
                        <span>Відкрити запис</span>
                      </button>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MarkerClusterGroup>
          </MapContainer>
        </div>

        <aside className="contacts-page__list">
          <h3>Збережені точки</h3>

          {filteredPosts.length === 0 ? (
            <p className="contacts-page__empty">
              Поки немає записів із координатами.
            </p>
          ) : (
            filteredPosts.map((post) => (
              <button
                key={post.id}
                type="button"
                className={`location-item ${
                  focusLocation?.id === post.id ? 'is-active' : ''
                }`}
                onClick={() => setFocusLocation(post)}
              >
                <span
                  className={`location-item__dot ${
                    post.status === 'memory' ? 'is-memory' : 'is-plan'
                  }`}
                />
                <div className="location-item__info">
                  <strong>{post.title}</strong>
                  <span>{post.location}</span>
                  <small>{post.date}</small>
                </div>
              </button>
            ))
          )}
        </aside>
      </div>

      <PostPreviewModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
      />
    </div>
  );
}