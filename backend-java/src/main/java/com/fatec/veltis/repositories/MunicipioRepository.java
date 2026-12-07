package com.fatec.veltis.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.fatec.veltis.entities.Municipio;

public interface MunicipioRepository extends JpaRepository<Municipio, String> {

    List<Municipio> findAllByOrderByNomeAsc();
}
