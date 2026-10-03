'use client';
import { useState, useRef, MouseEvent } from 'react';

export function useZoomPan() {
  const [zoom, setZoom] = useState(1);
  const [mode, setMode] = useState<'select' | 'pan'>('select');
  const [isPanning, setIsPanning] = useState(false);
  const containerRef = useRef<HTMLElement | null>(null);

  const startPan = (e: MouseEvent) => {
    if (mode !== 'pan') return;
    setIsPanning(true);
    containerRef.current?.setAttribute('data-pan-start-x', e.clientX.toString());
    containerRef.current?.setAttribute('data-pan-start-y', e.clientY.toString());
    containerRef.current?.setAttribute('data-pan-scroll-l', containerRef.current.scrollLeft.toString());
    containerRef.current?.setAttribute('data-pan-scroll-t', containerRef.current.scrollTop.toString());
  };

  const doPan = (e: MouseEvent) => {
    if (!isPanning || mode !== 'pan' || !containerRef.current) return;
    const startX = parseFloat(containerRef.current.getAttribute('data-pan-start-x') || '0');
    const startY = parseFloat(containerRef.current.getAttribute('data-pan-start-y') || '0');
    const scrollL = parseFloat(containerRef.current.getAttribute('data-pan-scroll-l') || '0');
    const scrollT = parseFloat(containerRef.current.getAttribute('data-pan-scroll-t') || '0');

    containerRef.current.scrollLeft = scrollL - (e.clientX - startX);
    containerRef.current.scrollTop = scrollT - (e.clientY - startY);
  };

  const stopPan = () => {
    if (mode !== 'pan') return;
    setIsPanning(false);
  };

  return {
    zoom, setZoom,
    mode, setMode,
    isPanning,
    containerRef,
    panHandlers: {
      onMouseDown: startPan,
      onMouseMove: doPan,
      onMouseUp: stopPan,
      onMouseLeave: stopPan,
    }
  };
}
