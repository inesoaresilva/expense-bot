import { Telegraf, Markup } from 'telegraf';
import * as dotenv from 'dotenv';
import { addTransaction, undoLast, getToday, getMonth } from './notion';
import { parseMessage } from './parser';
import { EXPENSE_CATEGORIES, Category } from './categories';

dotenv.config();

const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN!);

// Stores parsed data waiting for the user to pick a category
const pending = new Map<number, { amount: number; description: string }>();

// ── /start ────────────────────────────────────────────────────────────────────

bot.start((ctx) => {
  ctx.reply(
    'Olá! 👋\n\n' +
    'Envia uma despesa assim:\n' +
    '"15 supermercado"\n' +
    '"café 2.50"\n' +
    '"35.90 farmácia"\n\n' +
    'Para receitas: "1200 salário"\n\n' +
    '/hoje — resumo de hoje\n' +
    '/mes — resumo do mês\n' +
    '/undo — apagar última entrada',
  );
});

// ── /hoje ─────────────────────────────────────────────────────────────────────

bot.command('hoje', async (ctx) => {
  try {
    ctx.reply(await getToday());
  } catch (e) {
    ctx.reply('Erro ao carregar despesas de hoje.');
    console.error(e);
  }
});

// ── /mes ──────────────────────────────────────────────────────────────────────

bot.command('mes', async (ctx) => {
  try {
    ctx.reply(await getMonth());
  } catch (e) {
    ctx.reply('Erro ao carregar resumo do mês.');
    console.error(e);
  }
});

// ── /undo ─────────────────────────────────────────────────────────────────────

bot.command('undo', async (ctx) => {
  try {
    const ok = await undoLast();
    ctx.reply(ok ? '↩️ Última entrada apagada.' : 'Nenhuma entrada para apagar.');
  } catch (e) {
    ctx.reply('Erro ao apagar.');
    console.error(e);
  }
});

// ── Incoming text messages ────────────────────────────────────────────────────

bot.on('text', async (ctx) => {
  const text = ctx.message.text;
  if (text.startsWith('/')) return;

  const parsed = parseMessage(text);

  if (!parsed) {
    ctx.reply('Não percebi. Tenta: "15 supermercado" ou "café 2.50"');
    return;
  }

  const { amount, description, category, tipo } = parsed;

  if (category) {
    // Category auto-detected — save immediately
    try {
      await addTransaction({ amount, description, category, tipo });
      const emoji = tipo === 'Receita' ? '💚' : '🔴';
      ctx.reply(`${emoji} ${amount.toFixed(2)}€ — ${category}\n${description}`);
    } catch (e) {
      ctx.reply('Erro ao guardar no Notion.');
      console.error(e);
    }
  } else {
    // Ask user to pick a category
    pending.set(ctx.from.id, { amount, description });

    // Build 2-column inline keyboard
    const buttons = [];
    for (let i = 0; i < EXPENSE_CATEGORIES.length; i += 2) {
      const row = [Markup.button.callback(EXPENSE_CATEGORIES[i], `cat:${EXPENSE_CATEGORIES[i]}`)];
      if (EXPENSE_CATEGORIES[i + 1]) {
        row.push(Markup.button.callback(EXPENSE_CATEGORIES[i + 1], `cat:${EXPENSE_CATEGORIES[i + 1]}`));
      }
      buttons.push(row);
    }

    ctx.reply(
      `${amount.toFixed(2)}€ — "${description}"\nQual é a categoria?`,
      Markup.inlineKeyboard(buttons),
    );
  }
});

// ── Category selection callback ───────────────────────────────────────────────

bot.action(/^cat:(.+)$/, async (ctx) => {
  const userId = ctx.from!.id;
  const category = ctx.match[1] as Category;
  const data = pending.get(userId);

  if (!data) {
    await ctx.answerCbQuery('Sessão expirada — envia a despesa novamente.');
    return;
  }

  pending.delete(userId);

  try {
    await addTransaction({ ...data, category, tipo: 'Despesa' });
    await ctx.editMessageText(`🔴 ${data.amount.toFixed(2)}€ — ${category}\n${data.description}`);
    await ctx.answerCbQuery();
  } catch (e) {
    await ctx.answerCbQuery('Erro ao guardar.');
    console.error(e);
  }
});

// ── Start ─────────────────────────────────────────────────────────────────────

bot.launch();
console.log('Bot iniciado ✓');

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
