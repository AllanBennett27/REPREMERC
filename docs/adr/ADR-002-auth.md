# Usar Supabase Auth con acceso por invitación y permisos por rol

## Contexto

REPREMERC maneja datos de clientes y expedientes. El personal del bufete necesita acceso individual y el administrador debe poder definir qué operaciones puede hacer cada cuenta. Las reglas de acceso deben aplicarse cuando la API recibe la solicitud, incluso si la solicitud se origina fuera de los formularios de Vue.

## Decisión

Usar Supabase Auth para iniciar sesión con correo y contraseña. El flujo previsto para incorporar personal parte de una invitación enviada por un administrador de Supabase. La persona invitada abre el enlace y define su contraseña en REPREMERC. Para operar exclusivamente por invitación, el proyecto de Supabase debe tener deshabilitado el registro público.

Las tablas `Roles`, `Permisos`, `RolPermisos` y `UsuarioRoles` relacionan las cuentas con sus permisos. Las políticas RLS comprueban los permisos al consultar o modificar datos. Por ejemplo, el módulo de seguimiento comprueba permisos distintos para consultar, crear, editar y eliminar.

## Consecuencias

- El bufete puede incorporar personal de forma controlada y asignar acceso según sus responsabilidades.
- Un administrador debe gestionar las invitaciones y la asignación de roles en Supabase. El flujo de incorporación depende de que se entregue el correo y de que la URL configurada lleve a REPREMERC.
- Los módulos nuevos requieren políticas de acceso acordes con sus operaciones. La configuración del registro público se gestiona en Supabase.
