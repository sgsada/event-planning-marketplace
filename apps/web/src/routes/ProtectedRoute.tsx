
import { useEffect, useState } from 'react';
import {
  Navigate,
  Outlet,
  useLocation,
} from 'react-router-dom';

import {
  getCurrentUser,
  type AuthUser,
} from '../services/auth.service';

interface ProtectedRouteProps {
  allowedRole?: 'customer' | 'organizer';
}

function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const location = useLocation();

  useEffect(() => {
    let isMounted = true;

    const verifyUser = async () => {
      try {
        const currentUser = await getCurrentUser();

        if (!isMounted) return;

        setUser(currentUser);
        setIsAuthenticated(true);
      } catch {
        if (!isMounted) return;

        setUser(null);
        setIsAuthenticated(false);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void verifyUser();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return <div>Checking authentication...</div>;
  }

  if (!isAuthenticated || !user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={
          user.role === 'customer'
            ? '/customer/home'
            : '/organizer/dashboard'
        }
        replace
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
