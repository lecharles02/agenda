
import React, { useState } from 'react';
import { User, Phone, Mail, MessageSquare, Calendar, Clock, CheckCircle } from 'lucide-react';
import Navigation from './Navigation';
import { useAppointments } from '@/hooks/useAppointments';
import { ValidationService } from '@/services/api';
import { supabase } from '@/integrations/supabase/client';
import { useContact } from '@/contexts/ContactContext';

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
  services?: Service[];
  date: string;
  time: string;
  onBack: () => void;
}

const FormPage = ({ service, services, date, time, onBack }: FormPageProps) => {
  const allServices = services || [service];
  const { contactInfo } = useContact();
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
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const generateConsecutiveTimes = (startTime: string, count: number): string[] => {
    const times = [startTime];
    let currentTime = startTime;
    
    for (let i = 1; i < count; i++) {
      const [hours, minutes] = currentTime.split(':').map(Number);
      const nextMinutes = minutes + 30;
      const nextHours = nextMinutes >= 60 ? hours + 1 : hours;
      const finalMinutes = nextMinutes >= 60 ? nextMinutes - 60 : nextMinutes;
      
      currentTime = `${nextHours.toString().padStart(2, '0')}:${finalMinutes.toString().padStart(2, '0')}`;
      times.push(currentTime);
    }
    
    return times;
  };

  const handleDirectBooking = async () => {
    if (isSubmitting) return;
    if (!formData.name.trim() || !formData.phone.trim()) {
      alert('Por favor, preencha seu nome e telefone.');
      return;
    }
    
    setIsSubmitting(true);

    try {
      console.log('Salvando agendamento no banco de dados...');
      
      if (allServices.length > 1) {
        // Para múltiplos serviços, salvar cada um com horário consecutivo
        const appointments = [];
        const availableTimes = generateConsecutiveTimes(time, allServices.length);
        
        for (let i = 0; i < allServices.length; i++) {
          appointments.push({
            service_name: allServices[i].name,
            service_price: allServices[i].price,
            service_duration: allServices[i].duration,
            client_name: formData.name,
            client_phone: formData.phone,
            observations: formData.observations || null,
            appointment_date: date,
            appointment_time: availableTimes[i],
            payment_status: 'pending'
          });
        }
        
        const { error } = await supabase
          .from('appointments')
          .insert(appointments);
          
        if (error) {
          throw error;
        }
      } else {
        // Para um único serviço
        const { error } = await supabase
          .from('appointments')
          .insert({
            service_name: service.name,
            service_price: service.price,
            service_duration: service.duration,
            client_name: formData.name,
            client_phone: formData.phone,
            observations: formData.observations || null,
            appointment_date: date,
            appointment_time: time,
            payment_status: 'pending'
          });

        if (error) {
          throw error;
        }
      }
      
      // Sucesso! Agora redirecionar para WhatsApp
      console.log('Agendamento salvo com sucesso, redirecionando para WhatsApp...');
      
      // Preparar mensagem do WhatsApp
      const servicesList = allServices.length > 1 
        ? allServices.map((svc, index) => `${index + 1}. ${svc.name} - R$ ${svc.price}`).join('\n')
        : `${service.name} - R$ ${service.price}`;
      
      const totalPrice = allServices.reduce((total, svc) => total + svc.price, 0);
      
      const message = `Olá, Ana Carolina! 

Gostaria de confirmar meu momento especial:

📅 Serviço${allServices.length > 1 ? 's' : ''}:
${servicesList}
${allServices.length > 1 ? `\n💰 Total: R$ ${totalPrice.toFixed(2)}` : ''}
🕒 Data: ${formatDate(date)} às ${time}${allServices.length > 1 ? ' (2 horários consecutivos)' : ''}
👤 Nome: ${formData.name}
📱 Celular: ${formData.phone}
${formData.observations ? `📝 Observação: ${formData.observations}` : ''}

Aguardo confirmação. Obrigado!`;

      const whatsappUrl = `https://wa.me/${contactInfo.whatsappNumber}?text=${encodeURIComponent(message)}`;
      
      // Abrir WhatsApp
      try {
        const opened = window.open(whatsappUrl, '_blank');
        
        if (!opened) {
          // Fallback se popup for bloqueado
          console.log('Popup bloqueado, tentando redirecionamento direto...');
          window.location.href = whatsappUrl;
        }
        
        // Mostrar sucesso
        alert(`🎉 Agendamento confirmado com sucesso!\n\n📅 ${formatDate(date)} às ${time}\n💕 Você será redirecionado para o WhatsApp!`);
        
      } catch (whatsappError) {
        console.error('Erro ao abrir WhatsApp:', whatsappError);
        alert(`🎉 Agendamento confirmado com sucesso!\n\n📅 ${formatDate(date)} às ${time}\n💕 Seu momento especial está reservado!`);
      }
      
      // Voltar para a página inicial após um pequeno delay
      setTimeout(() => {
        onBack();
      }, 2000);
      
    } catch (error) {
      console.error('❌ Erro ao salvar agendamento:', error);
      alert('Ops! Houve um erro ao confirmar seu agendamento. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };



  const isFormValid = formData.name.trim() && formData.phone.trim();

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-100 via-pink-100 to-rose-50 dark:from-rose-950 dark:via-pink-950 dark:to-rose-900 transition-colors duration-300">
      <Navigation currentStep={3} onBack={onBack} />
      
      <div className="pt-12 pb-6 px-4">
        <div className="container mx-auto max-w-2xl">
          {/* Header */}
          <div className="text-center mb-4">
            <h1 className="text-xl md:text-2xl font-bold text-foreground mt-8 sm:mt-12 mb-2">
              Finalize seu Agendamento
            </h1>
            <p className="text-sm md:text-base text-muted-foreground">
              Só mais alguns detalhes e seu momento especial estará reservado 💕
            </p>
          </div>

          <div className="space-y-3 md:space-y-4">
            {/* Resumo do Agendamento */}
            <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg p-2 md:p-3">
              <h2 className="text-base md:text-lg font-bold text-foreground mb-2 flex items-center gap-2">
                <CheckCircle size={18} className="md:w-5 md:h-5" />
                Resumo do Agendamento
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-3">
                <div className="space-y-2">
                  <div>
                    <span className="text-muted-foreground font-medium text-sm md:text-base">Tratamento:</span>
                    <p className="text-foreground font-semibold text-sm md:text-base">{service.name}</p>
                    <p className="text-muted-foreground text-xs md:text-sm">{service.duration}</p>
                  </div>
                  
                  <div>
                    <span className="text-muted-foreground font-medium text-sm md:text-base">Data e Hora:</span>
                    <p className="text-foreground font-semibold text-sm md:text-base">
                      {formatDate(date)}
                    </p>
                    <p className="text-foreground font-semibold text-sm md:text-base">{time}</p>
                  </div>
                </div>
                
                <div className="flex items-center justify-center md:justify-end">
                  <div className="text-center md:text-right">
                    <p className="text-muted-foreground font-medium text-sm md:text-base">Valor Total</p>
                    <p className="text-2xl md:text-3xl font-bold text-rose-500">R$ {service.price}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Formulário */}
            <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg p-2 md:p-3">
              <h2 className="text-base md:text-lg font-bold text-foreground mb-3">
                Seus Dados
              </h2>
              
              <div className="space-y-2 md:space-y-3">
                {/* Nome */}
                <div>
                  <label className="block text-foreground font-medium mb-2 flex items-center gap-2 text-sm md:text-base">
                    <User size={16} className="md:w-5 md:h-5" />
                    Nome Completo *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    placeholder="Como você gostaria de ser chamada? ✨"
                    className="w-full p-2 md:p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all duration-200 text-sm md:text-base bg-background"
                    required
                  />
                </div>

                {/* Telefone */}
                <div>
                  <label className="block text-foreground font-medium mb-2 flex items-center gap-2 text-sm md:text-base">
                    <Phone size={16} className="md:w-5 md:h-5" />
                    Celular (com DDD) *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="Seu WhatsApp para confirmarmos 📱"
                    className="w-full p-2 md:p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all duration-200 text-sm md:text-base bg-background"
                    required
                  />
                </div>

                {/* Observações */}
                <div>
                  <label className="block text-foreground font-medium mb-2 flex items-center gap-2 text-sm md:text-base">
                    <MessageSquare size={16} className="md:w-5 md:h-5" />
                    Observações (opcional)
                  </label>
                  <textarea
                    name="observations"
                    value={formData.observations}
                    onChange={handleInputChange}
                    placeholder="Conte-nos sobre suas preferências ou cuidados especiais 💕"
                    rows={2}
                    className="w-full p-2 md:p-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all duration-200 resize-none text-sm md:text-base bg-background"
                  />
                </div>
              </div>
            </div>

            {/* Botão de Confirmação */}
            <div className="text-center space-y-3">
              <button
                onClick={handleDirectBooking}
                disabled={!isFormValid || isSubmitting}
                className={`w-full px-4 md:px-6 py-2 md:py-3 rounded-lg text-base md:text-lg font-bold transition-all duration-300 transform min-h-[40px] md:min-h-[48px] ${
                  isFormValid && !isSubmitting
                    ? 'bg-gradient-to-r from-emerald-400 via-green-400 to-emerald-500 text-white hover:from-emerald-500 hover:via-green-500 hover:to-emerald-600 hover:scale-105 shadow-[0_6px_25px_rgba(16,185,129,0.25)] hover:shadow-[0_10px_35px_rgba(16,185,129,0.35)]'
                    : 'bg-muted text-muted-foreground cursor-not-allowed shadow-none'
                }`}
              >
                {isSubmitting ? 'Confirmando...' : '✨ Confirmar Agendamento'}
              </button>
              
              <p className="text-xs md:text-sm text-muted-foreground">
                Seu agendamento será confirmado e você receberá uma mensagem no WhatsApp! 💕
              </p>
              
              <div className="bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg p-3 mt-3">
                <p className="text-xs md:text-sm text-blue-700 dark:text-blue-300 text-center">
                  📱 <strong>Importante:</strong> Ao clicar em "Confirmar Agendamento", você será redirecionado para o WhatsApp da profissional. <strong>Confirme seu agendamento por lá</strong> para finalizar o processo!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormPage;
