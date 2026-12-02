import React, { useState, useEffect } from 'react';
import { formatMmSs } from '../../utils/diningTimer';

const MAX_SANITY_SECONDS = 24 * 60 * 60;

function parseOccupiedTimeMs(occupiedAt) {
  if (!occupiedAt) return NaN;
  if (occupiedAt instanceof Date) {
    return occupiedAt.getTime();
  }
  if (typeof occupiedAt === 'number') {
    return occupiedAt;
  }

  const raw = String(occupiedAt).trim();
  if (!raw) return NaN;

  // Normalize SQL datetime space to ISO 'T'
  let normalized = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}/.test(raw)
    ? raw.replace(' ', 'T')
    : raw;

  // If ISO datetime has no timezone offset/Z, treat as UTC if backend runs in UTC
  // (Remove '+ "Z"' below if backend already sends local IST time without Z)
  const hasTimezone = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(normalized);
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(normalized) && !hasTimezone) {
    normalized = `${normalized}Z`;
  }

  return new Date(normalized).getTime();
}

export default function DiningTimer({ occupiedAt, isBillPending = false }) {
  const [display, setDisplay] = useState('');

  useEffect(() => {
    if (!occupiedAt) {
      setDisplay('');
      return;
    }

    const startMs = parseOccupiedTimeMs(occupiedAt);
    if (isNaN(startMs)) {
      setDisplay('');
      return;
    }

    const compute = () => {
      const offset = (typeof window !== 'undefined' ? window.mejwani_server_time_offset : 0) || 0;
      const elapsedSeconds = Math.floor((Date.now() + offset - startMs) / 1000);

      if (!Number.isFinite(elapsedSeconds) || elapsedSeconds < 0) {
        setDisplay(formatMmSs(0));
        return;
      }

      if (elapsedSeconds > MAX_SANITY_SECONDS) {
        setDisplay(formatMmSs(0));
        return;
      }

      setDisplay(formatMmSs(elapsedSeconds));
    };

    compute();

    if (isBillPending) {
      return;
    }

    const id = setInterval(compute, 1000);
    return () => clearInterval(id);
  }, [occupiedAt, isBillPending]);

  if (!display) return null;

  return (
    <span
      className={`font-mono font-black tabular-nums ${isBillPending ? 'opacity-60' : ''}`}
      title="Dining duration"
    >
      {display}
    </span>
  );
}