import React, { useState } from 'react';
import type { PrintJob } from '../types';
import { Download, Mail, ChevronRight, History } from 'lucide-react';
import { exportToExcel } from '../utils/exportExcel';
import { formatJobDate } from '../utils/dates';

interface HistoryPanelProps {
    jobs: PrintJob[];
    isOpen: boolean;
    onClose: () => void;
    onSendEmail: (email: string) => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ jobs, isOpen, onClose, onSendEmail }) => {
    const [showEmailForm, setShowEmailForm] = useState(false);
    const [email, setEmail] = useState('');

    const handleExport = () => {
        try {
            exportToExcel(jobs);
        } catch (error) {
            console.error('Error al exportar Excel:', error);
            alert('No se pudo descargar el Excel. Inténtalo de nuevo.');
        }
    };

    const handleEmailSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (email) {
            onSendEmail(email);
            setShowEmailForm(false);
            setEmail('');
        }
    };

    return (
        <>
            {/* Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Slide Panel */}
            <div
                className={`fixed top-0 right-0 h-full w-full sm:w-2/3 md:w-1/2 lg:w-2/5 md:max-w-md bg-gray-50 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isOpen ? 'translate-x-0' : 'translate-x-full'
                    }`}
            >
                {/* Header */}
                <div className="bg-white p-5 border-b flex items-center justify-between sticky top-0 z-10">
                    <div className="flex items-center space-x-3">
                        <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                            <History size={24} />
                        </div>
                        <h2 className="text-xl font-bold text-gray-800">Historial</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <ChevronRight size={28} className="text-gray-600" />
                    </button>
                </div>

                {/* Actions */}
                <div className="p-5 bg-white border-b flex flex-col gap-3">
                    <div className="flex gap-2">
                        <button
                            onClick={handleExport}
                            className="flex-1 flex items-center justify-center space-x-2 bg-green-600 hover:bg-green-700 text-white py-2.5 px-4 rounded-lg transition-colors font-medium text-sm"
                        >
                            <Download size={18} />
                            <span>Descargar Excel</span>
                        </button>
                        <button
                            onClick={() => setShowEmailForm(!showEmailForm)}
                            className={`flex-1 flex items-center justify-center space-x-2 py-2.5 px-4 rounded-lg transition-colors font-medium text-sm border-2 ${showEmailForm ? 'bg-blue-50 border-blue-600 text-blue-700' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300'}`}
                        >
                            <Mail size={18} className={showEmailForm ? 'text-blue-600' : 'text-gray-500'} />
                            <span>Enviar Reporte</span>
                        </button>
                    </div>

                    {/* Email Form */}
                    {showEmailForm && (
                        <form onSubmit={handleEmailSubmit} className="flex space-x-2 mt-2 pt-4 border-t border-dashed">
                            <input
                                type="email"
                                placeholder="correo@empresa.com"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                            />
                            <button
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium transition-colors text-sm"
                            >
                                Enviar
                            </button>
                        </form>
                    )}
                </div>

                {/* Table/List View */}
                <div className="flex-1 overflow-y-auto p-5">
                    {!isOpen ? null : jobs.length === 0 ? (
                        <div className="text-center text-gray-500 mt-10 py-10 bg-white rounded-xl border border-dashed">
                            <History className="mx-auto h-12 w-12 text-gray-300 mb-3" />
                            <p>No hay registros de impresión.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {jobs.map((job, idx) => (
                                <div key={job.id || idx} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className="font-semibold text-gray-800 text-lg leading-tight">{job.job_name}</h3>
                                            <span className="inline-block text-[11px] font-semibold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md mt-1">
                                                {job.company || 'CHALLENGER'}
                                            </span>
                                        </div>
                                        <span className="text-xs font-medium text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md whitespace-nowrap ml-2">
                                            {formatJobDate(job.job_datetime, 'dd/MMM HH:mm')}
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-sm text-gray-600 mt-4">
                                        <div className="flex flex-col"><span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Usuario</span> <span className="font-medium text-gray-800">{job.user_name}</span></div>
                                        <div className="flex flex-col"><span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Área</span> <span className="font-medium text-gray-800">{job.area}</span></div>
                                        <div className="flex flex-col"><span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Núm. Impresiones</span> <span className="font-medium text-gray-800">{job.quantity}</span></div>
                                        <div className="flex flex-col"><span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Centro Costos</span> <span className="font-medium text-gray-800">{job.cost_center}</span></div>
                                        {job.user_email && <div className="flex flex-col"><span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Email</span> <span className="font-medium text-gray-800 truncate">{job.user_email}</span></div>}
                                        <div className="flex flex-col"><span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Papel</span> <span className="font-medium text-gray-800 capitalize">{job.paper_size} {job.paper_type !== 'otro' && `(${job.paper_type})`}</span></div>
                                        <div className="flex flex-col"><span className="text-xs text-gray-400 font-medium uppercase tracking-wider">Sustrato</span> <span className="font-medium text-gray-800">{job.has_substrate ? 'Sí' : 'No'}</span></div>
                                        {(job.borrow_pantonera || job.borrow_guillotina) && (
                                            <div className="flex flex-col col-span-2 mt-1 pt-2 border-t border-gray-50">
                                                <span className="text-xs text-orange-400 font-bold uppercase tracking-wider">Préstamo Activo</span>
                                                <span className="font-medium text-gray-800">
                                                    {[
                                                        job.borrow_pantonera && 'Pantonera',
                                                        job.borrow_guillotina && 'Guillotina'
                                                    ].filter(Boolean).join(', ')}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                    {job.signature && (
                                        <div className="mt-4 pt-3 border-t border-gray-100">
                                            <span className="text-xs text-gray-400 font-medium uppercase tracking-wider block mb-2">Firma Digital</span>
                                            <div className="bg-gray-50 rounded-lg p-2 border border-gray-100 inline-block">
                                                <img src={job.signature} alt="Firma" className="h-16 w-auto mix-blend-multiply" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};
