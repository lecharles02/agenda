
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, ChevronLeft, ChevronRight, Sparkles, Eye } from 'lucide-react';
import Navigation from './Navigation';
import { useAppointments } from '@/hooks/useAppointments';
import { useSystemSettings } from '@/hooks/useSystemSettings';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  image: string;
}

interface CalendarPageProps {
  service: Service;
  services?: Service[];
  onNext: (service: Service, date: string, time: string) => void;
  onBack: () => void;
}

const CalendarPage = ({ service, services, onNext, onBack }: CalendarPageProps) => {
  const allServices = services || [service];
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  
  const { appointments } = useAppointments();
  const { settings } = useSystemSettings();

  // Horários disponíveis baseados nas configurações do sistema
  const generateAvailableTimes = () => {
    const times = [];
    const startHour = settings?.start_hour || 9;
    const endHour = settings?.end_hour || 18;
    
    for (let hour = startHour; hour < endHour; hour++) {
      times.push(`${hour.toString().padStart(2, '0')}:00`);
    }
    
    return times;
  };

  // Verificar se uma data está disponível
  const isDateAvailable = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Não permitir datas passadas
    if (date < today) return false;
    
    // Verificar se é um dia da semana permitido (segunda a sábado)
    const dayOfWeek = date.getDay();
    return dayOfWeek >= 1 && dayOfWeek <= 6; // 1 = segunda, 6 = sábado
  };

  // Gerar dias do mês
  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      
      const isCurrentMonth = date.getMonth() === month;
      const isToday = date.getTime() === today.getTime();
      const isPast = date < today;
      const isAvailable = isDateAvailable(date);
      
      days.push({
        date,
        day: date.getDate(),
        isCurrentMonth,
        isToday,
        isPast,
        isAvailable,
        dateString: date.toISOString().split('T')[0]
      });
    }
    
    return days;
  };

  const calendarDays = generateCalendarDays();
  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  // Função para calcular quantos slots de tempo um serviço ocupa
  const calculateServiceSlots = (duration: string): number => {
    // Extrair números da duração (ex: "2h30" -> 150 minutos, "1h" -> 60 minutos, "30min" -> 30 minutos)
    const hours = duration.match(/(\d+)h/) ? parseInt(duration.match(/(\d+)h/)![1]) : 0;
    const minutes = duration.match(/(\d+)min/) ? parseInt(duration.match(/(\d+)min/)![1]) : 0;
    const totalMinutes = hours * 60 + minutes;
    
    // Cada slot é de 1 hora (60 minutos), então calcular quantos slots são necessários
    return Math.ceil(totalMinutes / 60);
  };

  // Função para bloquear horários baseado na duração do serviço agendado
  const blockServiceSlots = (startTime: string, duration: string, times: string[], booked: Set<string>) => {
    const slotsNeeded = calculateServiceSlots(duration);
    const startIndex = times.indexOf(startTime);
    
    if (startIndex !== -1) {
      // Bloquear o horário inicial e os próximos slots necessários
      for (let i = 0; i < slotsNeeded && startIndex + i < times.length; i++) {
        booked.add(times[startIndex + i]);
      }
    }
  };

  const handleDateSelect = (dateString: string) => {
    setSelectedDate(dateString);
    setSelectedTime('');
    
    // Carregar horários disponíveis para a data selecionada
    setLoading(true);
    let times = generateAvailableTimes();
    
    // Filtrar horários passados se a data selecionada for hoje
    const today = new Date();
    const selectedDate = new Date(dateString + 'T00:00:00');
    const isToday = selectedDate.toDateString() === today.toDateString();
    
    if (isToday) {
      const currentHour = today.getHours();
      const currentMinutes = today.getMinutes();
      
      times = times.filter(time => {
        const [timeHour, timeMinutes] = time.split(':').map(Number);
        const timeInMinutes = timeHour * 60 + timeMinutes;
        const currentTimeInMinutes = currentHour * 60 + currentMinutes;
        
        // Só permitir horários que são pelo menos 1 hora no futuro
        return timeInMinutes >= currentTimeInMinutes + 60;
      });
    }
    
    // Verificar horários já agendados e bloquear slots baseado na duração
    const dayAppointments = appointments.filter(apt => apt.date === dateString);
    const booked = new Set<string>();
    
    // Bloquear horários baseado na duração de cada agendamento existente
    dayAppointments.forEach(apt => {
      blockServiceSlots(apt.time, apt.service_duration || '1h30', times, booked);
    });
    
    // Para o serviço atual sendo agendado, verificar se há slots suficientes disponíveis
    const currentServiceSlots = allServices.length > 1 ? allServices.length : calculateServiceSlots(service.duration);
    
    // Bloquear horários que não têm slots suficientes disponíveis para o serviço atual
    times.forEach((time, index) => {
      let hasEnoughSlots = true;
      
      // Verificar se há slots suficientes consecutivos disponíveis
      for (let i = 0; i < currentServiceSlots; i++) {
        const nextSlotIndex = index + i;
        if (nextSlotIndex >= times.length || booked.has(times[nextSlotIndex])) {
          hasEnoughSlots = false;
          break;
        }
      }
      
      if (!hasEnoughSlots) {
        booked.add(time);
      }
    });
    
    setAvailableTimes(times);
    setBookedSlots(booked);
    setLoading(false);
  };

  const handleConfirm = () => {
    if (selectedDate && selectedTime) {
      onNext(service, selectedDate, selectedTime);
    }
  };

  // Navegação automática quando data e horário estão selecionados
  useEffect(() => {
    if (selectedDate && selectedTime) {
      // Delay mínimo para melhor UX
      const timer = setTimeout(() => {
        handleConfirm();
      }, 100);
      
      return () => clearTimeout(timer);
    }
  }, [selectedDate, selectedTime]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-100 via-pink-100 to-rose-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <Navigation currentStep={2} onBack={onBack} />
      
      <div className="container mx-auto pt-16 pb-6 px-3 sm:px-4">
        <div className="flex flex-col mb-6">
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-center text-foreground mt-8 sm:mt-12 mb-4 sm:mb-6">
            📅 Escolha Data & Horário
          </h2>
          <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg p-4 sm:p-6 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-rose-500" />
              <p className="text-lg font-semibold text-foreground">
                {allServices.length > 1 ? (
                  `Agendando ${allServices.length} serviços`
                ) : (
                  'Agendando seu tratamento'
                )}
              </p>
              <Sparkles className="w-5 h-5 text-rose-500" />
            </div>
            
            {allServices.length > 1 ? (
              <div className="space-y-1">
                {allServices.map((svc, index) => (
                  <div key={svc.id} className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Eye className="w-4 h-4 text-pink-500" />
                    <span>{svc.name}</span>
                    <span className="text-rose-500 font-medium">R$ {svc.price}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center gap-2 text-muted-foreground">
                <Eye className="w-4 h-4 text-pink-500" />
                <span className="text-base">{service.name}</span>
                <span className="text-rose-500 font-medium">R$ {service.price}</span>
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
          {/* Calendar */}
          <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h3 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2">
                <Calendar size={18} className="sm:w-5 sm:h-5" />
                <span className="hidden sm:inline">Escolha Seu Dia</span>
                <span className="sm:hidden">Dia</span>
              </h3>
              <div className="flex items-center gap-1 sm:gap-2">
                <button
                  onClick={prevMonth}
                  className="p-1.5 sm:p-2 hover:bg-accent rounded-lg transition-colors"
                >
                  <ChevronLeft size={14} className="sm:w-4 sm:h-4 text-muted-foreground" />
                </button>
                <span className="text-sm sm:text-lg font-semibold text-foreground min-w-[120px] sm:min-w-[140px] text-center">
                  {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                </span>
                <button
                  onClick={nextMonth}
                  className="p-1.5 sm:p-2 hover:bg-accent rounded-lg transition-colors"
                >
                  <ChevronRight size={14} className="sm:w-4 sm:h-4 text-muted-foreground" />
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-7 gap-0.5 sm:gap-1 mb-2 sm:mb-3">
              {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                <div key={day} className="text-center text-xs sm:text-sm font-medium text-muted-foreground p-1">
                  <span className="hidden sm:inline">{day}</span>
                  <span className="sm:hidden">{day.slice(0, 1)}</span>
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-7 gap-0.5 sm:gap-1">
              {calendarDays.map((day, index) => (
                <button
                  key={index}
                  onClick={() => day.isCurrentMonth && day.isAvailable && !day.isPast ? handleDateSelect(day.dateString) : null}
                  disabled={!day.isCurrentMonth || day.isPast || !day.isAvailable}
                  className={`p-1.5 sm:p-2 text-center rounded-md transition-all duration-200 text-xs sm:text-sm min-h-[32px] sm:min-h-[36px] ${
                    !day.isCurrentMonth
                      ? 'text-muted-foreground/30'
                      : day.isPast
                      ? 'text-muted-foreground/50 cursor-not-allowed'
                      : day.isToday
                      ? 'bg-accent text-foreground font-bold'
                      : selectedDate === day.dateString
                      ? 'bg-primary text-primary-foreground'
                      : day.isAvailable
                      ? 'hover:bg-accent text-foreground'
                      : 'text-muted-foreground/50'
                  }`}
                >
                  {day.day}
                </button>
              ))}
            </div>
          </div>

          {/* Time Slots */}
          <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg p-4 sm:p-6">
            <h3 className="text-lg sm:text-xl font-bold text-foreground flex items-center gap-2 mb-4 sm:mb-6">
              <Clock size={18} className="sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">{selectedDate ? 'Escolha Seu Horário' : 'Selecione uma data primeiro'}</span>
              <span className="sm:hidden">{selectedDate ? 'Horário' : 'Selecione data'}</span>
            </h3>
            
            {!selectedDate ? (
              <div className="text-center py-12">
                <Calendar size={48} className="mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">Selecione uma data no calendário para ver os horários disponíveis</p>
              </div>
            ) : (
              loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                  <p className="text-muted-foreground">Preparando seus horários... ✨</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3">
                  {availableTimes.map((time) => {
                    const isBooked = bookedSlots.has(time);
                    return (
                      <button
                        key={time}
                        onClick={() => {
                          if (!isBooked) {
                            setSelectedTime(time);
                            // Se há múltiplos serviços, automaticamente bloquear o próximo horário
                            if (allServices.length > 1) {
                              const timeIndex = availableTimes.indexOf(time);
                              const nextTime = availableTimes[timeIndex + 1];
                              if (nextTime) {
                                setBookedSlots(prev => new Set([...prev, nextTime]));
                              }
                            }
                          }
                        }}
                        disabled={isBooked}
                        className={`relative p-2 sm:p-3 rounded-lg text-center font-medium transition-all duration-300 min-h-[48px] sm:min-h-[55px] ${
                          isBooked
                            ? 'bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400 cursor-not-allowed border border-red-200 dark:border-red-800'
                            : selectedTime === time
                            ? 'bg-gradient-to-r from-rose-400 to-pink-400 text-white shadow-lg scale-105 border-2 border-rose-300'
                            : 'bg-gradient-to-r from-rose-100 to-pink-100 dark:from-rose-900/20 dark:to-pink-900/20 text-foreground hover:from-rose-200 hover:to-pink-200 dark:hover:from-rose-800/30 dark:hover:to-pink-800/30 border border-rose-200 dark:border-rose-800 hover:shadow-md hover:scale-102'
                        }`}
                      >
                        <div className="flex items-center justify-center gap-1">
                           <span className="text-xs sm:text-sm">{isBooked ? '🚫' : selectedTime === time ? '✨' : '🕐'}</span>
                           <span className="font-semibold text-xs sm:text-sm">{time}</span>
                         </div>
                         {isBooked && (
                           <span className="block text-xs text-red-400 mt-0.5 sm:mt-1 font-normal">Ocupado</span>
                         )}
                         {!isBooked && selectedTime !== time && (
                           <span className="hidden sm:block text-xs opacity-70 mt-1 font-normal">Disponível</span>
                         )}
                         {selectedTime === time && (
                           <span className="hidden sm:block text-xs mt-1 font-normal opacity-90">Selecionado</span>
                         )}
                      </button>
                    );
                  })}
                </div>
              )
            )}
          </div>
        </div>

        {/* Confirm Button */}
        {selectedDate && selectedTime && (
          <div className="mt-6 sm:mt-8 text-center">
            <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-xl shadow-lg p-4 sm:p-6 mb-4 sm:mb-6 max-w-md mx-auto">
              <h4 className="font-bold text-foreground mb-4">Resumo do Agendamento</h4>
              
              {/* Lista de serviços */}
              <div className="mb-4">
                {allServices.length > 1 ? (
                  <div>
                    <p className="text-muted-foreground text-sm mb-2">Serviços selecionados ({allServices.length}):</p>
                    {allServices.map((svc, index) => (
                      <p key={svc.id} className="text-muted-foreground text-sm mb-1">
                        • {svc.name} - R$ {svc.price}
                      </p>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm mb-2">{service.name}</p>
                )}
              </div>
              
              <p className="text-muted-foreground text-sm mb-2">
                📅 {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR', {
                  weekday: 'long',
                  year: 'numeric', 
                  month: 'long',
                  day: 'numeric'
                })}
                {allServices.length > 1 ? (
                  <span> às {selectedTime} (2 horários consecutivos)</span>
                ) : (
                  <span> às {selectedTime}</span>
                )}
              </p>
              <p className="text-xl font-bold bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text text-transparent mt-2">
                R$ {allServices.length > 1 ? allServices.reduce((total, svc) => total + svc.price, 0).toFixed(2) : service.price}
              </p>
            </div>
            
            <button
              onClick={handleConfirm}
              className="bg-gradient-to-r from-rose-400 via-pink-400 to-rose-500 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl text-base sm:text-lg font-bold hover:from-rose-500 hover:via-pink-500 hover:to-rose-600 transition-all duration-300 shadow-lg w-full sm:w-auto"
            >
              <span className="hidden sm:inline">Confirmar Agendamento</span>
              <span className="sm:hidden">Confirmar</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CalendarPage;
