
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';

export default function ProtectedRoute({ children, admin = false }) {
    const { user, role, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <Loader label="Checking your account…" />;
    }

    if (!user) {
        const redirect = encodeURIComponent(location.pathname + location.search);
        return <Navigate to={`/login?redirect=${redirect}`} replace />;
    }

    if (admin && role !== 'admin') {
        return <Navigate to="/dashboard" replace />;
    }

    return children;
}
