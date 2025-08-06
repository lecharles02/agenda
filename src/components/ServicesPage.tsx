
import React, { useState } from 'react';
import { ArrowLeft, Volume2, VolumeX, Instagram, MapPin, Clock } from 'lucide-react';
import Navigation from './Navigation';
import { useAudio } from '../contexts/AudioContext';
import { useServices, Service } from '../contexts/ServicesContext';
import { useContact } from '../contexts/ContactContext';

interface ServicesPageProps {
  onNext: (services: Service[]) => void;
  onBack: () => void;
}

const ServicesPage = ({ onNext, onBack }: ServicesPageProps) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [currentService, setCurrentService] = useState<Service | null>(null);

  // Usar o contexto de serviços para dados atualizados
  const { services } = useServices();
  const { contactInfo } = useContact();

  // Usando apenas o contexto de áudio para evitar conflitos
  const { isPlaying: isAudioPlaying, toggleAudio, audioError } = useAudio();

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-100 via-pink-100 to-rose-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 transition-colors duration-300">
      <Navigation 
        currentStep={1} 
        onBack={onBack}
      />
      
      <div className="pt-16 pb-8 px-3 sm:px-4">
        <div className="container mx-auto max-w-5xl">
          {/* Header */}
          <div className="text-center mb-8 sm:mb-12">
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-bold mt-8 sm:mt-12 mb-4 sm:mb-6">
              <span className="text-foreground">Escolha seu </span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-pink-500 to-rose-600">
                Serviço de Lash
              </span>
            </h1>

            <p className="text-base sm:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed px-2">
              Extensão de cílios profissional para realçar seu olhar natural
            </p>
            
            {/* Botão de som ambiente */}
            <div className="mt-6 sm:mt-8 flex flex-col items-center gap-2">
              <button
                onClick={toggleAudio}
                className={`px-4 sm:px-8 py-2 sm:py-4 rounded-xl sm:rounded-2xl font-semibold transition-all duration-300 flex items-center gap-2 sm:gap-3 shadow-lg text-sm sm:text-base ${
                  isAudioPlaying 
                    ? 'bg-gradient-to-r from-rose-500 to-pink-500 text-white shadow-rose-200 dark:shadow-rose-900/50' 
                    : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-rose-50 dark:hover:bg-gray-700 border border-rose-100 dark:border-gray-700'
                }`}
              >
                🎵 <span className="hidden sm:inline">{isAudioPlaying ? 'Som Ambiente Ligado' : 'Ligar Som Ambiente'}</span>
                <span className="sm:hidden">{isAudioPlaying ? 'Som Ligado' : 'Som'}</span>
              </button>
              {audioError && (
                <p className="text-red-500 text-xs sm:text-sm">{audioError}</p>
              )}
            </div>
          </div>

          {/* Services List - Layout Vertical Premium */}
          <div className="space-y-4 mb-8 sm:mb-12">
            {services.map((service) => {
              const isSelected = selectedServices.some(s => s.id === service.id);
              const serviceType = service.name.includes('Extensão') ? 'Extensão' : service.name.includes('Manutenção') ? 'Manutenção' : 'Lifting';
              
              return (
              <div
                key={service.id}
                className={`bg-white dark:bg-gray-800 border ${isSelected ? 'border-rose-300 shadow-lg shadow-rose-100 dark:shadow-rose-900/20' : 'border-gray-200 dark:border-gray-700 shadow-sm'} rounded-xl sm:rounded-2xl transition-all duration-300 hover:shadow-md ${isSelected ? 'ring-2 ring-rose-200 dark:ring-rose-800' : ''} mx-2 sm:mx-0`}
              >
                <div className="p-4 sm:p-6">
                  {/* Header com nome e badge */}
                  <div className="flex items-start gap-2 mb-2">
                    <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white leading-tight flex-1">
                      {service.name}
                    </h3>
                    <span className={`px-2 py-0.5 text-xs font-medium rounded-full whitespace-nowrap ${
                      serviceType === 'Extensão' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' :
                      serviceType === 'Manutenção' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300' :
                      'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                    }`}>
                      {serviceType}
                    </span>
                  </div>
                  
                  {/* Descrição */}
                  <p className="text-gray-600 dark:text-gray-300 mb-3 leading-relaxed text-sm line-clamp-2">
                    {service.description}
                  </p>
                  
                  {/* Linha inferior com ícones */}
                   <div className="flex items-center gap-3 text-gray-500 dark:text-gray-400 mb-3">
                     <div className="flex items-center gap-1">
                       <span className="text-xs">⏱</span>
                       <span className="text-xs font-medium">{service.duration}</span>
                     </div>
                     <div className="flex items-center gap-1">
                       <span className="text-xs">⭐</span>
                       <span className="text-xs font-medium">Premium</span>
                     </div>
                   </div>
                   
                   {/* Preço e botão */}
                   <div className="flex items-center justify-between">
                     <span className="text-xl sm:text-2xl font-bold text-rose-500">
                       R$ {service.price}
                     </span>
                     <button
                       onClick={() => {
                         if (isSelected) {
                           setSelectedServices(prev => prev.filter(s => s.id !== service.id));
                         } else {
                           setSelectedServices(prev => [...prev, service]);
                         }
                         setCurrentService(service);
                         setShowConfirmModal(true);
                       }}
                       className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 whitespace-nowrap min-w-[100px] ${
                         isSelected 
                           ? 'bg-green-500 text-white hover:bg-green-600' 
                           : 'bg-gradient-to-r from-rose-400 to-pink-500 text-white hover:from-rose-500 hover:to-pink-600'
                       }`}
                     >
                       {isSelected ? '✓ Selecionado' : 'Selecionar'}
                     </button>
                   </div>
                </div>
              </div>
              );
            })}
          </div>

          {/* Footer Section */}
          <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl sm:rounded-3xl shadow-lg p-4 sm:p-6 lg:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              {/* Redes Sociais */}
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-4 sm:mb-6">
                  Conecte-se Conosco
                </h3>
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                  <a
                    href={contactInfo.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center sm:justify-start gap-2 sm:gap-3 bg-gradient-to-r from-rose-400 to-pink-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl hover:shadow-lg transition-all duration-300 transform hover:scale-105 text-sm sm:text-base"
                  >
                    <Instagram size={18} className="sm:w-5 sm:h-5" />
                    <span>Instagram</span>
                  </a>
                  <a
                    href={`https://wa.me/${contactInfo.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center sm:justify-start gap-2 sm:gap-3 bg-green-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl sm:rounded-2xl hover:shadow-lg transition-all duration-300 transform hover:scale-105 text-sm sm:text-base"
                  >
                    <span>📱</span>
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Localização */}
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-foreground mb-4 sm:mb-6">
                  Nosso Espaço
                </h3>
                <div className="flex items-start gap-3">
                  <MapPin className="text-primary mt-1 flex-shrink-0 sm:w-5 sm:h-5" size={18} />
                  <div className="min-w-0 flex-1">
                    <p className="text-foreground font-medium text-sm sm:text-base">
                      {contactInfo.address}
                    </p>
                    <p className="text-muted-foreground text-sm sm:text-base">
                      {contactInfo.city}
                    </p>
                    <a
                      href={contactInfo.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:text-primary/80 underline text-xs sm:text-sm mt-1 sm:mt-2 inline-block"
                    >
                      Ver no Google Maps
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Confirmation Modal */}
          {showConfirmModal && currentService && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-card border border-border rounded-xl shadow-xl max-w-md w-full relative">
                {/* Close Button */}
                <button
                  onClick={() => setShowConfirmModal(false)}
                  className="absolute top-4 right-4 w-10 h-10 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full flex items-center justify-center transition-colors duration-200 z-10"
                >
                  <span className="text-gray-600 dark:text-gray-400 text-xl font-bold">×</span>
                </button>
                <div className="p-6">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-2xl">✨</span>
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">
                      {selectedServices.some(s => s.id === currentService.id) ? 'Serviço Adicionado!' : 'Serviço Removido!'}
                    </h3>
                    <p className="text-muted-foreground mb-4">
                      <strong>{currentService.name}</strong> {selectedServices.some(s => s.id === currentService.id) ? 'foi adicionado' : 'foi removido'} da sua seleção
                    </p>
                    
                    {/* Lista de serviços selecionados */}
                    {selectedServices.length > 0 && (
                      <div className="bg-accent/50 rounded-lg p-3 mb-6">
                        <p className="text-sm text-muted-foreground mb-2">Serviços selecionados ({selectedServices.length}):</p>
                        {selectedServices.map((service, index) => (
                          <div key={service.id} className="text-sm font-semibold mb-1">
                            {index + 1}. {service.name} - {service.duration} • R$ {service.price}
                          </div>
                        ))}
                        <div className="border-t border-border/50 mt-2 pt-2">
                          <p className="font-bold text-primary">
                            Total: R$ {selectedServices.reduce((total, service) => total + parseFloat(service.price), 0).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3">
                    {selectedServices.length > 0 && (
                      <button
                         onClick={() => {
                           setShowConfirmModal(false);
                           // Passa todos os serviços selecionados
                           onNext(selectedServices);
                         }}
                        className="w-full px-4 py-3 bg-gradient-to-r from-rose-400 via-pink-400 to-rose-500 text-white rounded-lg font-semibold hover:from-rose-500 hover:via-pink-500 hover:to-rose-600 transition-all duration-300"
                      >
                        Continuar para Agendamento
                      </button>
                    )}
                    <button
                      onClick={() => {
                        setShowConfirmModal(false);
                        // Mantém os serviços selecionados
                      }}
                      className="w-full px-4 py-3 border border-border rounded-lg font-semibold hover:bg-accent transition-colors"
                    >
                      Escolher Outro Serviço
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServicesPage;
