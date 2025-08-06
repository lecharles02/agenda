import React, { useState, useMemo } from 'react';
import { Calendar, DollarSign, TrendingUp, Clock, CheckCircle, MessageCircle, Users, Eye, BarChart3, Target, Smartphone, X, Phone, TrendingDown, Edit, Trash2 } from 'lucide-react';
import { useAppointments } from '@/hooks/useAppointments';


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

interface Entry {
  id: string;
  description: string;
  amount: number;
  payment_method: 'pix' | 'card' | 'cash' | 'other';
  entry_date: string;
  created_at: string;
}

interface DashboardStats {
  totalAppointments: number;
  totalRevenue: number;
  todayAppointments: number;
  todayRevenue: number;
  weeklyAppointments: number;
  weeklyRevenue: number;
  monthlyAppointments: number;
  monthlyRevenue: number;
  customAppointments: number;
  customRevenue: number;
  topServices: { name: string; count: number; revenue: number }[];
}

interface FinancialDashboardProps {
  appointments: Appointment[];
  entries: Entry[];
  stats: DashboardStats;
  formatCurrency: (value: number) => string;
  onShowAddEntry?: () => void;
  onShowOffModeModal?: () => void;
  onOpenAgenda?: () => void;
  offModeStatus?: { isActive: boolean };
}

const FinancialDashboard: React.FC<FinancialDashboardProps> = ({
  appointments,
  entries,
  stats,
  formatCurrency,
  onShowAddEntry,
  onShowOffModeModal,
  onOpenAgenda,
  offModeStatus = { isActive: false }
}) => {
  const [showClientHistoryModal, setShowClientHistoryModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalType, setGoalType] = useState<'weekly' | 'monthly'>('monthly');
  const [goalAmount, setGoalAmount] = useState<number>(0);
  const [savedGoals, setSavedGoals] = useState<{weekly?: number; monthly?: number}>({});
  
  const { updatePaymentStatus } = useAppointments();
  
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedAppointmentForPayment, setSelectedAppointmentForPayment] = useState<Appointment | null>(null);
  const [showPendingPaymentsModal, setShowPendingPaymentsModal] = useState(false);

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
  
  // Calcular faturamento total de hoje (agendamentos + entradas manuais)
  const today = new Date().toISOString().split('T')[0];
  const todayEntries = entries.filter(entry => entry.entry_date === today);
  const todayEntriesRevenue = todayEntries.reduce((sum, entry) => sum + entry.amount, 0);
  const totalTodayRevenue = stats.todayRevenue + todayEntriesRevenue;

  // Calcular faturamento total do mês (agendamentos + entradas manuais)
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthEntries = entries.filter(entry => {
    const entryDate = new Date(entry.entry_date);
    return entryDate.getMonth() === currentMonth && entryDate.getFullYear() === currentYear;
  });
  const monthEntriesRevenue = monthEntries.reduce((sum, entry) => sum + entry.amount, 0);
  const totalMonthRevenue = stats.monthlyRevenue + monthEntriesRevenue;

  // Filtrar agendamentos com pagamento pendente
  const pendingAppointments = appointments.filter(apt => apt.payment_status === 'pending');
  const totalPending = pendingAppointments.reduce((sum, apt) => sum + apt.service_price, 0);

  // Calcular dados dos clientes para o mini CRM
  const clientsData = React.useMemo(() => {
    const clientMap = new Map();
    
    appointments.forEach(apt => {
      const clientKey = apt.client_phone;
      if (!clientMap.has(clientKey)) {
        clientMap.set(clientKey, {
          name: apt.client_name,
          phone: apt.client_phone,
          totalSpent: 0,
          lastAppointment: apt.appointment_date,
          appointmentCount: 0
        });
      }
      
      const client = clientMap.get(clientKey);
      client.totalSpent += apt.service_price;
      client.appointmentCount += 1;
      
      // Atualizar último agendamento (mais recente)
      if (new Date(apt.appointment_date) > new Date(client.lastAppointment)) {
        client.lastAppointment = apt.appointment_date;
      }
    });
    
    // Converter para array e ordenar por total gasto (decrescente)
    return Array.from(clientMap.values())
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .slice(0, 5); // Top 5 clientes
  }, [appointments]);

  // Calcular progresso das metas
  const goalProgress = useMemo(() => {
    const now = new Date();
    
    // Faturamento semanal (últimos 7 dias)
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - 6);
    const weeklyRevenue = appointments
      .filter(apt => {
        const aptDate = new Date(apt.appointment_date);
        return aptDate >= weekStart && aptDate <= now;
      })
      .reduce((sum, apt) => sum + apt.service_price, 0) +
      entries
        .filter(entry => {
          const entryDate = new Date(entry.entry_date);
          return entryDate >= weekStart && entryDate <= now;
        })
        .reduce((sum, entry) => sum + entry.amount, 0);
    
    // Faturamento mensal
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthlyRevenue = appointments
      .filter(apt => {
        const aptDate = new Date(apt.appointment_date);
        return aptDate >= monthStart && aptDate <= now;
      })
      .reduce((sum, apt) => sum + apt.service_price, 0) +
      entries
        .filter(entry => {
          const entryDate = new Date(entry.entry_date);
          return entryDate >= monthStart && entryDate <= now;
        })
        .reduce((sum, entry) => sum + entry.amount, 0);
    
    return {
      weekly: {
        current: weeklyRevenue,
        goal: savedGoals.weekly || 0,
        percentage: savedGoals.weekly ? Math.min((weeklyRevenue / savedGoals.weekly) * 100, 100) : 0,
        remaining: Math.max((savedGoals.weekly || 0) - weeklyRevenue, 0)
      },
      monthly: {
        current: monthlyRevenue,
        goal: savedGoals.monthly || 0,
        percentage: savedGoals.monthly ? Math.min((monthlyRevenue / savedGoals.monthly) * 100, 100) : 0,
        remaining: Math.max((savedGoals.monthly || 0) - monthlyRevenue, 0)
      }
    };
  }, [appointments, entries, savedGoals]);



  // Calcular dados completos dos clientes para o modal
  const allClientsData = React.useMemo(() => {
    const clientMap = new Map();
    
    appointments.forEach(apt => {
      const clientKey = apt.client_phone;
      if (!clientMap.has(clientKey)) {
        clientMap.set(clientKey, {
          name: apt.client_name,
          phone: apt.client_phone,
          totalSpent: 0,
          lastAppointment: apt.appointment_date,
          appointmentCount: 0,
          appointmentHistory: []
        });
      }
      
      const client = clientMap.get(clientKey);
      client.totalSpent += apt.service_price;
      client.appointmentCount += 1;
      client.appointmentHistory.push(apt);
      
      // Atualizar último agendamento (mais recente)
      if (new Date(apt.appointment_date) > new Date(client.lastAppointment)) {
        client.lastAppointment = apt.appointment_date;
      }
    });
    
    // Converter para array e ordenar por total gasto (decrescente)
    return Array.from(clientMap.values())
      .sort((a, b) => b.totalSpent - a.totalSpent)
      .map(client => ({
        ...client,
        appointmentHistory: client.appointmentHistory.sort((a, b) => 
          new Date(b.appointment_date).getTime() - new Date(a.appointment_date).getTime()
        )
      }));
  }, [appointments]);

  return (
    <div className="space-y-6">
      {/* Resumo Financeiro - Cards Principais */}
      <div className="bg-card dark:bg-card rounded-xl shadow-sm p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-card-foreground dark:text-card-foreground flex items-center gap-2">
            <DollarSign size={24} className="text-green-600" />
            Dashboard Financeiro
          </h2>
          <p className="text-muted-foreground dark:text-muted-foreground">Resumo financeiro do seu negócio</p>
        </div>

        {/* Cards Principais - Resumo Rápido */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Faturamento Hoje */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border border-green-200 dark:border-green-700 rounded-xl p-6 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign size={24} className="text-green-600 dark:text-green-400" />
                  <p className="text-green-700 dark:text-green-300 text-sm font-semibold uppercase tracking-wide">Faturamento Hoje</p>
                </div>
                <p className="text-3xl font-bold text-green-800 dark:text-green-200 mb-1">{formatCurrency(totalTodayRevenue)}</p>
                <p className="text-green-600 dark:text-green-400 text-xs">
                  Agendamentos: {formatCurrency(stats.todayRevenue)} | Extras: {formatCurrency(todayEntriesRevenue)}
                </p>
              </div>
              <div className="w-16 h-16 bg-green-200 dark:bg-green-700/50 rounded-full flex items-center justify-center">
                <DollarSign size={32} className="text-green-700 dark:text-green-300" />
              </div>
            </div>
          </div>

          {/* Agendamentos Hoje */}
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700 rounded-xl p-6 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Calendar size={24} className="text-blue-600 dark:text-blue-400" />
                  <p className="text-blue-700 dark:text-blue-300 text-sm font-semibold uppercase tracking-wide">Agendamentos Hoje</p>
                </div>
                <p className="text-3xl font-bold text-blue-800 dark:text-blue-200 mb-1">{stats.todayAppointments}</p>
                <p className="text-blue-600 dark:text-blue-400 text-xs">Atendimentos realizados</p>
              </div>
              <div className="w-16 h-16 bg-blue-200 dark:bg-blue-700/50 rounded-full flex items-center justify-center">
                <Calendar size={32} className="text-blue-700 dark:text-blue-300" />
              </div>
            </div>
          </div>

          {/* Faturamento do Mês */}
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border border-orange-200 dark:border-orange-700 rounded-xl p-6 hover:shadow-lg transition-all duration-200">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp size={24} className="text-orange-600 dark:text-orange-400" />
                  <p className="text-orange-700 dark:text-orange-300 text-sm font-semibold uppercase tracking-wide">Faturamento do Mês</p>
                </div>
                <p className="text-3xl font-bold text-orange-800 dark:text-orange-200 mb-1">{formatCurrency(totalMonthRevenue)}</p>
                <p className="text-orange-600 dark:text-orange-400 text-xs">
                  {stats.monthlyAppointments} agendamentos este mês
                </p>
              </div>
              <div className="w-16 h-16 bg-orange-200 dark:bg-orange-700/50 rounded-full flex items-center justify-center">
                <TrendingUp size={32} className="text-orange-700 dark:text-orange-300" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ações Rápidas */}
      <div className="bg-card dark:bg-card rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-bold text-card-foreground dark:text-card-foreground mb-4">Ações Rápidas</h3>
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Nova Entrada */}
          <button
            onClick={onShowAddEntry}
            className="flex items-center gap-3 px-4 h-11 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium flex-1 justify-center sm:justify-start"
          >
            <DollarSign size={20} />
            <span>Nova Entrada</span>
          </button>
          
          {/* Abrir Agenda */}
          <button
            onClick={onOpenAgenda}
            className="flex items-center gap-3 px-4 h-11 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium flex-1 justify-center sm:justify-start"
          >
            <Calendar size={20} />
            <span>Abrir Agenda</span>
          </button>
          
          {/* Modo OFF */}
          <button
            onClick={onShowOffModeModal}
            className={`flex items-center gap-3 px-4 h-11 rounded-lg transition-colors text-sm font-medium flex-1 justify-center sm:justify-start ${
              offModeStatus.isActive
                ? 'bg-orange-500 text-white hover:bg-orange-600'
                : 'bg-gray-500 text-white hover:bg-gray-600'
            }`}
          >
            <Smartphone size={20} />
            <span>{offModeStatus.isActive ? 'Modo ON' : 'Modo OFF'}</span>
          </button>
        </div>
      </div>

      {/* Seção de Metas */}
      <div className="bg-card dark:bg-card rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target size={20} className="text-purple-600" />
            <h3 className="text-lg font-bold text-card-foreground dark:text-card-foreground">Metas de Faturamento</h3>
          </div>
          <button
            onClick={() => setShowGoalModal(true)}
            className="flex items-center gap-2 px-3 py-2 bg-purple-600 text-white text-sm font-medium rounded-lg hover:bg-purple-700 transition-colors"
          >
            <Target size={16} />
            <span>Definir Meta</span>
          </button>
        </div>
        
        <div className="space-y-4">
          {/* Meta Semanal */}
           {savedGoals.weekly && (
             <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border border-blue-200 dark:border-blue-700 rounded-lg">
               <div className="flex items-center justify-between mb-2">
                 <h4 className="font-semibold text-blue-800 dark:text-blue-200">Meta Semanal</h4>
                 <div className="flex items-center gap-2">
                   <span className="text-sm text-blue-600 dark:text-blue-400">{goalProgress.weekly.percentage.toFixed(1)}%</span>
                   <button
                     onClick={() => {
                       setGoalType('weekly');
                       setGoalAmount(savedGoals.weekly);
                       setShowGoalModal(true);
                     }}
                     className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-200 dark:hover:bg-blue-800 rounded transition-colors"
                     title="Editar meta semanal"
                   >
                     <Edit size={14} />
                   </button>
                   <button
                     onClick={() => {
                       setSavedGoals(prev => ({ ...prev, weekly: 0 }));
                     }}
                     className="p-1 text-red-600 hover:text-red-800 hover:bg-red-200 dark:hover:bg-red-800 rounded transition-colors"
                     title="Excluir meta semanal"
                   >
                     <Trash2 size={14} />
                   </button>
                 </div>
               </div>
              <div className="mb-2">
                <div className="w-full bg-blue-200 dark:bg-blue-800 rounded-full h-3">
                  <div 
                    className="bg-blue-600 h-3 rounded-full transition-all duration-500" 
                    style={{ width: `${goalProgress.weekly.percentage}%` }}
                  ></div>
                </div>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-blue-700 dark:text-blue-300">
                  Atual: {formatCurrency(goalProgress.weekly.current)}
                </span>
                <span className="text-blue-700 dark:text-blue-300">
                  Meta: {formatCurrency(goalProgress.weekly.goal)}
                </span>
              </div>
              {goalProgress.weekly.remaining > 0 && (
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                  Faltam {formatCurrency(goalProgress.weekly.remaining)} para atingir a meta
                </p>
              )}
            </div>
          )}
          
          {/* Meta Mensal */}
           {savedGoals.monthly && (
             <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border border-green-200 dark:border-green-700 rounded-lg">
               <div className="flex items-center justify-between mb-2">
                 <h4 className="font-semibold text-green-800 dark:text-green-200">Meta Mensal</h4>
                 <div className="flex items-center gap-2">
                   <span className="text-sm text-green-600 dark:text-green-400">{goalProgress.monthly.percentage.toFixed(1)}%</span>
                   <button
                     onClick={() => {
                       setGoalType('monthly');
                       setGoalAmount(savedGoals.monthly);
                       setShowGoalModal(true);
                     }}
                     className="p-1 text-green-600 hover:text-green-800 hover:bg-green-200 dark:hover:bg-green-800 rounded transition-colors"
                     title="Editar meta mensal"
                   >
                     <Edit size={14} />
                   </button>
                   <button
                     onClick={() => {
                       setSavedGoals(prev => ({ ...prev, monthly: 0 }));
                     }}
                     className="p-1 text-red-600 hover:text-red-800 hover:bg-red-200 dark:hover:bg-red-800 rounded transition-colors"
                     title="Excluir meta mensal"
                   >
                     <Trash2 size={14} />
                   </button>
                 </div>
               </div>
              <div className="mb-2">
                <div className="w-full bg-green-200 dark:bg-green-800 rounded-full h-3">
                  <div 
                    className="bg-green-600 h-3 rounded-full transition-all duration-500" 
                    style={{ width: `${goalProgress.monthly.percentage}%` }}
                  ></div>
                </div>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-green-700 dark:text-green-300">
                  Atual: {formatCurrency(goalProgress.monthly.current)}
                </span>
                <span className="text-green-700 dark:text-green-300">
                  Meta: {formatCurrency(goalProgress.monthly.goal)}
                </span>
              </div>
              {goalProgress.monthly.remaining > 0 && (
                <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                  Faltam {formatCurrency(goalProgress.monthly.remaining)} para atingir a meta
                </p>
              )}
            </div>
          )}
          
          {/* Mensagem quando não há metas */}
          {!savedGoals.weekly && !savedGoals.monthly && (
            <div className="text-center py-8">
              <Target size={48} className="mx-auto text-gray-400 mb-3" />
              <p className="text-gray-500 dark:text-gray-400 mb-2">Nenhuma meta definida</p>
              <p className="text-sm text-gray-400 dark:text-gray-500">Clique em "Definir Meta" para começar</p>
            </div>
          )}
        </div>
      </div>



      {/* Card de Pagamentos Pendentes */}
      <div className="bg-card dark:bg-card rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-bold text-card-foreground dark:text-card-foreground mb-4 flex items-center gap-2">
          <Clock size={20} className="text-orange-600" />
          Pagamentos Pendentes
        </h3>
        
        {pendingAppointments.length > 0 ? (
          <div 
            onClick={() => setShowPendingPaymentsModal(true)}
            className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border border-orange-200 dark:border-orange-700 rounded-xl p-6 cursor-pointer hover:shadow-lg transition-all duration-200 group"
          >
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign size={24} className="text-orange-600 dark:text-orange-400" />
                  <p className="text-orange-700 dark:text-orange-300 text-sm font-semibold uppercase tracking-wide">Valores Previstos</p>
                </div>
                <p className="text-3xl font-bold text-orange-800 dark:text-orange-200 mb-1">{formatCurrency(totalPending)}</p>
                <p className="text-orange-600 dark:text-orange-400 text-sm">
                  {pendingAppointments.length} {pendingAppointments.length === 1 ? 'pagamento pendente' : 'pagamentos pendentes'}
                </p>
              </div>
              <div className="w-16 h-16 bg-orange-200 dark:bg-orange-700/50 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <Clock size={32} className="text-orange-700 dark:text-orange-300" />
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-orange-200 dark:border-orange-600">
              <p className="text-orange-700 dark:text-orange-300 text-sm font-medium flex items-center gap-2">
                <Eye size={16} />
                Clique para ver detalhes e marcar como pago
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 border border-green-200 dark:border-green-700 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle size={20} className="text-green-600" />
              <h4 className="text-lg font-bold text-green-800 dark:text-green-200">Todos os Pagamentos em Dia!</h4>
            </div>
            <p className="text-green-600 dark:text-green-400 text-sm">Parabéns! Não há pagamentos pendentes no momento.</p>
          </div>
        )}
      </div>

      {/* Mini CRM de Clientes */}
      {appointments.length > 0 && (
        <div className="bg-card dark:bg-card rounded-xl shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users size={20} className="text-blue-600" />
              <h3 className="text-lg font-bold text-card-foreground dark:text-card-foreground">Top Clientes</h3>
            </div>
            <button
              onClick={() => setShowClientHistoryModal(true)}
              className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Eye size={16} />
              Ver histórico completo
            </button>
          </div>
          
          <div className="space-y-3">
            {clientsData.map((client, index) => (
              <div key={client.phone} className="flex items-center justify-between p-3 bg-muted/50 dark:bg-muted/20 rounded-lg border border-border dark:border-border hover:bg-muted/70 dark:hover:bg-muted/30 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-blue-600 dark:text-blue-400">#{index + 1}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-medium text-card-foreground dark:text-card-foreground truncate">{client.name}</h4>
                    <p className="text-xs text-muted-foreground dark:text-muted-foreground">
                      Último atendimento: {new Date(client.lastAppointment).toLocaleDateString('pt-BR')}
                    </p>
                    <p className="text-xs text-muted-foreground/70 dark:text-muted-foreground/70">
                      {client.appointmentCount} {client.appointmentCount === 1 ? 'atendimento' : 'atendimentos'}
                    </p>
                  </div>
                </div>
                
                <div className="text-right">
                  <div className="text-lg font-bold text-green-600">
                    {formatCurrency(client.totalSpent)}
                  </div>
                  <div className="text-xs text-muted-foreground dark:text-muted-foreground">
                    Total gasto
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {clientsData.length === 0 && (
            <div className="text-center py-8 text-muted-foreground dark:text-muted-foreground">
              <Users size={48} className="mx-auto mb-2 text-muted-foreground/50 dark:text-muted-foreground/50" />
              <p>Nenhum cliente encontrado</p>
            </div>
          )}
        </div>
      )}

      {/* Cards de Estatísticas Adicionais */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Agendamentos do Mês */}
        <div className="bg-card dark:bg-card rounded-lg shadow-sm border border-border dark:border-border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center">
                <BarChart3 size={20} className="text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground dark:text-muted-foreground">Agendamentos do Mês</h3>
                <p className="text-2xl font-bold text-card-foreground dark:text-card-foreground">{stats.monthlyAppointments}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Ticket Médio */}
        <div className="bg-card dark:bg-card rounded-lg shadow-sm border border-border dark:border-border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/50 rounded-lg flex items-center justify-center">
                <Target size={20} className="text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground dark:text-muted-foreground">Ticket Médio</h3>
                <p className="text-2xl font-bold text-card-foreground dark:text-card-foreground">
                  {stats.monthlyAppointments > 0 
                    ? formatCurrency(stats.monthlyRevenue / stats.monthlyAppointments)
                    : formatCurrency(0)
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Histórico Completo de Clientes */}
      {showClientHistoryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card dark:bg-card rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header do Modal */}
            <div className="flex items-center justify-between p-6 border-b border-border dark:border-border">
              <div className="flex items-center gap-2">
                <Users size={24} className="text-blue-600" />
                <h2 className="text-xl font-bold text-card-foreground dark:text-card-foreground">Histórico Completo de Clientes</h2>
              </div>
              <button
                onClick={() => setShowClientHistoryModal(false)}
                className="p-2 hover:bg-muted dark:hover:bg-muted rounded-lg transition-colors"
              >
                <X size={20} className="text-muted-foreground dark:text-muted-foreground" />
              </button>
            </div>

            {/* Conteúdo do Modal */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {allClientsData.length > 0 ? (
                <div className="space-y-4">
                  {allClientsData.map((client, index) => (
                    <div key={client.phone} className="bg-muted/30 dark:bg-muted/20 rounded-lg p-4 border border-border dark:border-border">
                      {/* Cabeçalho do Cliente */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center">
                            <span className="text-sm font-medium text-blue-600 dark:text-blue-400">#{index + 1}</span>
                          </div>
                          <div>
                            <h3 className="font-bold text-lg text-card-foreground dark:text-card-foreground">{client.name}</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground dark:text-muted-foreground">
                              <Phone size={14} />
                              <span>{client.phone}</span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold text-green-600">
                            {formatCurrency(client.totalSpent)}
                          </div>
                          <div className="text-sm text-muted-foreground dark:text-muted-foreground">
                            {client.appointmentCount} {client.appointmentCount === 1 ? 'atendimento' : 'atendimentos'}
                          </div>
                        </div>
                      </div>

                      {/* Histórico de Atendimentos */}
                      <div className="space-y-2">
                        <h4 className="font-medium text-card-foreground dark:text-card-foreground mb-2">Histórico de Atendimentos:</h4>
                        {client.appointmentHistory.map((appointment) => (
                          <div key={appointment.id} className="bg-card dark:bg-card rounded-lg p-3 border border-border/50 dark:border-border/50">
                            <div className="flex items-center justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="font-medium text-card-foreground dark:text-card-foreground">{appointment.service_name}</span>
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    appointment.payment_status === 'paid' 
                                      ? 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300'
                                      : appointment.payment_status === 'pending'
                                      ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300'
                                      : 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
                                  }`}>
                                    {appointment.payment_status === 'paid' ? 'Pago' : 
                                     appointment.payment_status === 'pending' ? 'Pendente' : 'Cancelado'}
                                  </span>
                                </div>
                                <div className="text-sm text-muted-foreground dark:text-muted-foreground">
                                  📅 {new Date(appointment.appointment_date).toLocaleDateString('pt-BR')} às {appointment.appointment_time}
                                </div>
                                {appointment.observations && (
                                  <div className="text-sm text-muted-foreground dark:text-muted-foreground mt-1">
                                    💬 {appointment.observations}
                                  </div>
                                )}
                              </div>
                              <div className="text-right">
                                <div className="font-bold text-card-foreground dark:text-card-foreground">
                                  {formatCurrency(appointment.service_price)}
                                </div>
                                <div className="text-xs text-muted-foreground dark:text-muted-foreground">
                                  {appointment.service_duration}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Users size={64} className="mx-auto mb-4 text-muted-foreground/50 dark:text-muted-foreground/50" />
                  <h3 className="text-lg font-medium text-muted-foreground dark:text-muted-foreground mb-2">Nenhum cliente encontrado</h3>
                  <p className="text-sm text-muted-foreground/70 dark:text-muted-foreground/70">Quando você tiver agendamentos, o histórico dos clientes aparecerá aqui.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal para Definir Metas */}
      {showGoalModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card dark:bg-card rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-card-foreground dark:text-card-foreground">Definir Meta de Faturamento</h3>
                <button
                  onClick={() => {
                    setShowGoalModal(false);
                    setGoalAmount(0);
                  }}
                  className="text-muted-foreground hover:text-card-foreground transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="space-y-4">
                {/* Seleção do Tipo de Meta */}
                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-2">Tipo de Meta</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setGoalType('weekly')}
                      className={`p-3 rounded-lg border text-sm font-medium transition-colors ${
                        goalType === 'weekly'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                      }`}
                    >
                      Semanal
                    </button>
                    <button
                      onClick={() => setGoalType('monthly')}
                      className={`p-3 rounded-lg border text-sm font-medium transition-colors ${
                        goalType === 'monthly'
                          ? 'bg-green-600 text-white border-green-600'
                          : 'bg-muted text-muted-foreground border-border hover:bg-muted/80'
                      }`}
                    >
                      Mensal
                    </button>
                  </div>
                </div>
                
                {/* Input do Valor da Meta */}
                <div>
                  <label className="block text-sm font-medium text-card-foreground mb-2">
                    Valor da Meta {goalType === 'weekly' ? 'Semanal' : 'Mensal'}
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">R$</span>
                    <input
                      type="number"
                      value={goalAmount || ''}
                      onChange={(e) => setGoalAmount(Number(e.target.value))}
                      placeholder="0,00"
                      className="w-full pl-10 pr-4 py-3 border border-border rounded-lg bg-background text-card-foreground focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                {/* Informações Atuais */}
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">
                    Faturamento {goalType === 'weekly' ? 'semanal' : 'mensal'} atual:
                  </p>
                  <p className="font-semibold text-card-foreground">
                    {formatCurrency(goalType === 'weekly' ? goalProgress.weekly.current : goalProgress.monthly.current)}
                  </p>
                </div>
                
                {/* Botões de Ação */}
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setShowGoalModal(false);
                      setGoalAmount(0);
                    }}
                    className="flex-1 px-4 py-2 border border-border rounded-lg text-muted-foreground hover:bg-muted/50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => {
                      if (goalAmount > 0) {
                        setSavedGoals(prev => ({
                          ...prev,
                          [goalType]: goalAmount
                        }));
                        setShowGoalModal(false);
                        setGoalAmount(0);
                      }
                    }}
                    disabled={goalAmount <= 0}
                    className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {savedGoals[goalType] > 0 ? 'Atualizar Meta' : 'Salvar Meta'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Pagamentos Pendentes */}
      {showPendingPaymentsModal && (
        <PendingPaymentsModal
          appointments={pendingAppointments}
          onClose={() => setShowPendingPaymentsModal(false)}
          onMarkAsPaid={handleMarkAsPaid}
          formatCurrency={formatCurrency}
        />
      )}

      {/* Modal de Pagamento */}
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
  );
};

// Modal para visualizar pagamentos pendentes
const PendingPaymentsModal = ({ appointments, onClose, onMarkAsPaid, formatCurrency }: {
  appointments: Appointment[];
  onClose: () => void;
  onMarkAsPaid: (appointment: Appointment) => void;
  formatCurrency: (value: number) => string;
}) => {
  const totalPending = appointments.reduce((sum, apt) => sum + apt.service_price, 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-2 sm:p-4 z-50">
      <div className="bg-card rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-card-foreground flex items-center gap-2">
                <Clock size={24} className="text-orange-600" />
                Pagamentos Pendentes
              </h2>
              <p className="text-muted-foreground mt-1">
                Total previsto: <span className="font-bold text-orange-600">{formatCurrency(totalPending)}</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted/50 rounded-lg transition-colors flex-shrink-0"
            >
              <X size={24} className="text-muted-foreground" />
            </button>
          </div>
        </div>
        
        <div className="p-4 sm:p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          <div className="space-y-4">
            {appointments.map((appointment) => (
              <div key={appointment.id} className="bg-muted/30 rounded-lg p-4 border border-border hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-card-foreground text-lg mb-1">{appointment.client_name}</h4>
                    <p className="text-muted-foreground text-sm mb-2">
                      <strong>Serviço:</strong> {appointment.service_name}
                    </p>
                    <p className="text-muted-foreground text-sm mb-2">
                      <strong>Data:</strong> {new Date(appointment.appointment_date + 'T00:00:00').toLocaleDateString('pt-BR')}
                    </p>
                    <p className="text-muted-foreground text-sm">
                      <strong>Telefone:</strong> {appointment.client_phone}
                    </p>
                  </div>
                  
                  <div className="text-right ml-4">
                    <div className="text-2xl font-bold text-orange-600 mb-3">
                      {formatCurrency(appointment.service_price)}
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => onMarkAsPaid(appointment)}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <CheckCircle size={16} />
                        Marcar como Pago
                      </button>
                      
                      <button
                        onClick={() => {
                          const message = `Olá ${appointment.client_name}! Lembrete: você tem um pagamento pendente de ${formatCurrency(appointment.service_price)} referente ao serviço ${appointment.service_name} realizado em ${new Date(appointment.appointment_date + 'T00:00:00').toLocaleDateString('pt-BR')}. Por favor, entre em contato para regularizar. Obrigado!`;
                          const whatsappUrl = `https://wa.me/55${appointment.client_phone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
                          window.open(whatsappUrl, '_blank');
                        }}
                        className="flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <MessageCircle size={16} />
                        WhatsApp
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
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
              <X size={20} className="text-muted-foreground" />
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

export default FinancialDashboard;