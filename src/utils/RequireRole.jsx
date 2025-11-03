import React from 'react';
import { Navigate } from 'react-router-dom';

export default function RequireRole({ allowed = [], children }) {
  const raw = localStorage.getItem('user');
  const user = raw ? JSON.parse(raw) : null;

  if (!user) return <Navigate to="/auth" replace />;

  const roles = Array.isArray(user.roles) ? user.roles : [];
  const ok = allowed.some(r => roles.includes(r));
  if (!ok) return <Navigate to="/" replace />; // or render a 403/NoAccess page

  return children;
}