
import React, { useState } from 'react';
import WelcomePage from '../components/WelcomePage';
import ServicesPage from '../components/ServicesPage';
import CalendarPage from '../components/CalendarPage';
import FormPage from '../components/FormPage';
import AdminLogin from '../components/AdminLogin';
import AdminPanel from '../components/AdminPanel';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  image: string;
}

const Index = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [showAdmin, setShowAdmin] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  const handleNext = () => {
    setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
  };

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    setCurrentStep(3);
  };

  const handleCalendarConfirm = (service: Service, date: string, time: string) => {
    setSelectedService(service);
    setSelectedDate(date);
    setSelectedTime(time);
    setCurrentStep(4);
  };

  const handleAdminClick = () => {
    setShowAdmin(true);
  };

  const handleAdminLogin = () => {
    setIsAdminLoggedIn(true);
    setShowAdmin(true);
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setShowAdmin(false);
  };

  const handleBackFromAdmin = () => {
    setShowAdmin(false);
    setIsAdminLoggedIn(false);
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
      {currentStep === 1 && (
        <WelcomePage onNext={handleNext} onAdminClick={handleAdminClick} />
      )}
      
      {currentStep === 2 && (
        <ServicesPage onNext={handleServiceSelect} onBack={handleBack} />
      )}
      
      {currentStep === 3 && selectedService && (
        <CalendarPage 
          service={selectedService}
          onNext={handleCalendarConfirm}
          onBack={handleBack}
        />
      )}
      
      {currentStep === 4 && selectedService && (
        <FormPage
          service={selectedService}
          date={selectedDate}
          time={selectedTime}
          onBack={handleBack}
        />
      )}
    </div>
  );
};

export default Index;
