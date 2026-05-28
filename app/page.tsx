import { Navbar } from '@/components/Navbar';
import Link from 'next/link';
import { ArrowRight, Check, Zap } from 'lucide-react';

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />

      {/* Hero Section */}
      <section className="relative py-24 px-4 bg-gradient-to-br from-white via-blue-50 to-blue-100 overflow-hidden">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          {/* Left */}
          <div className="space-y-6">
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              Conecta con
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                Doctores Especializados
              </span>
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed">
              Consultas médicas en línea rápidas, seguras y confiables. Conecta con los mejores doctores verificados desde la comodidad de tu hogar.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/registro"
                className="px-8 py-4 bg-blue-600 text-white text-lg font-bold rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 shadow-lg"
              >
                Comenzar Ahora <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/como-funciona"
                className="px-8 py-4 border-2 border-blue-600 text-blue-600 text-lg font-bold rounded-lg hover:bg-blue-50 transition"
              >
                Conocer Más
              </Link>
            </div>
            <div className="flex gap-8 text-sm pt-4">
              <div>
                <p className="font-bold text-gray-900">5000+</p>
                <p className="text-gray-600">Doctores Verificados</p>
              </div>
              <div>
                <p className="font-bold text-gray-900">50K+</p>
                <p className="text-gray-600">Pacientes Activos</p>
              </div>
            </div>
          </div>

          {/* Right - Hero Image (con la imagen real) */}
          <div className="relative h-96 md:h-full min-h-[400px] bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center overflow-hidden shadow-xl">
            <img
              src="/Imagen2.png"
              alt="Doctor"
              className="w-full h-full object-cover rounded-2xl"
            />
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-12 px-4 bg-blue-50 border-b border-blue-200">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            {[
              { number: '5000+', label: 'Doctores Verificados' },
              { number: '50K+', label: 'Pacientes Satisfechos' },
              { number: '98%', label: 'Satisfacción' },
              { number: '24/7', label: 'Disponibles' },
            ].map((stat, i) => (
              <div key={i}>
                <p className="text-3xl font-bold text-blue-600">{stat.number}</p>
                <p className="text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4">
            ¿Por qué elegir MediLink?
          </h2>
          <p className="text-xl text-gray-600 text-center mb-16 max-w-2xl mx-auto">
            Somos la plataforma de telemedicina más confiable de América Latina
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Check,
                title: 'Doctores Verificados',
                desc: 'Todos nuestros profesionales cuentan con licencia y certificaciones comprobadas.',
              },
              {
                icon: Zap,
                title: 'Rápido y Fácil',
                desc: 'Agenda tu cita en segundos sin trámites complicados.',
              },
              {
                icon: Check,
                title: 'Disponible 24/7',
                desc: 'Consulta con doctores a cualquier hora que lo necesites.',
              },
            ].map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={i}
                  className="p-8 rounded-xl border border-gray-200 hover:shadow-lg transition bg-white"
                >
                  <Icon className="w-12 h-12 text-blue-600 mb-4" />
                  <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ready Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            ¿Listo para tu Primera Consulta?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Miles de pacientes ya confían en MediLink para cuidar su salud
          </p>
          <Link
            href="/registro"
            className="inline-block px-8 py-4 bg-white text-blue-600 font-bold rounded-lg hover:bg-gray-100 transition text-lg shadow-lg"
          >
            Registrarme Ahora
          </Link>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4">
            Lo que dicen nuestros pacientes
          </h2>
          <p className="text-xl text-gray-600 text-center mb-16 max-w-2xl mx-auto">
            Miles de pacientes satisfechos con nuestro servicio
          </p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: 'María García',
                role: 'Paciente',
                comment: 'Excelente servicio. El doctor fue muy atento y profesional. Recomiendo MediLink a todos mis amigos.',
              },
              {
                name: 'Juan López',
                role: 'Paciente',
                comment: 'Muy fácil de usar y rápido. Conseguí mi cita en menos de 5 minutos.',
              },
              {
                name: 'Carlos Rodríguez',
                role: 'Paciente',
                comment: 'La mejor plataforma de telemedicina que he usado. Seguro y confiable.',
              },
            ].map((testimonial, i) => (
              <div
                key={i}
                className="p-6 bg-white rounded-xl shadow-md hover:shadow-lg transition border-l-4 border-blue-600"
              >
                <p className="text-gray-700 mb-4 italic">"{testimonial.comment}"</p>
                <p className="font-bold text-gray-900">{testimonial.name}</p>
                <p className="text-sm text-gray-600">{testimonial.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-16 px-4 bg-gradient-to-r from-blue-600 to-cyan-500">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            ¡No esperes más para cuidar tu salud!
          </h2>
          <p className="text-lg text-blue-100 mb-8">
            Únete a miles de pacientes que ya confían en MediLink
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/registro"
              className="px-8 py-3 bg-white text-blue-600 font-bold rounded-lg hover:bg-gray-100 transition"
            >
              Registrarme Ahora
            </Link>
            <Link
              href="/como-funciona"
              className="px-8 py-3 border-2 border-white text-white font-bold rounded-lg hover:bg-blue-700 transition"
            >
              Ver Cómo Funciona
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}