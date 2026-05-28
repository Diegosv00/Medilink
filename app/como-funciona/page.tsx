import { Navbar } from '@/components/Navbar';
import { CheckCircle, Users, Calendar, CreditCard, FileCheck } from 'lucide-react';

export default function ComoFunciona() {
  const steps = [
    {
      icon: Users,
      title: 'Regístrate',
      description: 'Crea tu cuenta en MediLink en menos de 2 minutos. Elige si eres paciente o doctor.',
    },
    {
      icon: FileCheck,
      title: 'Verifica tu Identidad',
      description: 'Completa tu perfil con información personal. Si eres doctor, espera validación.',
    },
    {
      icon: Calendar,
      title: 'Encuentra tu Doctor',
      description: 'Explora nuestra red de 5000+ doctores verificados por especialidad y disponibilidad.',
    },
    {
      icon: Calendar,
      title: 'Agenda tu Cita',
      description: 'Selecciona fecha y hora que se ajuste a tu disponibilidad. Elige horarios flexibles.',
    },
    {
      icon: CreditCard,
      title: 'Realiza el Pago',
      description: 'Paga de forma segura con tarjeta de crédito o reserva y paga después de la consulta.',
    },
    {
      icon: CheckCircle,
      title: 'Consulta en Línea',
      description: 'Conéctate con tu doctor a través de nuestro sistema de video llamadas seguro.',
    },
  ];

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white py-16 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold mb-4 text-foreground">Cómo Funciona MediLink</h1>
            <p className="text-xl text-gray-600">
              6 pasos sencillos para conectarte con los mejores doctores especializados
            </p>
          </div>

          {/* Steps */}
          <div className="grid md:grid-cols-2 gap-8 mb-16">
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div
                  key={idx}
                  className="p-6 bg-white rounded-xl border border-gray-200 hover:shadow-lg transition"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg mb-2 text-foreground">
                        Paso {idx + 1}: {step.title}
                      </h3>
                      <p className="text-gray-600">{step.description}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Benefits */}
          <div className="bg-blue-50 rounded-2xl p-8 border border-blue-200">
            <h2 className="text-2xl font-bold mb-6 text-foreground">Beneficios de MediLink</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="flex gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold mb-1">Doctores Verificados</h4>
                  <p className="text-gray-600">Todos nuestros doctores cuentan con licencia profesional verificada.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold mb-1">Privacidad y Seguridad</h4>
                  <p className="text-gray-600">Tus datos están protegidos con encriptación de nivel empresarial.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold mb-1">Flexible y Conveniente</h4>
                  <p className="text-gray-600">Accede a consultas desde cualquier lugar a cualquier hora.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
                <div>
                  <h4 className="font-bold mb-1">Precios Competitivos</h4>
                  <p className="text-gray-600">Consultas asequibles directamente con los doctores.</p>
                </div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="text-center mt-12">
            <a
              href="/registro"
              className="inline-block px-8 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-700 transition"
            >
              Comienza Ahora
            </a>
          </div>
        </div>
      </main>
    </>
  );
}
