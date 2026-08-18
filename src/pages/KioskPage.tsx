import React, { useEffect, useState } from 'react';
import { PrintForm } from '../components/PrintForm';
import { HistoryPanel } from '../components/HistoryPanel';
import type { PrintJob } from '../types';
import { savePrintJob, subscribePrintJobs } from '../services/firebase';
import { History, Printer } from 'lucide-react';

export const KioskPage: React.FC = () => {
    const [jobs, setJobs] = useState<PrintJob[]>([]);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        let unsubscribe: () => void = () => undefined;

        try {
            unsubscribe = subscribePrintJobs((nextJobs) => {
                setJobs(Array.isArray(nextJobs) ? nextJobs : []);
            });
        } catch (error) {
            console.error('Error al conectar el historial con Firebase:', error);
        }

        return () => {
            try {
                unsubscribe();
            } catch (error) {
                console.error('Error al cerrar la suscripción de Firebase:', error);
            }
        };
    }, []);

    const handlePrintSubmit = async (data: PrintJob) => {
        setIsSubmitting(true);
        try {
            await savePrintJob(data);
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Error de Firebase';
            console.error('Error in submission:', err);
            alert('Aviso: No se pudo completar el registro. ' + message);
            throw err;
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSendEmail = async (email: string) => {
        try {
            if (window.location.protocol === 'https:') {
                throw new Error('El envío de correo no está disponible en producción. Usa Descargar Excel.');
            }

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
        } catch (err: unknown) {
            const message = err instanceof Error ? err.message : 'Error al enviar el correo';
            console.error('Error sending email:', err);
            alert(`No se pudo enviar el correo: ${message}`);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col relative w-full overflow-x-hidden">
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

            <main className="flex-1 p-4 sm:p-6 flex items-center justify-center pt-8 sm:pt-12 pb-20">
                <PrintForm onSubmit={handlePrintSubmit} isLoading={isSubmitting} />
            </main>

            <footer className="text-center p-4 text-xs text-slate-400">
                Kiosco Local de Impresiones &copy; {new Date().getFullYear()}
            </footer>

            <HistoryPanel
                jobs={jobs}
                isOpen={isHistoryOpen}
                onClose={() => setIsHistoryOpen(false)}
                onSendEmail={handleSendEmail}
            />
        </div>
    );
};
