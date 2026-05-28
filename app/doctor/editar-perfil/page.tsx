'use client';

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { ArrowLeft, Save, Plus, Trash2, CreditCard, CheckCircle, XCircle, Clock } from 'lucide-react';

interface Horario {
  HorarioID?: number;
  DiaSemana: number;
  HoraInicio: string;
  HoraFin: string;
  Activo: boolean;
}

interface HorarioNotif {
  type: 'success' | 'error';
  message: string;
  id: number;
}

const diasSemana = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export default function EditarPerfilDoctor() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('basico');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [horarioNotif, setHorarioNotif] = useState<HorarioNotif | null>(null);
  const [addingHorario, setAddingHorario] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const [profile, setProfile] = useState({
    BiografiaCorta: '',
    AnosExperiencia: 0,
    UniversidadEgreso: '',
    PrecioConsultaBase: 0,
  });

  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [nuevoHorario, setNuevoHorario] = useState<Horario>({
    DiaSemana: 1,
    HoraInicio: '09:00',
    HoraFin: '17:00',
    Activo: true,
  });

  const showHorarioNotif = (type: 'success' | 'error', message: string) => {
    const id = Date.now();
    setHorarioNotif({ type, message, id });
    setTimeout(() => setHorarioNotif(prev => prev?.id === id ? null : prev), 4000);
  };

  const authFetch = async (url: string, options: RequestInit = {}) => {
    const token = localStorage.getItem('medilink_token');
    if (!token) { router.push('/login'); throw new Error('No autenticado'); }
    return fetch(url, {
      ...options,
      headers: { ...options.headers, 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' }
    });
  };

  const cargarPerfilYHorarios = async () => {
    try {
      setLoading(true);
      const profileRes = await authFetch('/api/doctor/profile');
      if (!profileRes.ok) throw new Error('Error al cargar perfil');
      const profileData = await profileRes.json();
      const p = profileData.data;
      setProfile({
        BiografiaCorta: p.BiografiaCorta || '',
        AnosExperiencia: p.AnosExperiencia || 0,
        UniversidadEgreso: p.UniversidadEgreso || '',
        PrecioConsultaBase: p.PrecioConsultaBase || 0,
      });
      const horariosRes = await authFetch('/api/doctor/horarios');
      if (horariosRes.ok) {
        const data = await horariosRes.json();
        setHorarios(data.data || []);
      }
    } catch (err) {
      setError('No se pudo cargar la información');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated || user?.tipo !== 'doctor') { router.push('/login'); return; }
    cargarPerfilYHorarios();
  }, [isAuthenticated, user]);

  const handleSaveProfile = async () => {
    setSaving(true); setError(null); setSuccess(null);
    try {
      const res = await authFetch('/api/doctor/profile', {
        method: 'PUT',
        body: JSON.stringify({
          biografiaCorta: profile.BiografiaCorta,
          anosExperiencia: profile.AnosExperiencia,
          universidadEgreso: profile.UniversidadEgreso,
          precioConsultaBase: profile.PrecioConsultaBase,
        }),
      });
      if (!res.ok) throw new Error('Error al guardar perfil');
      setSuccess('Perfil actualizado correctamente');
      cargarPerfilYHorarios();
    } catch (err) {
      setError('Error al guardar los cambios');
    } finally {
      setSaving(false);
    }
  };

  const agregarHorario = async () => {
    if (!nuevoHorario.HoraInicio || !nuevoHorario.HoraFin) return;

    const duplicado = horarios.some(h =>
      h.DiaSemana === nuevoHorario.DiaSemana &&
      h.HoraInicio.substring(0, 5) === nuevoHorario.HoraInicio &&
      h.HoraFin.substring(0, 5) === nuevoHorario.HoraFin
    );

    if (duplicado) {
      showHorarioNotif('error', `Ya existe un horario el ${diasSemana[nuevoHorario.DiaSemana]} de ${nuevoHorario.HoraInicio} a ${nuevoHorario.HoraFin}`);
      return;
    }

    if (nuevoHorario.HoraInicio >= nuevoHorario.HoraFin) {
      showHorarioNotif('error', 'La hora de inicio debe ser menor que la hora de fin');
      return;
    }

    setAddingHorario(true);
    try {
      const res = await authFetch('/api/doctor/horarios', {
        method: 'POST',
        body: JSON.stringify({
          diaSemana: nuevoHorario.DiaSemana,
          horaInicio: nuevoHorario.HoraInicio,
          horaFin: nuevoHorario.HoraFin,
          activo: nuevoHorario.Activo,
        }),
      });
      if (!res.ok) throw new Error('Error al agregar horario');
      await cargarPerfilYHorarios();
      setNuevoHorario({ DiaSemana: 1, HoraInicio: '09:00', HoraFin: '17:00', Activo: true });
      showHorarioNotif('success', `Horario agregado: ${diasSemana[nuevoHorario.DiaSemana]} de ${nuevoHorario.HoraInicio} a ${nuevoHorario.HoraFin}`);
    } catch (err) {
      showHorarioNotif('error', 'No se pudo agregar el horario. Intenta de nuevo.');
    } finally {
      setAddingHorario(false);
    }
  };

  const eliminarHorario = async (id: number, diaSemana: number, horaInicio: string, horaFin: string) => {
    setDeletingId(id);
    try {
      const res = await authFetch(`/api/doctor/horarios/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar');
      await cargarPerfilYHorarios();
      showHorarioNotif('success', `Horario eliminado: ${diasSemana[diaSemana]} de ${horaInicio.substring(0,5)} a ${horaFin.substring(0,5)}`);
    } catch (err) {
      showHorarioNotif('error', 'No se pudo eliminar el horario. Intenta de nuevo.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Cargando...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/doctor/dashboard" className="text-3xl font-bold text-blue-600">MediLink</Link>
          <Link href="/doctor/dashboard" className="flex items-center gap-2 text-gray-700 hover:text-gray-900 font-medium">
            <ArrowLeft className="w-5 h-5" /> Volver
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Editar Perfil Profesional</h1>
        {error && <div className="mb-6 p-4 bg-red-100 text-red-800 rounded-lg">{error}</div>}
        {success && <div className="mb-6 p-4 bg-green-100 text-green-800 rounded-lg">{success}</div>}

        <div className="flex gap-2 mb-8 border-b border-gray-200">
          {['basico', 'horarios', 'pagos'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 font-medium border-b-2 capitalize ${activeTab === tab ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-600'}`}>
              {tab === 'basico' ? 'Información Básica' : tab === 'horarios' ? 'Horarios' : 'Configuración de Pagos'}
            </button>
          ))}
        </div>

        {activeTab === 'basico' && (
          <Card className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div><label className="block text-sm font-semibold mb-2">Biografía Corta</label><textarea rows={3} value={profile.BiografiaCorta} onChange={e => setProfile({ ...profile, BiografiaCorta: e.target.value })} className="w-full border rounded-lg p-2" /></div>
              <div><label className="block text-sm font-semibold mb-2">Años de Experiencia</label><input type="number" value={profile.AnosExperiencia} onChange={e => setProfile({ ...profile, AnosExperiencia: parseInt(e.target.value) || 0 })} className="w-full border rounded-lg p-2" /></div>
              <div><label className="block text-sm font-semibold mb-2">Universidad de Egreso</label><input type="text" value={profile.UniversidadEgreso} onChange={e => setProfile({ ...profile, UniversidadEgreso: e.target.value })} className="w-full border rounded-lg p-2" /></div>
              <div><label className="block text-sm font-semibold mb-2">Precio de Consulta ($)</label><input type="number" step="0.01" value={profile.PrecioConsultaBase} onChange={e => setProfile({ ...profile, PrecioConsultaBase: parseFloat(e.target.value) || 0 })} className="w-full border rounded-lg p-2" /></div>
              {/* Eliminados los campos Color del Perfil y Foto de Perfil */}
            </div>
            <div className="mt-8 flex justify-end"><button onClick={handleSaveProfile} disabled={saving} className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"><Save className="w-4 h-4" />{saving ? 'Guardando...' : 'Guardar Cambios'}</button></div>
          </Card>
        )}

        {activeTab === 'horarios' && (
          <Card className="p-8">
            {horarioNotif && (
              <div className={`mb-6 p-4 rounded-lg flex items-center gap-3 transition-all ${
                horarioNotif.type === 'success'
                  ? 'bg-green-50 border border-green-200 text-green-800'
                  : 'bg-red-50 border border-red-200 text-red-800'
              }`}>
                {horarioNotif.type === 'success'
                  ? <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
                  : <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                }
                <span className="text-sm font-medium">{horarioNotif.message}</span>
              </div>
            )}

            <div className="overflow-x-auto mb-6">
              {horarios.length === 0 ? (
                <div className="text-center py-8 text-gray-500 border border-dashed border-gray-300 rounded-lg">
                  <Clock className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">No hay horarios agregados aún</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left p-3 text-sm font-semibold text-gray-600">Día</th>
                      <th className="text-left p-3 text-sm font-semibold text-gray-600">Inicio</th>
                      <th className="text-left p-3 text-sm font-semibold text-gray-600">Fin</th>
                      <th className="p-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {horarios.map(h => (
                      <tr key={h.HorarioID}
                        className={`transition-colors ${deletingId === h.HorarioID ? 'opacity-40 bg-red-50' : 'hover:bg-gray-50'}`}>
                        <td className="p-3 font-medium text-gray-900">{diasSemana[h.DiaSemana]}</td>
                        <td className="p-3 text-gray-700">{h.HoraInicio?.substring(0,5)}</td>
                        <td className="p-3 text-gray-700">{h.HoraFin?.substring(0,5)}</td>
                        <td className="p-3">
                          <button
                            onClick={() => eliminarHorario(h.HorarioID!, h.DiaSemana, h.HoraInicio, h.HoraFin)}
                            disabled={deletingId === h.HorarioID}
                            className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition disabled:opacity-40"
                            title="Eliminar horario"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="border-t pt-6">
              <h3 className="font-bold text-gray-900 mb-4">Agregar nuevo horario</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                <div>
                  <label className="block text-sm font-semibold mb-1">Día</label>
                  <select value={nuevoHorario.DiaSemana}
                    onChange={e => setNuevoHorario({ ...nuevoHorario, DiaSemana: parseInt(e.target.value) })}
                    className="w-full border rounded-lg p-2">
                    {diasSemana.map((dia, idx) => <option key={idx} value={idx}>{dia}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Hora Inicio</label>
                  <input type="time" value={nuevoHorario.HoraInicio}
                    onChange={e => setNuevoHorario({ ...nuevoHorario, HoraInicio: e.target.value })}
                    className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-1">Hora Fin</label>
                  <input type="time" value={nuevoHorario.HoraFin}
                    onChange={e => setNuevoHorario({ ...nuevoHorario, HoraFin: e.target.value })}
                    className="w-full border rounded-lg p-2" />
                </div>
                <div>
                  <button onClick={agregarHorario} disabled={addingHorario}
                    className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2 disabled:opacity-60 transition">
                    <Plus className="w-4 h-4" />
                    {addingHorario ? 'Agregando...' : 'Agregar'}
                  </button>
                </div>
              </div>
            </div>
          </Card>
        )}

        {activeTab === 'pagos' && (
          <Card className="p-8 text-center">
            <CreditCard className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Configuración de Pagos</h2>
            <p className="text-gray-600">La configuración de pagos se integrará con la pasarela de pagos en futuras versiones.</p>
          </Card>
        )}
      </main>
    </div>
  );
}