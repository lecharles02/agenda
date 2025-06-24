
import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, Phone, Trash2, Plus, LogOut, Filter } from 'lucide-react';
import { supabase } from "@/integrations/supabase/client";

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

interface AdminPanelProps {
  onLogout: () => void;
}

const AdminPanel = ({ onLogout }: AdminPanelProps) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Carregar agendamentos
  const loadAppointments = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('appointments')
        .select('*')
        .order('appointment_date', { ascending: true })
        .order('appointment_time', { ascending: true });

      if (error) throw error;
      setAppointments(data || []);
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error);
    } finally {
      setLoading(false);
    }
  };

  // Deletar agendamento
  const deleteAppointment = async (id: string) => {
    if (!confirm('Tem certeza que deseja cancelar este agendamento?')) return;

    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadAppointments();
    } catch (error) {
      console.error('Erro ao deletar agendamento:', error);
      alert('Erro ao cancelar agendamento');
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  // Filtrar agendamentos por data
  const filteredAppointments = filterDate
    ? appointments.filter(apt => apt.appointment_date === filterDate)
    : appointments;

  // Agrupar por data
  const appointmentsByDate = filteredAppointments.reduce((acc, apt) => {
    const date = apt.appointment_date;
    if (!acc[date]) acc[date] = [];
    acc[date].push(apt);
    return acc;
  }, {} as Record<string, Appointment[]>);

  const formatDate = (dateString: string) => {
    return new Date(dateString + 'T00:00:00').toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando agendamentos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-800">
              Painel Administrativo
            </h1>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              <LogOut size={18} />
              Sair
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Filters and Actions */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter size={20} className="text-gray-500" />
                <input
                  type="date"
                  value={filterDate}
                  onChange={(e) => setFilterDate(e.target.value)}
                  className="px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none"
                />
                {filterDate && (
                  <button
                    onClick={() => setFilterDate('')}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Limpar
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-600">
                Total: {filteredAppointments.length} agendamentos
              </div>
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Plus size={18} />
                Novo Agendamento
              </button>
            </div>
          </div>
        </div>

        {/* Appointments List */}
        {Object.keys(appointmentsByDate).length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <Calendar className="mx-auto text-gray-300 mb-4" size={48} />
            <h3 className="text-lg font-medium text-gray-600 mb-2">
              Nenhum agendamento encontrado
            </h3>
            <p className="text-gray-500">
              {filterDate ? 'Nenhum agendamento na data selecionada' : 'Não há agendamentos cadastrados'}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(appointmentsByDate).map(([date, dayAppointments]) => (
              <div key={date} className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="bg-gradient-to-r from-gray-600 to-gray-700 text-white px-6 py-4">
                  <h3 className="text-lg font-semibold">
                    {formatDate(date)}
                  </h3>
                  <p className="text-gray-200 text-sm">
                    {dayAppointments.length} agendamento(s)
                  </p>
                </div>

                <div className="divide-y divide-gray-100">
                  {dayAppointments.map((appointment) => (
                    <div key={appointment.id} className="p-6 hover:bg-gray-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="grid md:grid-cols-2 gap-4">
                            <div className="space-y-3">
                              <div className="flex items-center gap-2">
                                <Clock size={16} className="text-gray-500" />
                                <span className="font-semibold text-gray-800">
                                  {appointment.appointment_time}
                                </span>
                                <span className="text-gray-600">
                                  • {appointment.service_name}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <User size={16} className="text-gray-500" />
                                <span className="text-gray-700">
                                  {appointment.client_name}
                                </span>
                              </div>

                              <div className="flex items-center gap-2">
                                <Phone size={16} className="text-gray-500" />
                                <span className="text-gray-700">
                                  {appointment.client_phone}
                                </span>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="text-sm text-gray-600">
                                <strong>Duração:</strong> {appointment.service_duration}
                              </div>
                              <div className="text-sm text-gray-600">
                                <strong>Valor:</strong> R$ {appointment.service_price}
                              </div>
                              {appointment.observations && (
                                <div className="text-sm text-gray-600">
                                  <strong>Observações:</strong> {appointment.observations}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => deleteAppointment(appointment.id)}
                          className="ml-4 p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="Cancelar agendamento"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Add Appointment Modal */}
        {showAddForm && (
          <AddAppointmentModal
            onClose={() => setShowAddForm(false)}
            onSuccess={() => {
              setShowAddForm(false);
              loadAppointments();
            }}
          />
        )}
      </div>
    </div>
  );
};

// Modal para adicionar novo agendamento
const AddAppointmentModal = ({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) => {
  const [formData, setFormData] = useState({
    service_name: 'Massagem Relaxante',
    service_price: 120,
    service_duration: '1h',
    client_name: '',
    client_phone: '',
    observations: '',
    appointment_date: '',
    appointment_time: ''
  });
  const [loading, setLoading] = useState(false);

  const services = [
    { name: 'Massagem Relaxante', price: 120, duration: '1h' },
    { name: 'Drenagem Linfática', price: 140, duration: '1h15' },
    { name: 'Massagem Terapêutica', price: 160, duration: '1h' }
  ];

  const timeSlots = ['09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00'];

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await supabase
        .from('appointments')
        .insert([formData]);

      if (error) throw error;
      onSuccess();
    } catch (error) {
      console.error('Erro ao criar agendamento:', error);
      alert('Erro ao criar agendamento');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Novo Agendamento
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">Serviço</label>
              <select
                value={formData.service_name}
                onChange={(e) => handleServiceChange(e.target.value)}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none"
                required
              >
                {services.map(service => (
                  <option key={service.name} value={service.name}>
                    {service.name} - R$ {service.price} ({service.duration})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 font-medium mb-2">Data</label>
                <input
                  type="date"
                  value={formData.appointment_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, appointment_date: e.target.value }))}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-gray-700 font-medium mb-2">Horário</label>
                <select
                  value={formData.appointment_time}
                  onChange={(e) => setFormData(prev => ({ ...prev, appointment_time: e.target.value }))}
                  className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none"
                  required
                >
                  <option value="">Selecione</option>
                  {timeSlots.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Nome do Cliente</label>
              <input
                type="text"
                value={formData.client_name}
                onChange={(e) => setFormData(prev => ({ ...prev, client_name: e.target.value }))}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Telefone</label>
              <input
                type="tel"
                value={formData.client_phone}
                onChange={(e) => setFormData(prev => ({ ...prev, client_phone: e.target.value }))}
                placeholder="(21) 99999-9999"
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 font-medium mb-2">Observações</label>
              <textarea
                value={formData.observations}
                onChange={(e) => setFormData(prev => ({ ...prev, observations: e.target.value }))}
                rows={3}
                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-gray-500 focus:border-transparent outline-none resize-none"
                placeholder="Observações opcionais..."
              />
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {loading ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
