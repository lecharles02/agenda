import React, { useState, useEffect } from 'react';
import { DollarSign, X, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useServices } from '@/contexts/ServicesContext';

interface AddEntryModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const AddEntryModal: React.FC<AddEntryModalProps> = ({ onClose, onSuccess }) => {
  const { services, loading: servicesLoading } = useServices();
  const [formData, setFormData] = useState({
    description: '',
    amount: '',
    payment_method: 'pix' as 'pix' | 'card' | 'cash' | 'other',
    entry_date: new Date().toISOString().split('T')[0]
  });
  const [selectedService, setSelectedService] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const amount = parseFloat(formData.amount);
      if (isNaN(amount) || amount <= 0) {
        setError('Por favor, insira um valor válido');
        return;
      }

      const { error: insertError } = await supabase
        .from('entries')
        .insert({
          description: formData.description,
          amount: amount,
          payment_method: formData.payment_method,
          entry_date: formData.entry_date
        });

      if (insertError) {
        console.error('Erro ao salvar entrada:', insertError);
        setError('Erro ao salvar entrada. Tente novamente.');
        return;
      }

      onSuccess();
    } catch (error) {
      console.error('Erro ao salvar entrada:', error);
      setError('Erro interno. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleServiceChange = (serviceId: string) => {
    setSelectedService(serviceId);
    
    if (serviceId === 'custom') {
      setShowCustomInput(true);
      setFormData(prev => ({ ...prev, description: '', amount: '' }));
    } else if (serviceId) {
      const service = services.find(s => s.id === serviceId);
      if (service) {
        setShowCustomInput(false);
        setFormData(prev => ({
          ...prev,
          description: service.name,
          amount: service.price.toString()
        }));
      }
    } else {
      setShowCustomInput(false);
      setFormData(prev => ({ ...prev, description: '', amount: '' }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-card dark:bg-card rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 dark:bg-green-900/50 rounded-lg flex items-center justify-center">
                <DollarSign size={20} className="text-green-600 dark:text-green-400" />
              </div>
              <h2 className="text-xl font-bold text-card-foreground dark:text-card-foreground">
                Nova Entrada
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted/50 dark:hover:bg-muted/20 rounded-lg transition-colors"
            >
              <X size={20} className="text-muted-foreground dark:text-muted-foreground" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-card-foreground dark:text-card-foreground font-medium mb-2">
                Serviço
              </label>
              <select
                value={selectedService}
                onChange={(e) => handleServiceChange(e.target.value)}
                className="w-full p-3 border border-border dark:border-border bg-background dark:bg-background text-foreground dark:text-foreground rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                disabled={servicesLoading}
              >
                <option value="">Selecione um serviço...</option>
                {services.map(service => (
                  <option key={service.id} value={service.id}>
                    {service.name} - R$ {service.price.toFixed(2)}
                  </option>
                ))}
                <option value="custom">✨ Outro serviço (personalizado)</option>
              </select>
            </div>

            {(showCustomInput || selectedService === 'custom') && (
              <div>
                <label className="block text-card-foreground dark:text-card-foreground font-medium mb-2">
                  Descrição Personalizada
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  className="w-full p-3 border border-border dark:border-border bg-background dark:bg-background text-foreground dark:text-foreground rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                  placeholder="Ex: Serviço extra, produto vendido..."
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-card-foreground dark:text-card-foreground font-medium mb-2">
                Valor (R$)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={formData.amount}
                onChange={(e) => handleInputChange('amount', e.target.value)}
                className="w-full p-3 border border-border dark:border-border bg-background dark:bg-background text-foreground dark:text-foreground rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                placeholder="0,00"
                required
              />
            </div>

            <div>
              <label className="block text-card-foreground dark:text-card-foreground font-medium mb-2">
                Método de Pagamento
              </label>
              <select
                value={formData.payment_method}
                onChange={(e) => handleInputChange('payment_method', e.target.value)}
                className="w-full p-3 border border-border dark:border-border bg-background dark:bg-background text-foreground dark:text-foreground rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                required
              >
                <option value="pix">PIX</option>
                <option value="card">Cartão</option>
                <option value="cash">Dinheiro</option>
                <option value="other">Outro</option>
              </select>
            </div>

            <div>
              <label className="block text-card-foreground dark:text-card-foreground font-medium mb-2">
                Data
              </label>
              <input
                type="date"
                value={formData.entry_date}
                onChange={(e) => handleInputChange('entry_date', e.target.value)}
                className="w-full p-3 border border-border dark:border-border bg-background dark:bg-background text-foreground dark:text-foreground rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                required
              />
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
                className="flex-1 px-4 py-3 text-muted-foreground dark:text-muted-foreground border border-border dark:border-border rounded-lg hover:bg-muted/50 dark:hover:bg-muted/20 transition-colors font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium"
              >
                {loading ? 'Salvando...' : 'Salvar Entrada'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddEntryModal;