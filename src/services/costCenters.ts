import * as XLSX from 'xlsx';

export interface CostCenter {
    code: string;
    description: string;
}

const costCentersCache = new Map<string, CostCenter[]>();

export const loadCostCenters = async (company: 'CHALLENGER' | 'LEMCO'): Promise<CostCenter[]> => {
    if (costCentersCache.has(company)) {
        return costCentersCache.get(company)!;
    }

    try {
        const fileName = company === 'CHALLENGER' ? 'challenger.xlsx' : 'lemco.xlsx';
        const filePath = `/${fileName}`;
        
        const response = await fetch(filePath);
        if (!response.ok) {
            console.error(`No se pudo cargar el archivo ${fileName}`);
            return [];
        }

        const arrayBuffer = await response.arrayBuffer();
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });
        
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        
        const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
        
        const costCenters: CostCenter[] = [];
        
        for (let i = 1; i < data.length; i++) {
            const row = data[i];
            if (row && row.length >= 2) {
                const code = String(row[0]).trim();
                const description = String(row[1]).trim();
                if (code && description) {
                    costCenters.push({ code, description });
                }
            }
        }

        costCentersCache.set(company, costCenters);
        return costCenters;
    } catch (error) {
        console.error('Error al cargar centros de costos:', error);
        return [];
    }
};

export const findCostCenterDescription = (code: string, costCenters: CostCenter[]): string => {
    const normalizedCode = code.trim().toUpperCase();
    const found = costCenters.find(cc => cc.code.trim().toUpperCase() === normalizedCode);
    return found ? found.description : '';
};
