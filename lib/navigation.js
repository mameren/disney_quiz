'use client';
import { useCallback } from 'react';
import { useRouter } from 'next/navigation';

/** Drop-in replacement for react-router's useNavigate using the Next.js router. */
export function useNavigate() {
  const router = useRouter();
  return useCallback((to) => {
    if (typeof to === 'number') router.back();
    else router.push(to);
  }, [router]);
}
