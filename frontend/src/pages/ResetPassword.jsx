import React, { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import api from '../api/axios';
import logo from '../assets/logo.png';

const ResetPassword = () => {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const [formData, setFormData] = useState({
    email: searchParams.get('email') || '',
    password: '',
    password_confirmation: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [errors, setErrors] = useState({});
  const [processing, setProcessing] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setErrors({});

    if (formData.password !== formData.password_confirmation) {
      setErrors({ password_confirmation: ['Las contraseñas no coinciden.'] });
      return;
    }

    setProcessing(true);

    try {
      await api.get('/sanctum/csrf-cookie');
      const { data } = await api.post('/api/reset-password', {
        token,
        ...formData,
      });
      setMessage(data.message);
    } catch (err) {
      const response = err.response?.data;
      setErrors(response?.errors || {});
      setError(
        response?.errors?.email?.[0] ||
          response?.errors?.password?.[0] ||
          response?.message ||
          'No pudimos actualizar la contraseña. Intenta de nuevo.',
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-purple-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl border-t-4 border-purple-950 bg-white p-6 shadow-2xl sm:p-8">
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
            <div className="logo-container">
              <img src={logo} alt="Logo de GetBela" className="logo-img" />
            </div>
          </div>
        </div>

        <h2 className="text-3xl font-bold text-purple-950 mb-2 text-center">
          Nueva contraseña
        </h2>
        <p className="text-center text-sm text-gray-500 mb-8">
          Crea una contraseña de al menos 8 caracteres para tu cuenta.
        </p>

        {message && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            <p>{message}</p>
            <Link to="/login" className="mt-2 inline-block font-bold text-green-900 hover:underline">
              Ir al login
            </Link>
          </div>
        )}

        {error && !message && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <p>{error}</p>
            <Link
              to="/forgot-password"
              className="mt-2 inline-block font-bold text-red-800 hover:underline"
            >
              Solicitar un enlace nuevo
            </Link>
          </div>
        )}

        {!message && (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Correo electrónico"
                autoComplete="email"
                required
                className={`w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-900 ${
                  errors.email ? 'input-error' : ''
                }`}
              />
              {errors.email && <span className="mt-1 block text-xs font-semibold text-red-600">{errors.email[0]}</span>}
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Nueva contraseña"
                autoComplete="new-password"
                required
                minLength={8}
                className={`w-full p-3 border rounded-xl pr-10 focus:outline-none focus:ring-2 focus:ring-purple-900 ${
                  errors.password ? 'input-error' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-gray-400"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
              {errors.password && <span className="mt-1 block text-xs font-semibold text-red-600">{errors.password[0]}</span>}
            </div>

            <div className="relative">
              <input
                type={showConfirmation ? 'text' : 'password'}
                name="password_confirmation"
                value={formData.password_confirmation}
                onChange={handleChange}
                placeholder="Repetir nueva contraseña"
                autoComplete="new-password"
                required
                minLength={8}
                className={`w-full p-3 border rounded-xl pr-10 focus:outline-none focus:ring-2 focus:ring-purple-900 ${
                  errors.password_confirmation ? 'input-error' : ''
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmation(!showConfirmation)}
                className="absolute right-3 top-3.5 text-gray-400"
                aria-label={showConfirmation ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              >
                {showConfirmation ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
              {errors.password_confirmation && (
                <span className="mt-1 block text-xs font-semibold text-red-600">
                  {errors.password_confirmation[0]}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={processing}
              className="w-full bg-purple-950 text-white font-bold py-3 rounded-xl hover:bg-purple-900 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {processing ? 'Guardando...' : 'Guardar contraseña'}
            </button>

            <p className="text-center text-sm text-gray-500">
              <Link to="/login" className="text-purple-900 font-bold hover:underline">
                Volver al login
              </Link>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
