# ImpreKiosk - Control de Impresiones por QR

Aplicación en React + TypeScript + Vite, diseñada para llevar un control de impresiones en una máquina kioscera conectada a Supabase.

## 🚀 Cómo Iniciar

1. Abre una terminal en esta carpeta (`impresiones-kiosco`).
2. Ejecuta el comando para instalar las dependencias (si no se instalaron correctamente antes):
   ```bash
   npm install
   ```
3. Ejecuta el servidor de desarrollo:
   ```bash
   npm run dev -- --host
   ```
   *(El flag `--host` permite que otros dispositivos en tu red local WiFi/Ethernet puedan acceder a la app).*

## 🗄️ Base de Datos (Supabase)

1. Entra a [Supabase](https://supabase.com) y crea un proyecto.
2. Ejecuta el archivo `supabase_schema.sql` (incluido en esta carpeta) en el SQL Editor de Supabase para crear la tabla `print_jobs`.
3. En la raíz de este proyecto, crea un archivo llamado `.env` con tus credenciales:
   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-anon-key
   ```
   *(Opcional: puedes pegarlas directamente en `src/services/supabase.ts`)*.

## 📱 Cómo generar el Código QR (Uso en Red Local)

Si no quieres subir tu aplicación a internet y prefieres que funcione únicamente en la red de tu empresa (LAN):

1. Al ejecutar `npm run dev -- --host`, en la terminal verás una línea que dice `Network: http://192.168.X.X:5173/` (esta es la IP local de tu PC).
2. Entra a un generador de QR gratuito como [QR Code Generator](https://www.qr-code-generator.com/) o desde Chrome (click derecho > "Crear código QR para esta página").
3. Introduce la URL exacta de tu "Network" (ej. `http://192.168.1.50:5173/`).
4. Imprime el QR y pégalo en la máquina láser.
5. **Cualquier empleado** conectado al mismo WiFi, al escanear el QR con su celular, entrará automáticamente a **ImpreKiosk** y su registro irá a la base de la aplicación.

## 🎯 Tecnologías Utilizadas
- **React 18 + TypeScript + Vite** (Performance y tipado fuerte)
- **TailwindCSS** (Diseño moderno y mobile-first)
- **Supabase** (Backend as a Service - Base de datos PostgreSQL en tiempo real)
- **XLSX** (Generación de hojas de cálculo de Excel)
- **React Hook Form** (Manejo eficiente de estados del formulario)
- **Lucide React** (Iconografía limpia)
