import { Navbar } from '@/components/Navbar';
import Link from 'next/link';
import { Users, Heart, Shield, Zap } from 'lucide-react';

export default function SobreNosotros() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-50 to-blue-100 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">Sobre MediLink</h1>
          <p className="text-xl text-gray-600">Transformando la salud en El Salvador a través de la telemedicina</p>
        </div>
      </section>

      {/* Misión, Visión, Valores */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-12">
            {/* Misión */}
            <div className="text-center">
              <Heart className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-3">Nuestra Misión</h2>
              <p className="text-gray-600">
                Proporcionar acceso equitativo a servicios de salud de calidad mediante plataformas digitales innovadoras que conecten pacientes con médicos especializados en todo El Salvador.
              </p>
            </div>

            {/* Visión */}
            <div className="text-center">
              <Zap className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-3">Nuestra Visión</h2>
              <p className="text-gray-600">
                Ser la plataforma de telemedicina líder en Centroamérica, revolucionando la forma en que las personas acceden a servicios médicos confiables y profesionales.
              </p>
            </div>

            {/* Valores */}
            <div className="text-center">
              <Shield className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-3">Nuestros Valores</h2>
              <p className="text-gray-600">
                Integridad, innovación, excelencia médica y compromiso con el bienestar de nuestros usuarios. Protegemos la privacidad y seguridad de todos.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Historia */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">Nuestra Historia</h2>
          <div className="space-y-6 text-gray-600 leading-relaxed">
            <p>
              MediLink fue fundada en 2024 con la visión de democratizar el acceso a la atención médica en El Salvador. Nuestro equipo de emprendedores y profesionales de la salud identificó una brecha crítica: miles de salvadoreños carecían de acceso rápido y confiable a consultas médicas especializadas.
            </p>
            <p>
              A través de la tecnología y la innovación, creamos una plataforma que conecta pacientes con doctores certificados en más de 15 especialidades. Hoy, contamos con más de 5,000 doctores verificados y hemos atendido a más de 50,000 pacientes satisfechos.
            </p>
            <p>
              Nuestro compromiso es seguir creciendo, innovando y asegurando que la calidad de la atención médica sea accesible para todos los salvadoreños, sin importar su ubicación geográfica o situación económica.
            </p>
          </div>
        </div>
      </section>

      {/* Equipo */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">Nuestro Equipo</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { nombre: 'Dr. Roberto Flores', rol: 'Fundador y CEO', especialidad: 'Médico Internista' },
              { nombre: 'Ing. Ana Martínez', rol: 'CTO', especialidad: 'Ingeniería de Software' },
              { nombre: 'Lic. Carlos González', rol: 'Director Médico', especialidad: 'Médico General' },
            ].map((miembro, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-lg p-8 text-center hover:shadow-lg transition">
                <div className="w-20 h-20 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center text-2xl">
                  👤
                </div>
                <h3 className="text-xl font-bold mb-2">{miembro.nombre}</h3>
                <p className="text-blue-600 font-semibold mb-2">{miembro.rol}</p>
                <p className="text-gray-600 text-sm">{miembro.especialidad}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contacto */}
      <section className="py-20 px-4 bg-blue-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">Contacta con Nosotros</h2>
          <p className="text-lg mb-8">¿Tienes preguntas o sugerencias?</p>
          <div>
            <p className="text-lg">
              Email: <a href="mailto:medilink@gmail.com" className="hover:text-blue-100 underline">medilink@gmail.com</a>
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
