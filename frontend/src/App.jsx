import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, PanelRightOpen } from 'lucide-react'
import FilterSidebar from './components/FilterSidebar'
import InstitutionPanel from './components/InstitutionPanel'
import MapView from './components/MapView'
import MunicipalityPanel from './components/MunicipalityPanel'
import { getCatalogData, getMapInstitutions } from './services/institutionService'
import { matchesCourse, matchesQuery, matchingCourses, normalizarTexto } from './utils/institution'

const MIN_SEARCH_LENGTH = 2
const SEARCH_DEBOUNCE_MS = 350

const INITIAL_FILTERS = {
  query: '',
  curso: '',
  municipio: '',
  niveis: [],
  redes: [],
}

export default function App() {
  const [institutions, setInstitutions] = useState([])
  const [institutionsKey, setInstitutionsKey] = useState('')
  const [municipalityOptions, setMunicipalityOptions] = useState([])
  const [municipalitiesGeoJson, setMunicipalitiesGeoJson] = useState(null)
  const [selectedInstitution, setSelectedInstitution] = useState(null)
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [loading, setLoading] = useState(true)
  const [loadingInstitutions, setLoadingInstitutions] = useState(false)
  const [error, setError] = useState('')
  const [institutionsError, setInstitutionsError] = useState('')
  const [debouncedQuery, setDebouncedQuery] = useState('')
  const [debouncedCurso, setDebouncedCurso] = useState('')
  const [municipalityPanelOpen, setMunicipalityPanelOpen] = useState(false)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        setLoading(true)
        const catalog = await getCatalogData()
        if (active) {
          setMunicipalityOptions(catalog.municipalities || [])
          setMunicipalitiesGeoJson(catalog.municipalitiesGeoJson || null)
        }
      } catch (err) {
        if (active) setError(err.message || 'Não foi possível carregar a lista de municípios.')
      } finally {
        if (active) setLoading(false)
      }
    }

    load()

    return () => {
      active = false
    }
  }, [])

  // Espera o usuário parar de digitar antes de consultar a API.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(filters.query.trim()), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [filters.query])

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedCurso(filters.curso.trim()), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [filters.curso])

  // Só filtra por curso com pelo menos 2 letras (igual à API).
  const activeCourse = debouncedCurso.length >= MIN_SEARCH_LENGTH ? debouncedCurso : ''

  const municipalities = useMemo(
    () => municipalityOptions.map((item) => (typeof item === 'string' ? item : item.nome)).filter(Boolean),
    [municipalityOptions],
  )

  // O que será buscado na API: um município (escolhido no filtro, ou digitado por inteiro na busca)
  // ou, sem município, uma busca por nome. Sem nenhum dos dois, nada é carregado.
  const scope = useMemo(() => {
    const wantedName = filters.municipio || debouncedQuery
    const match = wantedName
      ? municipalityOptions.find((item) => normalizarTexto(item.nome || '') === normalizarTexto(wantedName))
      : null
    if (match) return { municipioCodigo: match.codigo || '', municipioNome: match.nome, busca: '' }
    if (filters.municipio) return { municipioCodigo: '', municipioNome: filters.municipio, busca: '' }
    // Sem município: nome e/ou curso são buscados na API. Com município, o curso é filtrado aqui,
    // sobre a lista já carregada (cada instituição já traz os seus cursos).
    const hasName = debouncedQuery.length >= MIN_SEARCH_LENGTH
    if (hasName || activeCourse) {
      return { municipioCodigo: '', municipioNome: '', busca: hasName ? debouncedQuery : '', curso: activeCourse }
    }
    return null
  }, [filters.municipio, debouncedQuery, activeCourse, municipalityOptions])

<<<<<<< Updated upstream
  const scopeKey = scope ? `${scope.municipioCodigo}|${scope.municipioNome}|${scope.busca}` : ''
=======
  const scopeKey = scope ? `${scope.municipioCodigo}|${scope.municipioNome}|${scope.busca}|${scope.curso || ''}|${scope.todos ? 'todos' : ''}` : ''
>>>>>>> Stashed changes

  useEffect(() => {
    if (!scope) {
      setInstitutions([])
      setInstitutionsKey('')
      setLoadingInstitutions(false)
      setInstitutionsError('')
      return undefined
    }

    const controller = new AbortController()
    setLoadingInstitutions(true)
    setInstitutionsError('')
    getMapInstitutions({ ...scope, signal: controller.signal })
      .then((items) => {
        if (controller.signal.aborted) return
        setInstitutions(items)
        setInstitutionsKey(scopeKey)
      })
      .catch((err) => {
        if (controller.signal.aborted || err.name === 'AbortError') return
        setInstitutions([])
        setInstitutionsError(err.message || 'Não foi possível carregar as instituições.')
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingInstitutions(false)
      })

    return () => controller.abort()
    // scopeKey representa o conteúdo de `scope`.
  }, [scopeKey]) // eslint-disable-line react-hooks/exhaustive-deps

  const filteredInstitutions = useMemo(() => {
    return institutions.filter((institution) => {
      const queryMatches = matchesQuery(institution, debouncedQuery)
<<<<<<< Updated upstream
      const municipioMatches = !filters.municipio || normalizarTexto(institution.municipio || '') === normalizarTexto(filters.municipio)
=======
      const cursoMatches = matchesCourse(institution, activeCourse)
      const municipioMatches = !filters.municipio || filters.municipio === ALL_MUNICIPALITIES || normalizarTexto(institution.municipio || '') === normalizarTexto(filters.municipio)
>>>>>>> Stashed changes
      const nivelMatches = !filters.niveis.length || filters.niveis.includes(institution.categoria)
      const redeMatches = !filters.redes.length || filters.redes.includes(institution.rede)

      return queryMatches && cursoMatches && municipioMatches && nivelMatches && redeMatches
    })
  }, [institutions, filters.municipio, filters.niveis, filters.redes, debouncedQuery, activeCourse])

  // Instituições que oferecem o curso pesquisado, com os nomes dos cursos que casaram.
  const courseResults = useMemo(() => {
    if (!activeCourse) return []
    return filteredInstitutions.map((institution) => ({
      institution,
      matches: [...new Set(matchingCourses(institution, activeCourse).map((curso) => curso.nome))],
    }))
  }, [filteredInstitutions, activeCourse])

<<<<<<< Updated upstream
=======
  const institutionsWithLocationCount = useMemo(() => filteredInstitutions.filter((institution) => {
    const latitude = Number(institution.latitude)
    const longitude = Number(institution.longitude)
    return institution.latitude !== null && institution.latitude !== undefined && institution.latitude !== ''
      && institution.longitude !== null && institution.longitude !== undefined && institution.longitude !== ''
      && Number.isFinite(latitude) && Number.isFinite(longitude)
      && latitude >= -90 && latitude <= 90 && longitude >= -180 && longitude <= 180
  }).length, [filteredInstitutions])

  const institutionsWithoutLocation = useMemo(() => filteredInstitutions.filter((institution) => {
    if (institution.latitude === null || institution.latitude === undefined || institution.latitude === ''
      || institution.longitude === null || institution.longitude === undefined || institution.longitude === '') return true
    const latitude = Number(institution.latitude)
    const longitude = Number(institution.longitude)
    return !Number.isFinite(latitude) || !Number.isFinite(longitude)
      || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180
  }), [filteredInstitutions])

  // Município dos dados demográficos: o da instituição aberta; senão, o do filtro.
  const municipalityTarget = useMemo(() => {
    const byCode = selectedInstitution?.codigoMunicipio
      ? municipalityOptions.find((item) => item.codigo === selectedInstitution.codigoMunicipio)
      : null
    if (byCode) return byCode
    if (filters.municipio && filters.municipio !== ALL_MUNICIPALITIES) {
      return municipalityOptions.find((item) => normalizarTexto(item.nome || '') === normalizarTexto(filters.municipio)) || null
    }
    return null
  }, [selectedInstitution, filters.municipio, municipalityOptions])

>>>>>>> Stashed changes
  const updateFilters = useCallback((patch) => {
    setFilters((current) => ({ ...current, ...patch }))
    setSelectedInstitution(null)
    // Ao escolher um município, os dados demográficos dele abrem no painel da direita.
    if ('municipio' in patch) setMunicipalityPanelOpen(Boolean(patch.municipio) && patch.municipio !== ALL_MUNICIPALITIES)
  }, [])

  const handleSelectInstitution = useCallback((institution) => {
    setSelectedInstitution(institution)
    if (institution) setMunicipalityPanelOpen(false)
  }, [])

  function resetFilters() {
    setFilters(INITIAL_FILTERS)
    setSelectedInstitution(null)
    setMunicipalityPanelOpen(false)
  }

  const showMunicipalityPanel = municipalityPanelOpen && Boolean(municipalityTarget)

  return (
    <div className="app-shell">
      <FilterSidebar
        filters={filters}
        onChange={updateFilters}
        municipalities={municipalities}
<<<<<<< Updated upstream
=======
        institutionsWithoutLocation={institutionsWithoutLocation}
        onSelectInstitution={handleSelectInstitution}
        courseResults={courseResults}
        canOpenMunicipality={Boolean(municipalityTarget) && filters.municipio !== '' && filters.municipio !== ALL_MUNICIPALITIES}
        onOpenMunicipality={() => { setSelectedInstitution(null); setMunicipalityPanelOpen(true) }}
>>>>>>> Stashed changes
        resultCount={filteredInstitutions.length}
        totalCount={institutions.length}
        hasScope={Boolean(scope)}
        loadingInstitutions={loadingInstitutions}
        onReset={resetFilters}
      />

      <main className="map-area">
        <MapView
          institutions={filteredInstitutions}
          fitKey={institutionsKey}
          municipalitiesGeoJson={municipalitiesGeoJson}
          selectedMunicipality={filters.municipio}
          selectedInstitution={selectedInstitution}
          onSelect={handleSelectInstitution}
        />

        <div className="map-status">
          <span className="status-dot" />
          Região Metropolitana de Sorocaba
        </div>

        {loading && <div className="floating-message">Carregando mapa...</div>}

        {!loading && !error && loadingInstitutions && (
          <div className="floating-message">Buscando instituições...</div>
        )}

        {!loading && !error && institutionsError && (
          <div className="floating-message error-message">
            <AlertTriangle size={17} />
            {institutionsError}
          </div>
        )}

        {error && (
          <div className="floating-message error-message">
            <AlertTriangle size={17} />
            {error}
          </div>
        )}

      </main>

      {showMunicipalityPanel && (
        <>
          <button
            type="button"
            className="mobile-detail-backdrop"
            onClick={() => setMunicipalityPanelOpen(false)}
            aria-label="Fechar dados do município"
          />
          <MunicipalityPanel
            key={municipalityTarget.codigo || municipalityTarget.nome}
            municipio={municipalityTarget}
            onClose={() => setMunicipalityPanelOpen(false)}
          />
        </>
      )}

      {!showMunicipalityPanel && selectedInstitution && (
        <>
          <button
            type="button"
            className="mobile-detail-backdrop"
            onClick={() => setSelectedInstitution(null)}
            aria-label="Fechar detalhes"
          />
          <InstitutionPanel
            institution={selectedInstitution}
            cursoQuery={activeCourse}
            onOpenMunicipality={municipalityTarget ? () => setMunicipalityPanelOpen(true) : undefined}
            onClose={() => setSelectedInstitution(null)}
          />
        </>
      )}

      {!showMunicipalityPanel && !selectedInstitution && (
        <div className="map-tip">
          <PanelRightOpen size={16} />
          Escolha um município (ou pesquise) e selecione um ponto para ver os detalhes
        </div>
      )}
    </div>
  )
}
