import { Category, CATEGORY_KEYWORDS } from './categories';

export interface ParsedMessage {
  amount: number;
  description: string;
  category: Category | null;
  tipo: 'Despesa' | 'Receita';
}

export function parseMessage(text: string): ParsedMessage | null {
  // Normalize: replace comma decimals with dots
  const normalized = text.replace(',', '.');

  // Extract amount — supports "15", "15.50", "15€", "€15", "15 €"
  const amountMatch = normalized.match(/(\d+(?:\.\d{1,2})?)\s*€|€\s*(\d+(?:\.\d{1,2})?)|(\d+(?:\.\d{1,2})?)/);
  if (!amountMatch) return null;

  const amount = parseFloat(amountMatch[1] ?? amountMatch[2] ?? amountMatch[3]);
  if (isNaN(amount) || amount <= 0) return null;

  // Description: remove the matched amount and currency symbol, clean up
  const description = text
    .replace(/[\d]+(?:[.,]\d{1,2})?\s*€?/g, '')
    .replace(/€/g, '')
    .trim()
    .replace(/\s+/g, ' ');

  // Auto-detect category from keywords
  const lower = (description || text).toLowerCase();
  let detectedCategory: Category | null = null;

  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS) as [Category, string[]][]) {
    if (keywords.some((kw) => lower.includes(kw))) {
      detectedCategory = cat;
      break;
    }
  }

  const tipo: 'Despesa' | 'Receita' = detectedCategory === 'Rendimento' ? 'Receita' : 'Despesa';

  return {
    amount,
    description: description || text.trim(),
    category: detectedCategory,
    tipo,
  };
}
