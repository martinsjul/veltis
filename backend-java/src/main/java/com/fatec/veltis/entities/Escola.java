package com.fatec.veltis.entities;

import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

import com.fatec.veltis.enums.Dependencia;
import com.fatec.veltis.enums.SituacaoFuncionamento;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "escola")
public class Escola {

    @Id
    @Column(name = "codigo_inep")
    private Long codigoInep;

    @Column(nullable = false, length = 150)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Dependencia dependencia;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SituacaoFuncionamento situacao;

    @Column(length = 200)
    private String endereco;

    @Column(length = 8)
    private String cep;

    @Column(length = 20)
    private String telefone;

    @Column(name = "oferece_ensino_medio", nullable = false)
    private boolean ofereceEnsinoMedio;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "municipio_codigo", nullable = false)
    private Municipio municipio;

    @OneToOne(mappedBy = "escola", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    private LocalizacaoEscola localizacao;

    @ManyToMany
    @JoinTable(name = "escola_curso_tecnico", joinColumns = @JoinColumn(name = "escola_codigo"), inverseJoinColumns = @JoinColumn(name = "curso_codigo"))
    private Set<CursoTecnico> cursosTecnicos = new HashSet<>();

    public Escola() {
    }

    public boolean isEtec() {
        return dependencia == Dependencia.ESTADUAL && nome != null && nome.toUpperCase().startsWith("ETEC ");
    }

    public boolean isEmAtividade() {
        return situacao == SituacaoFuncionamento.EM_ATIVIDADE;
    }

    public void adicionarCursoTecnico(CursoTecnico curso) {
        cursosTecnicos.add(curso);
        curso.getEscolas().add(this);
    }

    public void removerCursoTecnico(CursoTecnico curso) {
        cursosTecnicos.remove(curso);
        curso.getEscolas().remove(this);
    }

    public void definirLocalizacao(LocalizacaoEscola nova) {
        if (nova == null) {
            if (this.localizacao != null) {
                this.localizacao.setEscola(null);
            }
        } else {
            nova.setEscola(this);
        }
        this.localizacao = nova;
    }

    public Long getCodigoInep() {
        return codigoInep;
    }

    public void setCodigoInep(Long codigoInep) {
        this.codigoInep = codigoInep;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public Dependencia getDependencia() {
        return dependencia;
    }

    public void setDependencia(Dependencia dependencia) {
        this.dependencia = dependencia;
    }

    public SituacaoFuncionamento getSituacao() {
        return situacao;
    }

    public void setSituacao(SituacaoFuncionamento situacao) {
        this.situacao = situacao;
    }

    public String getEndereco() {
        return endereco;
    }

    public void setEndereco(String endereco) {
        this.endereco = endereco;
    }

    public String getCep() {
        return cep;
    }

    public void setCep(String cep) {
        this.cep = cep;
    }

    public String getTelefone() {
        return telefone;
    }

    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }

    public boolean isOfereceEnsinoMedio() {
        return ofereceEnsinoMedio;
    }

    public void setOfereceEnsinoMedio(boolean ofereceEnsinoMedio) {
        this.ofereceEnsinoMedio = ofereceEnsinoMedio;
    }

    public Municipio getMunicipio() {
        return municipio;
    }

    public void setMunicipio(Municipio municipio) {
        this.municipio = municipio;
    }

    public LocalizacaoEscola getLocalizacao() {
        return localizacao;
    }

    public Set<CursoTecnico> getCursosTecnicos() {
        return cursosTecnicos;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof Escola outra)) {
            return false;
        }
        return codigoInep != null && codigoInep.equals(outra.codigoInep);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(codigoInep);
    }
}
