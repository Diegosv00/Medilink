'use client';

import { Navbar } from '@/components/Navbar';

export default function PoliticaPrivacidad() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-white">
        {/* Header */}
        <div className="bg-blue-600 text-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-4xl font-bold">Política de Privacidad</h1>
            <p className="text-blue-100 mt-2">Última actualización: Abril 2026</p>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="space-y-8 text-gray-700">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Información que Recopilamos</h2>
              <p className="mb-3">MediLink recopila información personal para proporcionar servicios de telemedicina:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Datos personales: nombre, email, teléfono, fecha de nacimiento, ubicación</li>
                <li>Información médica: historial clínico, diagnósticos, recetas, exámenes</li>
                <li>Datos de pago: información de tarjeta (procesada de forma segura)</li>
                <li>Datos de uso: interacciones en la plataforma, preferencias</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Cómo Utilizamos tu Información</h2>
              <ul className="list-disc list-inside space-y-2">
                <li>Proporcionar servicios de consulta médica en línea</li>
                <li>Procesar pagos y transacciones</li>
                <li>Mantener tu expediente médico seguro</li>
                <li>Comunicaciones importantes sobre tu cuenta</li>
                <li>Mejora continua de nuestros servicios</li>
                <li>Cumplimiento de obligaciones legales</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Protección y Seguridad de Datos</h2>
              <p>
                Implementamos encriptación de nivel bancario (SSL/TLS) para proteger toda información sensible. 
                Tus datos médicos están almacenados en servidores seguros con acceso restringido. 
                No compartimos información personal con terceros sin tu consentimiento explícito.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Tus Derechos</h2>
              <p className="mb-3">Tienes derecho a:</p>
              <ul className="list-disc list-inside space-y-2">
                <li>Acceder a tu información personal en cualquier momento</li>
                <li>Solicitar correcciones de datos inexactos</li>
                <li>Solicitar la eliminación de tu cuenta y datos</li>
                <li>Retirar consentimiento para comunicaciones marketing</li>
                <li>Exportar tus datos en formato legible</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Retención de Datos</h2>
              <p>
                Conservamos tu información médica según requisitos legales y regulatorios (generalmente 7 años). 
                Puedes solicitar la eliminación antes de este período. Después de la eliminación, 
                tus datos se borran de forma permanente de nuestros sistemas.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Contacto</h2>
              <p>
                Para preguntas sobre privacidad o ejercer tus derechos, contáctanos en:{' '}
                <a href="mailto:privacy@medilink.sv" className="text-blue-600 hover:underline font-semibold">
                  privacy@medilink.sv
                </a>
              </p>
            </section>

            <div className="bg-blue-50 border-l-4 border-blue-600 p-6 mt-8">
              <p className="text-sm text-gray-600">
                Esta política está sujeta a cambios. Te notificaremos sobre cambios significativos por email.
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
