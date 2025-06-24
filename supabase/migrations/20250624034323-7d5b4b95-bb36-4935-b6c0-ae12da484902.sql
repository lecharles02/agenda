
-- Criar tabela para armazenar agendamentos
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_name TEXT NOT NULL,
  service_price DECIMAL NOT NULL,
  service_duration TEXT NOT NULL,
  client_name TEXT NOT NULL,
  client_phone TEXT NOT NULL,
  observations TEXT,
  appointment_date DATE NOT NULL,
  appointment_time TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Criar índice para consultas rápidas por data
CREATE INDEX idx_appointments_date ON public.appointments(appointment_date);

-- Habilitar RLS (Row Level Security)
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

-- Política para permitir leitura e escrita de todos os dados (já que não temos usuários autenticados)
CREATE POLICY "Allow all operations" ON public.appointments
FOR ALL
USING (true)
WITH CHECK (true);
