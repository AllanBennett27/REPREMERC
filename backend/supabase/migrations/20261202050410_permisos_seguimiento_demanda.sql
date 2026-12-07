insert into public."Permisos" (codigo, "Descripcion")
values ('seguimientos.ver', 'Consultar seguimientos de demandas'),
       ('seguimientos.crear', 'Crear seguimientos de demandas'),
       ('seguimientos.editar', 'Editar seguimientos de demandas'),
       ('seguimientos.eliminar', 'Eliminar seguimientos de demandas')
on conflict (codigo) do nothing;

insert into public."RolPermisos" (id_rol, id_permiso)
select r.id_rol, p.id_permiso
from public."Roles" r cross join public."Permisos" p
where r."Descripcion" = 'Administrador'
  and p.codigo in ('seguimientos.ver', 'seguimientos.crear', 'seguimientos.editar', 'seguimientos.eliminar')
on conflict (id_rol, id_permiso) do nothing;

create policy seguimientos_ver on public."SeguimientoDemanda"
for select to authenticated using ((select private.tiene_permiso('seguimientos.ver')));

create policy seguimientos_crear on public."SeguimientoDemanda"
for insert to authenticated with check ((select private.tiene_permiso('seguimientos.crear')));

create policy seguimientos_editar on public."SeguimientoDemanda"
for update to authenticated
using ((select private.tiene_permiso('seguimientos.editar')))
with check ((select private.tiene_permiso('seguimientos.editar')));

create policy seguimientos_eliminar on public."SeguimientoDemanda"
for delete to authenticated using ((select private.tiene_permiso('seguimientos.eliminar')));
