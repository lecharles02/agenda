
import React from 'react';
import { Sparkles, Calendar, Heart, Settings } from 'lucide-react';

interface WelcomePageProps {
  onNext: () => void;
  onAdminClick: () => void;
}

const WelcomePage = ({ onNext, onAdminClick }: WelcomePageProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Admin Button - Posicionado no canto superior direito */}
        <div className="fixed top-4 right-4 z-10">
          <button
            onClick={onAdminClick}
            className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors duration-200"
            title="Área Administrativa"
          >
            <Settings size={20} className="text-gray-600" />
          </button>
        </div>

        {/* Content */}
        <div className="text-center space-y-8">
          {/* Logo/Header */}
          <div className="space-y-4">
            <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
              <Heart className="text-white" size={32} />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-green-800">
              Ana Carolina
            </h1>
            <p className="text-green-600 text-lg">
              Massoterapia & Bem-Estar
            </p>
          </div>

          {/* Welcome Message */}
          <div className="space-y-4">
            <div className="flex items-center justify-center gap-2 text-amber-600">
              <Sparkles size={20} />
              <span className="font-medium">Bem-vinda ao seu momento de paz</span>
              <Sparkles size={20} />
            </div>
            
            <p className="text-green-700 leading-relaxed">
              Desconecte-se do estresse do dia a dia e reconecte-se consigo mesma. 
              Agende sua sessão e permita-se viver uma experiência única de 
              relaxamento e renovação.
            </p>
          </div>

          {/* Call to Action */}
          <div className="space-y-6">
            <button
              onClick={onNext}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-4 px-6 rounded-xl text-lg font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
            >
              <Calendar size={20} />
              Agendar Minha Sessão
            </button>
            
            <p className="text-sm text-green-600">
              ✨ Processo rápido e fácil • Confirmação imediata via WhatsApp
            </p>
          </div>

          {/* Benefits */}
          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="text-center">
              <div className="text-2xl mb-1">🌿</div>
              <p className="text-xs text-green-600">Ambiente<br />Relaxante</p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-1">⏰</div>
              <p className="text-xs text-green-600">Horários<br />Flexíveis</p>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-1">💆‍♀️</div>
              <p className="text-xs text-green-600">Profissional<br />Qualificada</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomePage;
