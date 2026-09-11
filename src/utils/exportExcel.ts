import * as XLSX from 'xlsx-js-style';
import type { PrintJob } from '../types';
import { formatJobDate } from './dates';

export const exportToExcel = (jobs: PrintJob[]) => {
    try {
    const data = jobs.map(job => ({
        'Fecha y Hora': formatJobDate(job.job_datetime, 'yyyy-MM-dd HH:mm'),
        'Empresa': job.company || 'CHALLENGER',
        'Trabajo': job.job_name,
        'Usuario': job.user_name,
        'Sustrato': job.has_substrate ? 'Sí' : 'No',
        'Tipo de Papel': job.paper_type,
        'Tamaño': job.paper_size,
        'Área': job.area,
        'Centro de Costos': job.cost_center,
        'Cantidad': job.quantity,
        'Email': job.user_email || 'N/A',
        'Firma': job.signature ? 'Registrada' : 'No registrada',
        'Pantonera': job.borrow_pantonera ? 'Sí' : 'No',
        'Guillotina': job.borrow_guillotina ? 'Sí' : 'No',
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Impresiones');

    // Estilos corporativos para el encabezado
    const headerStyle = {
        fill: { fgColor: { rgb: "003366" } }, // Azul Challenger (Oscuro)
        font: { color: { rgb: "FFFFFF" }, bold: true },
        alignment: { horizontal: "center", vertical: "center" },
        border: {
            top: { style: "thin", color: { rgb: "000000" } },
            bottom: { style: "thin", color: { rgb: "000000" } },
            left: { style: "thin", color: { rgb: "000000" } },
            right: { style: "thin", color: { rgb: "000000" } }
        }
    };

    // Aplicar estilo a la primera fila (encabezados)
    const range = XLSX.utils.decode_range(worksheet['!ref'] || "A1:Z1");
    for (let col = range.s.c; col <= range.e.c; col++) {
        const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col });
        if (worksheet[cellAddress]) {
            worksheet[cellAddress].s = headerStyle;
        }
    }

    // Configuración de anchos de columna
    worksheet['!cols'] = [
        { wch: 18 }, // Fecha y Hora
        { wch: 16 }, // Empresa
        { wch: 30 }, // Trabajo
        { wch: 20 }, // Usuario
        { wch: 10 }, // Sustrato
        { wch: 20 }, // Tipo de Papel
        { wch: 12 }, // Tamaño
        { wch: 15 }, // Área
        { wch: 15 }, // Centro de Costos
        { wch: 10 }, // Cantidad
        { wch: 25 }, // Email
        { wch: 15 }, // Firma
        { wch: 12 }, // Pantonera
        { wch: 12 }, // Guillotina
    ];

    XLSX.writeFile(workbook, `Registro_Impresiones_${formatJobDate(new Date(), 'yyyy-MM-dd')}.xlsx`);
    } catch (error) {
        console.error('Error al generar Excel:', error);
        throw error;
    }
};
