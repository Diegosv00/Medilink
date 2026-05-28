'use client';

import Link from 'next/link';
import { Mail } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-slate-900 text-gray-300 mt-20 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* MediLink */}
          <div>
            <h3 className="text-white text-lg font-bold mb-4">MediLink</h3>
            <p className="text-sm text-gray-400 mb-4">Plataforma de telemedicina conectando pacientes con doctores especializados verificados.</p>
            <div className="flex items-center gap-2 text-sm">
              <Mail className="w-4 h-4 text-blue-400" />
              <a href="mailto:medilink@gmail.com" className="hover:text-blue-400 transition">
                medilink@gmail.com
              </a>
            </div>
          </div>

          {/* Información */}
          <div>
            <h4 className="text-white font-bold mb-4">Información</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/como-funciona" className="text-sm hover:text-blue-400 transition duration-200">
                  Cómo Funciona
                </Link>
              </li>
              <li>
                <Link href="/doctores" className="text-sm hover:text-blue-400 transition duration-200">
                  Buscar Doctores
                </Link>
              </li>
              <li>
                <Link href="/sobre-nosotros" className="text-sm hover:text-blue-400 transition duration-200">
                  Sobre Nosotros
                </Link>
              </li>
            </ul>
          </div>

          {/* Soporte */}
          <div>
            <h4 className="text-white font-bold mb-4">Soporte</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/preguntas-frecuentes" className="text-sm hover:text-blue-400 transition duration-200">
                  Preguntas Frecuentes
                </Link>
              </li>
              <li>
                <Link href="/contacto" className="text-sm hover:text-blue-400 transition duration-200">
                  Contacto
                </Link>
              </li>
              <li>
                <a href="mailto:medilink@gmail.com" className="text-sm hover:text-blue-400 transition duration-200">
                  Email de Soporte
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h4 className="text-white font-bold mb-4">Legal</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/politica-privacidad" className="text-sm hover:text-blue-400 transition duration-200">
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link href="/terminos-condiciones" className="text-sm hover:text-blue-400 transition duration-200">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link href="/cookies" className="text-sm hover:text-blue-400 transition duration-200">
                  Política de Cookies
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 pt-8 text-center">
          <p className="text-sm text-gray-400">
            © 2026 MediLink. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
