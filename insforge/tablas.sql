-- Tablas de Café Cumbre en InsForge.
-- Cómo usarlo: Dashboard de InsForge → Database → SQL Editor, pegar todo y ejecutar.
--
-- La página web usa la anon key (pública). Por seguridad, el público SOLO puede
-- INSERTAR filas: no puede leer, modificar ni borrar los datos de otros clientes.

create table if not exists mensajes (
  id         bigserial primary key,
  creado     timestamptz not null default now(),
  mensaje    text not null check (char_length(mensaje) <= 500),
  intencion  text check (char_length(intencion) <= 40)
);

create table if not exists pedidos (
  id         bigserial primary key,
  creado     timestamptz not null default now(),
  detalle    text not null check (char_length(detalle) <= 1000),
  total      integer not null check (total > 0 and total < 1000000)
);

alter table mensajes enable row level security;
alter table pedidos  enable row level security;

revoke select, update, delete, truncate on mensajes, pedidos from anon;
grant insert on mensajes, pedidos to anon;
grant usage on sequence mensajes_id_seq, pedidos_id_seq to anon;

drop policy if exists "publico_inserta_mensajes" on mensajes;
create policy "publico_inserta_mensajes" on mensajes for insert to anon with check (true);

drop policy if exists "publico_inserta_pedidos" on pedidos;
create policy "publico_inserta_pedidos" on pedidos for insert to anon with check (true);
