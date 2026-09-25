export interface PrintJob {
    id?: string;
    created_at?: string;
    job_datetime: string;
    job_name: string;
    user_name: string;
    company?: string;
    has_substrate: boolean;
    paper_type: string;
    paper_size: string;
    cost_center: string;
    cost_center_description?: string;
    area: string;
    quantity: number;
    user_email?: string;
    signature?: string;
    borrow_pantonera?: boolean;
    borrow_guillotina?: boolean;
    status?: string;
}
