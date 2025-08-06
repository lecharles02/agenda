import { supabase } from '@/integrations/supabase/client';

// Serviço de validação
export class ValidationService {
  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  static validatePhone(phone: string): boolean {
    // Remove todos os caracteres não numéricos
    const cleanPhone = phone.replace(/\D/g, '');
    // Verifica se tem 10 ou 11 dígitos (com ou sem DDD)
    return cleanPhone.length >= 10 && cleanPhone.length <= 11;
  }

  static validateDate(date: string): boolean {
    const dateObj = new Date(date);
    return dateObj instanceof Date && !isNaN(dateObj.getTime());
  }

  static validateTime(time: string): boolean {
    const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
    return timeRegex.test(time);
  }
}

// Interfaces
interface DashboardStats {
  totalAppointments: number;
  totalRevenue: number;
  todayAppointments: number;
  todayRevenue: number;
  weeklyAppointments: number;
  weeklyRevenue: number;
  monthlyAppointments: number;
  monthlyRevenue: number;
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
}

// Serviço de estatísticas
export class StatsService {
  static async getDashboardStats(): Promise<DashboardStats> {
    try {
      // Buscar todos os agendamentos
      const { data: appointments, error: appointmentsError } = await supabase
        .from('appointments')
        .select('*')
        .order('created_at', { ascending: false });

      if (appointmentsError) {
        console.error('Erro ao buscar agendamentos:', appointmentsError);
        throw appointmentsError;
      }

      // Buscar entradas (se a tabela existir)
      let entries: Entry[] = [];
      try {
        const { data: entriesData, error: entriesError } = await supabase
          .from('entries')
          .select('*')
          .order('created_at', { ascending: false });
        
        if (!entriesError && entriesData) {
          entries = entriesData;
        }
      } catch (error) {
        console.log('Tabela entries não encontrada, continuando sem entradas');
      }

      return this.calculateStats(appointments || [], entries);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
      return this.getDefaultStats();
    }
  }

  private static calculateStats(appointments: Appointment[], entries: Entry[]): DashboardStats {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // Filtrar agendamentos por período
    const todayAppts = appointments.filter(apt => 
      new Date(apt.appointment_date).getTime() === today.getTime()
    );
    
    const weeklyAppts = appointments.filter(apt => 
      new Date(apt.appointment_date) >= startOfWeek
    );
    
    const monthlyAppts = appointments.filter(apt => 
      new Date(apt.appointment_date) >= startOfMonth
    );

    // Filtrar entradas por período
    const todayEntries = entries.filter(entry => 
      new Date(entry.entry_date).getTime() === today.getTime()
    );
    
    const weeklyEntries = entries.filter(entry => 
      new Date(entry.entry_date) >= startOfWeek
    );
    
    const monthlyEntries = entries.filter(entry => 
      new Date(entry.entry_date) >= startOfMonth
    );

    // Calcular receitas
    const totalRevenue = appointments.reduce((sum, apt) => sum + apt.service_price, 0) + 
                        entries.reduce((sum, entry) => sum + entry.amount, 0);
    
    const todayRevenue = todayAppts.reduce((sum, apt) => sum + apt.service_price, 0) + 
                        todayEntries.reduce((sum, entry) => sum + entry.amount, 0);
    
    const weeklyRevenue = weeklyAppts.reduce((sum, apt) => sum + apt.service_price, 0) + 
                         weeklyEntries.reduce((sum, entry) => sum + entry.amount, 0);
    
    const monthlyRevenue = monthlyAppts.reduce((sum, apt) => sum + apt.service_price, 0) + 
                          monthlyEntries.reduce((sum, entry) => sum + entry.amount, 0);

    // Top serviços
    const serviceStats = appointments.reduce((acc, apt) => {
      if (!acc[apt.service_name]) {
        acc[apt.service_name] = { count: 0, revenue: 0 };
      }
      acc[apt.service_name].count++;
      acc[apt.service_name].revenue += apt.service_price;
      return acc;
    }, {} as Record<string, { count: number; revenue: number }>);

    const topServices = Object.entries(serviceStats)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 3);

    return {
      totalAppointments: appointments.length,
      totalRevenue,
      todayAppointments: todayAppts.length,
      todayRevenue,
      weeklyAppointments: weeklyAppts.length,
      weeklyRevenue,
      monthlyAppointments: monthlyAppts.length,
      monthlyRevenue,
      topServices
    };
  }

  private static getDefaultStats(): DashboardStats {
    return {
      totalAppointments: 0,
      totalRevenue: 0,
      todayAppointments: 0,
      todayRevenue: 0,
      weeklyAppointments: 0,
      weeklyRevenue: 0,
      monthlyAppointments: 0,
      monthlyRevenue: 0,
      topServices: []
    };
  }
}

// Serviço de entradas
export class EntryService {
  static async getEntries(): Promise<Entry[]> {
    try {
      const { data, error } = await supabase
        .from('entries')
        .select('*')
        .order('entry_date', { ascending: false });

      if (error) {
        console.error('Erro ao buscar entradas:', error);
        throw error;
      }

      return data || [];
    } catch (error) {
      console.log('Tabela entries não encontrada ou erro ao buscar entradas:', error);
      return [];
    }
  }

  static async createEntry(entry: Omit<Entry, 'id' | 'created_at'>): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('entries')
        .insert([entry]);

      if (error) {
        console.error('Erro ao criar entrada:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Erro ao criar entrada:', error);
      return { success: false, error: 'Erro interno do servidor' };
    }
  }

  static async updateEntry(id: string, entry: Partial<Omit<Entry, 'id' | 'created_at'>>): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('entries')
        .update(entry)
        .eq('id', id);

      if (error) {
        console.error('Erro ao atualizar entrada:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Erro ao atualizar entrada:', error);
      return { success: false, error: 'Erro interno do servidor' };
    }
  }

  static async deleteEntry(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const { error } = await supabase
        .from('entries')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Erro ao deletar entrada:', error);
        return { success: false, error: error.message };
      }

      return { success: true };
    } catch (error) {
      console.error('Erro ao deletar entrada:', error);
      return { success: false, error: 'Erro interno do servidor' };
    }
  }
}

// Exportar serviços individualmente para compatibilidade
export { ValidationService as default };
export const ApiService = {
  ValidationService,
  StatsService,
  EntryService
};