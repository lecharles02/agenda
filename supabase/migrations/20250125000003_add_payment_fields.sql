-- Adicionar campos para controle de pagamentos
ALTER TABLE public.appointments 
ADD COLUMN payment_status TEXT DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'cancelled')),
ADD COLUMN payment_method TEXT CHECK (payment_method IN ('pix', 'card', 'cash', 'other')),
ADD COLUMN payment_date TIMESTAMP WITH TIME ZONE,
ADD COLUMN payment_notes TEXT;

-- Criar índice para consultas rápidas por status de pagamento
CREATE INDEX idx_appointments_payment_status ON public.appointments(payment_status);

-- Comentários para documentação
COMMENT ON COLUMN public.appointments.payment_status IS 'Status do pagamento: pending (pendente), paid (pago), cancelled (cancelado)';
COMMENT ON COLUMN public.appointments.payment_method IS 'Método de pagamento: pix, card (cartão), cash (dinheiro), other (outro)';
COMMENT ON COLUMN public.appointments.payment_date IS 'Data e hora em que o pagamento foi confirmado';
COMMENT ON COLUMN public.appointments.payment_notes IS 'Observações sobre o pagamento';