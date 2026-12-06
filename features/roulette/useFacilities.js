'use client';
import { useEffect, useState } from 'react';
import { facilities as fallbackFacilities } from '@/features/shared/facilities';

/** Maps an /api/facilities row to the legacy shape used by the roulette UI. */
function toLegacy(row) {
  return {
    id: row.id,
    name: row.name,
    park: row.park,
    area: row.area,
    type: row.category,
    waitTime: row.wait_level,
    priceRange: row.price_range ?? undefined,
    prioritySeating: !!row.priority_seating,
    status: row.status,
  };
}

/**
 * Loads facilities from GET /api/facilities (closed ones excluded by the API).
 * Falls back to the bundled list if the API fails or the table is empty (e.g. before seeding).
 */
export function useFacilities() {
  const [facilities, setFacilities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/facilities')
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
      .then((rows) => {
        if (cancelled) return;
        // Only facilities operating now are spin candidates (paused / upcoming are excluded).
        const open = rows.filter((row) => row.status === 'open');
        setFacilities(open.length ? open.map(toLegacy) : fallbackFacilities);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error('Failed to load facilities:', err);
        setLoadError(err.message);
        setFacilities(fallbackFacilities);
      })
      .finally(() => { if (!cancelled) setIsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return { facilities, isLoading, loadError };
}
