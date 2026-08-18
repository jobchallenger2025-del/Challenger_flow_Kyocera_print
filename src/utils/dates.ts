export function parseJobDate(value: unknown): Date | null {
    if (value == null || value === '') return null;

    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? null : value;
    }

    if (typeof value === 'object') {
        const maybeTimestamp = value as { toDate?: () => Date; seconds?: number };
        if (typeof maybeTimestamp.toDate === 'function') {
            try {
                const fromFirestore = maybeTimestamp.toDate();
                return Number.isNaN(fromFirestore.getTime()) ? null : fromFirestore;
            } catch {
                return null;
            }
        }
        if (typeof maybeTimestamp.seconds === 'number') {
            const fromSeconds = new Date(maybeTimestamp.seconds * 1000);
            return Number.isNaN(fromSeconds.getTime()) ? null : fromSeconds;
        }
    }

    let raw = String(value);
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) {
        raw = `${raw}:00`;
    }

    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatJobDate(value: unknown, pattern: string, fallback = '—'): string {
    const date = parseJobDate(value);
    if (!date) return fallback;

    try {
        const pad = (n: number) => String(n).padStart(2, '0');
        const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

        if (pattern === 'dd/MMM HH:mm') {
            return `${pad(date.getDate())}/${months[date.getMonth()]} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
        }

        if (pattern === 'yyyy-MM-dd HH:mm') {
            return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
        }

        if (pattern === "yyyy-MM-dd'T'HH:mm") {
            return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
        }

        if (pattern === 'yyyy-MM-dd') {
            return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
        }

        return date.toLocaleString('es-CO');
    } catch {
        return fallback;
    }
}

export function toDatetimeLocalValue(value: unknown = new Date()): string {
    return formatJobDate(value, "yyyy-MM-dd'T'HH:mm", formatJobDate(new Date(), "yyyy-MM-dd'T'HH:mm"));
}
