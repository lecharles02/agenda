
import React, { useState, useEffect } from 'react';
import { Play, Pause, Instagram, MapPin } from 'lucide-react';
import Navigation from './Navigation';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  image: string;
}

interface ServicesPageProps {
  onNext: (service: Service) => void;
  onBack: () => void;
}

const services: Service[] = [
  {
    id: 'relaxante',
    name: 'Massagem Relaxante',
    description: 'Alívio de estresse e relaxamento muscular com óleos essenciais aromáticos',
    price: 120,
    duration: '1h',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'drenagem',
    name: 'Drenagem Linfática',
    description: 'Redução de inchaço e estímulo do sistema linfático para bem-estar',
    price: 140,
    duration: '1h15',
    image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'terapeutica',
    name: 'Massagem Terapêutica',
    description: 'Tratamento especializado para dores e tensões crônicas',
    price: 160,
    duration: '1h',
    image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
  }
];

const ServicesPage = ({ onNext, onBack }: ServicesPageProps) => {
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audio, setAudio] = useState<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Simular som ambiente (na versão real, você adicionaria um arquivo de áudio)
    const audioElement = new Audio();
    // audioElement.src = '/sounds/nature-ambient.mp3';
    audioElement.loop = true;
    audioElement.volume = 0.3;
    setAudio(audioElement);

    return () => {
      if (audioElement) {
        audioElement.pause();
      }
    };
  }, []);

  const toggleAudio = () => {
    if (audio) {
      if (isAudioPlaying) {
        audio.pause();
      } else {
        // audio.play().catch(console.log);
      }
      setIsAudioPlaying(!isAudioPlaying);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white">
      <Navigation 
        currentStep={2} 
        onBack={onBack}
        showAudioControl={true}
        isAudioPlaying={isAudioPlaying}
        onToggleAudio={toggleAudio}
      />
      
      <div className="pt-20 pb-12 px-4">
        <div className="container mx-auto max-w-6xl">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold text-green-800 mb-4">
              Escolha seu Momento de
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-amber-600">
                Bem-Estar
              </span>
            </h1>
            <p className="text-xl text-green-600 max-w-2xl mx-auto">
              Selecione o serviço ideal para suas necessidades
            </p>
          </div>

          {/* Services Grid */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {services.map((service) => (
              <div
                key={service.id}
                className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden transform hover:-translate-y-2"
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent"></div>
                  <div className="absolute top-4 right-4 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    {service.duration}
                  </div>
                </div>
                
                <div className="p-6">
                  <h3 className="text-xl font-bold text-green-800 mb-2">
                    {service.name}
                  </h3>
                  <p className="text-green-600 mb-4 leading-relaxed">
                    {service.description}
                  </p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-bold text-green-700">
                      R$ {service.price}
                    </span>
                    <span className="text-green-500 text-sm">
                      • {service.duration}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => onNext(service)}
                    className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-lg"
                  >
                    Selecionar Serviço
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Footer Section */}
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <div className="grid md:grid-cols-2 gap-8">
              {/* Redes Sociais */}
              <div>
                <h3 className="text-xl font-bold text-green-800 mb-4">
                  Conecte-se Conosco
                </h3>
                <div className="flex gap-4">
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-300"
                  >
                    <Instagram size={20} />
                    <span>Instagram</span>
                  </a>
                  <a
                    href="https://wa.me/5521999999999"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 bg-green-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-300"
                  >
                    <span>📱</span>
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Localização */}
              <div>
                <h3 className="text-xl font-bold text-green-800 mb-4">
                  Nossa Localização
                </h3>
                <div className="flex items-start gap-3">
                  <MapPin className="text-green-600 mt-1" size={20} />
                  <div>
                    <p className="text-green-700 font-medium">
                      Rua das Flores, 123 - Sala 45
                    </p>
                    <p className="text-green-600">
                      Centro, Rio de Janeiro - RJ
                    </p>
                    <a
                      href="https://maps.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-500 hover:text-green-600 underline text-sm mt-1 inline-block"
                    >
                      Ver no Google Maps
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
