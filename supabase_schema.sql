-- Ejecutar este script en el editor SQL de Supabase

create table if not exists public.print_jobs (
    id uuid default gen_random_uuid() primary key,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    job_datetime timestamp with time zone not null,
    job_name text not null,
    user_name text not null,
    has_substrate boolean default false,
    paper_type text not null, -- bond, opalina, adhesivo, otro
    paper_size text not null, -- a3, carta, oficio, otro
    cost_center text not null, -- departamento
    area text not null default '',
    quantity integer not null default 1,
    user_email text,
    signature text, -- base64 image
    borrow_pantonera boolean default false,
    borrow_guillotina boolean default false,
    status text default 'completed'
);

-- Habilitar RLS (Row Level Security)
alter table public.print_jobs enable row level security;

-- Crear política para permitir la inserción anónima (si no hay autenticación requerida)
create policy "Permitir inserción pública"
on public.print_jobs for insert
with check (true);

-- Crear política para permitir lectura pública (para mostrar el historial)
create policy "Permitir lectura pública"
on public.print_jobs for select
using (true);
