import { initializeApp, getApps, getApp } from 'firebase/app';
import {
    getFirestore,
    collection,
    addDoc,
    onSnapshot,
    type Unsubscribe,
} from 'firebase/firestore';
import type { PrintJob } from '../types';
import { parseJobDate, toDatetimeLocalValue } from '../utils/dates';

const firebaseConfig = {
    apiKey: 'AIzaSyC8iFWIxnw-8xKPNSZOVGdTACA17KUoJyc',
    authDomain: 'challenger-publicidad.firebaseapp.com',
    projectId: 'challenger-publicidad',
    storageBucket: 'challenger-publicidad.firebasestorage.app',
    messagingSenderId: '437689830781',
    appId: '1:437689830781:web:e5a605a81ce11f42f99014',
    measurementId: 'G-47HYY7VREW',
};

export const PRINTS_COLLECTION = 'ChallengerFlow_Impresiones';

function getFirebaseApp() {
    return getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
}

function getDb() {
    return getFirestore(getFirebaseApp());
}

export type FirestorePrintJob = {
    fechaHora: string;
    trabajo: string;
    empresa?: string;
    usuario: string;
    sustrato: boolean;
    tipoPapel: string;
    tamano: string;
    area: string;
    centroCostos: string;
    cantidad: number;
    email: string;
    firma: string;
    pantonera: boolean;
    guillotina: boolean;
};

function asString(value: unknown, fallback = ''): string {
    if (value == null) return fallback;
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    return fallback;
}

function asBoolean(value: unknown): boolean {
    if (typeof value === 'boolean') return value;
    if (typeof value === 'string') return value === 'true' || value === 'Sí' || value === 'si';
    return Boolean(value);
}

function asNumber(value: unknown): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
}

function asFechaHora(value: unknown): string {
    const date = parseJobDate(value);
    return date ? toDatetimeLocalValue(date) : asString(value);
}

export function toFirestorePrintJob(data: PrintJob): FirestorePrintJob {
    return {
        fechaHora: asFechaHora(data.job_datetime),
        trabajo: asString(data.job_name),
        empresa: asString(data.company, 'CHALLENGER'),
        usuario: asString(data.user_name),
        sustrato: asBoolean(data.has_substrate),
        tipoPapel: asString(data.paper_type),
        tamano: asString(data.paper_size),
        area: asString(data.area),
        centroCostos: asString(data.cost_center),
        cantidad: asNumber(data.quantity),
        email: asString(data.user_email),
        firma: asString(data.signature),
        pantonera: asBoolean(data.borrow_pantonera),
        guillotina: asBoolean(data.borrow_guillotina),
    };
}

export function fromFirestorePrintJob(id: string, data: Record<string, unknown> | Partial<FirestorePrintJob>): PrintJob {
    const record = (data || {}) as Record<string, unknown>;
    return {
        id,
        job_datetime: asFechaHora(record.fechaHora),
        job_name: asString(record.trabajo),
        company: asString(record.empresa || record.company, 'CHALLENGER'),
        user_name: asString(record.usuario),
        has_substrate: asBoolean(record.sustrato),
        paper_type: asString(record.tipoPapel),
        paper_size: asString(record.tamano),
        area: asString(record.area),
        cost_center: asString(record.centroCostos),
        quantity: asNumber(record.cantidad),
        user_email: asString(record.email),
        signature: asString(record.firma),
        borrow_pantonera: asBoolean(record.pantonera),
        borrow_guillotina: asBoolean(record.guillotina),
    };
}

export async function savePrintJob(data: PrintJob): Promise<string> {
    try {
        const ref = await addDoc(collection(getDb(), PRINTS_COLLECTION), toFirestorePrintJob(data));
        return ref.id;
    } catch (error) {
        console.error('Error al guardar en Firestore:', error);
        throw error;
    }
}

export function subscribePrintJobs(onChange: (jobs: PrintJob[]) => void): Unsubscribe {
    try {
        return onSnapshot(
            collection(getDb(), PRINTS_COLLECTION),
            (snapshot) => {
                try {
                    const jobs = snapshot.docs
                        .map((docSnap) => fromFirestorePrintJob(docSnap.id, docSnap.data()))
                        .sort((a, b) => {
                            const timeA = parseJobDate(a.job_datetime)?.getTime() || 0;
                            const timeB = parseJobDate(b.job_datetime)?.getTime() || 0;
                            return timeB - timeA;
                        });
                    onChange(jobs);
                } catch (error) {
                    console.error('Error al procesar registros de Firestore:', error);
                    onChange([]);
                }
            },
            (error) => {
                console.error('Error al leer Firestore:', error);
                onChange([]);
            }
        );
    } catch (error) {
        console.error('No se pudo suscribir a Firestore:', error);
        onChange([]);
        return () => undefined;
    }
}
