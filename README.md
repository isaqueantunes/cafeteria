# ☕ Cafeteria

Cardápio digital com carrinho de compras, checkout e painel administrativo completo — feito para cafeterias gerenciarem produtos e pedidos em tempo real.

## 💡 Sobre o projeto

Este projeto ainda não está publicado, mas é fácil de colocar no ar — o próprio Next.js integra bem com a [Vercel](https://vercel.com) (basta importar o repositório e configurar as variáveis de ambiente listadas abaixo). Sinta-se à vontade para usar como base para o seu próprio sistema de cardápio digital.

## ✨ Funcionalidades

- **Cardápio por categorias**, com produtos organizados por tamanho e adicionais configuráveis
- **Visualização 3D do café** — componente interativo em React Three Fiber com renderização de latte art
- **Carrinho de compras** persistente durante a sessão (Zustand)
- **Checkout** com dados do cliente (nome e telefone)
- **Acompanhamento de pedido** para o cliente
- **Painel administrativo** completo:
  - Gestão de categorias
  - Gestão de produtos (com tamanhos e adicionais)
  - Gestão de pedidos, com atualização de status (recebido → preparando → pronto → entregue / cancelado)
- **Autenticação** via Supabase Auth, com rotas protegidas por middleware

## 🛠️ Stack

- **[Next.js 14](https://nextjs.org)** (App Router)
- **[Supabase](https://supabase.com)** (PostgreSQL + Auth)
- **[Tailwind CSS](https://tailwindcss.com)**
- **[React Three Fiber](https://docs.pmnd.rs/react-three-fiber)** + **[Three.js](https://threejs.org)** — visualização 3D do produto
- **[Zustand](https://github.com/pmndrs/zustand)** — gerenciamento de estado do carrinho
- **[React Hook Form](https://react-hook-form.com)** + **[Zod](https://zod.dev)** — formulários e validação
- **TypeScript**

## 🚀 Rodando localmente

### Pré-requisitos

- Node.js 18+
- Acesso às credenciais do Supabase, para montar seu próprio `.env.local`

### 1. Clone o repositório

```bash
git clone https://github.com/isaqueantunes/cafeteria.git
cd cafeteria
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

Crie um arquivo `.env.local` na raiz do projeto com as seguintes variáveis:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

| Variável | Onde encontrar |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Painel do Supabase → **Project Settings → API → Project URL** |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Painel do Supabase → **Project Settings → API → Project API keys → anon public** |
| `NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY` | Painel do Supabase → **Project Settings → API → Project API keys → service_role** |

> ⚠️ Este arquivo não está no repositório (está no `.gitignore`) porque contém chaves sensíveis — nunca faça commit dele. A `service_role` key em especial tem acesso total ao banco (ignora RLS), então cuidado redobrado com ela.

### 4. Rode o servidor de desenvolvimento

```bash
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## 📁 Estrutura do projeto

```
src/
├── app/
│   ├── (cliente)/       # Cardápio, categoria, produto, carrinho, checkout, pedido
│   ├── (admin)/admin/    # Painel administrativo (categorias, produtos, pedidos)
│   └── login/            # Autenticação
├── components/
│   └── cliente/
│       └── Coffee3D.tsx  # Visualização 3D interativa do produto
├── lib/                  # Clientes Supabase (client/server) e utilitários
├── types/                # Tipos TypeScript do domínio (Produto, Pedido, Categoria...)
└── middleware.ts          # Proteção de rotas do admin
```

## 🗄️ Modelo de dados

- **categorias** — categorias do cardápio (ex: cafés, doces, bebidas geladas)
- **produtos** — itens do cardápio, vinculados a uma categoria, com destaque e disponibilidade
- **tamanhos** — variações de tamanho por produto, cada uma com preço próprio
- **adicionais** — extras que podem ser adicionados a um produto
- **pedidos** — pedidos feitos pelos clientes, com status e total
- **pedido_itens** / **pedido_item_adicionais** — itens de cada pedido, com tamanho e adicionais escolhidos

## 📦 Deploy

Pronto para deploy na [Vercel](https://vercel.com) ou qualquer plataforma compatível com Next.js. Basta importar o repositório e configurar as mesmas variáveis de ambiente do `.env.local` no painel do projeto.

## 📄 Licença

Projeto pessoal — sem licença definida ainda.