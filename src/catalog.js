// Valores em centavos.
export const BOTTLE = { label: '200 mL', price: 4590 }

export const FREE_SHIPPING = 14900
export const WHATSAPP = '556296607121'

const ingredients = 'Alcohol, Deionized Water, Galaxolide, Propylene Glycol, Parfum, Preservatives.'

export const PRODUCTS = [
  {
    id: 'belle-ame',
    profile: 'Doce e floral, com pera e baunilha.',
    name: 'Belle Âme',
    inspiration: 'La Vie Est Belle',
    family: 'Floral Gourmand',
    filter: 'floral',
    liquid: '#E5C2D2',
    liquidDeep: '#8E5E73',
    liquidLight: '#FDF2F7',
    desc: 'Íris luminosa e pera suculenta envolvidas por baunilha cremosa e pralinê macio.',
    notes: {
      top: 'Pera, cassis e bergamota',
      mid: 'Íris pallida, jasmim e flor de laranjeira',
      base: 'Baunilha, pralinê, patchouli e fava tonka',
    },
    ingredients,
    ean: '7898642010018',
    layerWith: 'Doux Pistacchio',
  },
  {
    id: 'libera',
    profile: 'Floral, com lavanda e jasmim.',
    name: 'Libéra',
    inspiration: 'Libre',
    family: 'Floral Aromático',
    filter: 'floral',
    liquid: '#EAC09C',
    liquidDeep: '#9C6945',
    liquidLight: '#FFF6EE',
    desc: 'Lavanda francesa contrastada pela flor de laranjeira solar e âmbar dourado.',
    notes: {
      top: 'Tangerina, lavanda e petitgrain',
      mid: 'Flor de laranjeira e jasmim sambac',
      base: 'Baunilha de Madagascar, âmbar e almíscar',
    },
    ingredients,
    ean: '7898642010025',
    layerWith: 'Belle Âme',
  },
  {
    id: 'noir-velvet',
    profile: 'Jasmim e cacau para a noite.',
    name: 'Noir Velvet',
    inspiration: 'Good Girl',
    family: 'Oriental Noturno',
    filter: 'oriental',
    liquid: '#7B3A2D',
    liquidDeep: '#321116',
    liquidLight: '#C78B7D',
    desc: 'Jasmim sambac, tuberosa e cacau tostado sobre fava tonka aveludada.',
    notes: {
      top: 'Amêndoa, café suave e bergamota',
      mid: 'Jasmim sambac e tuberosa',
      base: 'Fava tonka, cacau, sândalo e baunilha',
    },
    ingredients,
    ean: '7898642010032',
    layerWith: 'Libéra',
  },
  {
    id: 'doux-pistacchio',
    profile: 'Doce e cremoso, com pistache e chantilly.',
    name: 'Doux Pistacchio',
    inspiration: 'Kayali Yum Pistachio Gelato | 33',
    family: 'Gourmand Cremoso',
    filter: 'gourmand',
    liquid: '#B4C4A8',
    liquidDeep: '#5D7254',
    liquidLight: '#F4F8F0',
    desc: 'Pistache verde tostado, cardamomo leve, peônia branca e chantilly de baunilha.',
    notes: {
      top: 'Pistache verde, bergamota e cardamomo',
      mid: 'Peônia branca, jasmim e framboesa',
      base: 'Chantilly, marshmallow, fava tonka e cedro',
    },
    ingredients,
    ean: '7898642010049',
    layerWith: 'Belle Âme',
  },
  // Perfis olfativos aprovados pela marca com base nas fotos da campanha.
  {
    id: 'enigme',
    profile: 'Pera, cítricos e flor de laranjeira.',
    name: 'Énigme',
    family: 'Floral Cítrico',
    filter: 'floral',
    liquid: '#E9C991',
    liquidDeep: '#91532D',
    liquidLight: '#FFF7DC',
    desc: 'A pera e os cítricos abrem espaço para a flor de laranjeira, com um fundo de baunilha e âmbar.',
    notes: {
      top: 'Pera e cítricos',
      mid: 'Flor de laranjeira',
      base: 'Baunilha e âmbar',
    },
  },
  {
    id: 'rose-petillant',
    profile: 'Rosa, flor de cerejeira e orvalho.',
    name: 'Rosé Pétillant',
    family: 'Floral Fresco',
    filter: 'floral',
    liquid: '#F2CBD0',
    liquidDeep: '#9A475C',
    liquidLight: '#FFEEF0',
    desc: 'O frescor do orvalho encontra a delicadeza da flor de cerejeira e das pétalas de rosa.',
    notes: {
      top: 'Orvalho',
      mid: 'Flor de cerejeira',
      base: 'Pétalas de rosa',
    },
  },
  {
    id: 'praline',
    profile: 'Avelã e caramelo com um toque de mel.',
    name: 'Praliné',
    family: 'Gourmand Ambarado',
    filter: 'gourmand',
    liquid: '#E6B36E',
    liquidDeep: '#89431B',
    liquidLight: '#FFF0D8',
    desc: 'Avelã envolvida em caramelo e mel, com a suavidade do creme ao fundo.',
    notes: {
      top: 'Avelã',
      mid: 'Caramelo e mel',
      base: 'Creme',
    },
  },
]

export const SCENTS = PRODUCTS

export const KITS = [
  { id: 'trio', name: 'Trio Assinatura', items: ['belle-ame', 'libera', 'doux-pistacchio'] },
  {
    id: 'quarteto',
    name: 'Quarteto Casa',
    items: ['belle-ame', 'libera', 'noir-velvet', 'doux-pistacchio'],
  },
]

export const product = (id) => PRODUCTS.find((p) => p.id === id)
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const money = (value) => currency.format(value / 100)

export function totals(items) {
  const count = items.reduce((total, item) => total + item.qty, 0)
  const total = count * BOTTLE.price
  return { count, total, remaining: Math.max(0, FREE_SHIPPING - total) }
}

export function orderText(items) {
  const { total, remaining } = totals(items)
  return [
    'Olá, Senciér Beauty! Gostaria de fazer este pedido:',
    ...items.map(
      ({ id, qty }) => `• ${qty} × ${product(id).name} (${BOTTLE.label}) — ${money(BOTTLE.price * qty)}`,
    ),
    `Total dos produtos: ${money(total)}`,
    remaining ? 'Pode confirmar o frete para meu endereço?' : 'Frete grátis.',
  ].join('\n')
}

export const questions = [
  {
    title: 'Quando você mais gosta de usar perfume?',
    options: [
      'Ao longo do dia',
      'Logo pela manhã',
      'Em uma noite especial',
      'Numa tarde tranquila',
      'Depois de um passeio ao sol',
      'Logo após o banho',
      'Em dias mais frios',
    ],
  },
  {
    title: 'Que combinação desperta sua curiosidade?',
    options: [
      'Pera, íris e baunilha',
      'Lavanda e flor de laranjeira',
      'Jasmim, café e cacau',
      'Pistache e chantilly',
      'Pera e flor de laranjeira',
      'Pétalas de rosa e flor de cerejeira',
      'Avelã, caramelo e mel',
    ],
  },
  {
    title: 'Que lembrança você quer deixar?',
    options: [
      'Um toque romântico',
      'O frescor de um banho',
      'Uma presença intensa',
      'Uma sensação de aconchego',
      'Um brilho cítrico',
      'Um floral delicado',
      'A doçura do caramelo',
    ],
  },
]

// O gosto pelas notas (segunda pergunta) desempata três respostas diferentes.
export function match(answers) {
  const [occasion, notes, impression] = answers
  return PRODUCTS[occasion === impression ? occasion : notes]
}
