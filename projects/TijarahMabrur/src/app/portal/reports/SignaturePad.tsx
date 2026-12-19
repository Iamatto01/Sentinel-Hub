'use client';

import { useEffect, useRef, useState } from 'react';
import type { SignaturePayload } from '@/lib/field-service-validation';

interface SignaturePadProps {
  label: string;
  value: SignaturePayload | null;
  onChange: (next: SignaturePayload | null) => void;
  defaultSignerName?: string;
  disabled?: boolean;
}

type Point = { x: number; y: number };

export function SignaturePad({
  label,
  value,
  onChange,
  defaultSignerName = '',
  disabled = false,
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const strokesRef = useRef<Point[][]>([]);
  const [signerName, setSignerName] = useState(value?.signerName ?? defaultSignerName);
  const [hasDrawn, setHasDrawn] = useState(Boolean(value?.dataUrl || value?.strokes?.length));

  useEffect(() => {
    setSignerName(value?.signerName ?? defaultSignerName);
    setHasDrawn(Boolean(value?.dataUrl || value?.strokes?.length));
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (value?.strokes && value.strokes.length > 0) {
      strokesRef.current = value.strokes.map((s) => [...s]);
      ctx.strokeStyle = '#071c37';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (const stroke of value.strokes) {
        if (stroke.length === 0) continue;
        ctx.beginPath();
        ctx.moveTo(stroke[0].x, stroke[0].y);
        for (let i = 1; i < stroke.length; i += 1) {
          ctx.lineTo(stroke[i].x, stroke[i].y);
        }
        ctx.stroke();
      }
    } else if (value?.dataUrl) {
      strokesRef.current = [];
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = value.dataUrl;
    } else {
      strokesRef.current = [];
    }
  }, [value, defaultSignerName]);

  function getPoint(e: React.PointerEvent<HTMLCanvasElement>): Point {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: Math.round((e.clientX - rect.left) * scaleX * 10) / 10,
      y: Math.round((e.clientY - rect.top) * scaleY * 10) / 10,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getPoint(e);
    drawingRef.current = true;
    strokesRef.current.push([pt]);

    ctx.strokeStyle = '#071c37';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineTo(pt.x + 0.1, pt.y + 0.1);
    ctx.stroke();
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || disabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getPoint(e);
    const current = strokesRef.current[strokesRef.current.length - 1];
    if (current) {
      current.push(pt);
    }
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  }

  function emitSignature(nameOverride?: string) {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const name = (nameOverride ?? signerName).trim();
    onChange({
      dataUrl,
      strokes: strokesRef.current.slice(0, 200),
      signerName: name || undefined,
      signedAt: new Date().toISOString(),
    });
  }

  function handlePointerUp() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    setHasDrawn(true);
    emitSignature();
  }

  function handleClear() {
    if (disabled) return;
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    strokesRef.current = [];
    setHasDrawn(false);
    onChange(null);
  }

  return (
    <div
      style={{
        border: '1px solid var(--line)',
        borderRadius: 12,
        padding: 14,
        background: '#fafcff',
        display: 'grid',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>{label}</span>
        {!disabled ? (
          <button
            type="button"
            onClick={handleClear}
            style={{
              minHeight: 44,
              padding: '0 14px',
              borderRadius: 8,
              border: '1px solid var(--line)',
              background: '#ffffff',
              color: 'var(--text)',
              fontSize: 15,
              fontWeight: 600,
            }}
          >
            Clear
          </button>
        ) : null}
      </div>

      <canvas
        ref={canvasRef}
        width={480}
        height={170}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        aria-label={label}
        style={{
          width: '100%',
          height: 150,
          background: '#ffffff',
          border: '1px dashed #b9c7db',
          borderRadius: 10,
          touchAction: 'none',
          cursor: disabled ? 'default' : 'crosshair',
        }}
      />

      <input
        type="text"
        value={signerName}
        disabled={disabled}
        placeholder="Signer full name"
        aria-label={`${label} signer name`}
        onChange={(e) => {
          const nextName = e.target.value;
          setSignerName(nextName);
          if (hasDrawn && value) {
            onChange({
              ...value,
              signerName: nextName.trim() || undefined,
            });
          }
        }}
        style={{
          width: '100%',
          minHeight: 46,
          padding: '0 12px',
          borderRadius: 8,
          border: '1px solid var(--line)',
          fontSize: 16,
          background: '#ffffff',
          color: 'var(--text)',
        }}
      />
    </div>
  );
}
