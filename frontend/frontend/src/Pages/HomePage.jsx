import React, { useState, useEffect } from 'react';
import { destinationAPI } from '../Services/api';
import MapView from '../Components/MapView';

/* ============================= */
/* Destination Card */
/* ============================= */
function DestinationCard({ dest, onSelect }) {
  return (
    <div
      className="card fade-in"
      style={{
        cursor: 'pointer',
        overflow: 'hidden',
        transition: 'all .25s'
      }}
      onClick={() => onSelect(dest)}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
      }}
    >
      {/* IMAGE */}
      <div style={{ height: '180px', position: 'relative' }}>
        <img
          src={dest.image_url}
          alt={dest.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block'
          }}
        />

        {/* overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to bottom, rgba(0,0,0,.08), rgba(0,0,0,.55))'
          }}
        />

        {/* state */}
        <span
          className="badge badge-saffron"
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            zIndex: 2
          }}
        >
          {dest.state}
        </span>

        {/* name */}
        <h3
          style={{
            position: 'absolute',
            left: '1rem',
            bottom: '1rem',
            color: '#fff',
            margin: 0,
            zIndex: 2,
            fontSize: '1.35rem',
            fontWeight: 700
          }}
        >
          {dest.name}
        </h3>
      </div>

      {/* details */}
      <div style={{ padding: '1rem' }}>
        <p
          style={{
            color: '#666',
            fontSize: '.85rem',
            lineHeight: 1.6,
            minHeight: '48px'
          }}
        >
          {dest.description}
        </p>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '.8rem'
          }}
        >
          <span style={{ fontSize: '.8rem', color: 'teal' }}>
            🗓 {dest.best_time_to_visit}
          </span>

          <button className="btn btn-primary btn-sm">
            Plan Trip →
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================= */
/* Destination Detail Modal */
/* ============================= */
function DestinationDetail({ dest, onClose }) {
  const markers = [
    {
      lat: dest.latitude,
      lng: dest.longitude,
      name: dest.name,
      type: 'destination',
      popup: dest.state
    }
  ];

  return (
    <div
      className="card"
      style={{
        background: '#fff',
        borderRadius: '16px',
        overflow: 'hidden'
      }}
    >
      {/* image */}
      <div style={{ height: '250px', position: 'relative' }}>
        <img
          src={dest.image_url}
          alt={dest.name}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover'
          }}
        />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(to bottom, rgba(0,0,0,.1), rgba(0,0,0,.65))'
          }}
        />

        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            border: 'none',
            background: '#fff',
            borderRadius: '50%',
            width: '34px',
            height: '34px',
            cursor: 'pointer'
          }}
        >
          ✕
        </button>

        <div
          style={{
            position: 'absolute',
            left: '1rem',
            bottom: '1rem',
            color: '#fff'
          }}
        >
          <h2 style={{ margin: 0 }}>{dest.name}</h2>
          <p style={{ margin: 0 }}>{dest.state}</p>
        </div>
      </div>

      {/* content */}
      <div style={{ padding: '1rem' }}>
        <p>{dest.description}</p>

        <div style={{ marginBottom: '1rem' }}>
          <strong>Best Time:</strong> {dest.best_time_to_visit}
        </div>

        <MapView
          markers={markers}
          center={[dest.latitude, dest.longitude]}
          zoom={11}
          height="320px"
        />
      </div>
    </div>
  );
}

/* ============================= */
/* Main Home Page */
/* ============================= */
export default function HomePage() {
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [viewMode, setViewMode] = useState('grid');

  useEffect(() => {
    destinationAPI
      .list()
      .then(({ data }) => setDestinations(data))
      .finally(() => setLoading(false));
  }, []);

  const markers = destinations.map((d) => ({
    lat: d.latitude,
    lng: d.longitude,
    name: d.name,
    type: 'destination',
    popup: d.state
  }));

  return (
    <div
      style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem 1.5rem'
      }}
    >
      {/* header */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2.8rem', fontWeight: 800 }}>
          Explore{' '}
          <span style={{ color: '#f97316' }}>
            Incredible India
          </span>
        </h1>

        <p style={{ color: '#666', marginTop: '.75rem' }}>
          Discover top destinations and plan your dream trip.
        </p>
      </div>

      {/* controls */}
      <div style={{ marginBottom: '1.5rem', textAlign: 'right' }}>
        <button
          className="btn btn-sm"
          onClick={() =>
            setViewMode(viewMode === 'grid' ? 'map' : 'grid')
          }
        >
          {viewMode === 'grid' ? '🗺 Map View' : '⊞ Grid View'}
        </button>
      </div>

      {/* loading */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '4rem' }}>
          Loading...
        </div>
      ) : viewMode === 'map' ? (
        <MapView markers={markers} height="520px" />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fill, minmax(300px, 1fr))',
            gap: '1.5rem'
          }}
        >
          {destinations.map((dest) => (
            <DestinationCard
              key={dest.id}
              dest={dest}
              onSelect={setSelected}
            />
          ))}
        </div>
      )}

      {/* modal */}
      {selected && (
        <div
          onClick={() => setSelected(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,.6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
            zIndex: 999
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '700px',
              maxHeight: '90vh',
              overflowY: 'auto'
            }}
          >
            <DestinationDetail
              dest={selected}
              onClose={() => setSelected(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}