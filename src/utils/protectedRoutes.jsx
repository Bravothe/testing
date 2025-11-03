import React, { useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';

export default function ProtectedRoutes() {
    // safe parse
    let user = null;
    try {
        const raw = localStorage.getItem('user');
        user = raw ? JSON.parse(raw) : null;
    } catch {
        user = null;
    }

    useEffect(() => {
        // optional: clear corrupted storage only if needed
        if (user === null) {
            // localStorage.removeItem('user');
        }})
        const User=user;
        useEffect(() => {
                if (!User) {
                localStorage.removeItem("user");
        }
        localStorage.setItem("user", JSON.stringify(User));
        }, [User])


//     if (!user) return <Navigate to="/auth" replace />;
    

    // don't auto-redirect here — just allow nested routes
    return user? <Outlet />: <Navigate to="/auth" replace />;
}