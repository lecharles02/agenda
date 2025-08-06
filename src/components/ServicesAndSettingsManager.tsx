import React, { useState } from 'react';
import { DollarSign, Clock, Edit, Trash2, Plus, Settings, Instagram, MapPin, Phone, Camera, Save } from 'lucide-react';
import { useServices } from '@/contexts/ServicesContext';
import { useContact } from '@/contexts/ContactContext';
import { useSystemSettings } from '@/hooks/useSystemSettings';
import { supabase } from '@/integrations/supabase/client';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: string;
  image: string;
}

interface ServiceModalProps {
  service?: Service;
  onClose: () => void;
  onSave: (data: any) => void;
}

const ServicesAndSettingsManager = () => {
  const [activeSection, setActiveSection] = useState<'services' | 'contact' | 'photo' | 'schedule'>('contact');
  
  return (
    <div className="space-y-6">
      <div className="bg-card rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold mb-6 text-card-foreground">Configurações</h2>
        
        {/* Section Tabs */}
        <div className="flex gap-2 border-b border-border mb-6">
          <button
            onClick={() => setActiveSection('contact')}
            className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${
              activeSection === 'contact'
                ? 'bg-primary text-primary-foreground border-b-2 border-primary'
                : 'text-muted-foreground hover:text-card-foreground hover:bg-muted/50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Settings size={16} />
              Contato & Localização
            </div>
          </button>
          <button
            onClick={() => setActiveSection('schedule')}
            className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${
              activeSection === 'schedule'
                ? 'bg-primary text-primary-foreground border-b-2 border-primary'
                : 'text-muted-foreground hover:text-card-foreground hover:bg-muted/50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Clock size={16} />
              Horários
            </div>
          </button>
          <button
            onClick={() => setActiveSection('services')}
            className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${
              activeSection === 'services'
                ? 'bg-primary text-primary-foreground border-b-2 border-primary'
                : 'text-muted-foreground hover:text-card-foreground hover:bg-muted/50'
            }`}
          >
            <div className="flex items-center gap-2">
              <DollarSign size={16} />
              Serviços
            </div>
          </button>
          <button
            onClick={() => setActiveSection('photo')}
            className={`px-4 py-2 font-medium rounded-t-lg transition-colors ${
              activeSection === 'photo'
                ? 'bg-primary text-primary-foreground border-b-2 border-primary'
                : 'text-muted-foreground hover:text-card-foreground hover:bg-muted/50'
            }`}
          >
            <div className="flex items-center gap-2">
              <Camera size={16} />
              Foto
            </div>
          </button>
        </div>

        {/* Content */}
        {activeSection === 'contact' && <ContactManager />}
        {activeSection === 'schedule' && <ScheduleManager />}
        {activeSection === 'services' && <ServicesManager />}
        {activeSection === 'photo' && <PhotoManager />}
      </div>
    </div>
  );
};

// Componente para gerenciar serviços
const ServicesManager = () => {
  const { services, loading, addService, updateService, deleteService } = useServices();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);

  const handleDeleteService = async (serviceId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este serviço?')) {
      try {
        await deleteService(serviceId);
        alert('Serviço excluído com sucesso!');
      } catch (error) {
        console.error('Erro ao excluir serviço:', error);
        alert('Erro ao excluir serviço. Tente novamente.');
      }
    }
  };

  const handleSaveService = async (serviceData: any) => {
    try {
      if (editingService) {
        await updateService(editingService.id, serviceData);
        alert('Serviço atualizado com sucesso!');
      } else {
        await addService(serviceData);
        alert('Serviço adicionado com sucesso!');
      }
      setShowAddModal(false);
      setEditingService(null);
    } catch (error) {
      console.error('Erro ao salvar serviço:', error);
      alert('Erro ao salvar serviço. Tente novamente.');
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-muted-foreground">Carregando serviços...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-card-foreground">Gerenciar Serviços</h3>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus size={16} />
          Adicionar Serviço
        </button>
      </div>

      <div className="space-y-4">
        {services.map((service) => (
          <div key={service.id} className="border border-border rounded-lg p-4 hover:shadow-md transition-shadow bg-card">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h3 className="font-semibold text-card-foreground mb-2">{service.name}</h3>
                <p className="text-muted-foreground text-sm mb-3">{service.description}</p>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <DollarSign size={14} className="text-green-600" />
                    <span className="font-medium">R$ {service.price}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={14} className="text-blue-600" />
                    <span>{service.duration}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 ml-4">
                <button
                  onClick={() => {
                    setEditingService(service);
                    setShowAddModal(true);
                  }}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                  title="Editar serviço"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={() => handleDeleteService(service.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Excluir serviço"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal para adicionar/editar serviço */}
      {showAddModal && (
        <ServiceModal
          service={editingService}
          onClose={() => {
            setShowAddModal(false);
            setEditingService(null);
          }}
          onSave={handleSaveService}
        />
      )}
    </div>
  );
};

// Modal para adicionar/editar serviço
const ServiceModal = ({ service, onClose, onSave }: ServiceModalProps) => {
  const [formData, setFormData] = useState({
    name: service?.name || '',
    description: service?.description || '',
    price: service?.price || '',
    duration: service?.duration || '',
    image: service?.image || 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-card rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-card-foreground">
              {service ? 'Editar Serviço' : 'Adicionar Serviço'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-muted/50 rounded-lg transition-colors"
            >
              <span className="text-muted-foreground text-xl">×</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-card-foreground font-medium mb-2">Nome do Serviço</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
                required
              />
            </div>

            <div>
              <label className="block text-card-foreground font-medium mb-2">Descrição</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
                rows={3}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-card-foreground font-medium mb-2">Preço (R$)</label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value === '' ? '' : parseFloat(e.target.value) }))}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
                  min="0"
                  step="0.01"
                  required
                />
              </div>

              <div>
                <label className="block text-card-foreground font-medium mb-2">Duração</label>
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                  className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground"
                  placeholder="Ex: 1h 30min"
                  required
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2 border border-border text-muted-foreground rounded-lg hover:bg-muted/50 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
              >
                {service ? 'Salvar Alterações' : 'Adicionar Serviço'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Componente para gerenciar configurações de contato
const PhotoManager = () => {
  const [currentPhoto, setCurrentPhoto] = useState('/imagens/foto1.webp');
  const [uploading, setUploading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validar tipo de arquivo
      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione apenas arquivos de imagem.');
        return;
      }

      // Validar tamanho (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('A imagem deve ter no máximo 5MB.');
        return;
      }

      // Criar preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setPreviewUrl(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpload = async () => {
    if (!previewUrl) return;

    setUploading(true);
    try {
      // Simular upload - em uma implementação real, você faria upload para o servidor
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Atualizar a foto atual
      setCurrentPhoto(previewUrl);
      setPreviewUrl(null);
      
      alert('Foto atualizada com sucesso!');
    } catch (error) {
      console.error('Erro ao fazer upload:', error);
      alert('Erro ao fazer upload da foto. Tente novamente.');
    } finally {
      setUploading(false);
    }
  };

  const cancelPreview = () => {
    setPreviewUrl(null);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-card-foreground mb-2">Foto Principal da Página Inicial</h3>
        <p className="text-muted-foreground text-sm mb-6">
          Esta é a foto que aparece na página inicial do seu site. Recomendamos uma imagem de alta qualidade.
        </p>
      </div>

      {/* Foto Atual */}
      <div className="bg-muted/20 rounded-lg p-6">
        <h4 className="font-medium text-card-foreground mb-4">Foto Atual</h4>
        <div className="flex justify-center">
          <img
            src={currentPhoto}
            alt="Foto atual da página inicial"
            className="w-48 h-60 object-cover rounded-lg shadow-md"
          />
        </div>
      </div>

      {/* Upload de Nova Foto */}
      <div className="bg-card border border-border rounded-lg p-6">
        <h4 className="font-medium text-card-foreground mb-4">Alterar Foto</h4>
        
        <div className="space-y-4">
          <div>
            <label className="block text-card-foreground font-medium mb-2">
              Selecionar Nova Foto
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background text-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Formatos aceitos: JPG, PNG, WEBP. Tamanho máximo: 5MB.
            </p>
          </div>

          {/* Preview da Nova Foto */}
          {previewUrl && (
            <div className="bg-muted/20 rounded-lg p-4">
              <h5 className="font-medium text-card-foreground mb-3">Preview da Nova Foto</h5>
              <div className="flex justify-center mb-4">
                <img
                  src={previewUrl}
                  alt="Preview da nova foto"
                  className="w-48 h-60 object-cover rounded-lg shadow-md"
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? 'Salvando...' : 'Salvar Nova Foto'}
                </button>
                <button
                  onClick={cancelPreview}
                  disabled={uploading}
                  className="px-4 py-2 border border-border text-muted-foreground rounded-lg hover:bg-muted/50 transition-colors disabled:opacity-50"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Dicas */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700/50 rounded-lg p-4">
        <h5 className="font-medium text-blue-800 dark:text-blue-200 mb-2">💡 Dicas para uma boa foto:</h5>
        <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
          <li>• Use uma imagem de alta resolução (mínimo 800x1000 pixels)</li>
          <li>• Prefira fotos com boa iluminação e fundo neutro</li>
          <li>• A foto deve estar no formato vertical (retrato)</li>
          <li>• Evite imagens muito escuras ou com muito contraste</li>
        </ul>
      </div>
    </div>
  );
};

const ScheduleManager = () => {
  const { settings, refreshSettings } = useSystemSettings();
  const [startHour, setStartHour] = useState(settings?.start_hour || 9);
  const [endHour, setEndHour] = useState(settings?.end_hour || 18);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSave = async () => {
    try {
      setLoading(true);
      setMessage('');

      // Validação
      if (startHour >= endHour) {
        setMessage('Horário de início deve ser menor que o horário de fim');
        return;
      }

      if (startHour < 6 || startHour > 22) {
        setMessage('Horário de início deve estar entre 6h e 22h');
        return;
      }

      if (endHour < 8 || endHour > 23) {
        setMessage('Horário de fim deve estar entre 8h e 23h');
        return;
      }

      // Atualizar configurações no banco
      const { error: startError } = await supabase
        .from('system_settings')
        .upsert({ key: 'start_hour', value: startHour.toString() });

      if (startError) throw startError;

      const { error: endError } = await supabase
        .from('system_settings')
        .upsert({ key: 'end_hour', value: endHour.toString() });

      if (endError) throw endError;

      // Atualizar configurações locais
      await refreshSettings();
      setMessage('Configurações de horário salvas com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      setMessage('Erro ao salvar configurações');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-muted/30 p-4 rounded-lg">
        <h3 className="text-lg font-semibold mb-4 text-card-foreground flex items-center gap-2">
          <Clock size={20} className="text-blue-600" />
          Configurações de Horário de Funcionamento
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-card-foreground mb-2">
              Horário de Início
            </label>
            <select
              value={startHour}
              onChange={(e) => setStartHour(parseInt(e.target.value))}
              className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-background text-foreground"
            >
              {Array.from({ length: 17 }, (_, i) => i + 6).map(hour => (
                <option key={hour} value={hour}>
                  {hour.toString().padStart(2, '0')}:00
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-card-foreground mb-2">
              Horário de Fim
            </label>
            <select
              value={endHour}
              onChange={(e) => setEndHour(parseInt(e.target.value))}
              className="w-full p-3 border border-border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-background text-foreground"
            >
              {Array.from({ length: 16 }, (_, i) => i + 8).map(hour => (
                <option key={hour} value={hour}>
                  {hour.toString().padStart(2, '0')}:00
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg mb-4">
          <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">📋 Informações Importantes:</h4>
          <ul className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
            <li>• Os horários serão aplicados tanto no painel administrativo quanto na página do cliente</li>
            <li>• Horários são gerados de hora em hora (ex: 9:00, 10:00, 11:00...)</li>
            <li>• Esta configuração garante sincronização entre todos os sistemas</li>
            <li>• Horário atual: {startHour}:00 às {endHour}:00</li>
          </ul>
        </div>
        
        {message && (
          <div className={`p-3 rounded-lg mb-4 ${
            message.includes('sucesso') 
              ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200' 
              : 'bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200'
          }`}>
            {message}
          </div>
        )}
        
        <button
          onClick={handleSave}
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg transition-colors"
        >
          <Save size={16} />
          {loading ? 'Salvando...' : 'Salvar Configurações'}
        </button>
      </div>
    </div>
  );
};

const ContactManager = () => {
  const { contactInfo, updateContactInfo, loading, error } = useContact();
  const [formData, setFormData] = useState({
    instagramUrl: '',
    whatsappNumber: '',
    address: '',
    city: '',
    googleMapsUrl: ''
  });
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    setFormData(contactInfo);
  }, [contactInfo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      console.log('Tentando salvar configurações:', formData);
      await updateContactInfo(formData);
      alert('Configurações salvas com sucesso!');
    } catch (error: any) {
      console.error('Erro no handleSubmit:', error);
      alert(`Erro ao salvar configurações: ${error.message || 'Erro desconhecido'}`);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="text-muted-foreground">Carregando configurações...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-semibold text-card-foreground">Informações de Contato</h3>
      
      {error && (
        <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-2">
            <div className="flex items-center gap-2">
              <Instagram size={16} className="text-pink-500" />
              Link do Instagram
            </div>
          </label>
          <input
            type="url"
            value={formData.instagramUrl}
            onChange={(e) => handleChange('instagramUrl', e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-background text-foreground"
            placeholder="https://instagram.com/seu_perfil"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-2">
            <div className="flex items-center gap-2">
              <Phone size={16} className="text-green-500" />
              Número do WhatsApp (apenas números)
            </div>
          </label>
          <input
            type="text"
            value={formData.whatsappNumber}
            onChange={(e) => handleChange('whatsappNumber', e.target.value.replace(/\D/g, ''))}
            className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-background text-foreground"
            placeholder="5521999999999"
            required
          />
          <p className="text-xs text-muted-foreground mt-1">
            Exemplo: 5521999999999 (código do país + DDD + número)
          </p>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-2">
            <div className="flex items-center gap-2">
              <MapPin size={16} className="text-blue-500" />
              Endereço
            </div>
          </label>
          <input
            type="text"
            value={formData.address}
            onChange={(e) => handleChange('address', e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-background text-foreground"
            placeholder="Rua da Beleza, 456 - Sala Premium"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-2">
            Cidade
          </label>
          <input
            type="text"
            value={formData.city}
            onChange={(e) => handleChange('city', e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-background text-foreground"
            placeholder="Ipanema, Rio de Janeiro - RJ"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-card-foreground mb-2">
            Link do Google Maps
          </label>
          <input
            type="url"
            value={formData.googleMapsUrl}
            onChange={(e) => handleChange('googleMapsUrl', e.target.value)}
            className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent bg-background text-foreground"
            placeholder="https://maps.google.com/..."
            required
          />
        </div>
        
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="flex-1 px-4 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors disabled:opacity-50"
          >
            {saving ? 'Salvando...' : 'Salvar Configurações'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ServicesAndSettingsManager;