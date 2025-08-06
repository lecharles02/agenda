import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { useAudio } from '../contexts/AudioContext';

interface AudioControlProps {
  size?: 'sm' | 'md';
  className?: string;
}

const AudioControl = ({ size = 'sm', className = '' }: AudioControlProps) => {
  const { isPlaying, toggleAudio } = useAudio();

  const sizeClasses = {
    sm: 'p-1.5 w-8 h-8',
    md: 'p-2 w-10 h-10'
  };

  const iconSizes = {
    sm: 16,
    md: 18
  };

  return (
    <button
      onClick={toggleAudio}
      className={`${sizeClasses[size]} rounded-full bg-background/80 backdrop-blur-sm border border-border/50 hover:bg-accent transition-colors flex items-center justify-center ${className}`}
      title={isPlaying ? "Pausar som ambiente" : "Tocar som ambiente"}
    >
      {isPlaying ? (
        <VolumeX size={iconSizes[size]} className="text-foreground" />
      ) : (
        <Volume2 size={iconSizes[size]} className="text-foreground" />
      )}
    </button>
  );
};

export default AudioControl;