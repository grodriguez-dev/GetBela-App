import { useEffect, useState } from 'react';
import api from '../../api/axios';

const StylistSettings = () => {
  const [formData, setFormData] = useState({
    name: '',
    specialty: '',
    commission_percentage: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const loadStylist = async () => {
      try {
        const { data } = await api.get('/api/stylist');
        const stylist = data.stylist ?? {};

        setFormData({
          name: stylist.name ?? '',
          specialty: stylist.specialty ?? '',
          commission_percentage:
            stylist.commission_percentage === null ||
            stylist.commission_percentage === undefined
              ? ''
              : stylist.commission_percentage,
        });
      } catch (error) {
        setErrors({
          general:
            error.response?.data?.message ??
            'No se pudo cargar la configuración de estilista.',
        });
      } finally {
        setLoading(false);
      }
    };

    loadStylist();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setErrors({});
    setMessage('');

    try {
      const { data } = await api.put('/api/stylist', {
        name: formData.name,
        specialty: formData.specialty || null,
        commission_percentage:
          formData.commission_percentage === ''
            ? null
            : Number(formData.commission_percentage),
      });

      const stylist = data.stylist ?? {};
      setFormData({
        name: stylist.name ?? '',
        specialty: stylist.specialty ?? '',
        commission_percentage:
          stylist.commission_percentage === null ||
          stylist.commission_percentage === undefined
            ? ''
            : stylist.commission_percentage,
      });
      setMessage(data.message ?? 'Configuración guardada correctamente.');
    } catch (error) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors ?? {});
      } else {
        setErrors({
          general:
            error.response?.data?.message ??
            'No se pudo guardar la configuración de estilista.',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-4 sm:p-8">Cargando configuración de estilista...</div>;
  }

  return (
    <div className="w-full p-4 sm:p-8">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-xl sm:p-8">
        <h1 className="text-2xl font-bold text-purple-950 mb-2">
          Configuración de Estilista
        </h1>
        <p className="text-sm text-gray-500 mb-6">
          Estos datos se usan para asignar tus servicios y citas. El teléfono se
          toma automáticamente del perfil de tu negocio.
        </p>

        {errors.general && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 p-3 text-sm text-red-700">
            {errors.general}
          </div>
        )}

        {message && (
          <div className="mb-4 rounded-xl bg-green-50 border border-green-200 p-3 text-sm text-green-700">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase ml-1">
              Nombre
            </label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl"
              placeholder="Tu nombre"
            />
            {errors.name && (
              <span className="text-red-500 text-xs block ml-1">
                {errors.name[0]}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase ml-1">
              Tipo de estilista
            </label>
            <input
              name="specialty"
              value={formData.specialty}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl"
              placeholder="Ej. Barbero, manicurista, estilista"
            />
            {errors.specialty && (
              <span className="text-red-500 text-xs block ml-1">
                {errors.specialty[0]}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 uppercase ml-1">
              Comisión (%)
            </label>
            <input
              name="commission_percentage"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={formData.commission_percentage}
              onChange={handleChange}
              className="w-full p-3 border rounded-xl"
              placeholder="Opcional"
            />
            {errors.commission_percentage && (
              <span className="text-red-500 text-xs block ml-1">
                {errors.commission_percentage[0]}
              </span>
            )}
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-purple-950 text-white font-bold py-3 rounded-xl hover:bg-purple-900 transition disabled:opacity-60"
          >
            {saving ? 'Guardando...' : 'Guardar Configuración'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default StylistSettings;
