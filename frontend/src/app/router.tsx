import React from 'react';
import {
  createBrowserRouter,
  Navigate,
  RouterProvider,
} from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { usePokemonStore } from '@/store/usePokemonStore';
import { AppLayout } from '@/components/layout/AppLayout';
import { LandingPage } from '@/features/auth/LandingPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { OnboardingPage } from '@/features/onboarding/OnboardingPage';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { SubjectsPage } from '@/features/subjects/SubjectsPage';
import { SubjectDetailPage } from '@/features/contents/SubjectDetailPage';
import { ActivityConfigPage } from '@/features/activities/ActivityConfigPage';
import { ActivityPlayPage } from '@/features/activities/ActivityPlayPage';
import { ActivityResultPage } from '@/features/results/ActivityResultPage';
import { ProfilePage } from '@/features/profile/ProfilePage';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated } = useAuthStore();
  const { companion } = usePokemonStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!companion) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};

const OnboardingGuard: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated } = useAuthStore();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/onboarding',
    element: (
      <OnboardingGuard>
        <OnboardingPage />
      </OnboardingGuard>
    ),
  },
  {
    path: '/app',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/app/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <DashboardPage />,
      },
      {
        path: 'subjects',
        element: <SubjectsPage />,
      },
      {
        path: 'subjects/:subjectId',
        element: <SubjectDetailPage />,
      },
      {
        path: 'activities/new',
        element: <ActivityConfigPage />,
      },
      {
        path: 'activities/:activityId/play',
        element: <ActivityPlayPage />,
      },
      {
        path: 'activities/:activityId/result',
        element: <ActivityResultPage />,
      },
      {
        path: 'profile',
        element: <ProfilePage />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export const AppRouter: React.FC = () => {
  return <RouterProvider router={router} />;
};
