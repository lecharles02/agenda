
import React from 'react';
import { Sparkles, Heart, Clock } from 'lucide-react';

interface WelcomePageProps {
  onNext: () => void;
}

const WelcomePage = ({ onNext }: WelcomePageProps) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-amber-50 flex items-center justify-center p-4">
      <div className="max-w-4xl mx-auto text-center">
        {/* Hero Image */}
        <div className="relative mb-8">
          <div className="w-80 h-80 mx-auto rounded-full bg-gradient-to-br from-green-200 to-green-300 flex items-center justify-center shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1544161515-4ab6ce6db874?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80"
              alt="Profissional de massagem"
              className="w-72 h-72 rounded-full object-cover shadow-lg"
            />
          </div>
          <div className="absolute -top-4 -right-4 w-16 h-16 bg-gradient-to-br from-amber-300 to-amber-400 rounded-full flex items-center justify-center animate-pulse">
            <Sparkles size={24} className="text-white" />
          </div>
        </div>

        {/* Welcome Text */}
        <div className="space-y-6 mb-12">
          <h1 className="text-4xl md:text-6xl font-bold text-green-800 leading-tight">
            Seja bem-vindo ao seu
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-amber-600">
              momento de cuidado
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-green-700 max-w-2xl mx-auto leading-relaxed">
            Agende agora sua experiência de bem-estar e equilíbrio. 
            Transforme sua rotina em momentos de puro relaxamento.
          </p>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mb-12 max-w-2xl mx-auto">
          <div className="flex flex-col items-center p-4 bg-white/50 rounded-xl backdrop-blur-sm">
            <Heart className="w-8 h-8 text-green-600 mb-2" />
            <h3 className="font-semibold text-green-800">Cuidado Personalizado</h3>
            <p className="text-sm text-green-600 text-center">Cada sessão é única para você</p>
          </div>
          
          <div className="flex flex-col items-center p-4 bg-white/50 rounded-xl backdrop-blur-sm">
            <Sparkles className="w-8 h-8 text-amber-600 mb-2" />
            <h3 className="font-semibold text-green-800">Técnicas Premium</h3>
            <p className="text-sm text-green-600 text-center">Métodos especializados</p>
          </div>
          
          <div className="flex flex-col items-center p-4 bg-white/50 rounded-xl backdrop-blur-sm">
            <Clock className="w-8 h-8 text-green-600 mb-2" />
            <h3 className="font-semibold text-green-800">Horários Flexíveis</h3>
            <p className="text-sm text-green-600 text-center">Agende quando for melhor</p>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={onNext}
          className="group relative px-12 py-6 bg-gradient-to-r from-green-500 to-green-600 text-white text-xl font-bold rounded-full shadow-2xl hover:shadow-3xl transform hover:-translate-y-1 transition-all duration-300 hover:scale-105"
        >
          <span className="relative z-10">AGENDAR AGORA</span>
          <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-green-700 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="absolute -inset-1 bg-gradient-to-r from-green-400 to-amber-400 rounded-full blur opacity-30 group-hover:opacity-70 transition-opacity duration-300 animate-pulse"></div>
        </button>

        <p className="mt-6 text-green-600 text-sm">
          ✨ Mais de 500 clientes satisfeitos • 100% profissional • Ambiente higienizado
        </p>
      </div>
    </div>
  );
};

export default WelcomePage;
