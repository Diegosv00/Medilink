'use client';

import { useAuth } from '@/context/AuthContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { Calendar, FileText, User, Clock, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

function formatearFecha(fechaStr: string) {
  // recibe "YYYY-MM-DD HH:MM:SS"
  const [fecha] = fechaStr.split(' ');
  const [year, month, day] = fecha.split('-');
  return `${day}/${month}/${year}`;
}

function formatearHora(fechaStr: string) {
  const [, hora] = fechaStr.split(' ');
  return hora?.slice(0, 5) || '';
}

function PacienteDashboardContent() {
  const { user } = useAuth();
  const router = useRouter();
  const [todasCitas, setTodasCitas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCitaId, setSelectedCitaId] = useState<number | null>(null);
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const authFetch = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('medilink_token');
    if (!token) {
      router.push('/login');
      throw new Error('No autenticado');
    }
    return fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
  };

  const cargarDatos = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await authFetch('/api/appointments');
      if (!res.ok) throw new Error('Error al cargar citas');
      const data = await res.json();
      setTodasCitas(data.data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) cargarDatos();
  }, [user]);

  // Filtrar citas próximas (programada o confirmada)
  const citasProximas = todasCitas.filter(
    (c) => c.EstadoCita === 'programada' || c.EstadoCita === 'confirmada'
  );
  const citasCompletadas = todasCitas.filter((c) => c.EstadoCita === 'completada').length;
  const citasCanceladas = todasCitas.filter((c) => c.EstadoCita === 'cancelada').length;

  const handleCancelClick = (citaId: number) => {
    setSelectedCitaId(citaId);
    setModalOpen(true);
  };

  const confirmCancel = async () => {
    if (!selectedCitaId) return;
    setCancellingId(selectedCitaId);
    setModalOpen(false);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const token = localStorage.getItem('medilink_token');
      const res = await fetch(`/api/appointments/${selectedCitaId}/cancel`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Error al cancelar');
      setSuccessMsg('Cita cancelada correctamente');
      setTimeout(() => setSuccessMsg(''), 3000);
      await cargarDatos();
    } catch (err: any) {
      setErrorMsg(err.message);
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setCancellingId(null);
      setSelectedCitaId(null);
    }
  };

  if (!user) return null;
  const strikeCount = user.strikes || 0;

  if (loading)
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gray-50 flex items-center justify-center">
          <p className="text-gray-600">Cargando tu información...</p>
        </main>
      </>
    );

  if (error)
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gray-50 flex items-center justify-center flex-col gap-4">
          <p className="text-red-600">Error: {error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            Reintentar
          </button>
        </main>
      </>
    );

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          {/* Modal de cancelación */}
          {modalOpen && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-sm w-full mx-4 shadow-xl">
                <h3 className="text-lg font-bold mb-2">Cancelar cita</h3>
                <p className="text-gray-600 mb-6">
                  ¿Estás seguro de que deseas cancelar esta cita? Esta acción no se puede deshacer.
                </p>
                <div className="flex gap-3 justify-end">
                  <button
                    onClick={() => setModalOpen(false)}
                    className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition"
                  >
                    No, mantener
                  </button>
                  <button
                    onClick={confirmCancel}
                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                  >
                    Sí, cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          {successMsg && (
            <div className="mb-6 p-4 bg-green-100 text-green-800 rounded-lg">{successMsg}</div>
          )}
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-100 text-red-800 rounded-lg">{errorMsg}</div>
          )}

          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Bienvenido, {user.nombre}</h1>
            <p className="text-gray-600">Accede a atención médica profesional cuando la necesites</p>
          </div>

          {strikeCount > 0 && (
            <div
              className={`mb-8 p-4 rounded-lg border flex items-start gap-3 ${
                strikeCount >= 3
                  ? 'bg-red-50 border-red-200'
                  : 'bg-yellow-50 border-yellow-200'
              }`}
            >
              <AlertCircle
                className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                  strikeCount >= 3 ? 'text-red-600' : 'text-yellow-600'
                }`}
              />
              <div>
                <p
                  className={`font-medium ${
                    strikeCount >= 3 ? 'text-red-800' : 'text-yellow-800'
                  }`}
                >
                  Tienes {strikeCount} strikes
                </p>
                <p
                  className={`text-sm ${
                    strikeCount >= 3 ? 'text-red-700' : 'text-yellow-700'
                  }`}
                >
                  {strikeCount >= 3
                    ? 'Tu cuenta está suspendida.'
                    : 'Evita cancelaciones para no perder acceso.'}
                </p>
              </div>
            </div>
          )}

          {/* Acciones rápidas */}
          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <Link
              href="/doctores"
              className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-200 group"
            >
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-200 transition">
                <User className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Buscar Doctor</h3>
              <p className="text-sm text-gray-600">Encuentra especialistas disponibles</p>
            </Link>
            <Link
              href="/paciente/expediente"
              className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-200 group"
            >
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-200 transition">
                <FileText className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Mi Expediente</h3>
              <p className="text-sm text-gray-600">Ver tu historial médico</p>
            </Link>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Próximas Citas */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Próximas Citas</h2>
              {citasProximas.length > 0 ? (
                <div className="space-y-4">
                  {citasProximas.map((cita) => (
                    <div
                      key={cita.CitaID}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-bold text-gray-900">
                            {cita.DoctorNombre} {cita.DoctorApellido}
                          </h4>
                          <p className="text-sm text-gray-600">{cita.Especialidad}</p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            cita.EstadoCita === 'confirmada'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {cita.EstadoCita === 'confirmada' ? 'Confirmada' : 'Pendiente'}
                        </span>
                      </div>

                      <div className="flex items-center gap-6 text-sm text-gray-600 mb-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          {formatearFecha(cita.FechaHora)}
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          {formatearHora(cita.FechaHora)}
                        </div>
                      </div>

                      <button
                        onClick={() => handleCancelClick(cita.CitaID)}
                        disabled={cancellingId === cita.CitaID}
                        className="mt-2 w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-sm font-medium transition disabled:opacity-50"
                      >
                        {cancellingId === cita.CitaID ? 'Cancelando...' : 'Cancelar cita'}
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-gray-600 mb-4">No tienes citas programadas</p>
                  <Link href="/doctores" className="text-blue-600 hover:underline font-medium">
                    Agendar una cita
                  </Link>
                </div>
              )}
            </div>

            {/* Resumen expediente */}
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4">
                <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-200">
                  <p className="text-gray-600 text-sm font-medium mb-2">Citas Próximas</p>
                  <p className="text-3xl font-bold text-gray-900">{citasProximas.length}</p>
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Mi Expediente</h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                    <p className="text-gray-700">Consultas Completadas</p>
                    <p className="text-2xl font-bold text-gray-900">{citasCompletadas}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-gray-700">Consultas Canceladas</p>
                    <p className="text-2xl font-bold text-gray-900">{citasCanceladas}</p>
                  </div>
                </div>
                <Link
                  href="/paciente/expediente"
                  className="block mt-6 text-blue-600 hover:underline font-medium"
                >
                  Ver expediente completo →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default function PacienteDashboard() {
  return (
    <ProtectedRoute requiredRole="paciente">
      <PacienteDashboardContent />
    </ProtectedRoute>
  );
}