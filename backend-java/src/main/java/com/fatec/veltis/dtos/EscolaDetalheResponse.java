package com.fatec.veltis.dtos;

import java.util.List;

public record EscolaDetalheResponse(
        Long codigoInep,
        String nome,
        String tipo,
        String dependencia,
        String situacao,
        String endereco,
        String cep,
        String telefone,
        boolean ofereceEnsinoMedio,
        MunicipioResumoResponse municipio,
        LocalizacaoResponse localizacao,
        List<CursoTecnicoResponse> cursosTecnicos) {
}
