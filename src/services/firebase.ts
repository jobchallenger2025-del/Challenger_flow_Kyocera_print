import { initializeApp } from 'firebase/app';
import {
    getFirestore,
    collection,
    addDoc,
    onSnapshot,
    type Unsubscribe,
} from 'firebase/firestore';
import type { PrintJob } from '../types';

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

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export type FirestorePrintJob = {
    fechaHora: string;
    trabajo: string;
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

export function toFirestorePrintJob(data: PrintJob): FirestorePrintJob {
    return {
        fechaHora: data.job_datetime,
        trabajo: data.job_name,
        usuario: data.user_name,
        sustrato: Boolean(data.has_substrate),
        tipoPapel: data.paper_type,
        tamano: data.paper_size,
        area: data.area,
        centroCostos: data.cost_center,
        cantidad: Number(data.quantity) || 0,
        email: data.user_email || '',
        firma: data.signature || '',
        pantonera: Boolean(data.borrow_pantonera),
        guillotina: Boolean(data.borrow_guillotina),
    };
}

export function fromFirestorePrintJob(id: string, data: Partial<FirestorePrintJob>): PrintJob {
    return {
        id,
        job_datetime: data.fechaHora || '',
        job_name: data.trabajo || '',
        user_name: data.usuario || '',
        has_substrate: Boolean(data.sustrato),
        paper_type: data.tipoPapel || '',
        paper_size: data.tamano || '',
        area: data.area || '',
        cost_center: data.centroCostos || '',
        quantity: Number(data.cantidad) || 0,
        user_email: data.email || '',
        signature: data.firma || '',
        borrow_pantonera: Boolean(data.pantonera),
        borrow_guillotina: Boolean(data.guillotina),
    };
}

export async function savePrintJob(data: PrintJob): Promise<string> {
    const ref = await addDoc(collection(db, PRINTS_COLLECTION), toFirestorePrintJob(data));
    return ref.id;
}

export function subscribePrintJobs(onChange: (jobs: PrintJob[]) => void): Unsubscribe {
    return onSnapshot(collection(db, PRINTS_COLLECTION), (snapshot) => {
        const jobs = snapshot.docs
            .map((docSnap) => fromFirestorePrintJob(docSnap.id, docSnap.data() as Partial<FirestorePrintJob>))
            .sort((a, b) => new Date(b.job_datetime).getTime() - new Date(a.job_datetime).getTime());
        onChange(jobs);
    });
}
