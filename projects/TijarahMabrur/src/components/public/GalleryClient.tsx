'use client';

import { useEffect, useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { WIX_IMAGES } from './wix-media';

const CATEGORIES = [
  'All',
  'DOSH & Inspection',
  'Calibration',
  'Fabrication & EPCC',
  'Training & Field Ops',
] as const;

export function GalleryClient() {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activePhoto, setActivePhoto] = useState<(typeof WIX_IMAGES.gallery)[number] | null>(null);

  const items =
    selectedCategory === 'All'
      ? WIX_IMAGES.gallery
      : WIX_IMAGES.gallery.filter((item) => item.category === selectedCategory);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setActivePhoto(null);
    }
    if (activePhoto) {
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }
  }, [activePhoto]);

  return (
    <div>
      <div className="tm-tabs" role="tablist" aria-label="Gallery categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={selectedCategory === cat}
            className={`tm-tab-btn ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="tm-grid-3">
        {items.map((item) => (
          <article
            key={item.url}
            className="tm-card"
            style={{ padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
          >
            <button
              type="button"
              onClick={() => setActivePhoto(item)}
              aria-label={`View ${item.title}`}
              style={{
                border: 0,
                padding: 0,
                background: '#071c37',
                position: 'relative',
                overflow: 'hidden',
                height: 240,
                width: '100%',
              }}
            >
              <img
                src={item.url}
                alt={item.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
              <span
                style={{
                  position: 'absolute',
                  right: 12,
                  bottom: 12,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 10px',
                  borderRadius: 999,
                  background: 'rgba(7, 28, 55, 0.84)',
                  color: '#ffffff',
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                <ZoomIn size={14} />
                <span>View</span>
              </span>
            </button>
            <div style={{ padding: 18 }}>
              <div
                className="tm-quicksand"
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--tm-blue)',
                  marginBottom: 4,
                }}
              >
                {item.category}
              </div>
              <h2 style={{ margin: '0 0 6px', fontSize: 18, color: 'var(--tm-navy)' }}>
                {item.title}
              </h2>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--tm-muted)', lineHeight: 1.55 }}>
                {item.caption}
              </p>
            </div>
          </article>
        ))}
      </div>

      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          onClick={() => setActivePhoto(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(5, 22, 45, 0.85)',
            display: 'grid',
            placeItems: 'center',
            padding: 24,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              maxWidth: 880,
              width: '100%',
              background: '#ffffff',
              borderRadius: 18,
              overflow: 'hidden',
              boxShadow: '0 24px 60px rgba(0, 0, 0, 0.4)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 20px',
                borderBottom: '1px solid var(--tm-line)',
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--tm-blue)' }}>
                  {activePhoto.category}
                </div>
                <strong style={{ fontSize: 18, color: 'var(--tm-navy)' }}>
                  {activePhoto.title}
                </strong>
              </div>
              <button
                type="button"
                aria-label="Close photo"
                onClick={() => setActivePhoto(null)}
                style={{
                  minWidth: 44,
                  minHeight: 44,
                  borderRadius: 10,
                  border: '1px solid var(--tm-line)',
                  background: '#ffffff',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={20} />
              </button>
            </div>
            <img
              src={activePhoto.url}
              alt={activePhoto.title}
              style={{
                width: '100%',
                maxHeight: '65vh',
                objectFit: 'contain',
                background: '#071c37',
                display: 'block',
              }}
            />
            <div style={{ padding: '14px 20px', fontSize: 15, color: 'var(--tm-muted)' }}>
              {activePhoto.caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
