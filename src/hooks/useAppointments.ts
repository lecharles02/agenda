import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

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

interface UseAppointmentsProps {
  filterDate?: string;
}

export const useAppointments = (props?: UseAppointmentsProps) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let query = supabase
        .from('appointments')
        .select('*')
        .order('appointment_date', { ascending: true })
        .order('appointment_time', { ascending: true });
      
      if (props?.filterDate) {
        query = query.eq('appointment_date', props.filterDate);
      }
      
      const { data, error } = await query;
      
      if (error) {
        console.error('Erro ao carregar agendamentos:', error);
        setError(error.message);
        return;
      }
      
      setAppointments(data || []);
    } catch (err) {
      console.error('Erro ao carregar agendamentos:', err);
      setError('Erro ao carregar agendamentos');
    } finally {
      setLoading(false);
    }
  };

  const createAppointment = async (appointmentData: Omit<Appointment, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .insert([appointmentData])
        .select()
        .single();
      
      if (error) {
        console.error('Erro ao criar agendamento:', error);
        throw error;
      }
      
      await loadAppointments();
      return data;
    } catch (err) {
      console.error('Erro ao criar agendamento:', err);
      throw err;
    }
  };

  const deleteAppointment = async (id: string) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', id);
      
      if (error) {
        console.error('Erro ao deletar agendamento:', error);
        throw error;
      }
      
      await loadAppointments();
    } catch (err) {
      console.error('Erro ao deletar agendamento:', err);
      throw err;
    }
  };

  const updatePaymentStatus = async (id: string, paymentData: {
    payment_status: 'pending' | 'paid' | 'cancelled';
    payment_method?: 'pix' | 'card' | 'cash' | 'other';
    payment_date?: string;
    payment_notes?: string;
  }) => {
    try {
      const updateData: any = {
        payment_status: paymentData.payment_status
      };

      if (paymentData.payment_status === 'paid') {
        updateData.payment_method = paymentData.payment_method || 'other';
        updateData.payment_date = paymentData.payment_date || new Date().toISOString();
        updateData.payment_notes = paymentData.payment_notes;
      }

      const { error } = await supabase
        .from('appointments')
        .update(updateData)
        .eq('id', id);
      
      if (error) {
        console.error('Erro ao atualizar status de pagamento:', error);
        throw error;
      }
      
      await loadAppointments();
    } catch (err) {
      console.error('Erro ao atualizar status de pagamento:', err);
      throw err;
    }
  };

  const checkTimeConflict = async (date: string, time: string, excludeId?: string) => {
    try {
      let query = supabase
        .from('appointments')
        .select('id')
        .eq('appointment_date', date)
        .eq('appointment_time', time);
      
      if (excludeId) {
        query = query.neq('id', excludeId);
      }
      
      const { data, error } = await query;
      
      if (error) {
        console.error('Erro ao verificar conflito:', error);
        return false;
      }
      
      return (data?.length || 0) > 0;
    } catch (err) {
      console.error('Erro ao verificar conflito:', err);
      return false;
    }
  };

  const getBookedSlots = async (date: string) => {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('appointment_time')
        .eq('appointment_date', date);
      
      if (error) {
        console.error('Erro ao buscar horários ocupados:', error);
        return new Set<string>();
      }
      
      return new Set(data?.map(apt => apt.appointment_time) || []);
    } catch (err) {
      console.error('Erro ao buscar horários ocupados:', err);
      return new Set<string>();
    }
  };

  const refreshData = async () => {
    await loadAppointments();
  };

  useEffect(() => {
    loadAppointments();
  }, [props?.filterDate]);

  return {
    appointments,
    loading,
    error,
    createAppointment,
    deleteAppointment,
    updatePaymentStatus,
    checkTimeConflict,
    getBookedSlots,
    refreshData
  };
};