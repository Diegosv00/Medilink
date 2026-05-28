'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Home, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export function Navbar() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo + Home */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center hover:opacity-90 transition duration-200">
              <span className="font-bold text-3xl text-white">MediLink</span>
            </Link>
            {user && (
              <Link href={user.tipo === 'paciente' ? '/paciente/dashboard' : user.tipo === 'doctor' ? '/doctor/dashboard' : '/admin/dashboard'} title="Ir a Dashboard" className="p-2 hover:bg-blue-500 rounded-lg transition duration-200">
                <Home className="w-5 h-5 text-white" />
              </Link>
            )}
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            <Link href="/como-funciona" className="text-sm font-medium text-white hover:text-blue-100 transition duration-200">
              Cómo Funciona
            </Link>
            <Link href="/doctores" className="text-sm font-medium text-white hover:text-blue-100 transition duration-200">
              Doctores
            </Link>
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <span className="text-sm text-white">
                  Bienvenido, {user.nombre?.split(' ').slice(0, 2).join(' ')}
                </span>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 px-4 py-2 text-white bg-blue-800 hover:bg-blue-900 rounded-lg transition"
                >
                  <LogOut className="w-4 h-4" />
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-white hover:text-blue-100 transition"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  href="/registro"
                  className="text-sm font-medium px-4 py-2 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 text-white hover:bg-blue-500 rounded-lg transition"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-blue-500 py-4 space-y-3 bg-blue-500">
            <Link
              href="/como-funciona"
              className="block px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 rounded-lg"
            >
              Cómo Funciona
            </Link>
            <Link
              href="/doctores"
              className="block px-4 py-2 text-sm font-medium text-white hover:bg-blue-600 rounded-lg"
            >
              Doctores
            </Link>
            {user ? (
              <>
                <div className="px-4 py-2 text-sm text-white">{user.email}</div>
                <button
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg"
                >
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="block px-4 py-2 text-sm font-medium hover:bg-gray-100 rounded-lg"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  href="/registro"
                  className="block px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
