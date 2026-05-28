'use client';

import { Navbar } from '@/components/Navbar';
import Link from 'next/link';
import { useState, useEffect, useMemo } from 'react';
import { MapPin, Clock, DollarSign, Search, Filter } from 'lucide-react';
import { departamentos, especialidades as especialidadesCatalogo } from '@/lib/constants';

interface Doctor {
  DoctorID: number;
  Nombre: string;
  Apellido: string;
  EspecialidadNombre: string;
  ConsultaFija: number;
  DepartamentoNombre: string;
  MunicipioNombre: string;
  EstadoValidacion?: string;
}

export default function DoctoresPage() {
  const [doctores, setDoctores] = useState<Doctor[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSpeciality, setSelectedSpeciality] = useState('Todas');
  const [selectedUbicacion, setSelectedUbicacion] = useState('Todas');
  const [priceRange, setPriceRange] = useState([0, 500]);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [especialidades, setEspecialidades] = useState<string[]>([]);
  const [ubicaciones, setUbicaciones] = useState<string[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const doctoresRes = await fetch('/api/doctors?page=1&pageSize=100');
        if (!doctoresRes.ok) {
          throw new Error('Error al cargar doctores');
        }

        const doctoresData = await doctoresRes.json();
        const docList = doctoresData.data || [];

        const soloAprobados = docList.filter((doc: Doctor) => {
          if (!doc.EstadoValidacion) return true;
          return doc.EstadoValidacion.toLowerCase() === 'aprobado';
        });

        setDoctores(soloAprobados);

        const todasEspecialidades = ['Todas', ...especialidadesCatalogo.map((esp: any) => esp.nombre).sort()];
        setEspecialidades(todasEspecialidades);

        const todosDepartamentos = ['Todas', ...departamentos.map((dep: any) => dep.nombre).sort()];
        setUbicaciones(todosDepartamentos);
      } catch (err) {
        console.error('[v0] Error fetching doctors:', err);
        setError(err instanceof Error ? err.message : 'Error desconocido');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredDoctores = useMemo(() => {
    return doctores.filter((doctor) => {
      const fullName = `${doctor.Nombre} ${doctor.Apellido}`.toLowerCase();

      const matchSearch =
        fullName.includes(searchTerm.toLowerCase()) ||
        doctor.EspecialidadNombre.toLowerCase().includes(searchTerm.toLowerCase());

      const matchSpeciality =
        selectedSpeciality === 'Todas' ||
        doctor.EspecialidadNombre === selectedSpeciality;

      const matchUbicacion =
        selectedUbicacion === 'Todas' ||
        doctor.DepartamentoNombre === selectedUbicacion;

      const matchPrice =
        doctor.ConsultaFija >= priceRange[0] &&
        doctor.ConsultaFija <= priceRange[1];

      return matchSearch && matchSpeciality && matchUbicacion && matchPrice;
    });
  }, [doctores, searchTerm, selectedSpeciality, selectedUbicacion, priceRange]);

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedSpeciality('Todas');
    setSelectedUbicacion('Todas');
    setPriceRange([0, 500]);
  };

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="mb-12">
            <h1 className="text-4xl font-bold mb-4 text-gray-900">
              Directorio de Doctores
            </h1>
            <p className="text-lg text-gray-600">
              Encuentra y conecta con doctores especializados verificados
            </p>
          </div>

          <div className="mb-8">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar doctor por nombre o especialidad..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="md:hidden mb-6 flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg font-medium text-gray-700"
          >
            <Filter className="w-4 h-4" />
            {showMobileFilters ? 'Ocultar Filtros' : 'Mostrar Filtros'}
          </button>

          <div className="grid md:grid-cols-5 gap-6">
            <div className={`${showMobileFilters ? 'block' : 'hidden'} md:block md:col-span-1`}>
              <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6 sticky top-4">
                <div>
                  <label className="block text-sm font-bold mb-3 text-gray-900">
                    Especialidad
                  </label>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {especialidades.map((esp) => (
                      <button
                        key={esp}
                        onClick={() => setSelectedSpeciality(esp)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition text-sm ${
                          selectedSpeciality === esp
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-50 border border-gray-200 hover:border-blue-300 text-gray-700'
                        }`}
                      >
                        {esp}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold mb-3 text-gray-900">
                    Ubicación
                  </label>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {ubicaciones.map((ub) => (
                      <button
                        key={ub}
                        onClick={() => setSelectedUbicacion(ub)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition text-sm ${
                          selectedUbicacion === ub
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-50 border border-gray-200 hover:border-blue-300 text-gray-700'
                        }`}
                      >
                        {ub}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold mb-3 text-gray-900">
                    Precio por consulta: ${priceRange[0]} - ${priceRange[1]}
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="500"
                    value={priceRange[1]}
                    onChange={(e) => setPriceRange([0, parseInt(e.target.value)])}
                    className="w-full"
                  />
                </div>

                <button
                  onClick={handleResetFilters}
                  className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition text-sm font-medium"
                >
                  Limpiar Filtros
                </button>
              </div>
            </div>

            <div className="md:col-span-4">
              {loading && (
                <div className="text-center py-12">
                  <p className="text-gray-600">Cargando doctores...</p>
                </div>
              )}

              {error && !loading && (
                <div className="text-center py-12">
                  <p className="text-red-600 mb-4">Error: {error}</p>
                  <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    Reintentar
                  </button>
                </div>
              )}

              {!loading && !error && (
                <div className="mb-6 text-sm text-gray-600">
                  {filteredDoctores.length} doctor{filteredDoctores.length !== 1 ? 'es' : ''} encontrado{filteredDoctores.length !== 1 ? 's' : ''}
                </div>
              )}

              {!loading && !error && filteredDoctores.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-6">
                  {filteredDoctores.map((doctor) => (
                    <div
                      key={doctor.DoctorID}
                      className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition"
                    >
                      <div className="bg-gradient-to-r from-blue-600 to-blue-400 p-6 text-white text-center">
                        <div className="text-5xl mb-2">👨‍⚕️</div>
                        <h3 className="font-bold text-lg">
                          {doctor.Nombre} {doctor.Apellido}
                        </h3>
                        <p className="text-sm text-blue-100">{doctor.EspecialidadNombre}</p>
                      </div>

                      <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between">
                          {/* Eliminadas las estrellas */}
                        </div>

                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-gray-600">
                            <MapPin className="w-4 h-4" />
                            {doctor.DepartamentoNombre}
                            {doctor.MunicipioNombre ? `, ${doctor.MunicipioNombre}` : ''}
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Clock className="w-4 h-4" />
                            30 min
                          </div>
                        </div>

                        <div className="pt-4 border-t border-gray-200">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600">Por consulta</span>
                            <div className="flex items-center gap-1">
                              <DollarSign className="w-4 h-4 text-green-600" />
                              <span className="font-bold text-lg">
                                {doctor.ConsultaFija}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="px-6 pb-6 space-y-2">
                        <Link
                          href={`/doctor/${doctor.DoctorID}`}
                          className="block w-full px-4 py-2 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition text-center"
                        >
                          Ver Perfil
                        </Link>
                        <Link
                          href={`/agendar/${doctor.DoctorID}`}
                          className="block w-full px-4 py-2 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition text-center"
                        >
                          Agendar Cita
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : !loading && !error && (
                <div className="text-center py-12">
                  <p className="text-gray-600 mb-4">
                    {filteredDoctores.length === 0 && doctores.length === 0
                      ? 'No hay doctores disponibles en este momento.'
                      : 'No se encontraron doctores con los filtros seleccionados.'}
                  </p>
                  {filteredDoctores.length !== doctores.length && (
                    <button
                      onClick={handleResetFilters}
                      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                      Limpiar Filtros
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}