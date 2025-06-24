
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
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

interface CalendarPageProps {
  service: Service;
  onNext: (service: Service, date: string, time: string) => void;
  onBack: () => void;
}

const CalendarPage = ({ service, onNext, onBack }: CalendarPageProps) => {
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [bookedSlots, setBookedSlots] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);

  // Horários disponíveis com intervalos de 1h30
  const availableTimes = [
    '09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00'
  ];

  // Carregar horários ocupados para uma data específica
  const loadBookedSlots = async (date: string) => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('appointments')
        .select('appointment_time')
        .eq('appointment_date', date);

      if (error) throw error;

      const booked = new Set(data?.map(apt => apt.appointment_time) || []);
      setBookedSlots(booked);
    } catch (error) {
      console.error('Erro ao carregar horários ocupados:', error);
    } finally {
      setLoading(false);
    }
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
    const currentDate = new Date(startDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let i = 0; i < 42; i++) {
      const day = new Date(currentDate);
      const isCurrentMonth = day.getMonth() === month;
      const isToday = day.toDateString() === new Date().toDateString();
      const isPast = day < today;
      
      days.push({
        date: day,
        dateString: day.toISOString().split('T')[0],
        day: day.getDate(),
        isCurrentMonth,
        isToday,
        isPast,
        isAvailable: isCurrentMonth && !isPast
      });
      
      currentDate.setDate(currentDate.getDate() + 1);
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

  const handleDateSelect = (dateString: string) => {
    setSelectedDate(dateString);
    setSelectedTime('');
    loadBookedSlots(dateString);
  };

  const handleConfirm = () => {
    if (selectedDate && selectedTime) {
      onNext(service, selectedDate, selectedTime);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white overflow-x-hidden">
      <Navigation currentStep={3} onBack={onBack} />
      
      <div className="pt-20 pb-12 px-4">
        <div className="container mx-auto max-w-4xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-2xl md:text-4xl font-bold text-green-800 mb-4">
              Escolha Data e Horário
            </h1>
            <div className="bg-white rounded-xl p-4 shadow-lg inline-block max-w-full">
              <h2 className="text-base md:text-lg font-semibold text-green-700">
                {service.name}
              </h2>
              <p className="text-sm md:text-base text-green-600">
                R$ {service.price} • {service.duration}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Calendar */}
            <div className="bg-white rounded-xl shadow-lg p-4 md:p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg md:text-xl font-bold text-green-800 flex items-center gap-2">
                  <Calendar size={20} className="md:w-6 md:h-6" />
                  <span className="text-sm md:text-base">Selecione o Dia</span>
                </h3>
                <div className="flex items-center gap-1 md:gap-2">
                  <button
                    onClick={prevMonth}
                    className="p-1 md:p-2 hover:bg-green-50 rounded-lg transition-colors"
                  >
                    <ChevronLeft size={16} className="md:w-5 md:h-5 text-green-600" />
                  </button>
                  <span className="text-sm md:text-lg font-semibold text-green-700 min-w-[100px] md:min-w-[140px] text-center">
                    {monthNames[currentMonth.getMonth()]} {currentMonth.getFullYear()}
                  </span>
                  <button
                    onClick={nextMonth}
                    className="p-1 md:p-2 hover:bg-green-50 rounded-lg transition-colors"
                  >
                    <ChevronRight size={16} className="md:w-5 md:h-5 text-green-600" />
                  </button>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1 mb-4">
                {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => (
                  <div key={day} className="text-center text-xs md:text-sm font-semibold text-green-600 p-1 md:p-2">
                    {day}
                  </div>
                ))}
                {calendarDays.map((day, index) => (
                  <button
                    key={index}
                    onClick={() => day.isAvailable ? handleDateSelect(day.dateString) : null}
                    disabled={!day.isAvailable}
                    className={`p-1 md:p-2 text-xs md:text-sm rounded-lg transition-all duration-200 ${
                      !day.isCurrentMonth
                        ? 'text-gray-300'
                        : day.isPast
                        ? 'text-gray-400 cursor-not-allowed'
                        : day.isToday
                        ? 'bg-green-100 text-green-700 font-bold'
                        : selectedDate === day.dateString
                        ? 'bg-green-500 text-white'
                        : day.isAvailable
                        ? 'hover:bg-green-50 text-green-700'
                        : 'text-gray-400'
                    }`}
                  >
                    {day.day}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Slots */}
            <div className="bg-white rounded-xl shadow-lg p-4 md:p-6">
              <h3 className="text-lg md:text-xl font-bold text-green-800 mb-6 flex items-center gap-2">
                <Clock size={20} className="md:w-6 md:h-6" />
                <span className="text-sm md:text-base">Horários Disponíveis</span>
              </h3>
              
              {selectedDate ? (
                loading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500 mx-auto mb-4"></div>
                    <p className="text-green-600 text-sm">Carregando horários...</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 md:gap-3">
                    {availableTimes.map((time) => {
                      const isBooked = bookedSlots.has(time);
                      return (
                        <button
                          key={time}
                          onClick={() => !isBooked ? setSelectedTime(time) : null}
                          disabled={isBooked}
                          className={`p-2 md:p-3 rounded-lg text-center font-medium text-sm md:text-base transition-all duration-200 ${
                            isBooked
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : selectedTime === time
                              ? 'bg-green-500 text-white shadow-lg'
                              : 'bg-green-50 text-green-700 hover:bg-green-100'
                          }`}
                        >
                          {time}
                          {isBooked && (
                            <span className="block text-xs text-gray-400 mt-1">Ocupado</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )
              ) : (
                <div className="text-center py-8">
                  <Clock size={32} className="md:w-12 md:h-12 text-green-300 mx-auto mb-4" />
                  <p className="text-green-600 text-sm md:text-base">
                    Primeiro selecione uma data no calendário
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Confirm Button */}
          {selectedDate && selectedTime && (
            <div className="mt-6 md:mt-8 text-center">
              <div className="bg-white rounded-xl shadow-lg p-4 md:p-6 mb-6 max-w-md mx-auto">
                <h4 className="font-bold text-green-800 mb-2 text-sm md:text-base">Resumo do Agendamento</h4>
                <p className="text-green-600 text-sm md:text-base">
                  {service.name} • {service.duration}
                </p>
                <p className="text-green-700 font-semibold text-sm md:text-base">
                  {new Date(selectedDate).toLocaleDateString('pt-BR', {
                    weekday: 'long',
                    year: 'numeric', 
                    month: 'long',
                    day: 'numeric'
                  })} às {selectedTime}
                </p>
                <p className="text-lg md:text-xl font-bold text-green-800 mt-2">
                  R$ {service.price}
                </p>
              </div>
              
              <button
                onClick={handleConfirm}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 md:px-8 py-3 md:py-4 rounded-xl text-base md:text-lg font-bold hover:from-green-600 hover:to-green-700 transition-all duration-300 transform hover:scale-105 shadow-lg w-full md:w-auto"
              >
                Continuar para Finalizar
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CalendarPage;
