import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { initializeSystemSettingsTable } from '@/utils/initializeDatabase';

interface ContactInfo {
  instagramUrl: string;
  whatsappNumber: string;
  address: string;
  city: string;
  googleMapsUrl: string;
}

interface ContactContextType {
  contactInfo: ContactInfo;
  updateContactInfo: (newInfo: Partial<ContactInfo>) => Promise<void>;
  loading: boolean;
  error: string | null;
}

const defaultContactInfo: ContactInfo = {
  instagramUrl: 'https://instagram.com/studiolash',
  whatsappNumber: '5521975278306',
  address: 'Rua da Beleza, 456 - Sala Premium',
  city: 'Ipanema, Rio de Janeiro - RJ',
  googleMapsUrl: 'https://maps.google.com'
};

const ContactContext = createContext<ContactContextType | undefined>(undefined);

export const ContactProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [contactInfo, setContactInfo] = useState<ContactInfo>(defaultContactInfo);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadContactInfo = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Primeiro, verificar se a tabela existe
      const tableExists = await initializeSystemSettingsTable();
      
      if (!tableExists) {
        // Se a tabela não existe, usar valores padrão e não mostrar erro
        console.log('Usando configurações padrão (tabela system_settings não existe)');
        setContactInfo(defaultContactInfo);
        return;
      }
      
      const { data, error: fetchError } = await supabase
        .from('system_settings')
        .select('value')
        .eq('key', 'contact_info')
        .single();
      
      if (fetchError && fetchError.code !== 'PGRST116') {
        throw fetchError;
      }
      
      if (data?.value) {
        setContactInfo({ ...defaultContactInfo, ...data.value });
      }
    } catch (err) {
      console.error('Erro ao carregar informações de contato:', err);
      setError('Erro ao carregar configurações');
    } finally {
      setLoading(false);
    }
  };

  const updateContactInfo = async (newInfo: Partial<ContactInfo>) => {
    try {
      console.log('Iniciando atualização de contato:', newInfo);
      setError(null);
      const updatedInfo = { ...contactInfo, ...newInfo };
      console.log('Dados a serem salvos:', updatedInfo);
      
      // Verificar se a tabela existe
      const tableExists = await initializeSystemSettingsTable();
      
      if (!tableExists) {
        // Se a tabela não existe, apenas atualizar o estado local
        console.log('Tabela system_settings não existe. Salvando apenas localmente.');
        setContactInfo(updatedInfo);
        setError('Configurações salvas localmente. Para persistir no banco, configure o Supabase.');
        return;
      }
      
      // Primeiro, verificar se o registro existe
      const { data: existingData, error: selectError } = await supabase
        .from('system_settings')
        .select('*')
        .eq('key', 'contact_info')
        .single();
      
      console.log('Dados existentes:', existingData);
      console.log('Erro na consulta:', selectError);
      
      if (selectError && selectError.code !== 'PGRST116') {
        console.error('Erro ao verificar dados existentes:', selectError);
        throw selectError;
      }
      
      if (existingData) {
        // Atualizar registro existente
        console.log('Atualizando registro existente...');
        const { error: updateError } = await supabase
          .from('system_settings')
          .update({ value: updatedInfo })
          .eq('key', 'contact_info');
        
        if (updateError) {
          console.error('Erro ao atualizar:', updateError);
          throw updateError;
        }
        console.log('Registro atualizado com sucesso!');
      } else {
        // Criar novo registro
        console.log('Criando novo registro...');
        const { error: insertError } = await supabase
          .from('system_settings')
          .insert({
            key: 'contact_info',
            value: updatedInfo
          });
        
        if (insertError) {
          console.error('Erro ao inserir:', insertError);
          throw insertError;
        }
        console.log('Novo registro criado com sucesso!');
      }
      
      setContactInfo(updatedInfo);
      console.log('Estado atualizado com sucesso!');
    } catch (err) {
      console.error('Erro completo ao atualizar informações de contato:', err);
      setError(`Erro ao salvar configurações: ${err.message || 'Erro desconhecido'}`);
      throw err;
    }
  };

  useEffect(() => {
    loadContactInfo();
  }, []);

  return (
    <ContactContext.Provider value={{
      contactInfo,
      updateContactInfo,
      loading,
      error
    }}>
      {children}
    </ContactContext.Provider>
  );
};

export const useContact = () => {
  const context = useContext(ContactContext);
  if (context === undefined) {
    throw new Error('useContact must be used within a ContactProvider');
  }
  return context;
};