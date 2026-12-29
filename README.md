# SouMike

Projeto inicial em Next.js, React, TypeScript e Tailwind. Dependências adicionadas nesta etapa: Zustand, Drizzle ORM com Drizzle Kit e driver Postgres.js, Better Auth com adaptador Drizzle, Resend para e-mail e Zod para validar a configuração do servidor.

A pesquisa de Soldado PMDF, Agente PCDF e Escrivão PCDF está nas [fontes dos editais](docs/research/sources.md).

## Desenvolvimento

Use Node.js 24 e pnpm 12.

```sh
pnpm install
pnpm dev
```

O scaffold está disponível em [localhost:3000](http://localhost:3000).

## PostgreSQL e Better Auth

Copie `.env.example` para `.env.local`. Preencha `BETTER_AUTH_SECRET` com um segredo exclusivo, que pode ser gerado com `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.

```sh
docker compose up -d db
pnpm db:migrate
```

Use `pnpm db:generate --name=descricao` para gerar migrations a partir do schema. A migration inicial contém as tabelas padrão de autenticação do Better Auth.

O adaptador fica em `lib/auth.ts`. A configuração prevê Google OAuth quando as duas variáveis forem fornecidas. A autenticação por senha está desativada. A aplicação ainda usa o scaffold original, e o endpoint de autenticação e os fluxos de login ficam para uma etapa posterior. Zustand está instalado para o primeiro estado de cliente que precisar de um store compartilhado.

## Resend e código por e-mail

O plugin Email OTP do Better Auth usa códigos de seis dígitos, válidos por cinco minutos, com armazenamento em hash e três tentativas de verificação. A configuração do remetente fica em `lib/mail.ts`.

Configure `RESEND_API_KEY` e `EMAIL_FROM` em conjunto. Use em `EMAIL_FROM` apenas o endereço de e-mail de um domínio verificado no Resend. Em desenvolvimento, `DEV_LOG_OTP=true` direciona o código para o terminal do servidor. Essas opções estarão disponíveis ao integrar o endpoint de autenticação.

Use `pnpm lint`, `pnpm typecheck` e `pnpm build` para verificar a base.
