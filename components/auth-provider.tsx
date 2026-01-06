"use client";

import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const checkAuth = useAuthStore((state) => state.checkAuth);

  useEffect(() => {
    // Vérifier l'authentification au chargement de l'app
    checkAuth();
  }, [checkAuth]);

  return <>{children}</>;
}
