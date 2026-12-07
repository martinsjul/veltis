package com.fatec.veltis.entities;

import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "curso_tecnico")
public class CursoTecnico {

    @Id
    private Long codigo;

    @Column(nullable = false, length = 150)
    private String nome;

    @Column(length = 150)
    private String area;

    @ManyToMany(mappedBy = "cursosTecnicos")
    private Set<Escola> escolas = new HashSet<>();

    public CursoTecnico() {
    }

    public CursoTecnico(Long codigo, String nome, String area) {
        this.codigo = codigo;
        this.nome = nome;
        this.area = area;
    }

    public Long getCodigo() {
        return codigo;
    }

    public void setCodigo(Long codigo) {
        this.codigo = codigo;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getArea() {
        return area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public Set<Escola> getEscolas() {
        return escolas;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof CursoTecnico outro)) {
            return false;
        }
        return codigo != null && codigo.equals(outro.codigo);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(codigo);
    }
}
