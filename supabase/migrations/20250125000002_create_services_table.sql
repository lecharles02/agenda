-- Criar tabela para armazenar serviços
CREATE TABLE public.services (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL NOT NULL,
  duration TEXT NOT NULL,
  image TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Criar índice para consultas rápidas por nome
CREATE INDEX idx_services_name ON public.services(name);

-- Habilitar RLS (Row Level Security)
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

-- Política para permitir leitura e escrita de todos os dados
CREATE POLICY "Allow all operations" ON public.services
FOR ALL
USING (true)
WITH CHECK (true);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON public.services
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Inserir serviços padrão
INSERT INTO public.services (id, name, description, price, duration, image) VALUES
('extensao-cilios-classica', 'Extensão de Cílios Clássica', 'Técnica fio a fio para um olhar natural e elegante, perfeita para o dia a dia', 120, '2h', 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('extensao-cilios-volume', 'Extensão de Cílios Volume', 'Técnica de volume para cílios mais densos e dramáticos, ideal para ocasiões especiais', 150, '2h30', 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('extensao-cilios-mega-volume', 'Extensão Mega Volume', 'Máximo volume e densidade para um olhar impactante e glamouroso', 180, '3h', 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('design-sobrancelhas', 'Design de Sobrancelhas', 'Modelagem completa com pinça, cera e finalização para realçar seu olhar', 60, '45min', 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('manutencao-cilios', 'Manutenção de Cílios', 'Retoque e preenchimento para manter seus cílios sempre perfeitos', 80, '1h30', 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'),
('remocao-cilios', 'Remoção de Cílios', 'Remoção segura e cuidadosa dos fios de extensão sem danificar os cílios naturais', 40, '30min', 'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80');