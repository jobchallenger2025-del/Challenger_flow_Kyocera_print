import { createClient } from '@supabase/supabase-js';

// Asegúrate de crear un archivo .env en la raíz del proyecto impresiones-kiosco con estas variables:
// VITE_SUPABASE_URL=tu-url-aqui
// VITE_SUPABASE_ANON_KEY=tu-anon-key-aqui

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://tu-proyecto.supabase.co';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'tu-anon-key';

export const supabase = createClient(supabaseUrl, supabaseKey);
