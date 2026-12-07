create policy historial_demanda_ver on public."HistorialDemanda"
for select to authenticated using ((select private.tiene_permiso('seguimientos.ver')));

create policy historial_demanda_comentar on public."HistorialDemanda"
for insert to authenticated with check (
  (select private.tiene_permiso('seguimientos.editar'))
  and "Fecha" = (current_timestamp at time zone 'America/Tegucigalpa')::date
);

create index if not exists historial_demanda_seguimiento_fecha_idx
on public."HistorialDemanda" (id_seguimiento_demanda, "Fecha" desc, id_historial_demanda desc);

create function public.registrar_comentario_demanda(
  p_seguimiento bigint,
  p_estado_anterior bigint,
  p_estado bigint,
  p_comentario text
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  estado_actual bigint;
begin
  if p_comentario is null or pg_catalog.btrim(p_comentario) = '' then
    raise exception 'El comentario es obligatorio.' using errcode = '22023';
  end if;

  select id_tipo_seguimiento into estado_actual
  from public."SeguimientoDemanda"
  where id_seguimiento_demanda = p_seguimiento
  for update;

  if not found then
    raise exception 'No se pudo acceder al seguimiento.' using errcode = '42501';
  end if;

  if estado_actual is distinct from p_estado_anterior then
    raise exception 'El estado fue actualizado por otra sesion.' using errcode = '40001';
  end if;

  update public."SeguimientoDemanda"
  set id_tipo_seguimiento = p_estado
  where id_seguimiento_demanda = p_seguimiento;

  if not found then
    raise exception 'No se pudo actualizar el seguimiento.' using errcode = '42501';
  end if;

  insert into public."HistorialDemanda" (id_seguimiento_demanda, "Fecha", "Comentario")
  values (p_seguimiento, (current_timestamp at time zone 'America/Tegucigalpa')::date, pg_catalog.btrim(p_comentario));
end;
$$;

revoke execute on function public.registrar_comentario_demanda(bigint, bigint, bigint, text) from public, anon;
grant execute on function public.registrar_comentario_demanda(bigint, bigint, bigint, text) to authenticated;
