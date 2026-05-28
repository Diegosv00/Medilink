'use client';

import { Navbar } from '@/components/Navbar';

export default function TerminosCondiciones() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-white">
        {/* Header */}
        <div className="bg-blue-600 text-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-4xl font-bold">Términos y Condiciones</h1>
            <p className="text-blue-100 mt-2">Última actualización: Abril 2026</p>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="space-y-8 text-gray-700">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">1. Aceptación de Términos</h2>
              <p>
                Al acceder y usar MediLink, aceptas estar vinculado por estos términos y condiciones. 
                Si no estás de acuerdo, no uses nuestros servicios.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Requisitos de Uso</h2>
              <ul className="list-disc list-inside space-y-2">
                <li>Debes ser mayor de 18 años</li>
                <li>Eres responsable de mantener la confidencialidad de tu cuenta</li>
                <li>No debes usar la plataforma para actividades ilícitas</li>
                <li>Las consultas médicas no sustituyen emergencias médicas</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Responsabilidad del Usuario</h2>
              <p>
                Eres responsable de la exactitud de la información que proporcionas y del cumplimiento 
                de todas las leyes aplicables. MediLink no se hace responsable de información falsa o incompleta.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Política de Cancelación</h2>
              <p>
                Las citas pueden cancelarse hasta 24 horas antes de la consulta para reembolso completo. 
                Cancelaciones dentro de 24 horas pueden incurrir en cargos.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Sistema de Strikes</h2>
              <p>
                Los usuarios que cancelen frecuentemente recibirán advertencias progresivas (3 strikes = suspensión temporal).
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Limitación de Responsabilidad</h2>
              <p>
                MediLink no es responsable por daños indirectos, incidentales o consecuentes derivados del uso 
                de nuestros servicios. Nuestros doctores no sustituyen atención médica de emergencia.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Cambios a los Términos</h2>
              <p>
                Podemos actualizar estos términos en cualquier momento. Continuando usando MediLink después de 
                cambios significa que aceptas los nuevos términos.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Contacto</h2>
              <p>
                Para preguntas, contáctanos en:{' '}
                <a href="mailto:legal@medilink.sv" className="text-blue-600 hover:underline font-semibold">
                  legal@medilink.sv
                </a>
              </p>
            </section>

            <div className="bg-blue-50 border-l-4 border-blue-600 p-6 mt-8">
              <p className="text-sm text-gray-600">
                Estos términos rigen completamente tu relación con MediLink y prevalecen sobre otros acuerdos.
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
