import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Restringe una ruta según el tipo de negocio del usuario autenticado.
 * Se usa para evitar que un estilista independiente acceda por URL a
 * módulos que no le corresponden (empleados, liquidaciones, etc.).
 */
const BusinessTypeRoute = ({ allowedTypes, redirectTo = '/dashboard', children }) => {
  const { user } = useAuth();
  const businessType = user?.business?.type;

  if (businessType && allowedTypes.includes(businessType)) {
    return children;
  }

  return <Navigate to={redirectTo} replace />;
};

export default BusinessTypeRoute;
