import { Client } from '@notionhq/client';
import { Category } from './categories';

const notion = new Client({ auth: process.env.NOTION_TOKEN });
const DATABASE_ID = process.env.NOTION_DATABASE_ID!;

export interface Transaction {
  amount: number;
  description: string;
  category: Category;
  tipo: 'Despesa' | 'Receita';
}

// Keeps track of the last created page so /undo works
let lastCreatedPageId: string | null = null;

export async function addTransaction(tx: Transaction): Promise<void> {
  const today = new Date().toISOString().split('T')[0];

  const page = await notion.pages.create({
    parent: { database_id: DATABASE_ID },
    properties: {
      Descrição: { title: [{ text: { content: tx.description } }] },
      Valor: { number: tx.amount },
      Categoria: { select: { name: tx.category } },
      Tipo: { select: { name: tx.tipo } },
      Data: { date: { start: today } },
    },
  });

  lastCreatedPageId = page.id;
}

export async function undoLast(): Promise<boolean> {
  if (!lastCreatedPageId) return false;

  await notion.pages.update({ page_id: lastCreatedPageId, archived: true });
  lastCreatedPageId = null;
  return true;
}

export async function getToday(): Promise<string> {
  const today = new Date().toISOString().split('T')[0];

  const response = await notion.databases.query({
    database_id: DATABASE_ID,
    filter: { property: 'Data', date: { equals: today } },
    sorts: [{ property: 'Data', direction: 'descending' }],
  });

  if (response.results.length === 0) return 'Nenhuma despesa registada hoje.';

  let total = 0;
  const lines: string[] = [];

  for (const page of response.results as any[]) {
    const desc: string = page.properties.Descrição.title[0]?.plain_text ?? '';
    const val: number = page.properties.Valor.number ?? 0;
    const cat: string = page.properties.Categoria.select?.name ?? 'Outros';
    const tipo: string = page.properties.Tipo.select?.name;

    if (tipo !== 'Receita') {
      total += val;
      lines.push(`• ${val.toFixed(2)}€ ${cat} — ${desc}`);
    }
  }

  if (lines.length === 0) return 'Nenhuma despesa registada hoje.';

  return `Hoje: ${total.toFixed(2)}€\n\n${lines.join('\n')}`;
}

export async function getMonth(): Promise<string> {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
    .toISOString()
    .split('T')[0];
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    .toISOString()
    .split('T')[0];

  const response = await notion.databases.query({
    database_id: DATABASE_ID,
    filter: {
      and: [
        { property: 'Data', date: { on_or_after: firstDay } },
        { property: 'Data', date: { on_or_before: lastDay } },
      ],
    },
  });

  if (response.results.length === 0) return 'Sem transações este mês.';

  const catTotals: Record<string, number> = {};
  let totalDespesas = 0;
  let totalReceitas = 0;

  for (const page of response.results as any[]) {
    const val: number = page.properties.Valor.number ?? 0;
    const cat: string = page.properties.Categoria.select?.name ?? 'Outros';
    const tipo: string = page.properties.Tipo.select?.name;

    if (tipo === 'Receita') {
      totalReceitas += val;
    } else {
      totalDespesas += val;
      catTotals[cat] = (catTotals[cat] ?? 0) + val;
    }
  }

  const categoryLines = Object.entries(catTotals)
    .sort(([, a], [, b]) => b - a)
    .map(([cat, val]) => `  ${cat}: ${val.toFixed(2)}€`);

  const saldo = totalReceitas - totalDespesas;

  const monthName = now.toLocaleString('pt-PT', { month: 'long', year: 'numeric' });

  return [
    `📊 ${monthName}`,
    '',
    `💚 Receitas: ${totalReceitas.toFixed(2)}€`,
    `🔴 Despesas: ${totalDespesas.toFixed(2)}€`,
    `${saldo >= 0 ? '✅' : '⚠️'} Saldo: ${saldo >= 0 ? '+' : ''}${saldo.toFixed(2)}€`,
    '',
    'Despesas por categoria:',
    ...categoryLines,
  ].join('\n');
}
