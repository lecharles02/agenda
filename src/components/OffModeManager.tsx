import React, { useState, useEffect } from 'react';
import { X, Power, Calendar, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface OffModeManagerProps {
  isOpen: boolean;
  onClose: () => void;
}

interface OffModeStatus {
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  reason?: string;
}

const OffModeManager: React.FC<OffModeManagerProps> = ({ isOpen, onClose }) => {
  const [status, setStatus] = useState<OffModeStatus>({
    isActive: false,
    startDate: '',
    endDate: '',
    reason: ''
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Carregar status atual do modo off
  useEffect(() => {
    if (isOpen) {
      loadOffModeStatus();
    }
  }, [isOpen]);

  const loadOffModeStatus = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('system_settings')
        .select('*')
        .eq('key', 'off_mode')
        .single();
      
      if (!error && data) {
        const currentStatus = JSON.parse(data.value);
        setStatus({
          isActive: currentStatus.isActive || false,
          startDate: currentStatus.startDate || '',
          endDate: currentStatus.endDate || '',
          reason: currentStatus.reason || ''
        });
      }
    } catch (error) {
      console.log('Erro ao carregar status do modo off:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveOffModeStatus = async () => {
    try {
      setSaving(true);
      
      const statusToSave = {
        isActive: status.isActive,
        startDate: status.startDate,
        endDate: status.endDate,
        reason: status.reason
      };

      const { error } = await supabase
        .from('system_settings')
        .upsert({
          key: 'off_mode',
          value: JSON.stringify(statusToSave)
        });

      if (error) {
        throw error;
      }

      alert('Configurações do modo off salvas com sucesso!');
      onClose();
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      alert('Erro ao salvar configurações. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleOffMode = () => {
    setStatus(prev => ({
      ...prev,
      isActive: !prev.isActive
    }));
  };

  const handleInputChange = (field: keyof OffModeStatus, value: string) => {
    setStatus(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-2">
            <Power className="text-gray-600" size={20} />
            <h2 className="text-xl font-bold text-gray-800">Modo Off</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando configurações...</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Toggle Switch */}
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-800">Ativar Modo Off</h3>
                  <p className="text-sm text-gray-600">Suspender temporariamente os agendamentos</p>
                </div>
                <button
                  onClick={handleToggleOffMode}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    status.isActive ? 'bg-red-600' : 'bg-gray-200'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      status.isActive ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Date Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar size={16} className="inline mr-1" />
                    Data Início
                  </label>
                  <input
                    type="date"
                    value={status.startDate}
                    onChange={(e) => handleInputChange('startDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Calendar size={16} className="inline mr-1" />
                    Data Fim
                  </label>
                  <input
                    type="date"
                    value={status.endDate}
                    onChange={(e) => handleInputChange('endDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motivo (opcional)
                </label>
                <textarea
                  value={status.reason}
                  onChange={(e) => handleInputChange('reason', e.target.value)}
                  placeholder="Ex: Férias, manutenção, etc."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none resize-none"
                />
              </div>

              {/* Status Preview */}
              {status.isActive && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 text-red-800 mb-2">
                    <Clock size={16} />
                    <span className="font-medium">Modo Off Ativo</span>
                  </div>
                  <p className="text-red-700 text-sm">
                    {status.reason || 'Agendamentos temporariamente suspensos'}
                  </p>
                  {status.startDate && status.endDate && (
                    <p className="text-red-600 text-xs mt-1">
                      De {new Date(status.startDate).toLocaleDateString('pt-BR')} até {new Date(status.endDate).toLocaleDateString('pt-BR')}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50 rounded-b-xl">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={saveOffModeStatus}
            disabled={saving || loading}
            className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OffModeManager;