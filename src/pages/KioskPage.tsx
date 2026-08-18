import React, { useEffect, useState } from 'react';
import { PrintForm } from '../components/PrintForm';
import { HistoryPanel } from '../components/HistoryPanel';
import type { PrintJob } from '../types';
import { supabase } from '../services/supabase';
import { History, Printer } from 'lucide-react';

export const KioskPage: React.FC = () => {
    const [jobs, setJobs] = useState<PrintJob[]>([]);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        fetchJobs();

        // Set up realtime subscription
        const subscription = supabase
            .channel('public:print_jobs')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'print_jobs' }, () => {
                fetchJobs();
            })
            .subscribe();

        return () => {
            supabase.removeChannel(subscription);
        };
    }, []);

    const fetchJobs = async () => {
        try {
            const { data, error } = await supabase
                .from('print_jobs')
                .select('*')
                .order('job_datetime', { ascending: false });

            if (error) {
                console.warn('Supabase fetch error (quizás no está configurado aún):', error);
                return;
            }
            setJobs(data || []);
        } catch (err) {
            console.error('Error fetching jobs:', err);
        }
    };

    const handlePrintSubmit = async (data: PrintJob) => {
        setIsSubmitting(true);
        try {
            const payload = {
                ...data,
                user_email: data.user_email || null,
            };

            const supabaseConfigured =
                Boolean(import.meta.env.VITE_SUPABASE_URL) &&
                !String(import.meta.env.VITE_SUPABASE_URL).includes('tu-proyecto');

            if (supabaseConfigured) {
                const { error } = await supabase.from('print_jobs').insert(payload);
                if (error) throw error;
            } else if (window.location.protocol !== 'file:') {
                const apiHost = window.location.hostname || 'localhost';
                const controller = new AbortController();
                const timeoutId = window.setTimeout(() => controller.abort(), 4000);
                try {
                    const response = await fetch(`http://${apiHost}:5000/api/submit-job`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload),
                        signal: controller.signal
                    });

                    if (!response.ok) {
                        const errorData = await response.json().catch(() => ({}));
                        throw new Error(errorData.error || 'Error del servidor al procesar registro');
                    }
                } catch (apiError) {
                    console.warn('Servidor local no disponible. El registro se mostrará en este dispositivo.', apiError);
                } finally {
                    window.clearTimeout(timeoutId);
                }
            }

            setJobs((prev) => [{ ...data, id: crypto.randomUUID() }, ...prev]);
            fetchJobs();
        } catch (err: any) {
            console.error('Error in submission:', err);
            alert("Aviso: No se pudo completar el registro. " + err.message);
            throw err; // Evita que se muestre mensaje de éxito en UI
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSendEmail = async (email: string) => {
        try {
            const apiHost = window.location.hostname || 'localhost';
            const body = `Hola,\n\nSe ha solicitado la revisión de las impresiones desde el Kiosco.\n\nSaludos.`;
            const subject = `Reporte de Impresiones - Kiosco`;

            const response = await fetch(`http://${apiHost}:5000/api/send-report`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, subject, body })
            });

            if (!response.ok) throw new Error('Error al enviar el correo');

            alert(`Reporte enviado con éxito a ${email} (con copia a daniel.angulo@challenger.co)`);
        } catch (err: any) {
            console.error('Error sending email:', err);
            alert(`No se pudo enviar el correo: ${err.message}`);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col relative w-full overflow-x-hidden">
            {/* Header Fijo */}
            <header className="bg-white shadow-sm px-4 sm:px-6 py-4 flex justify-between items-center sticky top-0 z-20">
                <div className="flex items-center space-x-3 text-blue-700">
                    <div className="bg-blue-600 p-2 rounded-lg">
                        <Printer size={24} className="text-white" />
                    </div>
                    <h1 className="text-xl font-bold tracking-tight text-gray-800">ImpreKiosk</h1>
                </div>
                <button
                    onClick={() => setIsHistoryOpen(true)}
                    className="flex items-center space-x-2 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 px-5 rounded-full transition-colors font-medium text-sm border border-slate-200"
                >
                    <History size={18} />
                    <span className="hidden sm:inline">Ver Historial</span>
                </button>
            </header>

            {/* Main Content */}
            <main className="flex-1 p-4 sm:p-6 flex items-center justify-center pt-8 sm:pt-12 pb-20">
                <PrintForm onSubmit={handlePrintSubmit} isLoading={isSubmitting} />
            </main>

            {/* Footer info (opcional para LAN) */}
            <footer className="text-center p-4 text-xs text-slate-400">
                Kiosco Local de Impresiones &copy; {new Date().getFullYear()}
            </footer>

            {/* Slide History Panel */}
            <HistoryPanel
                jobs={jobs}
                isOpen={isHistoryOpen}
                onClose={() => setIsHistoryOpen(false)}
                onSendEmail={handleSendEmail}
            />
        </div>
    );
};
