import React, { useEffect } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/store/useAuthStore';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      refetchOnWindowFocus: false,
    },
  },
});

export const AppProviders: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { initializeSession, refreshCurrentSession, isInitializing, isAuthenticated } = useAuthStore();

  useEffect(() => {
    void initializeSession();
  }, [initializeSession]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const timer = window.setInterval(() => {
      void refreshCurrentSession();
    }, 12 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [isAuthenticated, refreshCurrentSession]);

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm font-semibold text-slate-600">
        Validando sua sessão...
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};
