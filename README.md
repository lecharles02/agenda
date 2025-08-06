# Studio Lash - Profissional de Lash Design

Sistema de agendamento para serviços de extensão de cílios e design de sobrancelhas.

## Otimizações Implementadas

### Desempenho

- **Carregamento Lazy**: Implementação de carregamento sob demanda para componentes de página.
- **Code Splitting**: Divisão do código em chunks menores para carregamento mais eficiente.
- **Compressão de Arquivos**: Compressão automática dos arquivos de build com Gzip e Brotli.
- **Minificação Avançada**: Configuração do Terser para remoção de console.logs e otimização de código.
- **Browserslist**: Configuração específica para garantir compatibilidade com navegadores alvo.
- **Progressive Web App (PWA)**: Configuração para funcionamento offline e instalação como aplicativo nativo.

### Segurança

- **Variáveis de Ambiente**: Implementação de variáveis de ambiente para armazenar chaves sensíveis.
- **Configuração Supabase**: Melhoria na configuração do cliente Supabase com opções de segurança.

### Qualidade de Código

- **ESLint**: Configuração avançada para análise estática de código.
- **Prettier**: Formatação consistente de código em todo o projeto.
- **TypeScript**: Configuração aprimorada com verificações de tipo mais rigorosas.
- **Lighthouse CI**: Análise automatizada de desempenho, acessibilidade, SEO e boas práticas.

### Experiência do Usuário

- **Indicador de Carregamento**: Adição de indicadores visuais durante o carregamento da aplicação.
- **Otimização de Contextos**: Uso de useMemo e useCallback para evitar renderizações desnecessárias.
- **Melhorias de SEO**: Atualização de metadados e tags para melhor indexação.
- **Progressive Web App (PWA)**: Experiência de aplicativo nativo com funcionamento offline.

## Variáveis de Ambiente

Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```
VITE_SUPABASE_URL=sua-url-do-supabase
VITE_SUPABASE_ANON_KEY=sua-chave-anon-do-supabase
```

## Project info

**URL**: https://lovable.dev/projects/12352702-e5a9-4f70-87d2-f1849ac30dfd

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/12352702-e5a9-4f70-87d2-f1849ac30dfd) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev

## Scripts Disponíveis

- `npm run dev` - Inicia o servidor de desenvolvimento
- `npm run build` - Cria uma build de produção
- `npm run build:dev` - Cria uma build de desenvolvimento
- `npm run build:prod` - Cria uma build otimizada para produção
- `npm run preview` - Visualiza a build localmente
- `npm run analyze` - Analisa o tamanho do bundle
- `npm run lint` - Executa o ESLint para verificar problemas no código
- `npm run lint:fix` - Corrige automaticamente problemas detectados pelo ESLint
- `npm run format` - Formata o código usando o Prettier
- `npm run type-check` - Verifica erros de tipagem TypeScript
- `npm run lighthouse` - Executa o Lighthouse CI para análise de desempenho
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/12352702-e5a9-4f70-87d2-f1849ac30dfd) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)
