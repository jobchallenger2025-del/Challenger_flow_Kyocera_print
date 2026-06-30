import React, { useRef } from 'react';
import { useForm } from 'react-hook-form';
import type { PrintJob } from '../types';
import { format } from 'date-fns';
import { BookOpen, Scissors, Mail, PartyPopper } from 'lucide-react';
import confetti from 'canvas-confetti';
import { SignaturePad } from './SignaturePad';
import type { SignaturePadHandle } from './SignaturePad';

interface PrintFormProps {
    onSubmit: (data: PrintJob) => Promise<void>;
    isLoading?: boolean;
}

export const PrintForm: React.FC<PrintFormProps> = ({ onSubmit, isLoading }) => {
    const signaturePadRef = useRef<SignaturePadHandle>(null);
    const [showSuccess, setShowSuccess] = React.useState(false);
    const [currentStep, setCurrentStep] = React.useState(0);
    const { register, handleSubmit, reset, setValue, formState: { errors }, trigger } = useForm<PrintJob>({
        defaultValues: {
            job_datetime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
            paper_type: 'bond',
            paper_size: 'carta',
            has_substrate: false,
            quantity: 1,
            borrow_pantonera: false,
            borrow_guillotina: false
        }
    });

    const handleFormSubmit = async (data: PrintJob) => {
        if (!data.signature) {
            alert('Por favor, firme el registro antes de continuar');
            return;
        }
        await onSubmit(data);

        // Trigger Enhanced Festive Confetti (Full screen colorful)
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;

        const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

        const interval: any = setInterval(function () {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 40;
            // Multiple bursts with random origins and vibrant colors
            confetti({
                particleCount,
                startVelocity: 30,
                spread: 360,
                ticks: 60,
                zIndex: 100,
                origin: { x: randomInRange(0.1, 0.9), y: Math.random() - 0.2 },
                colors: ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ffffff', '#273a75']
            });
        }, 200);

        setShowSuccess(true);
        setTimeout(() => {
            setShowSuccess(false);
            setCurrentStep(0);
        }, 4000);

        reset({
            job_datetime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
            job_name: '',
            user_name: '',
            cost_center: '',
            area: '',
            quantity: 1,
            paper_type: 'bond',
            paper_size: 'carta',
            has_substrate: false,
            signature: '',
            user_email: '',
            borrow_pantonera: false,
            borrow_guillotina: false
        });
        signaturePadRef.current?.clear();
    };

    const nextStep = async () => {
        const fields: (keyof PrintJob)[][] = [
            ['job_datetime', 'job_name'],
            ['user_name', 'area'],
            ['cost_center', 'quantity'],
            ['paper_type', 'paper_size', 'has_substrate'],
            ['borrow_pantonera', 'borrow_guillotina', 'user_email'],
            ['signature']
        ];

        const isStepValid = await trigger(fields[currentStep]);
        if (isStepValid) {
            setCurrentStep((prev) => Math.min(prev + 1, 5));
        }
    };

    const prevStep = () => {
        setCurrentStep((prev) => Math.max(prev - 1, 0));
    };

    const handleClearForm = () => {
        if (window.confirm('¿Estás seguro de que deseas limpiar todo el formulario?')) {
            reset({
                job_datetime: format(new Date(), "yyyy-MM-dd'T'HH:mm"),
                job_name: '',
                user_name: '',
                cost_center: '',
                area: '',
                quantity: 1,
                paper_type: 'bond',
                paper_size: 'carta',
                has_substrate: false,
                signature: '',
                user_email: '',
                borrow_pantonera: false,
                borrow_guillotina: false
            });
            signaturePadRef.current?.clear();
        }
    };

    return (
        <div className="relative w-full max-w-md mx-auto group">
            {/* Outer container with glowing animated background */}
            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 rounded-[2rem] blur-xl opacity-40 group-hover:opacity-60 transition duration-1000"></div>

            <div
                className="p-8 rounded-[2rem] shadow-2xl w-full relative overflow-hidden flex flex-col min-h-[500px] border border-white/20 backdrop-blur-3xl bg-[#273a75]/40"
            >
                {/* Header */}
                <div className="flex flex-col mb-8 items-center text-center">
                    <div className="mb-6 flex justify-center w-full">
                        <img
                            src="https://www.madrugafilms.com/wp-content/uploads/2026/03/Logo_challenger.webp"
                            alt="Challenger Logo"
                            className="w-[200px] h-auto brightness-0 invert opacity-100"
                            style={{ filter: 'brightness(0) invert(1)' }}
                            onError={(e) => (e.currentTarget.style.display = 'none')}
                        />
                    </div>
                    <div className="w-full h-px bg-white/10 mb-4" />
                    <h2 className="text-sm font-bold text-white tracking-[0.2em] flex flex-col items-center space-y-1">
                        <span className="opacity-50 text-[10px] uppercase">Equipo de Impresión</span>
                        <span className="flex items-center space-x-2">
                            <span className="text-white">KYOCERA</span>
                            <span className="text-blue-400">ECOSYS P8060cdn</span>
                        </span>
                    </h2>
                </div>

                <form onSubmit={handleSubmit(handleFormSubmit)} className="flex-1 flex flex-col justify-between relative mt-4">
                    <div className="relative flex-1 min-h-[300px]">
                        {/* Step 0: Job Info */}
                        <div className={`absolute top-0 left-0 w-full transition-all duration-500 ease-out origin-bottom-left ${currentStep === 0 ? 'opacity-100 translate-x-0 scale-100 rotate-0 z-10 pointer-events-auto' :
                                0 < currentStep ? 'opacity-0 -translate-x-[120%] -rotate-12 scale-95 z-0 pointer-events-none' :
                                    'opacity-0 translate-y-16 scale-90 z-0 pointer-events-none'
                            }`}>
                            <h3 className="text-blue-200 text-xs uppercase tracking-widest font-bold mb-4 opacity-70">Identificación del Trabajo</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-blue-100/80 mb-1.5">Fecha y Hora</label>
                                    <input
                                        type="datetime-local"
                                        {...register('job_datetime', { required: true })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none bg-gray-100 text-gray-800 font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-blue-100/80 mb-1.5">Nombre del Trabajo</label>
                                    <input
                                        type="text"
                                        placeholder="Ej: Volantes Marzo"
                                        {...register('job_name', { required: 'El nombre es obligatorio' })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none bg-gray-100 text-gray-800 placeholder-gray-400 font-medium"
                                    />
                                    {errors.job_name && <p className="text-red-300 text-xs mt-1">{errors.job_name.message}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Step 1: User Info */}
                        <div className={`absolute top-0 left-0 w-full transition-all duration-500 ease-out origin-bottom-left ${currentStep === 1 ? 'opacity-100 translate-x-0 scale-100 rotate-0 z-10 pointer-events-auto' :
                                1 < currentStep ? 'opacity-0 -translate-x-[120%] -rotate-12 scale-95 z-0 pointer-events-none' :
                                    'opacity-0 translate-y-16 scale-90 z-0 pointer-events-none'
                            }`}>
                            <h3 className="text-blue-200 text-xs uppercase tracking-widest font-bold mb-4 opacity-70">Identificación de Usuario</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-blue-100/80 mb-1.5">Usuario / Propietario</label>
                                    <input
                                        type="text"
                                        placeholder="Su nombre completo"
                                        {...register('user_name', { required: 'El usuario es obligatorio' })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none bg-gray-100 text-gray-800 placeholder-gray-400 font-medium"
                                    />
                                    {errors.user_name && <p className="text-red-300 text-xs mt-1">{errors.user_name.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-blue-100/80 mb-1.5">Área</label>
                                    <input
                                        type="text"
                                        placeholder="Ej: Marketing"
                                        {...register('area', { required: 'El área es obligatoria' })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none bg-gray-100 text-gray-800 placeholder-gray-400 font-medium"
                                    />
                                    {errors.area && <p className="text-red-300 text-xs mt-1">{errors.area.message}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Step 2: Cost & Quantity */}
                        <div className={`absolute top-0 left-0 w-full transition-all duration-500 ease-out origin-bottom-left ${currentStep === 2 ? 'opacity-100 translate-x-0 scale-100 rotate-0 z-10 pointer-events-auto' :
                                2 < currentStep ? 'opacity-0 -translate-x-[120%] -rotate-12 scale-95 z-0 pointer-events-none' :
                                    'opacity-0 translate-y-16 scale-90 z-0 pointer-events-none'
                            }`}>
                            <h3 className="text-blue-200 text-xs uppercase tracking-widest font-bold mb-4 opacity-70">Costos y Cantidad</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-blue-100/80 mb-1.5">Centro de Costos</label>
                                    <input
                                        type="text"
                                        placeholder="Número de centro"
                                        {...register('cost_center', { required: 'El centro de costos es obligatorio' })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none bg-gray-100 text-gray-800 placeholder-gray-400 font-medium"
                                    />
                                    {errors.cost_center && <p className="text-red-300 text-xs mt-1">{errors.cost_center.message}</p>}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-blue-100/80 mb-1.5">Cantidad de impresiones</label>
                                    <input
                                        type="number"
                                        placeholder="1"
                                        {...register('quantity', {
                                            required: 'La cantidad es obligatoria',
                                            min: { value: 1, message: 'Mínimo 1' },
                                            max: { value: 999, message: 'Máximo 999' }
                                        })}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none bg-gray-100 text-gray-800 placeholder-gray-400 font-medium [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                    />
                                    {errors.quantity && <p className="text-red-300 text-xs mt-1">{errors.quantity.message}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Step 3: Paper Details */}
                        <div className={`absolute top-0 left-0 w-full transition-all duration-500 ease-out origin-bottom-left ${currentStep === 3 ? 'opacity-100 translate-x-0 scale-100 rotate-0 z-10 pointer-events-auto' :
                                3 < currentStep ? 'opacity-0 -translate-x-[120%] -rotate-12 scale-95 z-0 pointer-events-none' :
                                    'opacity-0 translate-y-16 scale-90 z-0 pointer-events-none'
                            }`}>
                            <h3 className="text-blue-200 text-xs uppercase tracking-widest font-bold mb-4 opacity-70">Detalles de Papel</h3>
                            <div className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-blue-100/80 mb-1.5">Tipo</label>
                                        <select
                                            {...register('paper_type')}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none bg-gray-100 text-gray-800 font-medium cursor-pointer"
                                        >
                                            <option value="bond">Bond Blanco</option>
                                            <option value="earth_pact">EARTH PACT</option>
                                            <option value="opalina">Opalina</option>
                                            <option value="adhesivo">Adhesivo</option>
                                            <option value="otro">Otro</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-blue-100/80 mb-1.5">Tamaño</label>
                                        <select
                                            {...register('paper_size')}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none bg-gray-100 text-gray-800 font-medium cursor-pointer"
                                        >
                                            <option value="carta">Carta</option>
                                            <option value="oficio">Oficio</option>
                                            <option value="a3">A3</option>
                                            <option value="otro">Otro</option>
                                        </select>
                                    </div>
                                </div>
                                <div className="pt-2">
                                    <label className="block text-sm font-medium text-blue-100/80 mb-3">¿Trae sustrato?</label>
                                    <div className="flex space-x-6">
                                        <label className="flex items-center cursor-pointer group">
                                            <input
                                                type="radio"
                                                value="true"
                                                {...register('has_substrate', { setValueAs: (v) => v === 'true' })}
                                                className="w-6 h-6 text-blue-400 border-blue-400/50 focus:ring-blue-400 cursor-pointer bg-blue-900/50"
                                            />
                                            <span className="ml-3 text-sm font-bold text-blue-100 group-hover:text-blue-300 transition-colors tracking-wide">SÍ</span>
                                        </label>
                                        <label className="flex items-center cursor-pointer group">
                                            <input
                                                type="radio"
                                                value="false"
                                                {...register('has_substrate', { setValueAs: (v) => v === 'true' })}
                                                className="w-6 h-6 text-blue-400 border-blue-400/50 focus:ring-blue-400 cursor-pointer bg-blue-900/50"
                                                defaultChecked
                                            />
                                            <span className="ml-3 text-sm font-bold text-blue-100 group-hover:text-blue-300 transition-colors tracking-wide">NO</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Step 4: Tools & Email */}
                        <div className={`absolute top-0 left-0 w-full transition-all duration-500 ease-out origin-bottom-left ${currentStep === 4 ? 'opacity-100 translate-x-0 scale-100 rotate-0 z-10 pointer-events-auto' :
                                4 < currentStep ? 'opacity-0 -translate-x-[120%] -rotate-12 scale-95 z-0 pointer-events-none' :
                                    'opacity-0 translate-y-16 scale-90 z-0 pointer-events-none'
                            }`}>
                            <h3 className="text-blue-200 text-xs uppercase tracking-widest font-bold mb-4 opacity-70">Préstamo y Notificación</h3>
                            <div className="space-y-6">
                                <div className="bg-blue-900/40 p-5 rounded-2xl border border-blue-800/50">
                                    <label className="block text-xs font-bold text-white mb-4 uppercase tracking-wider">¿Necesita herramientas?</label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex items-center space-x-3">
                                            <input
                                                type="checkbox"
                                                id="borrow_pantonera"
                                                {...register('borrow_pantonera')}
                                                className="w-6 h-6 text-blue-500 rounded-lg focus:ring-blue-400 border-blue-700 bg-blue-900/50 cursor-pointer"
                                            />
                                            <label htmlFor="borrow_pantonera" className="flex items-center text-sm font-bold text-blue-100 cursor-pointer">
                                                <BookOpen size={18} className="mr-1.5 text-blue-300/70" /> Pantonera
                                            </label>
                                        </div>
                                        <div className="flex items-center space-x-3">
                                            <input
                                                type="checkbox"
                                                id="borrow_guillotina"
                                                {...register('borrow_guillotina')}
                                                className="w-6 h-6 text-blue-500 rounded-lg focus:ring-blue-400 border-blue-700 bg-blue-900/50 cursor-pointer"
                                            />
                                            <label htmlFor="borrow_guillotina" className="flex items-center text-sm font-bold text-blue-100 cursor-pointer">
                                                <Scissors size={18} className="mr-1.5 text-blue-300/70" /> Guillotina
                                            </label>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-white/10 p-5 rounded-2xl border border-white/10 backdrop-blur-sm">
                                    <div className="flex items-center space-x-2 mb-3 text-white">
                                        <Mail size={18} className="text-blue-300" />
                                        <label className="text-sm font-bold">Enviar Reporte Certificado</label>
                                    </div>
                                    <input
                                        type="email"
                                        placeholder="tu-correo@challenger.co"
                                        {...register('user_email', {
                                            pattern: {
                                                value: /^[a-zA-Z0-9._%+-]+@challenger\.co$/,
                                                message: 'Solo correos @challenger.co'
                                            }
                                        })}
                                        className="w-full px-4 py-3 border border-blue-800/50 rounded-xl focus:ring-2 focus:ring-blue-400 outline-none text-sm bg-gray-100 text-gray-800 placeholder-gray-400 font-medium"
                                    />
                                    {errors.user_email && <p className="text-red-300 text-[10px] mt-1.5">{errors.user_email.message}</p>}
                                    <p className="text-[10px] text-blue-200/60 mt-2 italic font-medium">
                                        * Copia automática a daniel.angulo@challenger.co
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Step 5: Signature */}
                        <div className={`absolute top-0 left-0 w-full transition-all duration-500 ease-out origin-bottom-left ${currentStep === 5 ? 'opacity-100 translate-x-0 scale-100 rotate-0 z-10 pointer-events-auto' :
                                5 < currentStep ? 'opacity-0 -translate-x-[120%] -rotate-12 scale-95 z-0 pointer-events-none' :
                                    'opacity-0 translate-y-16 scale-90 z-0 pointer-events-none'
                            }`}>
                            <h3 className="text-blue-200 text-xs uppercase tracking-widest font-bold mb-4 opacity-70">Autorización Final</h3>
                            <div className="space-y-4">
                                <SignaturePad ref={signaturePadRef} onChange={(val) => setValue('signature', val || '')} />
                            </div>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="pt-8 relative">
                        {showSuccess && (
                            <div className="absolute -top-32 left-0 right-0 flex justify-center animate-bounce z-[110]">
                                <div className="bg-white/20 backdrop-blur-xl border border-white/30 text-white px-8 py-5 rounded-3xl shadow-2xl font-bold flex flex-col items-center border-t-white/50">
                                    <div className="flex items-center space-x-3 mb-1">
                                        <PartyPopper size={32} className="text-blue-300 drop-shadow-md" />
                                        <span className="text-xl tracking-wide drop-shadow-lg">¡Felicidades, excelente día!</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="flex space-x-3">
                            {currentStep > 0 && (
                                <button
                                    type="button"
                                    onClick={prevStep}
                                    className="flex-1 py-4 rounded-2xl text-white/90 font-bold border border-white/10 hover:bg-white/10 transition-all text-sm uppercase tracking-wider bg-white/5 backdrop-blur-sm"
                                >
                                    Atrás
                                </button>
                            )}

                            {currentStep < 5 ? (
                                <button
                                    type="button"
                                    onClick={nextStep}
                                    className="flex-[2] py-4 rounded-2xl text-white font-bold transition-all shadow-[inset_0_-4px_12px_rgba(0,0,0,0.3),_0_8px_16px_rgba(37,99,235,0.4)] bg-gradient-to-br from-cyan-400 to-blue-600 hover:from-cyan-300 hover:to-blue-500 active:scale-[0.98] text-sm uppercase tracking-widest border border-white/20"
                                >
                                    Continuar
                                </button>
                            ) : (
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className={`flex-[2] py-4 rounded-2xl text-white font-bold transition-all border border-white/20 text-sm uppercase tracking-widest ${isLoading
                                        ? 'bg-blue-400/50 cursor-not-allowed shadow-none'
                                        : 'shadow-[inset_0_-4px_12px_rgba(0,0,0,0.3),_0_8px_16px_rgba(236,72,153,0.4)] bg-gradient-to-br from-fuchsia-500 to-rose-500 hover:from-fuchsia-400 hover:to-rose-400 active:scale-[0.98]'
                                        } ${showSuccess ? 'bg-gradient-to-br from-emerald-400 to-green-600 shadow-[inset_0_-4px_12px_rgba(0,0,0,0.3),_0_8px_16px_rgba(16,185,129,0.4)]' : ''}`}
                                >
                                    {isLoading ? 'Guardando...' : showSuccess ? '¡EXITOSO!' : 'REGISTRAR'}
                                </button>
                            )}
                        </div>

                        {/* Progress Indicator Dots */}
                        <div className="flex justify-center space-x-2 mt-6">
                            {[0, 1, 2, 3, 4, 5].map((s) => (
                                <div
                                    key={s}
                                    className={`h-2 rounded-full transition-all duration-300 ${currentStep === s
                                        ? 'w-8 bg-blue-400'
                                        : s < currentStep
                                            ? 'w-2 bg-green-500'
                                            : 'w-2 bg-white/20'
                                        }`}
                                />
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={handleClearForm}
                            className="w-full mt-6 py-2 text-white/40 hover:text-white/80 transition-all text-[10px] uppercase tracking-[0.3em] font-bold"
                        >
                            Resetear Todo
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};
