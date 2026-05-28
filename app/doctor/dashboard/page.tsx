'use client';

import { useAuth } from '@/context/AuthContext';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { DollarSign, Users, Clock, Edit3, CheckCircle, XCircle } from 'lucide-react';

interface ResumenDoctor {
  citasHoy: number;
  pacientesAtendidos: number;
  ingresosMes: number;
  estadoValidacion: string;
  especialidad: string;
}

interface Cita {
  id: string;
  pacienteNombre: string;
  fecha: string;
  hora: string;
  estado: string;
  CitaID: number;
}

interface PacienteReciente {
  nombre: string;
  fechaConsulta: string;
}

function DoctorDashboardContent() {
  const { user } = useAuth();
  const router = useRouter();

  const [resumen, setResumen] = useState<ResumenDoctor>({
    citasHoy: 0,
    pacientesAtendidos: 0,
    ingresosMes: 0,
    estadoValidacion: 'pendiente',
    especialidad: ''
  });
  const [proximasCitas, setProximasCitas] = useState<Cita[]>([]);
  const [pacientesRecientes, setPacientesRecientes] = useState<PacienteReciente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState<number | null>(null);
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
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
  };

  const cargarDatos = async () => {
    setLoading(true);
    setError(null);
    try {
      // Resumen (sin calificación)
      const resumenRes = await authFetch('/api/doctor/dashboard/resumen');
      if (!resumenRes.ok) throw new Error('Error al cargar resumen');
      const resumenData = await resumenRes.json();
      setResumen(resumenData.data || {});

      // Próximas citas
      const citasRes = await authFetch('/api/doctor/appointments');
      if (citasRes.ok) {
        const citasData = await citasRes.json();
        setProximasCitas(citasData.data || []);
      }

      // Pacientes recientes
      const pacientesRes = await authFetch('/api/doctor/patients/recent');
      if (pacientesRes.ok) {
        const pacientesData = await pacientesRes.json();
        setPacientesRecientes(pacientesData.data || []);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) cargarDatos();
  }, [user]);

  const actualizarEstadoCita = async (citaId: number, nuevoEstado: 'completada' | 'no_asistio') => {
    setUpdating(citaId);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await authFetch(`/api/doctor/appointments/${citaId}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status: nuevoEstado })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || 'Error al actualizar');
      setSuccessMsg(nuevoEstado === 'completada' ? 'Cita marcada como completada' : 'Cita marcada como no asistió');
      setTimeout(() => setSuccessMsg(''), 3000);
      await cargarDatos();
    } catch (err: any) {
      setErrorMsg(err.message);
      setTimeout(() => setErrorMsg(''), 3000);
    } finally {
      setUpdating(null);
    }
  };

  if (!user) return null;

  const nombreDoctor = user.nombre.replace(/^Dr\.\s*/i, '');
  const estaValidado = resumen.estadoValidacion === 'aprobado';

  if (loading) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gray-50 flex items-center justify-center">
          <p className="text-gray-600">Cargando tu información...</p>
        </main>
      </>
    );
  }

  if (error) {
    return (
      <>
        <Navbar />
        <main className="min-h-screen bg-gray-50 flex items-center justify-center flex-col gap-4">
          <p className="text-red-600">Error: {error}</p>
          <button onClick={() => window.location.reload()} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Reintentar</button>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-12">
          {successMsg && <div className="mb-6 p-4 bg-green-100 text-green-800 rounded-lg">{successMsg}</div>}
          {errorMsg && <div className="mb-6 p-4 bg-red-100 text-red-800 rounded-lg">{errorMsg}</div>}

          <div className="mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Bienvenido, Dr. {nombreDoctor}</h1>
            <p className="text-gray-600">{resumen.especialidad || 'Especialista en Medicina'}</p>
          </div>

          {!estaValidado && (
            <div className="mb-8 p-4 rounded-lg border bg-yellow-50 border-yellow-200">
              <p className="font-medium text-yellow-900">Perfil Pendiente de Validación</p>
              <p className="text-sm text-yellow-800">Tu perfil está bajo revisión. Recibirás un correo de confirmación en 24-48 horas.</p>
            </div>
          )}

          {/* Stats Cards - eliminada la tarjeta de calificación */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div><p className="text-gray-600 text-sm font-medium">Citas Hoy</p><p className="text-3xl font-bold mt-2">{resumen.citasHoy}</p></div>
              <Clock className="w-8 h-8 text-blue-600" />
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div><p className="text-gray-600 text-sm font-medium">Pacientes Atendidos</p><p className="text-3xl font-bold mt-2">{resumen.pacientesAtendidos}</p></div>
              <Users className="w-8 h-8 text-green-600" />
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div><p className="text-gray-600 text-sm font-medium">Ingresos Este Mes</p><p className="text-3xl font-bold mt-2">${resumen.ingresosMes}</p></div>
              <DollarSign className="w-8 h-8 text-orange-600" />
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Próximas Citas */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Próximas Citas</h2>
              {proximasCitas.length > 0 ? (
                <div className="space-y-4">
                  {proximasCitas.map(cita => {
                    const fechaObj = new Date(cita.fecha);
                    const fechaStr = fechaObj.toLocaleDateString('es-SV');
                    const horaStr = cita.hora ? cita.hora : fechaObj.toLocaleTimeString('es-SV', { hour: '2-digit', minute: '2-digit' });
                    return (
                      <div key={cita.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-bold text-gray-900">{cita.pacienteNombre}</h4>
                            <p className="text-sm text-gray-600">{fechaStr} a las {horaStr}</p>
                          </div>
                          <span className="px-2 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">Pendiente</span>
                        </div>
                        <div className="flex gap-3 mt-3">
                          <button
                            onClick={() => actualizarEstadoCita(cita.CitaID, 'completada')}
                            disabled={updating === cita.CitaID}
                            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1 transition disabled:opacity-50"
                          >
                            <CheckCircle className="w-4 h-4" /> Completar
                          </button>
                          <button
                            onClick={() => actualizarEstadoCita(cita.CitaID, 'no_asistio')}
                            disabled={updating === cita.CitaID}
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-1 transition disabled:opacity-50"
                          >
                            <XCircle className="w-4 h-4" /> No asistió
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-600">
                  <p>No tienes citas programadas próximamente</p>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {/* Pacientes Recientes */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Pacientes Recientes</h2>
                {pacientesRecientes.length > 0 ? (
                  <div className="space-y-3">
                    {pacientesRecientes.map((p, idx) => (
                      <div key={idx} className="border-b border-gray-100 pb-2 last:border-0">
                        <p className="font-medium text-gray-900">{p.nombre}</p>
                        <p className="text-xs text-gray-500">{new Date(p.fechaConsulta).toLocaleDateString('es-SV')}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600">No tienes consultas recientes</p>
                )}
              </div>

              {/* Botones de acción */}
              <div className="grid grid-cols-2 gap-6">
                <Link href="/doctor/editar-perfil" className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-200 group">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-blue-200 transition"><Edit3 className="w-6 h-6 text-blue-600" /></div>
                  <h3 className="font-bold text-gray-900 mb-2">Editar Perfil</h3>
                  <p className="text-sm text-gray-600">Actualiza tu información profesional</p>
                </Link>
                <Link href="/doctor/ingresos" className="bg-white p-6 rounded-xl shadow-sm hover:shadow-md transition border border-gray-200 group">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 group-hover:bg-green-200 transition"><DollarSign className="w-6 h-6 text-green-600" /></div>
                  <h3 className="font-bold text-gray-900 mb-2">Ingresos</h3>
                  <p className="text-sm text-gray-600">Ver reportes de ganancias</p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default function DoctorDashboard() {
  return (
    <ProtectedRoute requiredRole="doctor">
      <DoctorDashboardContent />
    </ProtectedRoute>
  );
}