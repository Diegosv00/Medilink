'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Clock, HelpCircle, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface Message {
  id: string;
  sender: 'user' | 'bot' | 'doctor';
  text: string;
  timestamp: Date;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
}

export function FloatingChat() {
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<'faq' | 'chat'>('faq');
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [hasConnectedToSupport, setHasConnectedToSupport] = useState(false);
  const [assignedAdmin, setAssignedAdmin] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load messages from localStorage on component mount
  useEffect(() => {
    if (!user?.email) return;
    const savedChat = localStorage.getItem(`medilink_support_chat_${user.email}`);
    if (savedChat) {
      const parsedChat = JSON.parse(savedChat);
      setMessages(parsedChat.messages || []);
      setAssignedAdmin(parsedChat.assignedAdmin || null);
      if (parsedChat.messages && parsedChat.messages.length > 0) {
        setHasConnectedToSupport(true);
        setMode('chat');
      }
    }
  }, [user?.email]);

  const faqs: FAQ[] = [
    {
      id: '1',
      question: '¿Cómo agendar una cita?',
      answer: 'Dirígete a la sección "Doctores", busca el especialista que necesitas, elige fecha y hora disponible, y completa el pago de forma segura.'
    },
    {
      id: '2',
      question: '¿Qué métodos de pago aceptan?',
      answer: 'Aceptamos tarjetas de crédito (Visa, Mastercard, American Express) y débito. Todos los pagos son procesados de forma segura con encriptación.'
    },
    {
      id: '3',
      question: '¿Puedo cancelar una cita?',
      answer: 'Puedes cancelar una cita hasta 24 horas antes de la consulta sin penalización. Después de ese tiempo, se aplicarán políticas de cancelación.'
    },
    {
      id: '4',
      question: '¿Cuánto tiempo dura una consulta?',
      answer: 'Las consultas típicamente duran 20-30 minutos dependiendo del doctor. El tiempo exacto se mostrará al momento de agendar.'
    },
    {
      id: '5',
      question: '¿Mis datos están seguros?',
      answer: 'Usamos encriptación de nivel bancario y cumplimos con todas las regulaciones de privacidad. Tu información médica es confidencial.'
    },
    {
      id: '6',
      question: '¿Cómo accedo a mi expediente?',
      answer: 'Como paciente, puedes acceder a tu expediente desde el dashboard. Encontrarás historial de consultas, recetas y exámenes.'
    }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (!user?.email) return;
    if (hasConnectedToSupport || messages.length > 0) {
      localStorage.setItem(`medilink_support_chat_${user.email}`, JSON.stringify({
        messages,
        assignedAdmin,
        lastUpdated: new Date().toISOString()
      }));
    }
  }, [messages, assignedAdmin, user?.email, hasConnectedToSupport]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      setMessages([{
        id: '1',
        sender: 'bot',
        text: '¡Hola! ¿Cómo puedo ayudarte hoy? Aquí tienes algunas preguntas frecuentes:',
        timestamp: new Date()
      }]);
    }
  }, [isOpen]);

  const handleConnectToSupport = () => {
    setHasConnectedToSupport(true);
    setMode('chat');
    
    // Assign to the admin with least active chats
    const admins = localStorage.getItem('medilink_all_admins');
    let assignedAdminId = 'admin_soporte_1'; // default
    
    if (admins) {
      const adminsList = JSON.parse(admins);
      let adminCounts: { [key: string]: number } = {};
      
      // Count active chats for each admin
      adminsList.forEach((admin: any) => {
        const adminChats = localStorage.getItem(`medilink_admin_chats_${admin.id}`);
        adminCounts[admin.id] = adminChats ? JSON.parse(adminChats).length : 0;
      });
      
      // Find admin with least chats
      assignedAdminId = Object.keys(adminCounts).reduce((a, b) => 
        adminCounts[a] < adminCounts[b] ? a : b
      );
    }
    
    setAssignedAdmin(assignedAdminId);
    
    // Create initial message
    const initialMessages: Message[] = [{
      id: Date.now().toString(),
      sender: 'doctor',
      text: '¡Hola! Soy un representante de soporte. ¿En qué puedo ayudarte?',
      timestamp: new Date()
    }];
    
    setMessages(initialMessages);
    
    // Add to admin's chat list
    const adminChatList = localStorage.getItem(`medilink_admin_chats_${assignedAdminId}`) || '[]';
    const chatList = JSON.parse(adminChatList);
    chatList.push({
      userEmail: user?.email,
      userName: user?.nombre,
      userType: user?.tipo,
      startTime: new Date().toISOString(),
      status: 'active'
    });
    localStorage.setItem(`medilink_admin_chats_${assignedAdminId}`, JSON.stringify(chatList));
    
    console.log('[v0] Chat asignado al admin:', assignedAdminId);
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: newMessage,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setNewMessage('');

    setIsTyping(true);
    setTimeout(() => {
      const responses = [
        '¿Hay algo más que pueda ayudarte?',
        'Entiendo tu pregunta. ¿Necesitas más información?',
        'Gracias por tu mensaje. ¿Puedo ayudarte con algo más?',
        'Eso es importante para nosotros. ¿Hay algo más?',
      ];
      
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        sender: 'doctor',
        text: randomResponse,
        timestamp: new Date()
      }]);
      setIsTyping(false);
    }, 800);
  };

  return (
    <>
      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-96 h-[550px] bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-blue-600 text-white p-4 flex items-center justify-between">
            <div className="flex-1">
              <h3 className="font-bold text-lg">Centro de Ayuda</h3>
              <p className="text-xs text-blue-100 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Disponible 24/7
              </p>
            </div>
            <button
              onClick={() => {
                setIsOpen(false);
                // Messages are preserved in localStorage, so we don't clear them
              }}
              className="p-2 hover:bg-blue-500 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages or FAQs */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {mode === 'faq' && !hasConnectedToSupport ? (
              // FAQs Mode
              <>
                <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
                  <p className="text-sm text-gray-700">Selecciona una pregunta frecuente o habla con un representante:</p>
                </div>
                <div className="space-y-2">
                  {faqs.map((faq) => (
                    <button
                      key={faq.id}
                      onClick={() => {
                        setMessages([
                          {
                            id: faq.id,
                            sender: 'bot',
                            text: `P: ${faq.question}\n\nR: ${faq.answer}`,
                            timestamp: new Date()
                          }
                        ]);
                      }}
                      className="w-full text-left p-3 bg-white border border-gray-200 rounded-lg hover:bg-blue-50 hover:border-blue-300 transition text-sm"
                    >
                      <div className="flex items-start gap-2">
                        <HelpCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-700 line-clamp-2">{faq.question}</span>
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  onClick={handleConnectToSupport}
                  className="w-full mt-4 p-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center gap-2 font-medium"
                >
                  <User className="w-4 h-4" />
                  Hablar con una Persona
                </button>
              </>
            ) : (
              // Chat Mode
              <>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs px-4 py-3 rounded-lg ${
                        msg.sender === 'user'
                          ? 'bg-blue-600 text-white rounded-br-none'
                          : 'bg-gray-200 text-gray-900 rounded-bl-none'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                      <span className={`text-xs mt-1 block ${msg.sender === 'user' ? 'text-blue-100' : 'text-gray-600'}`}>
                        {msg.timestamp.toLocaleTimeString('es-SV', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-gray-200 text-gray-900 px-4 py-3 rounded-lg rounded-bl-none">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input - Show only in chat mode */}
          {(mode === 'chat' || hasConnectedToSupport) && (
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-200 flex gap-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Escribe tu mensaje..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
              <button
                type="submit"
                disabled={!newMessage.trim()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition flex items-center gap-2 font-medium"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      )}

      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-transform hover:scale-110 z-40"
        title="Abrir chat de soporte"
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <MessageCircle className="w-6 h-6" />
        )}
      </button>
    </>
  );
}
