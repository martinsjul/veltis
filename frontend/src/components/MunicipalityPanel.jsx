import { useEffect, useMemo, useState } from 'react'
import { X, Users, GraduationCap, School, BookOpen, TrendingUp, Database, Ruler } from 'lucide-react'
import { getMunicipalityIndicators, getMunicipalityProfile } from '../services/institutionService'

const numberFormat = new Intl.NumberFormat('pt-BR')
const decimalFormat = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const SEGMENT_COLORS = ['#0e7c79', '#2a6f97', '#d97706', '#7c3aed']

function formatNumber(value) {
  return value === null || value === undefined ? '—' : numberFormat.format(value)
}

function formatPercent(value) {
  return value === null || value === undefined ? '—' : `${decimalFormat.format(value)}%`
}

function formatDecimal(value) {
  return value === null || value === undefined ? '—' : decimalFormat.format(value)
}

function percentOf(part, total) {
  if (part === null || part === undefined || !total) return null
  return (part / total) * 100
}

function clampPercent(value) {
  return Math.max(0, Math.min(100, value ?? 0))
}

// Posição do município na lista dos 27 (1 = maior valor).
function rankOf(list, code, key) {
  const mine = list.find((row) => row.cd_mun === code)?.[key]
  if (mine === null || mine === undefined) return null
  const valid = list.filter((row) => row[key] !== null && row[key] !== undefined)
  return { position: 1 + valid.filter((row) => row[key] > mine).length, total: valid.length }
}

// Taxa da RMS calculada pelos números absolutos (e não pela média das taxas dos municípios).
function regionRate(list, partKey, totalKey) {
  let part = 0
  let total = 0
  for (const row of list) {
    if (row[partKey] !== null && row[partKey] !== undefined && row[totalKey]) {
      part += row[partKey]
      total += row[totalKey]
    }
  }
  return total ? (part / total) * 100 : null
}

export default function MunicipalityPanel({ municipio, onClose }) {
  const [state, setState] = useState({ status: 'loading', profile: null, list: [], message: '' })
  const codigo = municipio?.codigo

  useEffect(() => {
    if (!codigo) {
      setState({ status: 'unavailable', profile: null, list: [], message: '' })
      return undefined
    }

    const controller = new AbortController()
    setState({ status: 'loading', profile: null, list: [], message: '' })
    Promise.all([
      getMunicipalityProfile(codigo, { signal: controller.signal }),
      getMunicipalityIndicators({ signal: controller.signal }).catch(() => []),
    ])
      .then(([profile, list]) => {
        if (controller.signal.aborted) return
        setState({ status: profile ? 'ready' : 'unavailable', profile, list, message: '' })
      })
      .catch((err) => {
        if (controller.signal.aborted || err.name === 'AbortError') return
        setState({ status: 'error', profile: null, list: [], message: err.message || 'Falha ao consultar a API.' })
      })

    return () => controller.abort()
  }, [codigo])

  const view = useMemo(() => {
    if (state.status !== 'ready') return null
    const { indicadores: ind, educacao: edu } = state.profile
    const total = ind.populacao_2022

    const age30to59 = total !== null && ind.populacao_0_14 !== null && ind.populacao_15_29 !== null && ind.populacao_60_mais !== null
      ? Math.max(0, total - ind.populacao_0_14 - ind.populacao_15_29 - ind.populacao_60_mais)
      : null

    return {
      ind,
      edu,
      populationRank: rankOf(state.list, state.profile.codigo, 'populacao_2022'),
      densityRank: rankOf(state.list, state.profile.codigo, 'densidade_hab_km2'),
      sexSegments: [
        { label: 'Mulheres', count: ind.mulheres, pct: percentOf(ind.mulheres, total) },
        { label: 'Homens', count: ind.homens, pct: percentOf(ind.homens, total) },
      ],
      ageSegments: [
        { label: '0 a 14 anos', count: ind.populacao_0_14, pct: percentOf(ind.populacao_0_14, total) },
        { label: '15 a 29 anos', count: ind.populacao_15_29, pct: percentOf(ind.populacao_15_29, total) },
        { label: '30 a 59 anos', count: age30to59, pct: percentOf(age30to59, total), calculated: true },
        { label: '60 anos ou mais', count: ind.populacao_60_mais, pct: percentOf(ind.populacao_60_mais, total) },
      ],
      literacy: percentOf(ind.alfabetizados_15_mais, ind.pessoas_15_mais),
      literacyRegion: regionRate(state.list, 'alfabetizados_15_mais', 'pessoas_15_mais'),
      higher: percentOf(ind.superior_completo_18_mais, ind.pessoas_18_mais),
      higherRegion: regionRate(state.list, 'superior_completo_18_mais', 'pessoas_18_mais'),
    }
  }, [state])

  return (
    <aside className="detail-panel">
      <div className="detail-header">
        <div>
          <span className="eyebrow">Dados demográficos</span>
          <h2>{municipio?.nome}</h2>
          <div className="detail-badges">
            <span className="badge badge-type">IBGE · Censo 2022</span>
            <span className="badge badge-level">Região Metropolitana de Sorocaba</span>
          </div>
        </div>
        <button type="button" className="icon-button" onClick={onClose} aria-label="Fechar dados do município">
          <X size={19} />
        </button>
      </div>

      <div className="detail-content">
        {state.status === 'loading' && <div className="detail-loading">Buscando os dados do município...</div>}

        {state.status === 'error' && (
          <p className="detail-copy">Não foi possível carregar os dados do município. {state.message}</p>
        )}

        {state.status === 'unavailable' && (
          <p className="detail-copy">
            Os dados demográficos aparecem quando o portal está ligado à API (modo de demonstração não os inclui).
          </p>
        )}

        {view && (
          <>
            <section className="detail-section">
              <div className="section-title">Panorama</div>
              <div className="demo-grid">
                <Stat icon={<Users size={14} />} label="População (2022)" value={formatNumber(view.ind.populacao_2022)} hint={rankHint(view.populationRank, 'maior população')} />
                <Stat icon={<TrendingUp size={14} />} label="Estimativa (2026)" value={formatNumber(view.ind.populacao_estimada_2026)} />
                <Stat icon={<Users size={14} />} label="Densidade (hab/km²)" value={formatDecimal(view.ind.densidade_hab_km2)} hint={rankHint(view.densityRank, 'maior densidade')} />
                <Stat icon={<Ruler size={14} />} label="Área (km²)" value={formatDecimal(view.ind.area_km2)} />
              </div>
              {view.ind.taxa_crescimento_2010_2022_pct !== null && (
                <p className="demo-note">
                  Crescimento médio de <strong>{formatPercent(view.ind.taxa_crescimento_2010_2022_pct)} ao ano</strong> entre 2010 e 2022.
                </p>
              )}
            </section>

            <section className="detail-section">
              <div className="section-title">População por sexo</div>
              <StackedBar segments={view.sexSegments} />
            </section>

            <section className="detail-section">
              <div className="section-title">Faixas de idade</div>
              <StackedBar segments={view.ageSegments} />
              <p className="demo-note">A faixa de 30 a 59 anos é calculada: população total menos as outras três faixas.</p>
            </section>

            <section className="detail-section">
              <div className="section-title">Educação da população</div>
              <Bar label="Alfabetização (15 anos ou mais)" value={view.literacy} compare={view.literacyRegion} />
              <Bar label="Ensino superior completo (18 anos ou mais)" value={view.higher} compare={view.higherRegion} />
              {(view.literacyRegion !== null || view.higherRegion !== null) && (
                <p className="demo-note">O traço no gráfico marca a taxa da RMS, calculada com a soma dos 27 municípios.</p>
              )}
              <div className="demo-subtitle">Frequência escolar por faixa de idade</div>
              <Bar label="Creche (0 a 3 anos)" value={view.ind.frequencia_escolar_0_3_pct} />
              <Bar label="Pré-escola (4 a 5 anos)" value={view.ind.frequencia_escolar_4_5_pct} />
              <Bar label="Ensino fundamental (6 a 14 anos)" value={view.ind.frequencia_escolar_6_14_pct} />
              <Bar label="Ensino médio (15 a 17 anos)" value={view.ind.frequencia_escolar_15_17_pct} />
              <Bar label="18 a 24 anos" value={view.ind.frequencia_escolar_18_24_pct} />
            </section>

            <section className="detail-section">
              <div className="section-title">Rede de ensino no município</div>
              <div className="demo-grid">
                <Stat icon={<School size={14} />} label="Escolas em atividade" value={formatNumber(view.edu.escolas_ativas)} />
                <Stat icon={<School size={14} />} label="Com ensino médio" value={formatNumber(view.edu.escolas_ativas_ensino_medio)} />
                <Stat icon={<BookOpen size={14} />} label="Com educação profissional" value={formatNumber(view.edu.escolas_ativas_educacao_profissional)} />
                <Stat icon={<BookOpen size={14} />} label="Cursos técnicos" value={formatNumber(view.edu.cursos_tecnicos)} hint={`${formatNumber(view.edu.matriculas_cursos_tecnicos)} matrículas`} />
                <Stat icon={<GraduationCap size={14} />} label="Instituições com curso presencial" value={formatNumber(view.edu.instituicoes_presenciais)} />
                <Stat icon={<GraduationCap size={14} />} label="Cursos superiores presenciais" value={formatNumber(view.edu.cursos_superiores_presenciais)} hint={`${formatNumber(view.edu.cursos_superiores_ead)} na modalidade EAD`} />
              </div>
            </section>

            <section className="detail-section demo-sources">
              <div className="section-title"><Database size={13} /> Fontes</div>
              <p className="demo-note">
                IBGE (Censo Demográfico 2022 e estimativa de população para 2026);
                INEP — Censo Escolar {view.edu.ano_censo_escolar || '—'};
                MEC — Censo da Educação Superior {view.edu.ano_censo_superior || '—'}.
                Taxas de frequência escolar conforme publicadas pelo IBGE.
              </p>
            </section>
          </>
        )}
      </div>
    </aside>
  )
}

function rankHint(rank, label) {
  if (!rank) return null
  return `${rank.position}º de ${rank.total} (${label})`
}

function Stat({ icon, label, value, hint }) {
  return (
    <div className="demo-stat">
      <span>{icon}{label}</span>
      <strong>{value}</strong>
      {hint && <small>{hint}</small>}
    </div>
  )
}

function Bar({ label, value, compare = null }) {
  return (
    <div className="demo-bar">
      <div className="demo-bar-head">
        <span>{label}</span>
        <strong>{formatPercent(value)}</strong>
      </div>
      <div className="demo-bar-track">
        <div className="demo-bar-fill" style={{ width: `${clampPercent(value)}%` }} />
        {compare !== null && (
          <span
            className="demo-bar-mark"
            style={{ left: `${clampPercent(compare)}%` }}
            title={`RMS: ${formatPercent(compare)}`}
          />
        )}
      </div>
    </div>
  )
}

function StackedBar({ segments }) {
  return (
    <>
      <div className="demo-stack" role="img" aria-label={segments.map((s) => `${s.label}: ${formatPercent(s.pct)}`).join('; ')}>
        {segments.map((segment, index) => (
          <span
            key={segment.label}
            style={{ width: `${clampPercent(segment.pct)}%`, background: SEGMENT_COLORS[index % SEGMENT_COLORS.length] }}
          />
        ))}
      </div>
      <ul className="demo-legend">
        {segments.map((segment, index) => (
          <li key={segment.label}>
            <i style={{ background: SEGMENT_COLORS[index % SEGMENT_COLORS.length] }} />
            <span>{segment.label}</span>
            <strong>{formatPercent(segment.pct)}</strong>
            <small>{formatNumber(segment.count)}</small>
          </li>
        ))}
      </ul>
    </>
  )
}
