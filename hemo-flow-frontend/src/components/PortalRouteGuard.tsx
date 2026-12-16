import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types/hemoflow';

interface PortalRouteGuardProps {
  requiredRole: UserRole;
  children: React.ReactNode;
}

export const PortalRouteGuard: React.FC<PortalRouteGuardProps> = ({
  requiredRole,
  children,
}) => {
  const { user } = useAuth();

  if (!user) {
    return (
      <Navigate
        to={requiredRole === 'DOCTOR' ? '/doctor/login' : '/donor/login'}
        replace
      />
    );
  }

  if (user.role !== requiredRole) {
    return (
      <Navigate
        to={user.role === 'DOCTOR' ? '/doctor/overview' : '/donor/profile'}
        replace
      />
    );
  }

  return <>{children}</>;
};
