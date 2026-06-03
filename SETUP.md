# Setup do bot de despesas

## O que vais precisar

- Node.js 18+
- Uma conta no [Railway](https://railway.app) (para o hosting — plano gratuito chega)
- Acesso ao Telegram

---

## 1. Criar o bot no Telegram

1. Abre o Telegram e faz uma conversa com [@BotFather](https://t.me/BotFather)
2. Envia `/newbot`
3. Dá-lhe um nome (ex: "Despesas da Inês") e um username (ex: `inesfinancebot`)
4. O BotFather dá-te um token — guarda-o, vai para o `.env`

---

## 2. Criar a integração no Notion

1. Vai a [notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Clica em "New integration"
3. Nome: "Expense Bot" (ou o que quiseres)
4. Seleciona o teu workspace
5. Clica em "Submit" — copia o **Internal Integration Token**

Depois, abre a base de dados **Transações** no Notion:
- Clica nos `...` no canto superior direito da página
- "Connections" → adiciona a integração que acabaste de criar

---

## 3. Configurar o projeto

```bash
# Na pasta expense-bot
cp .env.example .env
```

Edita o `.env`:

```
TELEGRAM_BOT_TOKEN=o_token_do_botfather
NOTION_TOKEN=o_token_da_integração
NOTION_DATABASE_ID=8e72f05a007d40719ca3f54e87e42031
```

O `NOTION_DATABASE_ID` já está preenchido — é a tua base de dados "Transações".

---

## 4. Correr localmente

```bash
npm install
npm run dev
```

Abre o Telegram, faz uma conversa com o teu bot e envia `/start`.

---

## 5. Deploy no Railway (para correr sempre, sem o teu computador)

1. Cria conta em [railway.app](https://railway.app)
2. Cria um novo projeto → "Deploy from GitHub repo" (faz push do código primeiro) ou usa o CLI:
   ```bash
   npm install -g @railway/cli
   railway login
   railway init
   railway up
   ```
3. Nas variáveis de ambiente do Railway, adiciona as três do `.env`
4. Em "Settings" → "Deploy" → confirma que o start command é `npm start`

O bot fica a correr 24/7.

---

## Como usar o bot

Envia mensagens assim:

| Mensagem | O que faz |
|---|---|
| `15 supermercado` | Regista 15€ como Supermercado |
| `café 2.50` | Regista 2.50€ como Cafés/Restaurantes |
| `35.90 farmácia` | Regista 35.90€ como Saúde |
| `1200 salário` | Regista 1200€ como Receita |
| `18 restaurante italiano` | Regista 18€, pede confirmação de categoria |

**Comandos:**
- `/hoje` — total gasto hoje, por categoria
- `/mes` — resumo do mês (receitas, despesas, saldo, por categoria)
- `/undo` — apaga a última entrada

---

## Adicionar ou alterar categorias

Edita `src/categories.ts`:
- Para adicionar uma categoria: adiciona o nome no tipo `Category`, em `EXPENSE_CATEGORIES`, e as palavras-chave em `CATEGORY_KEYWORDS`
- Para alterar palavras-chave de deteção automática: edita as listas em `CATEGORY_KEYWORDS`
