
import React, { useState } from 'react';
import WelcomePage from '../components/WelcomePage';
import ServicesPage from '../components/ServicesPage';
import CalendarPage from '../components/CalendarPage';
import FormPage from '../components/FormPage';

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

  return (
    <div className="min-h-screen">
      {currentStep === 1 && (
        <WelcomePage onNext={handleNext} />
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
