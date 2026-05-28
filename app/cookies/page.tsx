'use client';

import { Navbar } from '@/components/Navbar';

export default function CookiesPage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-white">
        {/* Header */}
        <div className="bg-blue-600 text-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            <h1 className="text-4xl font-bold">Política de Cookies</h1>
            <p className="text-blue-100 mt-2">Última actualización: Abril 2026</p>
          </div>
        </div>

        {/* Content */}
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="space-y-8 text-gray-700">
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">¿Qué son las Cookies?</h2>
              <p>
                Las cookies son pequeños archivos que se almacenan en tu navegador para mejorar tu experiencia en línea. 
                Ayudan a mantener tu sesión activa y recordar tus preferencias.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Tipos de Cookies que Usamos</h2>
              <ul className="list-disc list-inside space-y-3">
                <li>
                  <span className="font-semibold">Cookies Esenciales:</span> Necesarias para que la plataforma funcione
                </li>
                <li>
                  <span className="font-semibold">Cookies de Sesión:</span> Mantienen tu sesión activa
                </li>
                <li>
                  <span className="font-semibold">Cookies de Análisis:</span> Nos ayudan a mejorar nuestros servicios
                </li>
                <li>
                  <span className="font-semibold">Cookies de Preferencias:</span> Recuerdan tus configuraciones
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Control de Cookies</h2>
              <p>
                Puedes controlar las cookies a través de la configuración de tu navegador. La mayoría de navegadores 
                te permiten rechazar cookies o ser notificado cuando se intenten establecer.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Cookies de Terceros</h2>
              <p>
                MediLink puede usar servicios de terceros para análisis y mejora. No controlamos completamente cómo 
                terceros usan sus cookies, pero los seleccionamos cuidadosamente.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Consentimiento</h2>
              <p>
                Al usar MediLink, consientes el uso de cookies como se describe aquí. Puedes cambiar tus preferencias 
                en cualquier momento a través de la configuración de tu navegador.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Contacto</h2>
              <p>
                Para preguntas sobre cookies, contáctanos en:{' '}
                <a href="mailto:cookies@medilink.sv" className="text-blue-600 hover:underline font-semibold">
                  cookies@medilink.sv
                </a>
              </p>
            </section>

            <div className="bg-blue-50 border-l-4 border-blue-600 p-6 mt-8">
              <p className="text-sm text-gray-600">
                Esta política se actualiza regularmente para reflejar cambios en nuestras prácticas de cookies.
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
