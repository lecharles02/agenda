
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import WelcomePage from '../components/WelcomePage';
import ServicesPage from '../components/ServicesPage';
import CalendarPage from '../components/CalendarPage';
import FormPage from '../components/FormPage';
import AdminLogin from '../components/AdminLogin';
import AdminPanel from '../components/AdminPanel';

import { supabase } from "@/integrations/supabase/client";

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  image: string;
}

const Index = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [selectedService, setSelectedService] = useState<Service | null>(null); // Mantido para compatibilidade
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [showAdmin, setShowAdmin] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [offModeStatus, setOffModeStatus] = useState<{
    isActive: boolean;
    startDate?: string;
    endDate?: string;
    reason?: string;
  }>({ isActive: false });
  const [loadingOffMode, setLoadingOffMode] = useState(true);

  // Definição dos steps do wizard
  const wizardSteps = [
    {
      id: 1,
      title: 'Serviço',
      description: 'Escolha seu serviço'
    },
    {
      id: 2,
      title: 'Data & Hora',
      description: 'Selecione quando'
    },
    {
      id: 3,
      title: 'Seus Dados',
      description: 'Finalize o agendamento'
    }
  ];

  // Gerenciar navegação baseada na URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const step = params.get('step');
    const admin = params.get('admin');
    const adminLoggedIn = params.get('adminLoggedIn');
    
    if (admin === 'true') {
      setShowAdmin(true);
      if (adminLoggedIn === 'true') {
        setIsAdminLoggedIn(true);
      } else {
        setIsAdminLoggedIn(false);
      }
    } else {
      setShowAdmin(false);
      setIsAdminLoggedIn(false);
      
      if (step) {
        setCurrentStep(parseInt(step) || 1);
      } else {
        setCurrentStep(0);
      }
    }
  }, [location.search]);

  // Escutar mudanças no histórico do navegador
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      console.log('PopState event triggered:', event.state);
      const params = new URLSearchParams(window.location.search);
      const admin = params.get('admin');
      const adminLoggedIn = params.get('adminLoggedIn');
      const step = params.get('step');
      
      console.log('URL params:', { admin, adminLoggedIn, step });
      
      if (admin === 'true') {
        setShowAdmin(true);
        if (adminLoggedIn === 'true') {
          setIsAdminLoggedIn(true);
        } else {
          setIsAdminLoggedIn(false);
        }
      } else {
        setShowAdmin(false);
        setIsAdminLoggedIn(false);
        
        if (step) {
          const newStep = parseInt(step) || 1;
          console.log('Setting step from URL:', newStep);
          setCurrentStep(newStep);
        } else {
          console.log('No step in URL, setting to 0 (welcome)');
          setCurrentStep(0);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNext = () => {
    // Verificar se o modo off está ativo antes de prosseguir
    if (offModeStatus.isActive && (currentStep === 0 || currentStep === 1)) {
      alert(`Agendamentos temporariamente suspensos. ${offModeStatus.reason || 'Tente novamente mais tarde.'}`);
      return;
    }
    
    const nextStep = currentStep + 1;
    setCurrentStep(nextStep);
    navigate(`/?step=${nextStep}`, { replace: false });
  };

  const handleBack = () => {
    console.log('handleBack called, current step:', currentStep);
    const prevStep = currentStep - 1;
    
    if (prevStep <= 0) {
      console.log('Going back to welcome page');
      // Limpar dados quando voltar para o início
      setSelectedServices([]);
      setSelectedService(null);
      setSelectedDate('');
      setSelectedTime('');
      setCurrentStep(0);
      navigate('/', { replace: false });
    } else {
      console.log('Going back to step:', prevStep);
      // Limpar dados específicos baseado no step
      if (prevStep === 1) {
        // Voltando para seleção de serviços - limpar dados de agendamento
        setSelectedDate('');
        setSelectedTime('');
      } else if (prevStep === 2) {
        // Voltando para calendário - manter serviços mas limpar dados de finalização
        // Não limpar selectedDate e selectedTime aqui
      }
      
      setCurrentStep(prevStep);
      navigate(`/?step=${prevStep}`, { replace: false });
    }
  };

  // Carregar status do modo off
  useEffect(() => {
    const loadOffModeStatus = async () => {
      try {
        const { data, error } = await supabase
          .from('system_settings')
          .select('*')
          .eq('key', 'off_mode')
          .single();
        
        if (!error && data) {
          const status = JSON.parse(data.value);
          setOffModeStatus(status);
          
          // Verificar se o modo off expirou
          if (status.isActive && status.endDate) {
            const endDate = new Date(status.endDate);
            const now = new Date();
            if (now > endDate) {
              // Desativar automaticamente se passou da data fim
              const updatedStatus = { ...status, isActive: false };
              await supabase
                .from('system_settings')
                .update({ value: JSON.stringify(updatedStatus) })
                .eq('key', 'off_mode');
              setOffModeStatus(updatedStatus);
            }
          }
        } else {
          // Se não conseguir carregar, assume que o modo off está desativado
          setOffModeStatus({ isActive: false });
        }
      } catch (error) {
        console.log('Erro ao carregar status do modo off (usando modo padrão):', error);
        // Em caso de erro, assume que o modo off está desativado para permitir uso da aplicação
        setOffModeStatus({ isActive: false });
      } finally {
        setLoadingOffMode(false);
      }
    };

    loadOffModeStatus();
  }, []);

  // Navegação simples sem manipulação de histórico
  useEffect(() => {
    console.log('Step atual mudou para:', currentStep);
  }, [currentStep]);

  // Prevenir fechamento acidental durante o agendamento
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (currentStep > 0 && currentStep < 3 && !showAdmin) {
        e.preventDefault();
        e.returnValue = 'Você tem um agendamento em andamento. Tem certeza que deseja sair?';
        return 'Você tem um agendamento em andamento. Tem certeza que deseja sair?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [currentStep, showAdmin]);

  const handleServiceSelect = (services: Service[]) => {
    // Verificar se o modo off está ativo
    if (offModeStatus.isActive) {
      alert(`Agendamentos temporariamente suspensos. ${offModeStatus.reason || 'Tente novamente mais tarde.'}`);
      return;
    }
    
    console.log('Selecionando serviços:', services);
    setSelectedServices(services);
    setSelectedService(services[0]); // Mantém compatibilidade com páginas que esperam um único serviço
    setCurrentStep(2);
    navigate(`/?step=2`, { replace: false });
  };

  const handleCalendarConfirm = (service: Service, date: string, time: string) => {
    // Verificar se o modo off está ativo
    if (offModeStatus.isActive) {
      alert(`Agendamentos temporariamente suspensos. ${offModeStatus.reason || 'Tente novamente mais tarde.'}`);
      return;
    }
    
    console.log('Confirmando agendamento:', { service, date, time });
    setSelectedService(service);
    setSelectedDate(date);
    setSelectedTime(time);
    setCurrentStep(3);
    navigate(`/?step=3`, { replace: false });
  };

  const handleAdminClick = () => {
    setShowAdmin(true);
    navigate('/?admin=true', { replace: false });
  };

  const handleAdminLogin = () => {
    setIsAdminLoggedIn(true);
    setShowAdmin(true);
    navigate('/?admin=true&adminLoggedIn=true', { replace: false });
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setShowAdmin(false);
    navigate('/', { replace: false });
  };

  const handleBackFromAdmin = () => {
    setShowAdmin(false);
    setIsAdminLoggedIn(false);
    navigate('/', { replace: false });
  };

  // Renderizar área administrativa
  if (showAdmin) {
    if (isAdminLoggedIn) {
      return <AdminPanel onLogout={handleAdminLogout} />;
    } else {
      return <AdminLogin onLogin={handleAdminLogin} onBack={handleBackFromAdmin} />;
    }
  }

  // Renderizar fluxo normal do cliente
  return (
    <div className="min-h-screen">
      {currentStep === 0 && (
        <WelcomePage 
          onNext={handleNext} 
          onAdminClick={handleAdminClick}
          offModeStatus={offModeStatus}
          loadingOffMode={loadingOffMode}
        />
      )}
      
      {currentStep === 1 && (
        <div className="min-h-screen bg-gradient-to-br from-rose-100 via-pink-100 to-rose-50 dark:from-rose-950 dark:via-pink-950 dark:to-rose-900">
          <ServicesPage onNext={handleServiceSelect} onBack={handleBack} />
        </div>
      )}
      
      {currentStep >= 2 && currentStep <= 3 && (
        <div className="min-h-screen bg-gradient-to-br from-rose-100 via-pink-100 to-rose-50 dark:from-rose-950 dark:via-pink-950 dark:to-rose-900">
          {currentStep === 2 && (
            <CalendarPage 
              service={selectedService}
              services={selectedServices}
              onNext={handleCalendarConfirm}
              onBack={handleBack}
            />
          )}
          
          {currentStep === 3 && selectedService && (
            <FormPage
              service={selectedServices[0]}
              services={selectedServices.length > 1 ? selectedServices : undefined}
              date={selectedDate}
              time={selectedTime}
              onBack={handleBack}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default Index;
