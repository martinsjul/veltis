import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, PanelRightOpen } from 'lucide-react'
import FilterSidebar from './components/FilterSidebar'
import InstitutionPanel from './components/InstitutionPanel'
import MapView from './components/MapView'
import { getCatalogData, getMapInstitutions } from './services/institutionService'
import { matchesQuery, normalizarTexto } from './utils/institution'

const MIN_SEARCH_LENGTH = 2
const ALL_MUNICIPALITIES = '__TODAS__'
const SEARCH_DEBOUNCE_MS = 350

const INITIAL_FILTERS = {
  query: '',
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

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(filters.query.trim()), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [filters.query])

  const municipalities = useMemo(
    () => municipalityOptions.map((item) => (typeof item === 'string' ? item : item.nome)).filter(Boolean),
    [municipalityOptions],
  )

  const scope = useMemo(() => {
    if (filters.municipio === ALL_MUNICIPALITIES) {
      return { municipioCodigo: '', municipioNome: '', busca: '', todos: true }
    }
    const wantedName = filters.municipio || debouncedQuery
    const match = wantedName
      ? municipalityOptions.find((item) => normalizarTexto(item.nome || '') === normalizarTexto(wantedName))
      : null
    if (match) return { municipioCodigo: match.codigo || '', municipioNome: match.nome, busca: '' }
    if (filters.municipio) return { municipioCodigo: '', municipioNome: filters.municipio, busca: '' }
    if (debouncedQuery.length >= MIN_SEARCH_LENGTH) return { municipioCodigo: '', municipioNome: '', busca: debouncedQuery }
    return null
  }, [filters.municipio, debouncedQuery, municipalityOptions])

<<<<<<< Updated upstream
  const scopeKey = scope ? `${scope.municipioCodigo}|${scope.municipioNome}|${scope.busca}|${scope.todos ? 'todos' : ''}` : ''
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
=======
      const cursoMatches = matchesCourse(institution, activeCourse)
>>>>>>> Stashed changes
      const municipioMatches = !filters.municipio || filters.municipio === ALL_MUNICIPALITIES || normalizarTexto(institution.municipio || '') === normalizarTexto(filters.municipio)
      const nivelMatches = !filters.niveis.length || filters.niveis.includes(institution.categoria)
      const redeMatches = !filters.redes.length || filters.redes.includes(institution.rede)

      return queryMatches && municipioMatches && nivelMatches && redeMatches
    })
  }, [institutions, filters.municipio, filters.niveis, filters.redes, debouncedQuery])

<<<<<<< Updated upstream
=======
  // Instituições que oferecem o curso pesquisado, com os nomes dos cursos que casaram.
  const courseResults = useMemo(() => {
    if (!activeCourse) return []
    return filteredInstitutions.map((institution) => ({
      institution,
      matches: [...new Set(matchingCourses(institution, activeCourse).map((curso) => curso.nome))],
    }))
  }, [filteredInstitutions, activeCourse])

>>>>>>> Stashed changes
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

<<<<<<< Updated upstream
=======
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
  }, [])

  function resetFilters() {
    setFilters(INITIAL_FILTERS)
    setSelectedInstitution(null)
  }

  return (
    <div className="app-shell">
      <FilterSidebar
        filters={filters}
        onChange={updateFilters}
        municipalities={municipalities}
        institutionsWithoutLocation={institutionsWithoutLocation}
<<<<<<< Updated upstream
        onSelectInstitution={setSelectedInstitution}
=======
        onSelectInstitution={handleSelectInstitution}
        courseResults={courseResults}
        canOpenMunicipality={Boolean(municipalityTarget) && filters.municipio !== '' && filters.municipio !== ALL_MUNICIPALITIES}
        onOpenMunicipality={() => { setSelectedInstitution(null); setMunicipalityPanelOpen(true) }}
>>>>>>> Stashed changes
        resultCount={filteredInstitutions.length}
        totalCount={filteredInstitutions.length}
        mapCount={institutionsWithLocationCount}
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
          onSelect={setSelectedInstitution}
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

      {selectedInstitution && (
        <>
          <button
            type="button"
            className="mobile-detail-backdrop"
            onClick={() => setSelectedInstitution(null)}
            aria-label="Fechar detalhes"
          />
          <InstitutionPanel
            institution={selectedInstitution}
            onClose={() => setSelectedInstitution(null)}
          />
        </>
      )}

      {!selectedInstitution && (
        <div className="map-tip">
          <PanelRightOpen size={16} />
          Escolha um município (ou pesquise) e selecione um ponto para ver os detalhes
        </div>
      )}
    </div>
  )
}
