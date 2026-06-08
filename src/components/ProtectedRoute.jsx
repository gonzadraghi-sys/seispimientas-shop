import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './ui/index';

export default function ProtectedRoute({ children }) {
  const { cliente, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: 60, textAlign: 'center' }}>
        <Spinner size={32} />
      </div>
    );
  }
  if (!cliente) return <Navigate to="/login" replace />;
  return children;
}
