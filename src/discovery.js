import { PRODUCTS, BOTTLE, money } from './catalog.js'

export const phases = { top: 'Saída', mid: 'Coração', base: 'Fundo' }
const plants = {
  'belle-ame': 'Íris',
  libera: 'Lavanda',
  'noir-velvet': 'Cacau',
  'doux-pistacchio': 'Pistache',
}
const etching = (id) => `<span class="etching" data-plant="${id}" aria-hidden="true"></span>`
const normalize = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()

export const plantIndex = `<div class="plant-index" role="group" aria-label="Buscar por nota">
  ${Object.entries(plants)
    .map(
      ([id, name]) => `<button data-note="${name}" aria-pressed="false">${etching(id)}${name}</button>`,
    )
    .join('')}
</div>`

// O texto livre serve só para filtrar. O resultado é composto com os dados do catálogo.
const tokens = (text) =>
  normalize(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
const profiles = { floral: 'florais', oriental: 'noturnas noturnos' }

function findScents(query) {
  const term = normalize(query)
  const words = tokens(term)
  if (term && !words.length) return []
  const matches = []
  for (const p of PRODUCTS) {
    const fields = tokens(
      [
        p.name,
        p.inspiration,
        p.family,
        p.profile,
        p.desc,
        profiles[p.filter],
        p.family.includes('Gourmand') ? 'doces' : '',
        ...Object.values(p.notes),
        'body splash',
      ].join(' '),
    )
    // Prefixos preservam a busca enquanto se digita, sem confundir rosa com tuberosa.
    if (!words.every((word) => fields.some((field) => field.startsWith(word)))) continue
    const details = Object.entries(phases)
      .filter(([key]) => {
        const notes = tokens(p.notes[key])
        return words.some((word) => word.length >= 3 && notes.some((note) => note.startsWith(word)))
      })
      .map(([key, name]) => `<small><b>${name}</b> · ${p.notes[key]}</small>`)
    const result = { p, description: details.join('') || `<small>${p.profile}</small>` }
    // A busca sem acento também encontra a nota pralinê de Belle Âme.
    if (term === normalize(p.name)) matches.unshift(result)
    else matches.push(result)
  }
  return matches
}

export function bindSearch(panel, result, query) {
  const input = panel.querySelector('#query')
  const shortcuts = panel.querySelectorAll('[data-note]')
  const list = panel.querySelector('.results')
  function update() {
    const matches = findScents(input.value)
    shortcuts.forEach((button) =>
      button.setAttribute('aria-pressed', normalize(button.dataset.note) === normalize(input.value)),
    )
    list.innerHTML =
      matches.map(({ p, description }) => result(p, description)).join('') ||
      '<p>Nenhuma fragrância encontrada. Tente uma nota de cada vez.</p><button class="text-link" data-clear>Limpar busca</button>'
    const clear = list.querySelector('[data-clear]')
    if (clear) {
      clear.onclick = () => {
        input.value = ''
        update()
        input.focus()
      }
    }
  }
  input.value = query
  input.addEventListener('input', update)
  for (const button of shortcuts) {
    button.onclick = () => {
      input.value = button.getAttribute('aria-pressed') === 'true' ? '' : button.dataset.note
      update()
    }
  }
  update()
}

// Comparamos notas inteiras. Por exemplo, "jasmim" e "jasmim sambac" não são equivalentes.
const splitNotes = (list) => list.split(/(, | e )/)
function sharedNotes([first, second]) {
  function notes(p) {
    return Object.values(p.notes)
      .flatMap((list) => splitNotes(list).filter((_, i) => i % 2 === 0))
      .map(normalize)
  }
  const other = new Set(notes(second))
  return new Set(notes(first).filter((name) => other.has(name)))
}

export function comparisonTable(chevron) {
  const selector = (label) => `<th scope="col">
    <label class="scent-picker">
      <select aria-label="${label} fragrância">
        ${PRODUCTS.map((p) => `<option value="${p.id}">${p.name}</option>`).join('')}
      </select>
      <span aria-hidden="true"></span>${chevron}
    </label>
  </th>`
  return `<table class="comparison" aria-labelledby="panel-title">
    <thead><tr>${selector('Primeira')}${selector('Segunda')}</tr></thead>
    <tbody></tbody>
  </table>`
}

export function renderComparison(panel, pair) {
  const common = sharedNotes(pair)
  const matches = new Intl.ListFormat('pt-BR').format([...common])
  const mark = (list) =>
    splitNotes(list)
      .map((name) => (common.has(normalize(name)) ? `<strong>${name}</strong>` : name))
      .join('')
  const cells = (content) => pair.map((p) => `<td>${content(p)}</td>`).join('')
  panel.querySelectorAll('.comparison select').forEach((select, i) => {
    select.value = pair[i].id
    select.nextElementSibling.textContent = pair[i].name
    for (const option of select.options) option.disabled = option.value === pair[1 - i].id
  })
  panel.querySelector('.comparison tbody').innerHTML = `
    <tr class="profiles">${cells((p) => `${etching(p.id)}${p.profile}`)}</tr>
    ${Object.entries(phases)
      .map(
        ([key, label]) =>
          `<tr><th colspan="2" aria-hidden="true"><span>${label}</span></th></tr>
       <tr>${cells((p) => `<span class="sr">${label} de ${p.name}. </span>${mark(p.notes[key])}`)}</tr>`,
      )
      .join('')}
    ${common.size ? `<tr class="legend"><td colspan="2">As duas têm <strong>${matches}</strong>.</td></tr>` : ''}
    <tr class="comparison-actions">${cells(
      (p) => `
      <span>${BOTTLE.label} · ${money(BOTTLE.price)}</span>
      <button class="btn" data-product="${p.id}" aria-label="Ver detalhes de ${p.name}">Ver detalhes</button>`,
    )}
    </tr>`
}
