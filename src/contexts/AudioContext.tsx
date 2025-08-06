import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo, useCallback } from 'react';

interface AudioContextType {
  isPlaying: boolean;
  toggleAudio: () => void;
  audioError: string;
}

const AudioContext = createContext<AudioContextType | undefined>(undefined);

export const useAudio = () => {
  const context = useContext(AudioContext);
  if (!context) {
    throw new Error('useAudio must be used within AudioProvider');
  }
  return context;
};

interface AudioProviderProps {
  children: ReactNode;
}

export const AudioProvider = ({ children }: AudioProviderProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);
  const [audioError, setAudioError] = useState<string>('');

  useEffect(() => {
    // Som ambiente relaxante para estética
    const audioElement = new Audio();
    
    // Funções de callback para os event listeners
    const handleLoadStart = () => {
      // Carregamento iniciado
    };
    
    const handleCanPlay = () => {
      // Áudio pronto para tocar
    };
    
    const handleEnded = () => {
      if (audioElement.loop) {
        audioElement.currentTime = 0;
        audioElement.play().catch(() => {
          setAudioError('Erro ao reiniciar o áudio');
        });
      }
    };
    
    const handleError = (e: Event) => {
      setAudioError('Não foi possível carregar o áudio. Verifique sua conexão.');
    };
    
    // Configuração do elemento de áudio
    audioElement.src = '/sounds/perfect-beauty-191271.mp3';
    audioElement.loop = true;
    audioElement.volume = 0.2;
    audioElement.preload = 'metadata'; // Carrega apenas metadados, não o arquivo completo
    
    // Adiciona event listeners com funções nomeadas para remoção adequada
    audioElement.addEventListener('loadstart', handleLoadStart);
    audioElement.addEventListener('canplay', handleCanPlay);
    audioElement.addEventListener('ended', handleEnded);
    audioElement.addEventListener('error', handleError);
    
    setAudio(audioElement);

    // Cleanup function
    return () => {
      if (audioElement) {
        audioElement.pause();
        audioElement.src = ''; // Libera recursos
        audioElement.removeEventListener('loadstart', handleLoadStart);
        audioElement.removeEventListener('canplay', handleCanPlay);
        audioElement.removeEventListener('error', handleError);
        audioElement.removeEventListener('ended', handleEnded);
      }
    };
  }, []);

  // Usando useCallback para evitar recriações desnecessárias da função
  const toggleAudio = useCallback(async () => {
    if (!audio) {
      return;
    }

    try {
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        await audio.play();
        setIsPlaying(true);
      }
      // Limpa qualquer erro anterior quando a operação é bem-sucedida
      if (audioError) setAudioError('');
    } catch (error) {
      console.error('Erro ao reproduzir áudio:', error);
      setAudioError('O som está fazendo charme! Tenta de novo? 😊');
    }
  }, [audio, isPlaying, audioError]);

  // Memoize o valor do contexto para evitar re-renderizações desnecessárias
  const contextValue = useMemo(() => ({
    isPlaying,
    toggleAudio,
    audioError
  }), [isPlaying, toggleAudio, audioError]);

  return (
    <AudioContext.Provider value={contextValue}>
      {children}
    </AudioContext.Provider>
  );
};