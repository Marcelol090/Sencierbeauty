// Valores em centavos.
export const VOLUMES = {
  200: { label: '200 mL', price: 6490, scale: 1.0 },
  30: { label: '30 mL', price: 2890, scale: 0.78 },
  15: { label: '15 mL', price: 1690, scale: 0.67 },
}

export const FREE_SHIPPING = 14900
export const WHATSAPP = '556296607121'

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
    ean: '7898642010049',
    layerWith: 'Belle Âme',
  },
]

export const KITS = [
  { id: 'trio', name: 'Trio Assinatura', items: ['belle-ame', 'libera', 'doux-pistacchio'] },
  { id: 'quarteto', name: 'Quarteto Casa', items: PRODUCTS.map((p) => p.id) },
]

export const product = (id) => PRODUCTS.find((p) => p.id === id)
const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
export const money = (value) => currency.format(value / 100)

export function totals(items) {
  let count = 0,
    full = 0,
    subtotal = 0
  for (const { vol, qty } of items) {
    count += qty
    if (vol === 200) full += qty
    subtotal += VOLUMES[vol].price * qty
  }
  const discount = full >= 4 ? full * 1500 : full === 3 ? 3000 : 0
  const total = subtotal - discount
  return { count, subtotal, discount, total, remaining: Math.max(0, FREE_SHIPPING - total) }
}

export function orderText(items) {
  const { discount, total, remaining } = totals(items)
  return [
    'Olá, Senciér Beauty! Gostaria de fazer este pedido:',
    ...items.map(
      ({ id, vol, qty }) =>
        `• ${qty} × ${product(id).name} (${vol} mL) — ${money(VOLUMES[vol].price * qty)}`,
    ),
    ...(discount ? [`Desconto aplicado: − ${money(discount)}`] : []),
    `Total dos produtos: ${money(total)}`,
    remaining ? 'Pode confirmar o frete para meu endereço?' : 'Frete grátis.',
  ].join('\n')
}

export const questions = [
  {
    title: 'Quando você mais gosta de usar perfume?',
    options: ['Ao longo do dia', 'Logo pela manhã', 'Em uma noite especial', 'Numa tarde tranquila'],
  },
  {
    title: 'Que combinação desperta sua curiosidade?',
    options: [
      'Pera, íris e baunilha',
      'Lavanda e flor de laranjeira',
      'Jasmim, café e cacau',
      'Pistache e chantilly',
    ],
  },
  {
    title: 'Que lembrança você quer deixar?',
    options: [
      'Um toque romântico',
      'O frescor de um banho',
      'Uma presença intensa',
      'Uma sensação de aconchego',
    ],
  },
]

// O gosto pelas notas (segunda pergunta) desempata três respostas diferentes.
export function match(answers) {
  const [occasion, notes, impression] = answers
  return PRODUCTS[occasion === impression ? occasion : notes]
}

// As duas propostas participam da experiência editorial, sem preço ou SKU.
const previews = [
  {
    id: 'ambre-caramel',
    name: 'Ambre Caramel',
    family: 'Gourmand Ambarado',
    inspiration: 'Cheirosa 71',
    preview: true,
    liquid: '#F1B368',
    liquidLight: '#FFF0D1',
    liquidDeep: '#945327',
    desc: 'Caramelo com um toque de sal, macadâmia tostada e o calor da baunilha.',
    notes: {
      top: 'Baunilha caramelizada e flor de sal',
      mid: 'Macadâmia tostada e chocolate branco',
      base: 'Fava tonka e flor de coco',
    },
  },
  {
    id: 'sol-dore',
    name: 'Sol Doré',
    family: 'Gourmand Solar',
    inspiration: 'Cheirosa 62',
    preview: true,
    liquid: '#EDCE79',
    liquidLight: '#FFF7D6',
    liquidDeep: '#97541C',
    desc: 'Pistache e amêndoa abrem caminho para o jasmim e um fundo de caramelo salgado.',
    notes: {
      top: 'Pistache e amêndoa',
      mid: 'Jasmim e heliotrópio',
      base: 'Caramelo salgado, baunilha e sândalo',
    },
  },
]

export const SCENTS = [
  product('noir-velvet'),
  product('belle-ame'),
  product('libera'),
  product('doux-pistacchio'),
  ...previews,
]
