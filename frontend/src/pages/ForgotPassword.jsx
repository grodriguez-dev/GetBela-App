import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import logo from '../assets/logo.png';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setProcessing(true);

    try {
      await api.get('/sanctum/csrf-cookie');
      const { data } = await api.post('/api/forgot-password', { email });
      setMessage(data.message);
    } catch (err) {
      const response = err.response?.data;
      setError(
        response?.errors?.email?.[0] ||
          response?.message ||
          'No pudimos enviar el enlace. Intenta de nuevo.',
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
          Recuperar contraseña
        </h2>
        <p className="text-center text-sm text-gray-500 mb-8">
          Escribe el correo de tu cuenta y te enviaremos un enlace para crear una nueva contraseña.
        </p>

        {message && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            {message}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Correo electrónico"
              autoComplete="email"
              required
              className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-900"
            />
          </div>

          <button
            type="submit"
            disabled={processing}
            className="w-full bg-purple-950 text-white font-bold py-3 rounded-xl hover:bg-purple-900 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {processing ? 'Enviando...' : 'Enviar enlace'}
          </button>

          <p className="text-center text-sm text-gray-500">
            <Link to="/login" className="text-purple-900 font-bold hover:underline">
              Volver al login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
