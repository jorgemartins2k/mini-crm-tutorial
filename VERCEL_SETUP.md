# 🛠️ Como Corrigir o Erro de Build na Vercel

O erro que você está vendo (**Missing publishableKey**) acontece porque a Vercel não sabe quais são as suas chaves do Clerk durante o processo de "prerendering" (construção das páginas estáticas).

Siga estes passos exatos para resolver:

## 1. Pegue suas chaves no Clerk
1. Acesse o [Dashboard do Clerk](https://dashboard.clerk.com).
2. Selecione seu projeto.
3. No menu lateral, vá em **Developers** -> **API Keys**.
4. Você verá duas chaves principais:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (Começa com `pk_test_` ou `pk_live_`)
   - `CLERK_SECRET_KEY` (Começa com `sk_test_` ou `sk_live_`)

## 2. Adicione as chaves na Vercel
1. Acesse o painel da [Vercel](https://vercel.com).
2. Clique no seu projeto `mini-crm-tutorial`.
3. Vá na aba **Settings** (Configurações) no topo.
4. No menu lateral esquerdo, clique em **Environment Variables**.
5. Adicione as seguintes variáveis (uma por uma):

| Key (Chave) | Value (Valor) |
| :--- | :--- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | (Cole sua Publishable Key aqui) |
| `CLERK_SECRET_KEY` | (Cole sua Secret Key aqui) |
| `DATABASE_URL` | (Sua URL do Turso: `libsql://...`) |
| `DATABASE_AUTH_TOKEN` | (Seu token do Turso) |

## 3. Dispare um novo Build
1. Após salvar as variáveis, vá na aba **Deployments** na Vercel.
2. Clique nos três pontinhos (`...`) ao lado do deploy que falhou.
3. Selecione **Redeploy**.

---

### O que eu fiz no código para ajudar:
1. **Fallback de Segurança:** Atualizei o arquivo `app/layout.tsx` para que ele não quebre o build caso a chave esteja faltando momentaneamente.
2. **Next.js 16:** Já corrigi o aviso do `middleware.ts` para `proxy.ts`.

Se precisar de ajuda para encontrar as chaves do Turso, me avise! 🚀
