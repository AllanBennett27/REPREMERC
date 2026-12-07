# Usar PostgreSQL gestionado en Supabase para la persistencia de REPREMERC

## Contexto

El bufete necesita una base de datos compartida que relacione clientes, catálogos, seguimientos y comentarios. Actualizar el estado de una demanda y registrar el comentario asociado requiere consistencia. El equipo prioriza dedicar su tiempo al sistema del bufete y reducir el trabajo de operar la infraestructura de la base de datos.

## Decisión

Usar PostgreSQL gestionado en Supabase como fuente de datos de REPREMERC. Los servicios de Vue consultan la API con la sesión del usuario. PostgreSQL aplica claves foráneas, validaciones y políticas RLS. Las operaciones que deben completarse juntas, como actualizar el estado y agregar un comentario, se ejecutan mediante una función en la base de datos. Los cambios SQL que forman parte del producto se registran en `backend/supabase/migrations/`.

## Consecuencias

- El equipo reduce el trabajo de administrar la infraestructura de PostgreSQL y puede mantener en un lugar las restricciones, los permisos y las operaciones transaccionales.
- El bufete cede parte del control directo sobre la infraestructura y depende de la conectividad y la disponibilidad de Supabase. Una futura migración tendría que adaptar las integraciones con su API y autenticación.
- El intercambio vale la pena para el bufete porque permite concentrar el desarrollo y el mantenimiento en el registro de clientes y el seguimiento de demandas, con reglas de integridad aplicadas en la base compartida.
