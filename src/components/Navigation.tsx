
import React from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import AudioControl from './AudioControl';

interface NavigationProps {
  currentStep: number;
  onBack: () => void;
}

const Navigation = ({
  currentStep,
  onBack
}: NavigationProps) => {
  return (
    <nav className="fixed top-0 left-0 right-0 bg-background/95 backdrop-blur-sm border-b border-border z-50">
      <div className="container mx-auto px-2 sm:px-4 py-3 flex items-center justify-between min-h-[60px]">
        <div className="flex items-center gap-2 sm:gap-4 flex-1 min-w-0">
          {currentStep >= 1 && (
            <button
              onClick={onBack}
              className="flex items-center gap-1 sm:gap-2 text-foreground hover:text-primary transition-colors flex-shrink-0"
            >
              <ArrowLeft size={18} className="sm:w-5 sm:h-5" />
              <span className="hidden sm:inline text-sm">
                {currentStep === 1 ? 'Início' : 'Voltar'}
              </span>
            </button>
          )}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <div className="w-8 h-8 bg-gradient-to-br from-rose-500 to-pink-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-semibold text-foreground text-sm sm:text-base truncate">Mariana Lima</h2>
              <p className="text-xs text-muted-foreground truncate">Lash Design</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>

          {/* Audio Control - Always visible */}
          <AudioControl size="sm" />

          <div className="flex gap-1 sm:gap-2 flex-shrink-0">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-colors ${step <= currentStep
                  ? 'bg-primary'
                  : 'bg-muted'
                  }`}
              />
            ))}
          </div>

          <div className="sm:hidden">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
