import { supabase } from '@/integrations/supabase/client';

export const initializeSystemSettingsTable = async () => {
  try {
    // Verificar se a tabela system_settings já existe tentando fazer uma consulta
    const { data: existingSettings, error: selectError } = await supabase
      .from('system_settings')
      .select('id')
      .limit(1);

    // Se não houver erro, a tabela já existe
    if (!selectError) {
      console.log('Tabela system_settings já existe');
      return true;
    }

    // Se o erro for que a tabela não existe, informar que precisa ser criada manualmente
    if (selectError.code === '42P01' || (selectError.message && selectError.message.includes('does not exist'))) {
      console.log('Tabela system_settings não existe.');
      console.log('Esta tabela precisa ser criada através das migrações do Supabase.');
      console.log('Por enquanto, vamos usar valores padrão.');
      return false; // Retorna false para indicar que a tabela não existe
    }
    
    console.error('Erro inesperado ao verificar tabela system_settings:', selectError);
    return false;
  } catch (error) {
    console.error('Erro ao inicializar tabela system_settings:', error);
    return false;
  }
};

export const initializeServicesTable = async () => {
  try {
    // Verificar se a tabela services já existe
    const { data: existingServices, error: selectError } = await supabase
      .from('services')
      .select('id')
      .limit(1);

    // Se não houver erro, a tabela já existe
    if (!selectError) {
      console.log('Tabela services já existe');
      return true;
    }

    // Se o erro for que a tabela não existe, significa que as migrações não foram executadas
    if (selectError.code === 'PGRST116' || selectError.message.includes('does not exist')) {
      console.log('Tabela services não encontrada. Verifique se as migrações do Supabase foram executadas.');
      return false;
    }
    
    console.error('Erro inesperado ao verificar tabela services:', selectError);
    return false;
  } catch (error) {
    console.error('Erro ao inicializar tabela services:', error);
    return false;
  }
};

// Função para criar serviços padrão
export const createDefaultServices = async () => {
  const defaultServices = [
    {
      id: 'manicure-1',
      name: 'Manicure Simples',
      description: 'Cuidado básico das unhas das mãos com esmaltação',
      price: 25.00,
      duration: '45 minutos',
      image: '/placeholder.svg'
    },
    {
      id: 'pedicure-1',
      name: 'Pedicure Completo',
      description: 'Cuidado completo dos pés com hidratação e esmaltação',
      price: 35.00,
      duration: '60 minutos',
      image: '/placeholder.svg'
    },
    {
      id: 'manicure-pedicure-1',
      name: 'Manicure + Pedicure',
      description: 'Pacote completo de cuidados para mãos e pés',
      price: 55.00,
      duration: '90 minutos',
      image: '/placeholder.svg'
    }
  ];

  try {
    const { error } = await supabase
      .from('services')
      .insert(defaultServices);

    if (error) {
      console.error('Erro ao criar serviços padrão:', error);
      return false;
    }

    console.log('Serviços padrão criados com sucesso!');
    return true;
  } catch (error) {
    console.error('Erro ao criar serviços padrão:', error);
    return false;
  }
};