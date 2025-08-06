import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../integrations/supabase/client';
import { initializeServicesTable } from '../utils/initializeDatabase';

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  image: string;
}

interface ServicesContextType {
  services: Service[];
  loading: boolean;
  updateServices: (services: Service[]) => void;
  addService: (service: Service) => Promise<void>;
  updateService: (serviceId: string, updatedService: Partial<Service>) => Promise<void>;
  deleteService: (serviceId: string) => Promise<void>;
  loadServices: () => Promise<void>;
}

const ServicesContext = createContext<ServicesContextType | undefined>(undefined);

const initialServices: Service[] = [
  {
    id: 'extensao-cilios-classica',
    name: 'Extensão de Cílios Clássica',
    description: 'Técnica fio a fio para um olhar natural e elegante, perfeita para o dia a dia',
    price: 120,
    duration: '2h',
    image: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'extensao-cilios-volume',
    name: 'Extensão de Cílios Volume',
    description: 'Técnica de volume para cílios mais densos e dramáticos, ideal para ocasiões especiais',
    price: 150,
    duration: '2h30',
    image: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'extensao-cilios-mega-volume',
    name: 'Extensão Mega Volume',
    description: 'Máximo volume e densidade para um olhar impactante e glamouroso',
    price: 180,
    duration: '3h',
    image: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
  },

  {
    id: 'manutencao-cilios',
    name: 'Manutenção de Cílios',
    description: 'Retoque e preenchimento para manter seus cílios sempre perfeitos',
    price: 80,
    duration: '1h30',
    image: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'remocao-cilios',
    name: 'Remoção de Cílios',
    description: 'Remoção segura e cuidadosa dos fios de extensão sem danificar os cílios naturais',
    price: 40,
    duration: '30min',
    image: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
  },
  {
    id: 'design-sobrancelhas',
    name: 'Design de Sobrancelhas',
    description: 'Modelagem e design personalizado para realçar o formato natural das suas sobrancelhas',
    price: 60,
    duration: '1h',
    image: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
  }
];

export const ServicesProvider = ({ children }: { children: ReactNode }) => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  // Função para salvar serviços no localStorage
  const saveToLocalStorage = (servicesData: Service[]) => {
    try {
      localStorage.setItem('gentle-hands-services', JSON.stringify(servicesData));
    } catch (error) {
      console.error('Erro ao salvar no localStorage:', error);
    }
  };

  // Função para carregar serviços do localStorage
  const loadFromLocalStorage = (): Service[] => {
    try {
      const stored = localStorage.getItem('gentle-hands-services');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Erro ao carregar do localStorage:', error);
      return [];
    }
  };

  // Função para carregar serviços do banco de dados
  const loadServices = async () => {
    try {
      setLoading(true);
      console.log('Carregando serviços do banco de dados...');
      
      // Primeiro, verificar se a tabela existe
      const tableExists = await initializeServicesTable();
      
      if (!tableExists) {
        console.log('Tabela services não existe. Usando dados locais ou padrão.');
        const localServices = loadFromLocalStorage();
        if (localServices.length > 0) {
          console.log('Serviços carregados do localStorage:', localServices);
          setServices(localServices);
        } else {
          console.log('Usando serviços padrão...');
          setServices(initialServices);
          saveToLocalStorage(initialServices);
        }
        return;
      }
      
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: true });
      
      if (error) {
        console.error('Erro ao carregar serviços do banco, tentando localStorage:', error);
        const localServices = loadFromLocalStorage();
        if (localServices.length > 0) {
          console.log('Serviços carregados do localStorage:', localServices);
          setServices(localServices);
        } else {
          console.log('Usando serviços padrão...');
          setServices(initialServices);
          saveToLocalStorage(initialServices);
        }
        return;
      }
      
      if (data && data.length > 0) {
        console.log('Serviços carregados do banco:', data);
        // Mapear dados do banco para o formato esperado
        const mappedServices = data.map(service => ({
          id: service.id,
          name: service.name,
          description: service.description || '',
          price: service.price || 0,
          duration: `${service.duration || 60}min`,
          image: 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
        }));
        setServices(mappedServices);
        saveToLocalStorage(mappedServices);
      } else {
        console.log('Nenhum serviço no banco, tentando localStorage...');
        const localServices = loadFromLocalStorage();
        if (localServices.length > 0) {
          console.log('Serviços carregados do localStorage:', localServices);
          setServices(localServices);
        } else {
          console.log('Usando serviços padrão...');
          setServices(initialServices);
          saveToLocalStorage(initialServices);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar serviços, tentando localStorage:', error);
      const localServices = loadFromLocalStorage();
      if (localServices.length > 0) {
        console.log('Serviços carregados do localStorage:', localServices);
        setServices(localServices);
      } else {
        console.log('Usando serviços padrão...');
        setServices(initialServices);
        saveToLocalStorage(initialServices);
      }
    } finally {
      setLoading(false);
    }
  };

  // Carregar serviços na inicialização
  useEffect(() => {
    loadServices();
  }, []);

  const updateServices = (newServices: Service[]) => {
    setServices(newServices);
  };

  const addService = async (service: Service) => {
    try {
      console.log('Adicionando serviço:', service);
      
      // Preparar dados para inserção no banco
      const serviceData = {
        id: service.id,
        name: service.name,
        description: service.description,
        price: service.price,
        duration: parseInt(service.duration.replace(/\D/g, '')), // Extrair apenas números
        category: 'Estética', // Categoria padrão
        is_active: true
      };
      
      const { data, error } = await supabase
        .from('services')
        .insert([serviceData])
        .select()
        .single();
      
      if (error) {
        console.error('Erro ao adicionar serviço no banco (usando fallback local):', error);
        // Fallback: adicionar apenas localmente
        setServices(prev => {
          const newServices = [...prev, service];
          saveToLocalStorage(newServices);
          return newServices;
        });
        return;
      }
      
      console.log('Serviço adicionado com sucesso no banco:', data);
      // Recarregar serviços para manter sincronização
      await loadServices();
    } catch (error) {
      console.error('Erro ao adicionar serviço (usando fallback local):', error);
      // Fallback: adicionar apenas localmente
      setServices(prev => {
        const newServices = [...prev, service];
        saveToLocalStorage(newServices);
        return newServices;
      });
    }
  };

  const updateService = async (serviceId: string, updatedService: Partial<Service>) => {
    try {
      console.log('Atualizando serviço:', serviceId, updatedService);
      
      // Preparar dados para atualização
      const updateData: any = {};
      if (updatedService.name) updateData.name = updatedService.name;
      if (updatedService.description) updateData.description = updatedService.description;
      if (updatedService.price) updateData.price = updatedService.price;
      if (updatedService.duration) {
        updateData.duration = parseInt(updatedService.duration.replace(/\D/g, ''));
      }
      
      const { data, error } = await supabase
        .from('services')
        .update(updateData)
        .eq('id', serviceId)
        .select()
        .single();
      
      if (error) {
        console.error('Erro ao atualizar serviço no banco (usando fallback local):', error);
        // Fallback: atualizar apenas localmente
        setServices(prev => {
          const newServices = prev.map(service => 
            service.id === serviceId ? { ...service, ...updatedService } : service
          );
          saveToLocalStorage(newServices);
          return newServices;
        });
        return;
      }
      
      console.log('Serviço atualizado com sucesso no banco:', data);
      // Recarregar serviços para manter sincronização
      await loadServices();
    } catch (error) {
      console.error('Erro ao atualizar serviço (usando fallback local):', error);
      // Fallback: atualizar apenas localmente
      setServices(prev => {
        const newServices = prev.map(service => 
          service.id === serviceId ? { ...service, ...updatedService } : service
        );
        saveToLocalStorage(newServices);
        return newServices;
      });
    }
  };

  const deleteService = async (serviceId: string) => {
    try {
      console.log('Deletando serviço:', serviceId);
      
      // Soft delete: marcar como inativo ao invés de deletar permanentemente
      const { data, error } = await supabase
        .from('services')
        .update({ is_active: false })
        .eq('id', serviceId)
        .select()
        .single();
      
      if (error) {
        console.error('Erro ao deletar serviço no banco (usando fallback local):', error);
        // Fallback: remover apenas localmente
        setServices(prev => {
          const newServices = prev.filter(service => service.id !== serviceId);
          saveToLocalStorage(newServices);
          return newServices;
        });
        return;
      }
      
      console.log('Serviço deletado com sucesso no banco:', data);
      // Recarregar serviços para manter sincronização
      await loadServices();
    } catch (error) {
      console.error('Erro ao deletar serviço (usando fallback local):', error);
      // Fallback: remover apenas localmente
      setServices(prev => {
        const newServices = prev.filter(service => service.id !== serviceId);
        saveToLocalStorage(newServices);
        return newServices;
      });
    }
  };

  return (
    <ServicesContext.Provider value={{
      services,
      loading,
      updateServices,
      addService,
      updateService,
      deleteService,
      loadServices
    }}>
      {children}
    </ServicesContext.Provider>
  );
};

export const useServices = () => {
  const context = useContext(ServicesContext);
  if (context === undefined) {
    throw new Error('useServices must be used within a ServicesProvider');
  }
  return context;
};