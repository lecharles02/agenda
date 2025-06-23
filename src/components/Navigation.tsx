
import React from 'react';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';

interface NavigationProps {
  currentStep: number;
  onBack: () => void;
  showAudioControl?: boolean;
  isAudioPlaying?: boolean;
  onToggleAudio?: () => void;
}

const Navigation = ({ 
  currentStep, 
  onBack, 
  showAudioControl = false, 
  isAudioPlaying = false, 
  onToggleAudio 
}: NavigationProps) => {
  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm border-b border-green-100 z-50">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {currentStep > 1 && (
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-green-700 hover:text-green-800 transition-colors"
            >
              <ArrowLeft size={20} />
              <span className="hidden sm:inline">Voltar</span>
            </button>
          )}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <div>
              <h2 className="font-semibold text-green-800">Massoterapia Premium</h2>
              <p className="text-xs text-green-600">com Ana Carolina</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {showAudioControl && onToggleAudio && (
            <button
              onClick={onToggleAudio}
              className="p-2 rounded-full bg-green-50 hover:bg-green-100 transition-colors"
              title={isAudioPlaying ? "Pausar sons" : "Tocar sons"}
            >
              {isAudioPlaying ? (
                <VolumeX size={18} className="text-green-700" />
              ) : (
                <Volume2 size={18} className="text-green-700" />
              )}
            </button>
          )}
          
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((step) => (
              <div
                key={step}
                className={`w-2 h-2 rounded-full transition-colors ${
                  step <= currentStep 
                    ? 'bg-green-500' 
                    : 'bg-green-200'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
