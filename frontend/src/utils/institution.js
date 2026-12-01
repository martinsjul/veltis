export const TIPO_COLORS = {
  Escola: '#2A6F97',
  ETEC: '#0E7490',
  FATEC: '#D97706',
  'Faculdade/Universidade': '#7C3AED',
}

export function getMarkerColor(tipo) {
  return TIPO_COLORS[tipo] ?? '#315B62'
}

export function normalizarTexto(value = '') {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

// O texto pesquisável de cada instituição é normalizado uma única vez (e não a cada tecla digitada).
const searchTextCache = new WeakMap()

function searchableText(instituicao) {
  let text = searchTextCache.get(instituicao)
  if (text === undefined) {
    text = normalizarTexto(
      [
        instituicao.nome,
        instituicao.sigla,
        instituicao.nomeInstituicao,
        instituicao.municipio,
        instituicao.tipo,
        instituicao.rede,
      ]
        .filter(Boolean)
        .join(' '),
    )
    searchTextCache.set(instituicao, text)
  }
  return text
}

export function matchesQuery(instituicao, query) {
  if (!query.trim()) return true
  return searchableText(instituicao).includes(normalizarTexto(query))
}

// Busca por curso: compara com o nome de cada curso da instituição (sem acento e sem diferenciar maiúsculas).
const courseTextCache = new WeakMap()

function courseText(curso) {
  let text = courseTextCache.get(curso)
  if (text === undefined) {
    text = normalizarTexto(curso.nome || '')
    courseTextCache.set(curso, text)
  }
  return text
}

/** Cursos da instituição cujo nome contém o termo. */
export function matchingCourses(instituicao, termo) {
  const q = normalizarTexto(termo || '')
  if (!q) return []
  return (instituicao.cursos || []).filter((curso) => courseText(curso).includes(q))
}

export function matchesCourse(instituicao, termo) {
  if (!(termo || '').trim()) return true
  return matchingCourses(instituicao, termo).length > 0
}
