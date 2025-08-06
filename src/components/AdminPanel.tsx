
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Phone, Trash2, Plus, LogOut, Filter, BarChart3, List, Power, Settings, Edit, DollarSign, Sun, Moon, Key } from 'lucide-react';
import WhatsAppIcon from './WhatsAppIcon';
import { useTheme } from './ThemeProvider';
import { useAppointments } from '@/hooks/useAppointments';
import { ValidationService } from '@/services/api';
import { useSystemSettings } from '@/hooks/useSystemSettings';
import { useServices } from '@/contexts/ServicesContext';
import { useContact } from '@/contexts/ContactContext';
import Dashboard from './Dashboard';
import OffModeManager from './OffModeManager';

import ServicesAndSettingsManager from './ServicesAndSettingsManager';

interface Appointment {
  id: string;
  service_name: string;
  service_price: number;
  service_duration: string;
  client_name: string;
  client_phone: string;
  observations?: string;
  appointment_date: string;
  appointment_time: string;
  created_at: string;
  payment_status?: 'pending' | 'paid' | 'cancelled';
  payment_method?: 'pix' | 'card' | 'cash' | 'other';
  payment_date?: string;
  payment_notes?: string;
}

interface AdminPanelProps {
  onLogout: () => void;
}

const AdminPanel = ({ onLogout }: AdminPanelProps) => {
  const [filterDate, setFilterDate] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [showOffModeManager, setShowOffModeManager] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'appointments' | 'services-settings'>('appointments');
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [appointmentToReschedule, setAppointmentToReschedule] = useState<Appointment | null>(null);
  const { theme, toggleTheme } = useTheme();
  
  // Usar o contexto de serviços
  const { services } = useServices();
  
  // Usar o hook personalizado para gerenciar agendamentos
  const {
    appointments,
    loading,
    error,
    deleteAppointment: deleteAppointmentService,
    updatePaymentStatus,
    refreshData
  } = useAppointments({ filterDate });
  
  // Usar o hook para configurações do sistema
  const { isOffModeActive } = useSystemSettings();

  const handleDeleteAppointment = async (appointmentId: string) => {
    if (window.confirm('Tem certeza que deseja cancelar este agendamento?')) {
      try {
        await deleteAppointmentService(appointmentId);
        alert('Agendamento cancelado com sucesso! 💕');
      } catch (error) {
        console.error('Erro ao cancelar agendamento:', error);
        alert('Erro ao cancelar agendamento. Tente novamente.');
      }
    }
  };

  const handleWhatsAppContact = (appointment: Appointment) => {
    let phoneNumber = appointment.client_phone.replace(/\D/g, '');
    
    // Verifica se já tem o código do país 55
    if (!phoneNumber.startsWith('55')) {
      phoneNumber = '55' + phoneNumber;
    }
    
    const message = `Olá ${appointment.client_name}! Tudo bem? Aqui é da clínica. Gostaria de confirmar seu agendamento para ${appointment.service_name} no dia ${new Date(appointment.appointment_date + 'T00:00:00').toLocaleDateString('pt-BR')} às ${appointment.appointment_time}. Qualquer dúvida, estou aqui! 💕`;
    
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedAppointmentForPayment, setSelectedAppointmentForPayment] = useState<Appointment | null>(null);

  const handleMarkAsPaid = (appointment: Appointment) => {
    setSelectedAppointmentForPayment(appointment);
    setShowPaymentModal(true);
  };

  const confirmPayment = async (paymentMethod: 'pix' | 'card' | 'cash' | 'other', paymentNotes?: string) => {
    if (!selectedAppointmentForPayment) return;
    
    try {
      await updatePaymentStatus(selectedAppointmentForPayment.id, {
        payment_status: 'paid',
        payment_method: paymentMethod,
        payment_notes: paymentNotes || undefined
      });
      alert('Pagamento marcado como pago com sucesso!');
      setShowPaymentModal(false);
      setSelectedAppointmentForPayment(null);
    } catch (error) {
      console.error('Erro ao marcar como pago:', error);
      alert('Erro ao marcar pagamento como pago.');
    }
  };

  const handleRescheduleAppointment = (appointment: Appointment) => {
    setAppointmentToReschedule(appointment);
    setShowRescheduleModal(true);
  };

  const handleRefreshData = () => {
    refreshData();
  };

  const groupAppointmentsByDate = (appointments: Appointment[]) => {
    return appointments.reduce((groups, appointment) => {
      const date = appointment.appointment_date;
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(appointment);
      return groups;
    }, {} as Record<string, Appointment[]>);
  };

  const groupedAppointments = groupAppointmentsByDate(appointments);
  const sortedDates = Object.keys(groupedAppointments).sort();

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-100 via-pink-100 to-rose-50 dark:from-rose-950 dark:via-pink-950 dark:to-rose-900">
      <div className="bg-card shadow-sm border-b border-border">
        <div className="max-w-6xl mx-auto px-2 sm:px-4">
          <div className="py-3 sm:py-4">
            {/* Header Row */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 mb-4">
              <div className="flex items-center gap-2 sm:gap-3">
                <h1 className="text-xl sm:text-2xl font-bold text-card-foreground">
                  Painel Administrativo
                </h1>
              </div>
              
              <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-1 sm:pb-0">
                {/* Botão Trocar Senha */}
                <button
                  onClick={() => setShowPasswordModal(true)}
                  className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-xs sm:text-sm"
                  title="Trocar Senha"
                >
                  <Key size={14} className="sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Senha</span>
                </button>
                
                {/* Botão Tema */}
                <button
                  onClick={toggleTheme}
                  className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 bg-gray-500 dark:bg-gray-600 text-white rounded-lg hover:bg-gray-600 dark:hover:bg-gray-700 transition-colors text-xs sm:text-sm"
                  title={theme === 'dark' ? 'Modo Claro' : 'Modo Escuro'}
                >
                  {theme === 'dark' ? (
                    <Sun size={14} className="sm:w-4 sm:h-4" />
                  ) : (
                    <Moon size={14} className="sm:w-4 sm:h-4" />
                  )}
                  <span className="hidden sm:inline">{theme === 'dark' ? 'Claro' : 'Escuro'}</span>
                </button>
                
                {/* Botão Modo Off */}
                <button
                  onClick={() => setShowOffModeManager(true)}
                  className={`flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg transition-colors text-xs sm:text-sm ${
                    isOffModeActive 
                      ? 'bg-red-500 text-white hover:bg-red-600' 
                      : 'bg-gray-500 text-white hover:bg-gray-600'
                  }`}
                  title={isOffModeActive ? 'Modo Off Ativo' : 'Configurar Modo Off'}
                >
                  <Power size={14} className="sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">{isOffModeActive ? 'Off Ativo' : 'Modo Off'}</span>
                </button>
                
                {/* Botão Sair */}
                <button
                  onClick={onLogout}
                  className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-xs sm:text-sm"
                >
                  <LogOut size={14} className="sm:w-4 sm:h-4" />
                  <span className="hidden sm:inline">Sair</span>
                </button>
              </div>
            </div>
            
            {/* Tabs Row */}
            <div className="flex gap-2 sm:gap-4 overflow-x-auto pb-1">
              <button
                onClick={() => setActiveTab('appointments')}
                className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap text-sm ${
                  activeTab === 'appointments'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                <List size={16} className="sm:w-4 sm:h-4" />
                Agendamentos
              </button>
              <button
                onClick={() => setActiveTab('dashboard')}
                className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap text-sm ${
                  activeTab === 'dashboard'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                <BarChart3 size={16} className="sm:w-4 sm:h-4" />
                Dashboard
              </button>
              <button
                onClick={() => setActiveTab('services-settings')}
                className={`flex items-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap text-sm ${
                  activeTab === 'services-settings'
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                <Settings size={16} className="sm:w-4 sm:h-4" />
                Configurações
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-2 sm:px-4 py-4 sm:py-6">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && <Dashboard />}

        {/* Services & Settings Tab */}
        {activeTab === 'services-settings' && (
          <ServicesAndSettingsManager />
        )}

        {/* Appointments Tab */}
        {activeTab === 'appointments' && (
          <>
            {/* Filters and Actions */}
            <div className="bg-card dark:bg-card rounded-xl shadow-sm p-3 sm:p-4 lg:p-6 mb-4 sm:mb-6">
              <div className="flex flex-col gap-3 sm:gap-4">
                {/* Filter Row */}
                <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 items-start sm:items-center">
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Filter size={18} className="text-gray-500 flex-shrink-0" />
                    <input
                      type="date"
                      value={filterDate}
                      onChange={(e) => setFilterDate(e.target.value)}
                      className="flex-1 sm:flex-none px-3 py-2 border border-border dark:border-border bg-background dark:bg-background text-foreground dark:text-foreground rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none text-sm sm:text-base"
                      placeholder="Filtrar por data"
                    />
                  </div>
                  
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-sm sm:text-base whitespace-nowrap"
                  >
                    <Plus size={16} className="sm:w-4 sm:h-4" />
                    <span>Novo Agendamento</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Appointments List */}
            {loading ? (
              <div className="flex justify-center items-center py-8">
                <div className="text-gray-500">Carregando agendamentos...</div>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                Erro ao carregar agendamentos: {error}
              </div>
            ) : appointments.length === 0 ? (
              <div className="bg-card dark:bg-card rounded-xl shadow-sm p-6 text-center">
                <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-muted-foreground dark:text-muted-foreground mb-2">
                  {filterDate ? 'Nenhum agendamento encontrado para esta data' : 'Nenhum agendamento encontrado'}
                </h3>
                <p className="text-muted-foreground dark:text-muted-foreground text-sm">
                  {filterDate ? 'Tente selecionar uma data diferente ou limpar o filtro.' : 'Clique em "Novo Agendamento" para adicionar o primeiro agendamento.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4 sm:space-y-6">
                {sortedDates.map((date) => {
                  const dayAppointments = groupedAppointments[date];
                  const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('pt-BR', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  });

                  return (
                    <div key={date} className="bg-card dark:bg-card rounded-xl shadow-sm overflow-hidden">
                      <div className="bg-muted/50 dark:bg-muted/20 px-3 sm:px-4 lg:px-6 py-3 sm:py-4 border-b border-border dark:border-border">
                        <h3 className="font-semibold text-card-foreground dark:text-card-foreground capitalize text-sm sm:text-base">
                          {formattedDate}
                        </h3>
                        <p className="text-muted-foreground dark:text-muted-foreground text-xs sm:text-sm mt-1">
                          {dayAppointments.length} agendamento(s)
                        </p>
                      </div>

                      <div className="divide-y divide-border dark:divide-border">
                        {dayAppointments.map((appointment) => (
                          <div key={appointment.id} className="p-3 sm:p-4 lg:p-6 hover:bg-muted/30 dark:hover:bg-muted/10 transition-colors">
                            <div className="flex flex-col gap-3">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                  <Clock size={14} className="text-muted-foreground dark:text-muted-foreground flex-shrink-0" />
                                  <span className="font-semibold text-card-foreground dark:text-card-foreground text-sm sm:text-base">
                                    {appointment.appointment_time}
                                  </span>
                                  <span className="text-muted-foreground dark:text-muted-foreground text-xs sm:text-sm truncate">
                                    • {appointment.service_name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <button
                                     onClick={() => handleWhatsAppContact(appointment)}
                                     className="p-3 sm:p-3 text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center"
                                     title="Chamar no WhatsApp"
                                   >
                                     <WhatsAppIcon size={18} className="sm:w-5 sm:h-5" />
                                   </button>
                                  <button
                                    onClick={() => handleMarkAsPaid(appointment)}
                                    className={`p-3 sm:p-3 rounded-lg transition-colors flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center ${
                                      appointment.payment_status === 'paid'
                                        ? 'text-green-600 bg-green-50 dark:bg-green-900/20'
                                        : 'text-yellow-500 hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
                                    }`}
                                    title={appointment.payment_status === 'paid' ? 'Pagamento confirmado' : 'Marcar como pago'}
                                    disabled={appointment.payment_status === 'paid'}
                                  >
                                    <DollarSign size={18} className="sm:w-5 sm:h-5" />
                                  </button>
                                  <button
                                    onClick={() => handleRescheduleAppointment(appointment)}
                                    className="p-3 sm:p-3 text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center"
                                    title="Reagendar"
                                  >
                                    <Edit size={18} className="sm:w-5 sm:h-5" />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteAppointment(appointment.id)}
                                    className="p-3 sm:p-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors flex-shrink-0 min-w-[44px] min-h-[44px] flex items-center justify-center"
                                    title="Cancelar agendamento"
                                  >
                                    <Trash2 size={18} className="sm:w-5 sm:h-5" />
                                  </button>
                                </div>
                              </div>
                              
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <User size={14} className="text-muted-foreground dark:text-muted-foreground flex-shrink-0" />
                                  <span className="text-card-foreground dark:text-card-foreground text-sm sm:text-base truncate">
                                    {appointment.client_name}
                                  </span>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  <Phone size={14} className="text-muted-foreground dark:text-muted-foreground flex-shrink-0" />
                                  <span className="text-card-foreground dark:text-card-foreground text-sm sm:text-base">
                                    {appointment.client_phone}
                                  </span>
                                </div>
                                
                                <div className="flex items-center gap-2">
                                  <DollarSign size={14} className="text-green-600 dark:text-green-400 flex-shrink-0" />
                                  <span className="text-green-600 dark:text-green-400 font-medium text-sm sm:text-base">
                                    R$ {appointment.service_price}
                                  </span>
                                  <span className="text-muted-foreground dark:text-muted-foreground text-xs sm:text-sm">
                                    • {appointment.service_duration}
                                  </span>
                                  {appointment.payment_status && (
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                      appointment.payment_status === 'paid'
                                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                                        : appointment.payment_status === 'pending'
                                        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                                    }`}>
                                      {appointment.payment_status === 'paid' ? 'Pago' : 
                                       appointment.payment_status === 'pending' ? 'Pendente' : 'Cancelado'}
                                    </span>
                                  )}
                                </div>
                                
                                {appointment.observations && (
                                  <div className="mt-2 p-2 bg-muted/50 dark:bg-muted/20 rounded text-xs sm:text-sm text-muted-foreground dark:text-muted-foreground">
                                    <strong>Observações:</strong> {appointment.observations}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Add Appointment Modal */}
        {showAddForm && (
          <AddAppointmentModal
            onClose={() => setShowAddForm(false)}
            onSuccess={() => {
              setShowAddForm(false);
              handleRefreshData();
            }}
          />
        )}

        {/* Off Mode Manager Modal */}
         <OffModeManager
           isOpen={showOffModeManager}
           onClose={() => setShowOffModeManager(false)}
         />
         
        {/* Password Change Modal */}
        {showPasswordModal && (
          <PasswordChangeModal
            onClose={() => setShowPasswordModal(false)}
          />
        )}
        
        {/* Reschedule Modal */}
        {showRescheduleModal && appointmentToReschedule && (
          <RescheduleModal
            appointment={appointmentToReschedule}
            onClose={() => {
              setShowRescheduleModal(false);
              setAppointmentToReschedule(null);
            }}
            onSuccess={() => {
              setShowRescheduleModal(false);
              setAppointmentToReschedule(null);
              handleRefreshData();
            }}
          />
        )}

        {/* Payment Modal */}
        {showPaymentModal && selectedAppointmentForPayment && (
          <PaymentModal
            appointment={selectedAppointmentForPayment}
            onClose={() => {
              setShowPaymentModal(false);
              setSelectedAppointmentForPayment(null);
            }}
            onConfirm={confirmPayment}
          />
        )}

      </div>
    </div>
  );
};

// Componente para trocar senha
const PasswordChangeModal = ({ onClose }: { onClose: () => void }) => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    if (newPassword.length < 6) {
      setError('A nova senha deve ter pelo menos 6 caracteres');
      return;
    }

    setIsLoading(true);
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      
      // Verificar senha atual
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: 'admin@gentlehands.com',
        password: currentPassword
      });

      if (signInError) {
        setError('Senha atual incorreta');
        return;
      }

      // Atualizar senha
      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        setError('Erro ao atualizar senha: ' + updateError.message);
        return;
      }

      alert('Senha alterada com sucesso!');
      onClose();
    } catch (error) {
      console.error('Erro ao alterar senha:', error);
      setError('Erro interno. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-card rounded-xl shadow-xl max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-card-foreground">
              Alterar Senha
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted/50 rounded-lg transition-colors"
            >
              <span className="text-muted-foreground text-xl">×</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-card-foreground font-medium mb-2">
                Senha Atual
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full p-3 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none transition-all"
                placeholder="Digite sua senha atual"
                required
              />
            </div>
            
            <div>
              <label className="block text-card-foreground font-medium mb-2">
                Nova Senha
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full p-3 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none transition-all"
                placeholder="Digite a nova senha"
                required
              />
            </div>
            
            <div>
              <label className="block text-card-foreground font-medium mb-2">
                Confirmar Nova Senha
              </label>
              <input
                type={showPasswords ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full p-3 border border-border bg-background text-foreground rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent outline-none transition-all"
                placeholder="Confirme a nova senha"
                required
              />
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="showPasswords"
                checked={showPasswords}
                onChange={(e) => setShowPasswords(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor="showPasswords" className="text-card-foreground text-sm">
                Mostrar senhas
              </label>
            </div>
            
            {error && (
              <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}
            
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-border text-muted-foreground rounded-lg hover:bg-muted/50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="flex-1 px-4 py-3 bg-rose-600 text-white rounded-lg hover:bg-rose-700 transition-colors disabled:opacity-50"
              >
                {isLoading ? 'Alterando...' : 'Alterar Senha'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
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

// Função utilitária para filtrar horários passados e ocupados
const getAvailableTimeSlots = (selectedDate: string, appointments: Appointment[] = [], currentServiceDuration: string = '1h30') => {
  // Usar a mesma lógica do CalendarPage para gerar horários dinamicamente
  const { settings } = useSystemSettings();
  const startHour = settings?.start_hour || 9;
  const endHour = settings?.end_hour || 18;
  
  const allTimeSlots = [];
  for (let hour = startHour; hour < endHour; hour++) {
    allTimeSlots.push(`${hour.toString().padStart(2, '0')}:00`);
  }
  
  if (!selectedDate) return allTimeSlots;
  
  let availableSlots = [...allTimeSlots];
  
  const today = new Date();
  const appointmentDate = new Date(selectedDate + 'T00:00:00');
  const isToday = appointmentDate.toDateString() === today.toDateString();
  
  // Filtrar horários passados se for hoje
  if (isToday) {
    const currentHour = today.getHours();
    const currentMinutes = today.getMinutes();
    
    availableSlots = availableSlots.filter(time => {
      const [timeHour, timeMinutes] = time.split(':').map(Number);
      const timeInMinutes = timeHour * 60 + timeMinutes;
      const currentTimeInMinutes = currentHour * 60 + currentMinutes;
      
      // Só permitir horários que são pelo menos 1 hora no futuro
      return timeInMinutes >= currentTimeInMinutes + 60;
    });
  }
  
  // Bloquear horários baseado nos agendamentos existentes
  const dayAppointments = appointments.filter(apt => apt.appointment_date === selectedDate);
  const booked = new Set<string>();
  
  // Bloquear horários baseado na duração de cada agendamento existente
  dayAppointments.forEach(apt => {
    blockServiceSlots(apt.appointment_time, apt.service_duration || '1h30', allTimeSlots, booked);
  });
  
  // Para o serviço atual sendo agendado, verificar se há slots suficientes disponíveis
  const currentServiceSlots = calculateServiceSlots(currentServiceDuration);
  
  // Filtrar horários que não têm slots suficientes disponíveis para o serviço atual
  return availableSlots.filter((time, index) => {
    // Se o horário já está bloqueado por outro agendamento, não disponibilizar
    if (booked.has(time)) return false;
    
    // Verificar se há slots suficientes consecutivos disponíveis
    const timeIndex = allTimeSlots.indexOf(time);
    for (let i = 0; i < currentServiceSlots; i++) {
      const nextSlotIndex = timeIndex + i;
      if (nextSlotIndex >= allTimeSlots.length || booked.has(allTimeSlots[nextSlotIndex])) {
        return false;
      }
    }
    
    return true;
  });
};

// Modal para adicionar novo agendamento
const AddAppointmentModal = ({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) => {
  const { services } = useServices();
  const [formData, setFormData] = useState({
    service_name: 'Extensão de Cílios Clássica',
    service_price: 120,
    service_duration: '2h',
    client_name: '',
    client_phone: '',
    client_email: '',
    observations: '',
    appointment_date: '',
    appointment_time: ''
  });
  const [loading, setLoading] = useState(false);
  const { createAppointment, checkTimeConflict, appointments } = useAppointments();

  const availableTimeSlots = getAvailableTimeSlots(formData.appointment_date, appointments, formData.service_duration);

  const handleServiceChange = (serviceName: string) => {
    const service = services.find(s => s.name === serviceName);
    if (service) {
      setFormData(prev => ({
        ...prev,
        service_name: service.name,
        service_price: service.price,
        service_duration: service.duration
      }));
    }
  };

  // Atualizar automaticamente quando os serviços mudarem
  useEffect(() => {
    if (formData.service_name) {
      const currentService = services.find(s => s.name === formData.service_name);
      if (currentService && (currentService.price !== formData.service_price || currentService.duration !== formData.service_duration)) {
        setFormData(prev => ({
          ...prev,
          service_price: currentService.price,
          service_duration: currentService.duration
        }));
      }
    }
  }, [services, formData.service_name, formData.service_price, formData.service_duration]);

  // Resetar horário quando a data mudar e o horário selecionado não estiver mais disponível
  useEffect(() => {
    if (formData.appointment_date && formData.appointment_time) {
      const availableSlots = getAvailableTimeSlots(formData.appointment_date, appointments, formData.service_duration);
      if (!availableSlots.includes(formData.appointment_time)) {
        setFormData(prev => ({ ...prev, appointment_time: '' }));
      }
    }
  }, [formData.appointment_date, appointments, formData.service_duration]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.client_name || !formData.client_phone || !formData.appointment_date || !formData.appointment_time) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    // Validar telefone
    if (!ValidationService.validatePhone(formData.client_phone)) {
      alert('Por favor, insira um telefone válido.');
      return;
    }

    // Validar email se fornecido
    if (formData.client_email && !ValidationService.validateEmail(formData.client_email)) {
      alert('Por favor, insira um email válido.');
      return;
    }

    try {
      setLoading(true);
      
      // Verificar conflito de horário
      const hasConflict = await checkTimeConflict(formData.appointment_date, formData.appointment_time);
      
      if (hasConflict) {
        alert('Este horário já está ocupado. Por favor, escolha outro horário.');
        return;
      }
      
      await createAppointment({
        ...formData,
        payment_status: 'pending'
      });
      alert('Agendamento criado com sucesso! 💕');
      onSuccess();
    } catch (error) {
      console.error('Erro ao criar agendamento:', error);
      alert('Erro ao criar agendamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
      <div className="bg-card dark:bg-card rounded-xl shadow-xl max-w-md w-full max-h-[95vh] sm:max-h-[90vh] overflow-y-auto">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-card-foreground dark:text-card-foreground">
              Novo Agendamento
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted/50 dark:hover:bg-muted/20 rounded-lg transition-colors flex-shrink-0"
            >
              <span className="text-muted-foreground dark:text-muted-foreground text-xl">×</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            <div>
              <label className="block text-card-foreground dark:text-card-foreground font-medium mb-1 sm:mb-2 text-sm sm:text-base">Serviço</label>
              <select
                value={formData.service_name}
                onChange={(e) => handleServiceChange(e.target.value)}
                className="w-full p-2 sm:p-3 border border-border dark:border-border bg-background dark:bg-background text-foreground dark:text-foreground rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none text-sm sm:text-base"
                required
              >
                {services.map(service => (
                  <option key={service.name} value={service.name}>
                    {service.name} - R$ {service.price} ({service.duration})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <label className="block text-card-foreground dark:text-card-foreground font-medium mb-1 sm:mb-2 text-sm sm:text-base">Data</label>
                <input
                  type="date"
                  value={formData.appointment_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, appointment_date: e.target.value }))}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full p-2 sm:p-3 border border-border dark:border-border bg-background dark:bg-background text-foreground dark:text-foreground rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none text-sm sm:text-base"
                  required
                />
              </div>

              <div>
                <label className="block text-card-foreground dark:text-card-foreground font-medium mb-1 sm:mb-2 text-sm sm:text-base">Horário</label>
                <select
                  value={formData.appointment_time}
                  onChange={(e) => setFormData(prev => ({ ...prev, appointment_time: e.target.value }))}
                  className="w-full p-2 sm:p-3 border border-border dark:border-border bg-background dark:bg-background text-foreground dark:text-foreground rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none text-sm sm:text-base"
                  required
                >
                  <option value="">Selecione um horário</option>
                  {availableTimeSlots.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                  {availableTimeSlots.length === 0 && formData.appointment_date && (
                    <option value="" disabled>Nenhum horário disponível para hoje</option>
                  )}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-card-foreground font-medium mb-1 sm:mb-2 text-sm sm:text-base">Nome do Cliente</label>
              <input
                type="text"
                value={formData.client_name}
                onChange={(e) => setFormData(prev => ({ ...prev, client_name: e.target.value }))}
                className="w-full p-2 sm:p-3 border border-border rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none text-sm sm:text-base bg-background text-foreground"
                required
              />
            </div>

            <div>
              <label className="block text-card-foreground font-medium mb-1 sm:mb-2 text-sm sm:text-base">Telefone</label>
              <input
                type="tel"
                value={formData.client_phone}
                onChange={(e) => setFormData(prev => ({ ...prev, client_phone: e.target.value }))}
                placeholder="(21) 99999-9999"
                className="w-full p-2 sm:p-3 border border-border rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none text-sm sm:text-base bg-background text-foreground"
                required
              />
            </div>

            <div>
              <label className="block text-card-foreground font-medium mb-1 sm:mb-2 text-sm sm:text-base">Email (opcional)</label>
              <input
                type="email"
                value={formData.client_email}
                onChange={(e) => setFormData(prev => ({ ...prev, client_email: e.target.value }))}
                placeholder="cliente@email.com"
                className="w-full p-2 sm:p-3 border border-border rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none text-sm sm:text-base bg-background text-foreground"
              />
            </div>

            <div>
              <label className="block text-card-foreground font-medium mb-1 sm:mb-2 text-sm sm:text-base">Observações (opcional)</label>
              <textarea
                value={formData.observations}
                onChange={(e) => setFormData(prev => ({ ...prev, observations: e.target.value }))}
                className="w-full p-2 sm:p-3 border border-border rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none text-sm sm:text-base bg-background text-foreground"
                rows={3}
                placeholder="Observações especiais..."
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-border text-muted-foreground rounded-lg hover:bg-muted/50 transition-colors text-sm sm:text-base"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:opacity-50 text-sm sm:text-base"
              >
                {loading ? 'Criando...' : 'Criar Agendamento'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Modal para reagendar agendamento
const RescheduleModal = ({ appointment, onClose, onSuccess }: { 
  appointment: Appointment; 
  onClose: () => void; 
  onSuccess: () => void; 
}) => {
  const [newDate, setNewDate] = useState('');
  const [newTime, setNewTime] = useState('');
  const [loading, setLoading] = useState(false);
  const { checkTimeConflict, appointments } = useAppointments();
  
  const availableTimeSlots = getAvailableTimeSlots(newDate, appointments, appointment.service_duration);
  
  // Resetar horário quando a data mudar e o horário selecionado não estiver mais disponível
  useEffect(() => {
    if (newDate && newTime) {
      const availableSlots = getAvailableTimeSlots(newDate, appointments, appointment.service_duration);
      if (!availableSlots.includes(newTime)) {
        setNewTime('');
      }
    }
  }, [newDate, appointments, appointment.service_duration]);
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newDate || !newTime) {
      alert('Por favor, selecione uma nova data e horário');
      return;
    }
    
    try {
      setLoading(true);
      
      // Verificar conflito de horário
      const hasConflict = await checkTimeConflict(newDate, newTime);
      
      if (hasConflict) {
        alert('Este horário já está ocupado. Por favor, escolha outro horário.');
        return;
      }
      
      // Atualizar agendamento no Supabase
      const { supabase } = await import('@/integrations/supabase/client');
      const { error } = await supabase
        .from('appointments')
        .update({
          appointment_date: newDate,
          appointment_time: newTime
        })
        .eq('id', appointment.id);
      
      if (error) {
        throw error;
      }
      
      alert('Agendamento reagendado com sucesso! 💕');
      onSuccess();
    } catch (error) {
      console.error('Erro ao reagendar:', error);
      alert('Erro ao reagendar agendamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
      <div className="bg-card rounded-xl shadow-xl max-w-md w-full">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-card-foreground">
              Reagendar Agendamento
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted/50 rounded-lg transition-colors flex-shrink-0"
            >
              <span className="text-muted-foreground text-xl">×</span>
            </button>
          </div>
          
          <div className="mb-4 p-3 bg-muted/50 rounded-lg">
            <h3 className="font-medium text-card-foreground mb-2">Agendamento Atual:</h3>
            <p className="text-sm text-muted-foreground">
              <strong>Cliente:</strong> {appointment.client_name}<br/>
              <strong>Serviço:</strong> {appointment.service_name}<br/>
              <strong>Data:</strong> {new Date(appointment.appointment_date + 'T00:00:00').toLocaleDateString('pt-BR')}<br/>
              <strong>Horário:</strong> {appointment.appointment_time}
            </p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-card-foreground font-medium mb-2 text-sm sm:text-base">
                Nova Data
              </label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full p-2 sm:p-3 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm sm:text-base bg-background text-foreground"
                required
              />
            </div>
            
            <div>
              <label className="block text-card-foreground font-medium mb-2 text-sm sm:text-base">
                Novo Horário
              </label>
              <select
                value={newTime}
                onChange={(e) => setNewTime(e.target.value)}
                className="w-full p-2 sm:p-3 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm sm:text-base bg-background text-foreground"
                required
              >
                <option value="">Selecione um horário</option>
                {availableTimeSlots.map(time => (
                  <option key={time} value={time}>{time}</option>
                ))}
                {availableTimeSlots.length === 0 && newDate && (
                  <option value="" disabled>Nenhum horário disponível para hoje</option>
                )}
              </select>
            </div>
            
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 text-muted-foreground border border-border rounded-lg hover:bg-muted/50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Reagendando...' : 'Reagendar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Modal para confirmar pagamento
const PaymentModal = ({ appointment, onClose, onConfirm }: {
  appointment: Appointment;
  onClose: () => void;
  onConfirm: (paymentMethod: 'pix' | 'card' | 'cash' | 'other', paymentNotes?: string) => void;
}) => {
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card' | 'cash' | 'other'>('pix');
  const [paymentNotes, setPaymentNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onConfirm(paymentMethod, paymentNotes);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
      <div className="bg-card rounded-xl shadow-xl max-w-md w-full">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-card-foreground">
              Confirmar Pagamento
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted/50 rounded-lg transition-colors flex-shrink-0"
            >
              <span className="text-muted-foreground text-xl">×</span>
            </button>
          </div>
          
          <div className="mb-4 p-3 bg-muted/50 rounded-lg">
            <h3 className="font-medium text-card-foreground mb-2">Detalhes do Agendamento:</h3>
            <p className="text-sm text-muted-foreground">
              <strong>Cliente:</strong> {appointment.client_name}<br/>
              <strong>Serviço:</strong> {appointment.service_name}<br/>
              <strong>Valor:</strong> R$ {appointment.service_price}<br/>
              <strong>Data:</strong> {new Date(appointment.appointment_date + 'T00:00:00').toLocaleDateString('pt-BR')}<br/>
              <strong>Horário:</strong> {appointment.appointment_time}
            </p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-card-foreground font-medium mb-2 text-sm sm:text-base">
                Método de Pagamento
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as 'pix' | 'card' | 'cash' | 'other')}
                className="w-full p-2 sm:p-3 border border-border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-sm sm:text-base bg-background text-foreground"
                required
              >
                <option value="pix">PIX</option>
                <option value="card">Cartão</option>
                <option value="cash">Dinheiro</option>
                <option value="other">Outro</option>
              </select>
            </div>
            
            <div>
              <label className="block text-card-foreground font-medium mb-2 text-sm sm:text-base">
                Observações (opcional)
              </label>
              <textarea
                value={paymentNotes}
                onChange={(e) => setPaymentNotes(e.target.value)}
                className="w-full p-2 sm:p-3 border border-border rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-sm sm:text-base bg-background text-foreground"
                rows={3}
                placeholder="Observações sobre o pagamento..."
              />
            </div>
            
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 text-muted-foreground border border-border rounded-lg hover:bg-muted/50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Confirmando...' : 'Confirmar Pagamento'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
