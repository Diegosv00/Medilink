'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { ChevronDown } from 'lucide-react';
import Link from 'next/link';

export default function PreguntasFrecuentes() {
  const faqs = [
    {
      pregunta: '¿Cómo funciona MediLink?',
      respuesta: 'MediLink es una plataforma de telemedicina que conecta pacientes con doctores especializados. Puedes registrarte, buscar doctores, agendar citas en línea y realizar consultas por video desde tu casa.',
    },
    {
      pregunta: '¿Los doctores están verificados?',
      respuesta: 'Sí, todos nuestros doctores cuentan con licencia profesional verificada y son avalados por las juntas de vigilancia correspondientes. Validamos su identidad y credenciales antes de permitir que brinden consultas.',
    },
    {
      pregunta: '¿Cuánto cuesta una consulta?',
      respuesta: 'Los precios varían según la especialidad y el doctor. Puedes ver el costo de cada consulta en el perfil del doctor. Los precios oscilan entre $20 a $100 USD, con un promedio de $35 USD.',
    },
    {
      pregunta: '¿Puedo pagar con tarjeta de crédito?',
      respuesta: 'Sí, aceptamos tarjetas de crédito Visa, Mastercard y American Express. También puedes reservar una cita y pagar en efectivo después de la consulta.',
    },
    {
      pregunta: '¿Mis datos están seguros?',
      respuesta: 'Sí, todos tus datos están encriptados y protegidos. Cumplimos con estándares internacionales de seguridad y privacidad. Tu información médica es completamente confidencial.',
    },
    {
      pregunta: '¿Cómo calificar a mi doctor?',
      respuesta: 'Después de cada consulta, podrás calificar al doctor con estrellas del 1 al 5 y dejar un comentario sobre tu experiencia. Esto ayuda a otros pacientes a elegir buenos doctores.',
    },
    {
      pregunta: '¿Puedo ver el historial de mis consultas?',
      respuesta: 'Sí, en tu expediente médico podrás ver todas tus consultas pasadas, recetas emitidas, diagnósticos y exámenes médicos. Es un registro completo de tu salud.',
    },
    {
      pregunta: '¿Cómo cambio mi especialidad como doctor?',
      respuesta: 'Puedes editar tu perfil de doctor en cualquier momento. Ve a tu dashboard, selecciona "Editar Perfil" y cambia la especialidad. Los cambios se aplicarán inmediatamente.',
    },
  ];

  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <main className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-50 to-blue-100 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">Preguntas Frecuentes</h1>
          <p className="text-xl text-gray-600">Encuentra respuestas a las preguntas más comunes sobre MediLink</p>
        </div>
      </section>

      {/* FAQs */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div
                key={i}
                className="border border-gray-200 rounded-lg overflow-hidden hover:shadow-md transition"
              >
                <button
                  onClick={() => setExpanded(expanded === i ? null : i)}
                  className="w-full px-6 py-4 text-left bg-white hover:bg-gray-50 transition flex items-center justify-between"
                >
                  <h3 className="font-semibold text-gray-900 text-lg">{faq.pregunta}</h3>
                  <ChevronDown
                    className={`w-5 h-5 text-gray-600 transition-transform ${
                      expanded === i ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {expanded === i && (
                  <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
                    <p className="text-gray-700 leading-relaxed">{faq.respuesta}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section className="py-20 px-4 bg-gray-50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-6">¿No encontraste tu pregunta?</h2>
          <p className="text-lg text-gray-600 mb-8">Contacta con nuestro equipo de soporte</p>
          <button className="px-8 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition">
            Hablar con Soporte
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <h4 className="font-bold mb-4">Recursos</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/como-funciona" className="hover:text-white transition">Cómo Funciona</Link></li>
              <li><Link href="/doctores" className="hover:text-white transition">Doctores</Link></li>
              <li><Link href="/sobre-nosotros" className="hover:text-white transition">Sobre Nosotros</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Legal</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/politica-privacidad" className="hover:text-white transition">Política de Privacidad</Link></li>
              <li><Link href="/terminos-condiciones" className="hover:text-white transition">Términos y Condiciones</Link></li>
              <li><Link href="/cookies" className="hover:text-white transition">Cookies</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold mb-4">Contacto</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>medilink@gmail.com</li>
              <li></li>
              <li>Lun-Vie: 9am-6pm</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 pt-8 text-center text-gray-400 text-sm">
          <p>&copy; 2024 MediLink. Todos los derechos reservados.</p>
        </div>
      </footer>
    </main>
  );
}
