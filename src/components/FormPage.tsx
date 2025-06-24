
import React, { useState } from 'react';
import { User, Phone, MessageSquare, CheckCircle } from 'lucide-react';
import Navigation from './Navigation';
import { supabase } from "@/integrations/supabase/client";

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  image: string;
}

interface FormPageProps {
  service: Service;
  date: string;
  time: string;
  onBack: () => void;
}

const FormPage = ({ service, date, time, onBack }: FormPageProps) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    observations: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleWhatsAppConfirm = async () => {
    if (isSubmitting) return;
    
    setIsSubmitting(true);

    try {
      // Salvar no banco de dados
      const { error } = await supabase
        .from('appointments')
        .insert([{
          service_name: service.name,
          service_price: service.price,
          service_duration: service.duration,
          client_name: formData.name,
          client_phone: formData.phone,
          observations: formData.observations || null,
          appointment_date: date,
          appointment_time: time
        }]);

      if (error) {
        console.error('Erro ao salvar agendamento:', error);
        alert('Erro ao salvar agendamento. Tente novamente.');
        setIsSubmitting(false);
        return;
      }

      // Mensagem do WhatsApp
      const message = `Olá, Ana Carolina! 

Gostaria de confirmar meu agendamento:

📅 Serviço: ${service.name}
🕒 Data: ${formatDate(date)} às ${time}
👤 Nome: ${formData.name}
📱 Celular: ${formData.phone}
${formData.observations ? `📝 Observação: ${formData.observations}` : ''}

Aguardo confirmação. Obrigado!`;

      const whatsappUrl = `https://wa.me/5521975278306?text=${encodeURIComponent(message)}`;
      window.open(whatsappUrl, '_blank');
      
      // Mostrar sucesso
      alert('Agendamento salvo com sucesso! Você será redirecionado para o WhatsApp.');
      
    } catch (error) {
      console.error('Erro inesperado:', error);
      alert('Erro inesperado. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = formData.name.trim() && formData.phone.trim();

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white overflow-x-hidden">
      <Navigation currentStep={4} onBack={onBack} />
      
      <div className="pt-20 pb-12 px-4">
        <div className="container mx-auto max-w-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-2xl md:text-4xl font-bold text-green-800 mb-4">
              Finalize seu Agendamento
            </h1>
            <p className="text-base md:text-lg text-green-600">
              Apenas alguns dados para confirmar sua sessão
            </p>
          </div>

          <div className="space-y-6 md:space-y-8">
            {/* Resumo do Agendamento */}
            <div className="bg-white rounded-xl shadow-lg p-4 md:p-6">
              <h2 className="text-lg md:text-xl font-bold text-green-800 mb-4 flex items-center gap-2">
                <CheckCircle size={20} className="md:w-6 md:h-6" />
                Resumo do Agendamento
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                <div className="space-y-3">
                  <div>
                    <span className="text-green-600 font-medium text-sm md:text-base">Serviço:</span>
                    <p className="text-green-800 font-semibold text-sm md:text-base">{service.name}</p>
                    <p className="text-green-600 text-xs md:text-sm">{service.duration}</p>
                  </div>
                  
                  <div>
                    <span className="text-green-600 font-medium text-sm md:text-base">Data e Hora:</span>
                    <p className="text-green-800 font-semibold text-sm md:text-base">
                      {formatDate(date)}
                    </p>
                    <p className="text-green-800 font-semibold text-sm md:text-base">{time}</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-center md:justify-end">
                  <div className="text-center md:text-right">
                    <p className="text-green-600 font-medium text-sm md:text-base">Valor Total</p>
                    <p className="text-2xl md:text-3xl font-bold text-green-800">R$ {service.price}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Formulário */}
            <div className="bg-white rounded-xl shadow-lg p-4 md:p-6">
              <h2 className="text-lg md:text-xl font-bold text-green-800 mb-6">
                Seus Dados
              </h2>
              
              <div className="space-y-4 md:space-y-6">
                {/* Nome */}
                <div>
                  <label className="block text-green-700 font-medium mb-2 flex items-center gap-2 text-sm md:text-base">
                    <User size={16} className="md:w-5 md:h-5" />
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Digite seu nome completo"
                    className="w-full p-3 md:p-4 border border-green-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all duration-200 text-sm md:text-base"
                    required
                  />
                </div>

                {/* Telefone */}
                <div>
                  <label className="block text-green-700 font-medium mb-2 flex items-center gap-2 text-sm md:text-base">
                    <Phone size={16} className="md:w-5 md:h-5" />
                    Celular (com DDD) *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="(21) 99999-9999"
                    className="w-full p-3 md:p-4 border border-green-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all duration-200 text-sm md:text-base"
                    required
                  />
                </div>

                {/* Observações */}
                <div>
                  <label className="block text-green-700 font-medium mb-2 flex items-center gap-2 text-sm md:text-base">
                    <MessageSquare size={16} className="md:w-5 md:h-5" />
                    Observações (opcional)
                  </label>
                  <textarea
                    name="observations"
                    value={formData.observations}
                    onChange={handleInputChange}
                    placeholder="Ex: foco nas costas, alguma restrição, preferências..."
                    rows={4}
                    className="w-full p-3 md:p-4 border border-green-200 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all duration-200 resize-none text-sm md:text-base"
                  />
                </div>
              </div>
            </div>

            {/* Botão de Confirmação */}
            <div className="text-center">
              <button
                onClick={handleWhatsAppConfirm}
                disabled={!isFormValid || isSubmitting}
                className={`w-full px-6 md:px-8 py-3 md:py-4 rounded-xl text-base md:text-lg font-bold transition-all duration-300 transform ${
                  isFormValid && !isSubmitting
                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700 hover:scale-105 shadow-lg'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isSubmitting ? '📱 Salvando...' : '📱 Confirmar via WhatsApp'}
              </button>
              
              <p className="mt-4 text-xs md:text-sm text-green-600">
                Ao clicar, você será redirecionado para o WhatsApp com sua mensagem pronta
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormPage;
