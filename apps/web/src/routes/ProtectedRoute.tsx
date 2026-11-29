
import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { getCurrentUser, type AuthUser } from '../services/auth.service';

interface ProtectedRouteProps {
  allowedRole?: 'customer' | 'organizer';
}

function ProtectedRoute({ allowedRole }: ProtectedRouteProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const currentUser = await getCurrentUser();
        console.log('Logged-in user:', currentUser);
console.log('Logged-in role:', currentUser.role);
        setUser(currentUser);
        setIsAuthenticated(true);
      } catch {
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    void verifyUser();
  }, []);

  if (loading) {
    return <div>Checking authentication...</div>;
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole && user.role !== allowedRole) {
    return (
      <Navigate
        to={
          user.role === 'customer'
            ? '/customer/dashboard'
            : '/organizer/dashboard'
        }
        replace
      />
    );
  }

  return <Outlet />;
}

export default ProtectedRoute;
