import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface OffMode {
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  reason?: string;
}

interface SystemSettings {
  start_hour?: number;
  end_hour?: number;
}

export const useSystemSettings = () => {
  const [isOffModeActive, setIsOffModeActive] = useState(false);
  const [offMode, setOffMode] = useState<OffMode>({ isActive: false });
  const [settings, setSettings] = useState<SystemSettings>({ start_hour: 9, end_hour: 18 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSystemSettings = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Buscar todas as configurações do sistema
      const { data, error } = await supabase
        .from('system_settings')
        .select('*')
        .in('key', ['off_mode', 'start_hour', 'end_hour']);
      
      if (error) {
        console.error('Erro ao carregar configurações:', error);
        setError(error.message);
        return;
      }
      
      if (data && data.length > 0) {
        // Processar cada configuração
        const newSettings: SystemSettings = { start_hour: 9, end_hour: 18 };
        let offModeData = { isActive: false };
        
        data.forEach(setting => {
          if (setting.key === 'off_mode') {
            offModeData = typeof setting.value === 'string' ? JSON.parse(setting.value) : setting.value;
          } else if (setting.key === 'start_hour') {
            newSettings.start_hour = parseInt(setting.value);
          } else if (setting.key === 'end_hour') {
            newSettings.end_hour = parseInt(setting.value);
          }
        });
        
        setOffMode(offModeData);
        setIsOffModeActive(offModeData.isActive || false);
        setSettings(newSettings);
      } else {
        // Se não existe configuração, usar valores padrão
        setOffMode({ isActive: false });
        setIsOffModeActive(false);
        setSettings({ start_hour: 9, end_hour: 18 });
      }
    } catch (err) {
      console.error('Erro ao carregar configurações:', err);
      setError('Erro ao carregar configurações do sistema');
      // Definir valores padrão em caso de erro
      setOffMode({ isActive: false });
      setIsOffModeActive(false);
      setSettings({ start_hour: 9, end_hour: 18 });
    } finally {
      setLoading(false);
    }
  };

  const updateOffMode = async (newOffMode: OffMode) => {
    try {
      setError(null);
      
      // Tentar atualizar primeiro
      const { error: updateError } = await supabase
        .from('system_settings')
        .update({ value: newOffMode })
        .eq('key', 'off_mode');
      
      if (updateError && updateError.code === 'PGRST116') {
        // Se não existe, criar novo registro
        const { error: insertError } = await supabase
          .from('system_settings')
          .insert({
            key: 'off_mode',
            value: newOffMode
          });
        
        if (insertError) {
          console.error('Erro ao criar configuração:', insertError);
          throw insertError;
        }
      } else if (updateError) {
        console.error('Erro ao atualizar configuração:', updateError);
        throw updateError;
      }
      
      setOffMode(newOffMode);
      setIsOffModeActive(newOffMode.isActive);
      
      return true;
    } catch (err) {
      console.error('Erro ao atualizar modo off:', err);
      setError('Erro ao atualizar configurações');
      return false;
    }
  };

  const toggleOffMode = async (isActive: boolean, startDate?: string, endDate?: string, reason?: string) => {
    const newOffMode: OffMode = {
      isActive,
      startDate,
      endDate,
      reason
    };
    
    return await updateOffMode(newOffMode);
  };

  useEffect(() => {
    loadSystemSettings();
  }, []);

  return {
    isOffModeActive,
    offMode,
    settings,
    loading,
    error,
    updateOffMode,
    toggleOffMode,
    refreshSettings: loadSystemSettings
  };
};