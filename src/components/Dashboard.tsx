import React, { useState, useEffect } from 'react';
import { Calendar, DollarSign, Users, TrendingUp, Clock, Star, BarChart3, User, Eye, X, Smartphone } from 'lucide-react';
import { StatsService, EntryService } from '@/services/api';
import { useAppointments } from '@/hooks/useAppointments';
import { supabase } from '@/integrations/supabase/client';
import OffModeManager from './OffModeManager';
import FinancialDashboard from './FinancialDashboard';
import AddEntryModal from './AddEntryModal';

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

interface Entry {
  id: string;
  description: string;
  amount: number;
  payment_method: 'pix' | 'card' | 'cash' | 'other';
  entry_date: string;
  created_at: string;
}

interface ClientData {
  name: string;
  phone: string;
  totalSpent: number;
  lastAppointment: string;
  appointmentHistory: Appointment[];
}

const Dashboard = () => {

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalAppointments: 0,
    totalRevenue: 0,
    todayAppointments: 0,
    todayRevenue: 0,
    weeklyAppointments: 0,
    weeklyRevenue: 0,
    monthlyAppointments: 0,
    monthlyRevenue: 0,
    customAppointments: 0,
    customRevenue: 0,
    topServices: []
  });
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<'today' | 'week' | 'month' | 'custom'>('today');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [showAddEntry, setShowAddEntry] = useState(false);
  const [showOffModeModal, setShowOffModeModal] = useState(false);
  const [offModeStatus, setOffModeStatus] = useState<{
    isActive: boolean;
    startDate?: string;
    endDate?: string;
    reason?: string;
  }>({ isActive: false });
  const [selectedClient, setSelectedClient] = useState<ClientData | null>(null);
  const [showClientModal, setShowClientModal] = useState(false);
  const { appointments: hookAppointments } = useAppointments();

  useEffect(() => {
    setAppointments(hookAppointments);
  }, [hookAppointments]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, entriesData] = await Promise.all([
        StatsService.getStats(),
        EntryService.getEntries()
      ]);
      
      if (statsData) {
        setStats(statsData);
      }
      
      if (entriesData) {
        setEntries(entriesData);
      }
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm p-6">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentStats = period === 'today' 
    ? { appointments: stats.todayAppointments, revenue: stats.todayRevenue }
    : period === 'week' 
    ? { appointments: stats.weeklyAppointments, revenue: stats.weeklyRevenue }
    : period === 'month'
    ? { appointments: stats.monthlyAppointments, revenue: stats.monthlyRevenue }
    : { appointments: stats.customAppointments, revenue: stats.customRevenue };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-card dark:bg-card rounded-xl shadow-sm p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-card-foreground dark:text-card-foreground flex items-center gap-2">
              <BarChart3 size={24} className="text-pink-600" />
              Dashboard
            </h2>
            <p className="text-muted-foreground dark:text-muted-foreground">Visão geral do seu negócio</p>
          </div>
          
          {/* Modo OFF - Ícone no canto */}
          <button
            onClick={() => setShowOffModeModal(true)}
            className={`p-2 rounded-lg transition-colors ${
              offModeStatus.isActive
                ? 'bg-orange-100 text-orange-600 hover:bg-orange-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title={offModeStatus.isActive ? 'Desativar Modo Off' : 'Ativar Modo Off'}
          >
            <Clock size={20} />
          </button>
        </div>


        
        <FinancialDashboard 
          appointments={appointments}
          entries={entries}
          stats={stats}
          formatCurrency={formatCurrency}
          onShowAddEntry={() => setShowAddEntry(true)}
          onShowOffModeModal={() => setShowOffModeModal(true)}
          onOpenAgenda={() => window.location.href = '/?admin=true&adminLoggedIn=true'}
          offModeStatus={offModeStatus}
        />

        {showAddEntry && (
          <AddEntryModal
            onClose={() => setShowAddEntry(false)}
            onSuccess={() => {
              setShowAddEntry(false);
              loadDashboardData();
            }}
          />
        )}

        {showOffModeModal && (
          <OffModeManager
            isOpen={showOffModeModal}
            onClose={() => setShowOffModeModal(false)}
            onStatusChange={(status) => setOffModeStatus(status)}
          />
        )}
      </div>
    </div>
  );
};

export default Dashboard;