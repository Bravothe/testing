import React from 'react';
import AppShell from './features/shell/AppShell';
import RoutesConfig from './app/routes';
import { useLocation } from 'react-router-dom';

export default function App() {
        const { pathname } = useLocation();
        const user = JSON.parse(localStorage.getItem("user"));
        console.log("Current User:", user);
        const noShell = ['/auth', '/init-auth'];
        const bare = noShell.some(p => pathname === p || pathname.startsWith(p))|| pathname.startsWith("/provider/onboarding"); 
  return bare ? <RoutesConfig /> : (
        user?.roles.includes("seller") || user?.roles.includes("provider")?
        <AppShell>
      <RoutesConfig />
    </AppShell>: 
    <RoutesConfig />
    
  );
}


