
import React from 'react';
import { Sparkles, Calendar, LogIn, Sun, Moon, Star, Award, Heart, CheckCircle, Music, Play, Pause } from 'lucide-react';
import LotusFlower from './LotusFlower';
import { useTheme } from './ThemeProvider';
import { useAudio } from '../contexts/AudioContext';
import AudioControl from './AudioControl';

interface WelcomePageProps {
  onNext: () => void;
  onAdminClick: () => void;
  offModeStatus?: {
    isActive: boolean;
    startDate?: string;
    endDate?: string;
    reason?: string;
  };
  loadingOffMode?: boolean;
}

const WelcomePage = ({ onNext, onAdminClick, offModeStatus, loadingOffMode }: WelcomePageProps) => {
  const { theme, setTheme } = useTheme();
  
  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Premium Modern Background */}
      <div className="absolute inset-0">
        {/* Base gradient - diagonal soft gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-rose-100 via-pink-100 to-rose-50 dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900"></div>
        
        {/* Radial gradient overlay for depth */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(244,163,192,0.4)_0%,transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(251,207,232,0.3)_0%,transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(251,207,232,0.1)_0%,transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(254,240,138,0.05)_0%,transparent_50%)]"></div>
        
        {/* Subtle texture particles */}
        <div className="absolute inset-0 opacity-30 dark:opacity-20">
          <div className="absolute top-1/4 left-1/6 w-2 h-2 bg-rose-400/50 rounded-full animate-pulse"></div>
          <div className="absolute top-1/3 right-1/4 w-1 h-1 bg-pink-500/60 rounded-full animate-pulse delay-1000"></div>
          <div className="absolute bottom-1/4 left-1/3 w-1.5 h-1.5 bg-rose-300/70 rounded-full animate-pulse delay-500"></div>
          <div className="absolute top-2/3 right-1/6 w-1 h-1 bg-pink-400/50 rounded-full animate-pulse delay-700"></div>
          <div className="absolute bottom-1/3 right-1/3 w-2 h-2 bg-rose-200/60 rounded-full animate-pulse delay-300"></div>
        </div>
        
        {/* Soft light diffusion */}
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-white/10 to-transparent dark:via-white/5"></div>
        
        {/* Premium mesh overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(244,163,192,0.15)_50%,transparent_75%)] dark:bg-[linear-gradient(45deg,transparent_25%,rgba(251,207,232,0.05)_50%,transparent_75%)]"></div>
      </div>

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-30 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-rose-200/50 dark:border-gray-700/50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo/Brand */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-rose-600 to-pink-600 dark:from-rose-400 dark:to-pink-400 bg-clip-text text-transparent">
                Mariana Lima
              </span>
            </div>

            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#inicio" className="text-gray-700 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-200 font-medium">
                Início
              </a>
              <a href="#servicos" className="text-gray-700 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-200 font-medium">
                Serviços
              </a>
              <a href="#sobre" className="text-gray-700 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-200 font-medium">
                Sobre
              </a>
              <a href="#contato" className="text-gray-700 dark:text-gray-300 hover:text-rose-600 dark:hover:text-rose-400 transition-colors duration-200 font-medium">
                Contato
              </a>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3">
              <AudioControl />
              <button
                onClick={onAdminClick}
                className="p-2 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-all duration-200"
                title="Login Administrativo"
              >
                <LogIn size={16} className="text-rose-600 dark:text-rose-400" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Landing Page Content */}
      <div className="relative z-10 min-h-screen flex items-center pt-20 sm:pt-24 md:pt-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-6 md:gap-8 lg:gap-16 items-center">
            
            {/* Left Column - Content */}
            <div className="space-y-4 md:space-y-6 lg:space-y-10 text-center lg:text-left order-2 lg:order-1">


              {/* Main Headline */}
              <div className="space-y-2 md:space-y-4">
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight">
                  <span className="bg-gradient-to-r from-rose-600 via-pink-600 to-rose-700 bg-clip-text text-transparent">
                    Especialista em Lash Design
                  </span>
                </h1>
              </div>

              {/* Value Proposition */}
              <div className="space-y-2 md:space-y-4">
                <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-400 leading-relaxed max-w-lg mx-auto lg:mx-0">
                  Olhar irresistível com nossa extensão de cílios exclusiva.{' '}
                  <span className="font-semibold text-rose-600 dark:text-rose-400">Realce sua beleza natural e valorize o que te torna única.</span>
                </p>
              </div>



              {/* CTA Section */}
              <div className="space-y-3 md:space-y-4 lg:space-y-6">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    console.log('Botão clicado - navegando para próxima página');
                    try {
                      onNext();
                    } catch (error) {
                      console.error('Erro ao navegar:', error);
                    }
                  }}
                  className="group relative inline-flex items-center justify-center gap-3 md:gap-4 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600 text-white py-4 md:py-5 px-8 md:px-10 rounded-2xl text-lg md:text-xl font-bold hover:from-rose-600 hover:via-pink-600 hover:to-rose-700 transition-all duration-300 transform hover:scale-105 shadow-[0_12px_40px_rgba(244,63,94,0.4)] hover:shadow-[0_16px_50px_rgba(244,63,94,0.5)] mx-auto lg:mx-0 w-full max-w-[320px] md:min-w-[280px] md:w-auto"
                >
                  <Calendar size={24} className="md:w-7 md:h-7 group-hover:rotate-12 transition-transform duration-300" />
                  <span>Agendar Horário</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
                
                {/* Selo de Exclusividade */}
                <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 border border-amber-200 dark:border-amber-700/50 rounded-full px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm font-medium text-amber-700 dark:text-amber-300 mx-auto lg:mx-0 shadow-sm">
                  <Sparkles className="w-3 h-3 md:w-4 md:h-4 text-amber-500" />
                  <span className="text-center">✨ Atendimento com hora marcada e vagas limitadas</span>
                </div>
              </div>

              {/* Social Proof */}
              <div className="flex items-center justify-center lg:justify-start gap-4 md:gap-6 pt-2 md:pt-4 pb-6 md:pb-8">
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-rose-600 dark:text-rose-400">500+</div>
                  <div className="text-xs md:text-sm text-gray-600 dark:text-gray-400">Clientes Satisfeitas</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-rose-600 dark:text-rose-400">5★</div>
                  <div className="text-xs md:text-sm text-gray-600 dark:text-gray-400">Avaliação Média</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl md:text-3xl font-bold text-rose-600 dark:text-rose-400">3+</div>
                  <div className="text-xs md:text-sm text-gray-600 dark:text-gray-400">Anos de Experiência</div>
                </div>
              </div>
            </div>

            {/* Right Column - Image */}
            <div className="relative order-1 lg:order-2">
              <div className="relative w-full max-w-xs sm:max-w-sm md:max-w-md mx-auto lg:max-w-lg xl:max-w-xl">
                <img
                   src="/imagens/foto1.webp"
                   srcSet="/imagens/foto1-320w.webp 320w, /imagens/foto1-427w.webp 427w, /imagens/foto1-640w.webp 640w, /imagens/foto1.webp 481w"
                   sizes="(max-width: 640px) 320px, (max-width: 768px) 427px, (max-width: 1024px) 480px, 427px"
                   alt="Mariana Lima - Especialista em Lash Design"
                   className="w-64 h-80 sm:w-72 sm:h-[22rem] md:w-80 md:h-96 lg:w-[29rem] lg:h-[32rem] xl:w-[32rem] xl:h-[36rem] rounded-lg object-cover mx-auto"
                   style={{ objectPosition: 'center center' }}
                   fetchpriority="high"
                   loading="eager"
                   width="427"
                   height="533"
                 />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomePage;
