export type Category =
  | 'Supermercado'
  | 'Cafés/Restaurantes'
  | 'Transportes'
  | 'Casa'
  | 'Lazer'
  | 'Saúde'
  | 'Subscrições'
  | 'Outros'
  | 'Rendimento';

// Categories shown when asking the user to pick (excludes Rendimento — detected automatically)
export const EXPENSE_CATEGORIES: Category[] = [
  'Supermercado',
  'Cafés/Restaurantes',
  'Transportes',
  'Casa',
  'Lazer',
  'Saúde',
  'Subscrições',
  'Outros',
];

export const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  Supermercado: [
    'supermercado', 'mercado', 'pingo', 'lidl', 'continente', 'aldi',
    'minipreço', 'jumbo', 'recheio', 'el corte inglês', 'groceries',
  ],
  'Cafés/Restaurantes': [
    'café', 'cafeteria', 'restaurante', 'almoço', 'jantar', 'lanche',
    'pizza', 'sushi', 'mcdonalds', 'burger', 'snack', 'padaria',
    'pastelaria', 'brunch', 'comida', 'takeaway', 'delivery',
  ],
  Transportes: [
    'uber', 'bolt', 'metro', 'comboio', 'autocarro', 'gasolina',
    'bp', 'galp', 'repsol', 'cp ', 'táxi', 'taxi', 'blablacar',
    'flixbus', 'avião', 'voo', 'ryanair', 'tap',
  ],
  Casa: [
    'renda', 'água', 'luz', 'gás', 'internet', 'nos ', 'meo ',
    'vodafone', 'seguro', 'condomínio', 'ikea', 'leroy', 'ferragem',
    'limpeza', 'casa',
  ],
  Lazer: [
    'cinema', 'teatro', 'concerto', 'ginásio', 'hotel', 'airbnb',
    'bar', 'discoteca', 'museu', 'bilhete', 'livro', 'roupa',
    'zara', 'h&m', 'shopping', 'viagem',
  ],
  Saúde: [
    'farmácia', 'farmacia', 'médico', 'medico', 'dentista',
    'hospital', 'consulta', 'análises', 'psicólogo', 'fisio',
  ],
  Subscrições: [
    'netflix', 'spotify', 'amazon prime', 'apple', 'google one',
    'youtube premium', 'adobe', 'notion', 'chatgpt', 'openai',
    'assinatura', 'subscription',
  ],
  Outros: [],
  Rendimento: [
    'salário', 'salario', 'freelance', 'rendimento', 'recebi',
    'transferência recebida', 'pagamento recebido',
  ],
};
