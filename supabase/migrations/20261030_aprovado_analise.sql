-- Atlas Análise v1.1.0: só consome apontamentos aprovados pelo supervisor.
-- Registros com data < 2026-10-26 permanecem visíveis (true); a partir de 26/10 só status='aprovado'.
BEGIN;
CREATE TABLE IF NOT EXISTS public.apontamentos_producao_bkp_20261030 AS TABLE public.apontamentos_producao;

ALTER TABLE public.apontamentos_producao ADD COLUMN IF NOT EXISTS aprovado_analise boolean NOT NULL DEFAULT false;
UPDATE public.apontamentos_producao SET aprovado_analise = true WHERE data < DATE '2026-10-26';
UPDATE public.apontamentos_producao SET aprovado_analise = (status = 'aprovado') WHERE data >= DATE '2026-10-26';
CREATE INDEX IF NOT EXISTS idx_apont_aprovado_analise ON public.apontamentos_producao (aprovado_analise, data);

-- Mantém a coluna em sincronia com o status definido pelo supervisor (sem alterar o app de supervisão)
CREATE OR REPLACE FUNCTION public.fn_sync_aprovado_analise() RETURNS trigger LANGUAGE plpgsql AS $f$
BEGIN
  IF NEW.data >= DATE '2026-10-26' THEN
    NEW.aprovado_analise := (NEW.status = 'aprovado');
  ELSIF TG_OP = 'INSERT' THEN
    NEW.aprovado_analise := true;
  END IF;
  RETURN NEW;
END $f$;
DROP TRIGGER IF EXISTS trg_sync_aprovado_analise ON public.apontamentos_producao;
CREATE TRIGGER trg_sync_aprovado_analise BEFORE INSERT OR UPDATE ON public.apontamentos_producao
  FOR EACH ROW EXECUTE FUNCTION public.fn_sync_aprovado_analise();

CREATE OR REPLACE VIEW public.analise_cadencia_producao AS
WITH operacoes_unicas AS (
         SELECT DISTINCT ON ((upper(TRIM(BOTH FROM operacoes_canonicas.nome)))) operacoes_canonicas.id,
            operacoes_canonicas.codigo,
            operacoes_canonicas.nome,
            operacoes_canonicas.categoria,
            operacoes_canonicas.tipo_maquina,
            operacoes_canonicas.lider,
            operacoes_canonicas.tipo_processo,
            operacoes_canonicas.linha,
            operacoes_canonicas.meta1,
            operacoes_canonicas.meta2,
            operacoes_canonicas.meta3,
            operacoes_canonicas.posto1,
            operacoes_canonicas.posto2,
            operacoes_canonicas.posto3,
            operacoes_canonicas.ativo,
            operacoes_canonicas.created_at,
            operacoes_canonicas.operacao_nome,
            operacoes_canonicas.categoria_nome
           FROM operacoes_canonicas
          ORDER BY (upper(TRIM(BOTH FROM operacoes_canonicas.nome))), operacoes_canonicas.ativo DESC NULLS LAST, operacoes_canonicas.id
        ), dados_calculados_individuais AS (
         SELECT (rp.id)::text AS id,
            rp.data,
            (to_char((rp.data)::timestamp with time zone, 'IW'::text))::integer AS semana,
            (EXTRACT(month FROM rp.data))::integer AS mes,
            (EXTRACT(year FROM rp.data))::integer AS ano,
            rp.operadora_nome,
            rp.hora_extra,
            rp.operacao_nome,
            rp.tipo_maquina,
            rp.lote,
            rp.num_maquina,
            rp.lado,
            rp.horario_inicio,
            rp.horario_termino,
            rp.parada_refeicao,
            COALESCE(rp.producao_conforme, 0) AS producao_conforme,
            COALESCE(rp.retrabalho_proprio, 0) AS retrabalho_proprio,
            COALESCE(rp.retrabalho_terceiro, 0) AS retrabalho_terceiro,
            COALESCE(rp.refugo, 0) AS refugo,
            ((((EXTRACT(hour FROM rp.horario_termino) * (60)::numeric) + EXTRACT(minute FROM rp.horario_termino)) - ((EXTRACT(hour FROM rp.horario_inicio) * (60)::numeric) + EXTRACT(minute FROM rp.horario_inicio))) - ((EXTRACT(hour FROM COALESCE(rp.parada_refeicao, '00:00:00'::time without time zone)) * (60)::numeric) + EXTRACT(minute FROM COALESCE(rp.parada_refeicao, '00:00:00'::time without time zone)))) AS minutos_liquidos
           FROM apontamentos_producao rp
          WHERE rp.aprovado_analise
        )
 SELECT d.id,
    d.data,
    d.operadora_nome,
    d.hora_extra,
    d.operacao_nome,
    d.tipo_maquina,
    d.lote,
    d.num_maquina,
    d.lado,
    d.horario_inicio,
    d.horario_termino,
    d.parada_refeicao,
    d.producao_conforme,
    d.retrabalho_proprio,
    d.retrabalho_terceiro,
    d.refugo,
    d.semana,
    d.mes AS mes2,
    d.ano,
    COALESCE(m.lider, 'supervisor'::text) AS lider,
    COALESCE(m.tipo_processo, 'Costura'::text) AS operacao,
    COALESCE(m.linha,
        CASE
            WHEN (d.operacao_nome ~~* '%orelha%'::text) THEN 'Orelha City'::text
            ELSE 'Forração City'::text
        END) AS linha,
    COALESCE(m.codigo, ''::text) AS sequencia_operacao,
    (COALESCE(m.meta1, (0)::numeric))::integer AS meta1_pecas_hora_1000_kits,
    (COALESCE(m.meta2, (0)::numeric))::integer AS meta2_pecas_hora_1200_kits,
    (COALESCE(m.meta3, (0)::numeric))::integer AS meta3_pecas_hora_1500_kits,
    (COALESCE(m.posto1, (0)::numeric))::integer AS n_posto_meta1,
    (COALESCE(m.posto2, (0)::numeric))::integer AS n_postos_meta2,
    (COALESCE(m.posto3, (0)::numeric))::integer AS n_postos_meta3,
        CASE
            WHEN (COALESCE(m.posto1, (0)::numeric) > (0)::numeric) THEN round((m.meta1 / m.posto1), 1)
            ELSE NULL::numeric
        END AS m1000_pcs_h_posto,
        CASE
            WHEN (COALESCE(m.posto2, (0)::numeric) > (0)::numeric) THEN round((m.meta2 / m.posto2), 1)
            ELSE NULL::numeric
        END AS m1200_pcs_h_posto,
        CASE
            WHEN (COALESCE(m.posto3, (0)::numeric) > (0)::numeric) THEN round((m.meta3 / m.posto3), 1)
            ELSE NULL::numeric
        END AS m1500_pcs_h_posto,
    to_char(((d.minutos_liquidos || ' minutes'::text))::interval, 'HH24:MI:SS'::text) AS tempo_producao,
    round((d.minutos_liquidos / 60.0), 1) AS tempo_producao_decimal,
    round(((d.producao_conforme)::numeric / NULLIF((d.minutos_liquidos / 60.0), (0)::numeric)), 1) AS pecas_hora,
    round(((d.retrabalho_proprio)::numeric / NULLIF((d.minutos_liquidos / 60.0), (0)::numeric)), 1) AS retrab_p_hora,
    round(((d.retrabalho_terceiro)::numeric / NULLIF((d.minutos_liquidos / 60.0), (0)::numeric)), 1) AS retrab_t_hora,
    round((((d.retrabalho_proprio)::numeric / (NULLIF(d.producao_conforme, 0))::numeric) * (100)::numeric), 1) AS pct_retrab_p
   FROM (dados_calculados_individuais d
     LEFT JOIN operacoes_unicas m ON ((upper(TRIM(BOTH FROM m.nome)) = upper(TRIM(BOTH FROM d.operacao_nome)))));

CREATE OR REPLACE VIEW public.analise_grafico_diario AS
SELECT data,
    (EXTRACT(year FROM data))::integer AS ano,
    (to_char((data)::timestamp with time zone, 'IW'::text))::integer AS semana,
    lote,
        CASE
            WHEN (operacao_nome ~~* '%costurar alma frontal%'::text) THEN 'Forração'::text
            WHEN (operacao_nome ~~* '%fechamento%orelha%'::text) THEN 'Orelha'::text
            ELSE 'Outros'::text
        END AS linha_producao,
    sum(COALESCE(producao_conforme, 0)) AS total_producao,
    sum(COALESCE(retrabalho_proprio, 0)) AS total_retrabalho_p,
    sum(COALESCE(retrabalho_terceiro, 0)) AS total_retrabalho_t,
    (sum(COALESCE(refugo, 0)))::integer AS total_refugo
   FROM apontamentos_producao
  WHERE aprovado_analise AND ((operacao_nome ~~* '%costurar alma frontal%'::text) OR (operacao_nome ~~* '%fechamento%orelha%'::text))
  GROUP BY data, ((EXTRACT(year FROM data))::integer), (to_char((data)::timestamp with time zone, 'IW'::text))::integer, lote,
        CASE
            WHEN (operacao_nome ~~* '%costurar alma frontal%'::text) THEN 'Forração'::text
            WHEN (operacao_nome ~~* '%fechamento%orelha%'::text) THEN 'Orelha'::text
            ELSE 'Outros'::text
        END;

CREATE OR REPLACE VIEW public.analise_grafico_semanal AS
SELECT (EXTRACT(year FROM data))::integer AS ano,
    (to_char((data)::timestamp with time zone, 'IW'::text))::integer AS semana,
    lote,
        CASE
            WHEN (operacao_nome ~~* '%costurar alma frontal%'::text) THEN 'Forração'::text
            WHEN (operacao_nome ~~* '%fechamento%orelha%'::text) THEN 'Orelha'::text
            ELSE 'Outros'::text
        END AS linha_producao,
    sum(COALESCE(producao_conforme, 0)) AS total_producao,
    sum(COALESCE(retrabalho_proprio, 0)) AS total_retrabalho_p,
    sum(COALESCE(retrabalho_terceiro, 0)) AS total_retrabalho_t
   FROM apontamentos_producao
  WHERE aprovado_analise AND ((operacao_nome ~~* '%costurar alma frontal%'::text) OR (operacao_nome ~~* '%fechamento%orelha%'::text))
  GROUP BY ((EXTRACT(year FROM data))::integer), (to_char((data)::timestamp with time zone, 'IW'::text))::integer, lote,
        CASE
            WHEN (operacao_nome ~~* '%costurar alma frontal%'::text) THEN 'Forração'::text
            WHEN (operacao_nome ~~* '%fechamento%orelha%'::text) THEN 'Orelha'::text
            ELSE 'Outros'::text
        END;

CREATE OR REPLACE VIEW public.analise_mapa_lotes_semanas AS
SELECT DISTINCT lote,
    (to_char((data)::timestamp with time zone, 'IW'::text))::integer AS semana,
    (EXTRACT(year FROM data))::integer AS ano,
        CASE
            WHEN (operacao_nome ~~* '%costurar alma frontal%'::text) THEN 'Forração'::text
            WHEN (operacao_nome ~~* '%fechamento%orelha%'::text) THEN 'Orelha'::text
            ELSE 'Outros'::text
        END AS linha_producao
   FROM apontamentos_producao
  WHERE aprovado_analise AND ((lote IS NOT NULL) AND (lote <> ''::text) AND (lote <> 'Sem Lote'::text) AND (lote <> '0'::text) AND ((operacao_nome ~~* '%costurar alma frontal%'::text) OR (operacao_nome ~~* '%fechamento%orelha%'::text)))
  ORDER BY ((EXTRACT(year FROM data))::integer) DESC, (to_char((data)::timestamp with time zone, 'IW'::text))::integer DESC, lote;

CREATE OR REPLACE VIEW public.analise_matriz_producao AS
WITH dados_base AS (
         SELECT rp.data,
            (to_char((rp.data)::timestamp with time zone, 'IW'::text))::integer AS semana,
            (EXTRACT(month FROM rp.data))::integer AS mes2,
            (EXTRACT(year FROM rp.data))::integer AS ano,
            rp.operadora_nome,
            rp.operacao_nome,
            rp.producao_conforme,
            ((((EXTRACT(hour FROM rp.horario_termino) * (60)::numeric) + EXTRACT(minute FROM rp.horario_termino)) - ((EXTRACT(hour FROM rp.horario_inicio) * (60)::numeric) + EXTRACT(minute FROM rp.horario_inicio))) - ((EXTRACT(hour FROM COALESCE(rp.parada_refeicao, '00:00:00'::time without time zone)) * (60)::numeric) + EXTRACT(minute FROM COALESCE(rp.parada_refeicao, '00:00:00'::time without time zone)))) AS minutos_liquidos
           FROM apontamentos_producao rp
          WHERE rp.aprovado_analise
        )
 SELECT ano,
    mes2,
    semana,
    operadora_nome,
    operacao_nome,
    sum(producao_conforme) AS prod_total,
    round((sum(minutos_liquidos) / 60.0), 1) AS total_horas_decimais,
    count(DISTINCT data) AS qtd_dias_trabalhados,
    count(DISTINCT semana) AS qtd_semanas_trabalhadas,
    count(DISTINCT mes2) AS qtd_meses_trabalhados
   FROM dados_base
  GROUP BY ano, mes2, semana, operadora_nome, operacao_nome;

CREATE OR REPLACE VIEW public.analise_ritmo_producao_operadora AS
SELECT (EXTRACT(year FROM data))::integer AS ano,
    (EXTRACT(week FROM data))::integer AS semana,
    upper(TRIM(BOTH FROM operadora_nome)) AS operadora_nome,
    upper(TRIM(BOTH FROM operacao_nome)) AS operacao_nome,
    sum(COALESCE(producao_conforme, 0)) AS total_pecas_semana,
    count(DISTINCT
        CASE
            WHEN (COALESCE(producao_conforme, 0) > 0) THEN data
            ELSE NULL::date
        END) AS dias_trabalhados,
        CASE
            WHEN (count(DISTINCT
            CASE
                WHEN (COALESCE(producao_conforme, 0) > 0) THEN data
                ELSE NULL::date
            END) > 0) THEN ((sum(COALESCE(producao_conforme, 0)))::numeric / (count(DISTINCT
            CASE
                WHEN (COALESCE(producao_conforme, 0) > 0) THEN data
                ELSE NULL::date
            END))::numeric)
            ELSE (0)::numeric
        END AS media_pecas_dia,
        CASE
            WHEN (count(DISTINCT
            CASE
                WHEN (COALESCE(producao_conforme, 0) > 0) THEN data
                ELSE NULL::date
            END) > 0) THEN (((sum(COALESCE(producao_conforme, 0)))::numeric / (count(DISTINCT
            CASE
                WHEN (COALESCE(producao_conforme, 0) > 0) THEN data
                ELSE NULL::date
            END))::numeric) * (5)::numeric)
            ELSE (0)::numeric
        END AS media_pecas_semana,
        CASE
            WHEN (count(DISTINCT
            CASE
                WHEN (COALESCE(producao_conforme, 0) > 0) THEN data
                ELSE NULL::date
            END) > 0) THEN ((((sum(COALESCE(producao_conforme, 0)))::numeric / (count(DISTINCT
            CASE
                WHEN (COALESCE(producao_conforme, 0) > 0) THEN data
                ELSE NULL::date
            END))::numeric) * (5)::numeric) * (4)::numeric)
            ELSE (0)::numeric
        END AS media_pecas_mes,
    sum(
        CASE
            WHEN ((horario_termino IS NOT NULL) AND (horario_inicio IS NOT NULL)) THEN GREATEST((0)::numeric, ((EXTRACT(epoch FROM (horario_termino - horario_inicio)) - COALESCE(EXTRACT(epoch FROM parada_refeicao), (0)::numeric)) / 3600.0))
            ELSE (0)::numeric
        END) AS total_horas_semana,
        CASE
            WHEN (sum(
            CASE
                WHEN ((horario_termino IS NOT NULL) AND (horario_inicio IS NOT NULL)) THEN GREATEST((0)::numeric, ((EXTRACT(epoch FROM (horario_termino - horario_inicio)) - COALESCE(EXTRACT(epoch FROM parada_refeicao), (0)::numeric)) / 3600.0))
                ELSE (0)::numeric
            END) > (0)::numeric) THEN ((sum(COALESCE(producao_conforme, 0)))::numeric / sum(
            CASE
                WHEN ((horario_termino IS NOT NULL) AND (horario_inicio IS NOT NULL)) THEN GREATEST((0)::numeric, ((EXTRACT(epoch FROM (horario_termino - horario_inicio)) - COALESCE(EXTRACT(epoch FROM parada_refeicao), (0)::numeric)) / 3600.0))
                ELSE (0)::numeric
            END))
            WHEN (count(DISTINCT
            CASE
                WHEN (COALESCE(producao_conforme, 0) > 0) THEN data
                ELSE NULL::date
            END) > 0) THEN (((sum(COALESCE(producao_conforme, 0)))::numeric / (count(DISTINCT
            CASE
                WHEN (COALESCE(producao_conforme, 0) > 0) THEN data
                ELSE NULL::date
            END))::numeric) / 8.47)
            ELSE (0)::numeric
        END AS media_pecas_hora
   FROM apontamentos_producao
  WHERE aprovado_analise AND ((operadora_nome IS NOT NULL) AND (operacao_nome IS NOT NULL))
  GROUP BY (EXTRACT(year FROM data)), (EXTRACT(week FROM data)), (upper(TRIM(BOTH FROM operadora_nome))), (upper(TRIM(BOTH FROM operacao_nome)));

CREATE OR REPLACE VIEW public.analise_media_t30_processo AS
WITH max_date_cte AS (
         SELECT COALESCE(max(apontamentos_producao.data), CURRENT_DATE) AS max_data
           FROM apontamentos_producao
          WHERE aprovado_analise
        ), t30_data AS (
         SELECT upper(TRIM(BOTH FROM regexp_replace(c.operacao_nome, '\s+'::text, ' '::text, 'g'::text))) AS operacao_nome,
            c.producao_conforme,
            c.tempo_producao_decimal,
            c.data,
            c.semana
           FROM (analise_cadencia_producao c
             CROSS JOIN max_date_cte m)
          WHERE ((c.data >= (m.max_data - '30 days'::interval)) AND (c.data <= m.max_data) AND (c.operacao_nome IS NOT NULL) AND (TRIM(BOTH FROM c.operacao_nome) <> ''::text))
        )
 SELECT operacao_nome,
    sum(producao_conforme) AS total_producao,
    round(sum(tempo_producao_decimal), 1) AS total_tempo,
        CASE
            WHEN (sum(tempo_producao_decimal) > (0)::numeric) THEN round(((sum(producao_conforme))::numeric / sum(tempo_producao_decimal)), 2)
            ELSE (0)::numeric
        END AS media_pecas_hora,
        CASE
            WHEN (count(DISTINCT data) > 0) THEN round(((sum(producao_conforme))::numeric / (count(DISTINCT data))::numeric), 2)
            ELSE (0)::numeric
        END AS media_pecas_dia,
        CASE
            WHEN (count(DISTINCT semana) > 0) THEN round(((sum(producao_conforme))::numeric / (count(DISTINCT semana))::numeric), 2)
            ELSE (0)::numeric
        END AS media_pecas_semana,
    sum(producao_conforme) AS media_pecas_mes
   FROM t30_data
  GROUP BY operacao_nome;

CREATE OR REPLACE VIEW public.analise_media_t30_operadora_processo AS
WITH max_date_cte AS (
         SELECT COALESCE(max(apontamentos_producao.data), CURRENT_DATE) AS max_data
           FROM apontamentos_producao
          WHERE aprovado_analise
        ), t30_data AS (
         SELECT upper(TRIM(BOTH FROM regexp_replace(c.operadora_nome, '\s+'::text, ' '::text, 'g'::text))) AS operadora_nome,
            upper(TRIM(BOTH FROM regexp_replace(c.operacao_nome, '\s+'::text, ' '::text, 'g'::text))) AS operacao_nome,
            c.producao_conforme,
            c.tempo_producao_decimal,
            c.data,
            c.semana
           FROM (analise_cadencia_producao c
             CROSS JOIN max_date_cte m)
          WHERE ((c.data >= (m.max_data - '30 days'::interval)) AND (c.data <= m.max_data) AND (c.operacao_nome IS NOT NULL) AND (TRIM(BOTH FROM c.operacao_nome) <> ''::text) AND (c.operadora_nome IS NOT NULL) AND (TRIM(BOTH FROM c.operadora_nome) <> ''::text))
        )
 SELECT operadora_nome,
    operacao_nome,
    sum(producao_conforme) AS total_producao,
    round(sum(tempo_producao_decimal), 1) AS total_tempo,
        CASE
            WHEN (sum(tempo_producao_decimal) > (0)::numeric) THEN round(((sum(producao_conforme))::numeric / sum(tempo_producao_decimal)), 2)
            ELSE (0)::numeric
        END AS media_pecas_hora,
        CASE
            WHEN (count(DISTINCT data) > 0) THEN round(((sum(producao_conforme))::numeric / (count(DISTINCT data))::numeric), 2)
            ELSE (0)::numeric
        END AS media_pecas_dia,
        CASE
            WHEN (count(DISTINCT semana) > 0) THEN round(((sum(producao_conforme))::numeric / (count(DISTINCT semana))::numeric), 2)
            ELSE (0)::numeric
        END AS media_pecas_semana,
    sum(producao_conforme) AS media_pecas_mes
   FROM t30_data
  GROUP BY operadora_nome, operacao_nome;

COMMIT;
