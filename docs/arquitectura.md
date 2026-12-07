# Arquitectura de REPREMERC

REPREMERC es una aplicación interna para que el personal de un bufete administre clientes, proveedores, catálogos, seguimientos de demandas y comentarios de expedientes. El acceso a cada operación depende de los permisos de la cuenta.

## C4 · Contexto

```mermaid
C4Context
  Person(personal, "Personal del bufete", "Consulta y registra información según los permisos asignados.")
  Person(admin, "Administrador", "Gestiona las invitaciones y los accesos del equipo.")
  System(repremerc, "REPREMERC", "Gestiona clientes, catálogos y seguimientos de demandas.")
  System_Ext(supabase, "Supabase", "Proporciona autenticación, API de datos y PostgreSQL gestionado.")
  Rel(personal, repremerc, "Usa desde el navegador")
  Rel(admin, repremerc, "Administra registros con una cuenta autorizada")
  Rel(admin, supabase, "Gestiona invitaciones y accesos")
  Rel(repremerc, supabase, "Autentica usuarios y opera sobre datos autorizados", "HTTPS")
```

## C4 · Contenedores y servicios

```mermaid
flowchart LR
  Personal["Personal del bufete"]
  subgraph Repremerc["REPREMERC"]
    Vue["Aplicación web · Vue 3 y Vite<br/>Vistas, formularios y servicios de datos"]
  end
  subgraph Supabase["Supabase gestionado"]
    Auth["Supabase Auth<br/>Invitaciones y sesiones"]
    API["API de datos<br/>Tablas y funciones RPC"]
    DB["PostgreSQL<br/>Datos, restricciones y políticas RLS"]
  end
  Personal -->|"Usa el navegador"| Vue
  Vue -->|"Inicia sesión y acepta invitaciones"| Auth
  Auth -->|"Entrega la sesión"| Vue
  Vue -->|"Envía solicitudes con la sesión"| API
  API -->|"Ejecuta operaciones bajo el rol de la sesión"| DB
```

## Responsabilidades y flujos

- `frontend/src/views/` contiene las pantallas de cada módulo. `frontend/src/components/` concentra los formularios, selectores y elementos de interfaz reutilizables. `frontend/src/services/` hace las consultas y operaciones de datos mediante el cliente de Supabase.
- `backend/supabase/migrations/` registra cambios SQL, como los permisos de seguimiento y las políticas y función del historial. En esta arquitectura, la lógica de servidor de esos flujos se ejecuta en Supabase.
- Al iniciar sesión, el navegador recibe una sesión de Supabase Auth. La API de datos usa esa sesión para aplicar las políticas de seguridad por filas (RLS). La clave publicable identifica el proyecto desde el navegador y el permiso depende de la sesión y de las políticas.
- Al guardar un comentario, el frontend llama a `registrar_comentario_demanda`. PostgreSQL actualiza el estado y agrega el comentario en una sola operación. La base de datos asigna la fecha según la hora de Tegucigalpa.

## Decisiones relacionadas

- [ADR-001 · Usar PostgreSQL gestionado en Supabase para la persistencia de REPREMERC](adr/ADR-001-persistencia.md)
- [ADR-002 · Usar Supabase Auth con acceso por invitación y permisos por rol](adr/ADR-002-auth.md)
