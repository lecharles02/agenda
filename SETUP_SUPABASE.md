# Configuração da Persistência Permanente no Supabase

Este guia explica como configurar a persistência permanente dos serviços no banco de dados Supabase.

## Pré-requisitos

1. Conta no Supabase (https://supabase.com)
2. Projeto criado no Supabase
3. Variáveis de ambiente configuradas no arquivo `.env`

## Passo 1: Configurar Variáveis de Ambiente

Certifique-se de que seu arquivo `.env` contém:

```env
VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_publica_do_supabase
```

## Passo 2: Criar a Tabela de Serviços

1. Acesse o dashboard do Supabase: https://supabase.com/dashboard
2. Selecione seu projeto
3. Vá para **SQL Editor** no menu lateral
4. Copie e cole o conteúdo do arquivo `create_services_table.sql`
5. Clique em **Run** para executar o script

### O que o script faz:

- ✅ Cria a tabela `services` com todos os campos necessários
- ✅ Insere serviços padrão (cortes, barba, sobrancelha, etc.)
- ✅ Configura índices para melhor performance
- ✅ Habilita Row Level Security (RLS)
- ✅ Cria políticas de acesso (leitura pública, escrita para autenticados)
- ✅ Configura trigger para atualização automática do campo `updated_at`

## Passo 3: Verificar a Criação da Tabela

1. Vá para **Table Editor** no dashboard do Supabase
2. Verifique se a tabela `services` foi criada
3. Confirme se os dados padrão foram inseridos

## Passo 4: Atualizar os Tipos TypeScript (Opcional)

Para ter tipagem completa, execute:

```bash
npx supabase gen types typescript --project-id SEU_PROJECT_ID > src/integrations/supabase/types.ts
```

## Estrutura da Tabela Services

| Campo | Tipo | Descrição |
|-------|------|----------|
| `id` | uuid | Identificador único (chave primária) |
| `name` | text | Nome do serviço |
| `description` | text | Descrição do serviço |
| `duration` | integer | Duração em minutos |
| `price` | numeric(10,2) | Preço do serviço |
| `category` | text | Categoria do serviço |
| `is_active` | boolean | Se o serviço está ativo |
| `created_at` | timestamptz | Data de criação |
| `updated_at` | timestamptz | Data da última atualização |

## Funcionalidades Implementadas

### ✅ CRUD Completo
- **Create**: Adicionar novos serviços
- **Read**: Listar serviços ativos
- **Update**: Editar serviços existentes
- **Delete**: Soft delete (marca como inativo)

### ✅ Recursos Avançados
- **Soft Delete**: Serviços são marcados como inativos em vez de deletados
- **Filtros**: Apenas serviços ativos são exibidos
- **Sincronização**: Recarregamento automático após operações
- **Validação**: Dados são validados antes da inserção
- **Performance**: Índices otimizados para consultas rápidas

## Políticas de Segurança (RLS)

### Leitura Pública
```sql
CREATE POLICY "Allow public read access" ON services
  FOR SELECT USING (true);
```

### Escrita para Autenticados
```sql
CREATE POLICY "Allow authenticated users to manage services" ON services
  FOR ALL USING (auth.role() = 'authenticated');
```

## Troubleshooting

### Erro: "relation 'services' does not exist"
- Verifique se o script SQL foi executado corretamente
- Confirme se você está no projeto correto no Supabase

### Erro: "permission denied for table services"
- Verifique se as políticas RLS foram criadas
- Confirme se o usuário está autenticado (se necessário)

### Dados não aparecem na aplicação
- Verifique as variáveis de ambiente
- Confirme se a tabela tem dados (Table Editor)
- Verifique o console do navegador para erros

## Próximos Passos

Com a persistência permanente configurada, você pode:

1. **Adicionar autenticação** para proteger operações de escrita
2. **Implementar categorias** para organizar melhor os serviços
3. **Adicionar imagens** usando Supabase Storage
4. **Criar relatórios** de serviços mais populares
5. **Implementar histórico** de alterações

## Suporte

Se encontrar problemas:
1. Verifique a documentação do Supabase: https://supabase.com/docs
2. Consulte os logs no dashboard do Supabase
3. Verifique o console do navegador para erros JavaScript

---

**✅ Persistência permanente configurada com sucesso!**

Agora todos os serviços são salvos diretamente no banco de dados Supabase e persistem entre sessões.