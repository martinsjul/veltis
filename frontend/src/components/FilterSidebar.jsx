<<<<<<< Updated upstream
import { Search, SlidersHorizontal, RotateCcw, MapPinned } from 'lucide-react'
=======
import { Search, SlidersHorizontal, RotateCcw, MapPinned, MapPinOff, GraduationCap, BarChart3 } from 'lucide-react'

const MAX_COURSE_RESULTS = 40
>>>>>>> Stashed changes

export default function FilterSidebar({
  filters,
  onChange,
  municipalities,
  resultCount,
  totalCount,
<<<<<<< Updated upstream
=======
  mapCount = totalCount,
  courseResults = [],
  canOpenMunicipality = false,
  onOpenMunicipality,
>>>>>>> Stashed changes
  hasScope = false,
  loadingInstitutions = false,
  onReset,
}) {
  return (
    <aside className="sidebar sidebar-left">
      <div className="brand-block">
        <div className="brand-mark">V</div>
        <div>
          <div className="brand-name">Veltis</div>
          <div className="brand-subtitle">Mapeamento educacional</div>
        </div>
      </div>

      <div className="sidebar-scroll">
        <section className="search-section">
          <label className="section-label" htmlFor="institution-search">
            Pesquisar instituição
          </label>
          <div className="search-box">
            <Search size={18} strokeWidth={2} />
            <input
              id="institution-search"
              value={filters.query}
              onChange={(event) => onChange({ query: event.target.value })}
              placeholder="Nome, sigla ou cidade..."
            />
          </div>
          <label className="section-label section-label-spaced" htmlFor="course-search">
            Pesquisar curso
          </label>
          <div className="search-box">
            <GraduationCap size={18} strokeWidth={2} />
            <input
              id="course-search"
              value={filters.curso}
              onChange={(event) => onChange({ curso: event.target.value })}
              placeholder="Ex.: Enfermagem, Informática..."
            />
          </div>
          <div className="result-counter">
            <MapPinned size={14} />
            {!hasScope ? (
              <span>Escolha um município ou pesquise pelo nome para ver as instituições.</span>
            ) : loadingInstitutions ? (
              <span>Buscando instituições...</span>
            ) : (
              <span>
                <strong>{resultCount}</strong>
                {resultCount !== totalCount ? ` de ${totalCount}` : ''} instituições no mapa
              </span>
            )}
          </div>
        </section>

        <section className="filter-section">
          <div className="filter-heading">
            <SlidersHorizontal size={17} />
            <span>Filtros</span>
          </div>

          <FilterField label="Município">
            <select
              value={filters.municipio}
              onChange={(event) => onChange({ municipio: event.target.value })}
            >
              <option value="">Todos os municípios</option>
              {municipalities.map((municipio) => (
                <option key={municipio} value={municipio}>
                  {municipio}
                </option>
              ))}
            </select>
          </FilterField>

          {canOpenMunicipality && (
            <button type="button" className="panel-link-button" onClick={onOpenMunicipality}>
              <BarChart3 size={15} />
              Ver dados demográficos do município
            </button>
          )}

          <FilterField label="Nível de ensino">
            <div className="chip-grid">
              {[
                ['Escola', 'Educação básica'],
                ['Ensino superior', 'Ensino superior'],
              ].map(([value, label]) => {
                const active = filters.niveis.includes(value)
                return (
                  <button
                    type="button"
                    key={value}
                    className={`filter-chip ${active ? 'active' : ''}`}
                    onClick={() => {
                      const niveis = active
                        ? filters.niveis.filter((item) => item !== value)
                        : [...filters.niveis, value]
                      onChange({ niveis })
                    }}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
          </FilterField>

          <FilterField label="Rede">
            <div className="chip-grid">
              {['Pública', 'Estadual', 'Municipal', 'Federal', 'Privada'].map((value) => {
                const active = filters.redes.includes(value)
                return (
                  <button
                    type="button"
                    key={value}
                    className={`filter-chip ${active ? 'active' : ''}`}
                    onClick={() => {
                      const redes = active
                        ? filters.redes.filter((item) => item !== value)
                        : [...filters.redes, value]
                      onChange({ redes })
                    }}
                  >
                    {value}
                  </button>
                )
              })}
            </div>
          </FilterField>
        </section>
<<<<<<< Updated upstream
=======

        {hasScope && !loadingInstitutions && courseResults.length > 0 && (
          <section className="course-results">
            <div className="course-results-heading">
              <GraduationCap size={16} />
              <span>Quem oferece este curso</span>
              <strong>{courseResults.length}</strong>
            </div>
            <ul className="course-results-list">
              {courseResults.slice(0, MAX_COURSE_RESULTS).map(({ institution, matches }) => (
                <li key={institution.id}>
                  <button type="button" onClick={() => onSelectInstitution?.(institution)} title="Ver no mapa e abrir detalhes">
                    <span>{institution.nome}</span>
                    <small>{[institution.municipio, institution.rede].filter(Boolean).join(' · ')}</small>
                    <em>{matches.slice(0, 3).join(' · ')}{matches.length > 3 ? ` · +${matches.length - 3}` : ''}</em>
                  </button>
                </li>
              ))}
            </ul>
            {courseResults.length > MAX_COURSE_RESULTS && (
              <p className="unlocated-description">
                Mostrando {MAX_COURSE_RESULTS} de {courseResults.length}. Escolha um município para ver as demais.
              </p>
            )}
          </section>
        )}

        {hasScope && !loadingInstitutions && institutionsWithoutLocation.length > 0 && (
          <section className="unlocated-section">
            <div className="unlocated-heading">
              <MapPinOff size={16} />
              <span>Sem localização no mapa</span>
              <strong>{institutionsWithoutLocation.length}</strong>
            </div>
            <p className="unlocated-description">
              Estas instituições foram encontradas, mas não possuem coordenadas válidas para aparecer no mapa.
            </p>
            <ul className="unlocated-list">
              {institutionsWithoutLocation.map((institution) => (
                <li key={institution.id}>
                  <button
                    type="button"
                    onClick={() => onSelectInstitution?.(institution)}
                    title="Abrir detalhes da instituição"
                  >
                    <span>{institution.nome || 'Instituição sem nome'}</span>
                    <small>{[institution.municipio, institution.uf].filter(Boolean).join(' - ')}</small>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
>>>>>>> Stashed changes
      </div>

      <button type="button" className="reset-button" onClick={onReset}>
        <RotateCcw size={16} />
        Limpar filtros
      </button>
    </aside>
  )
}

function FilterField({ label, children }) {
  return (
    <div className="filter-field">
      <label>{label}</label>
      {children}
    </div>
  )
}
