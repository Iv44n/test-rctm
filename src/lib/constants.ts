export enum INVOICE_STATUS {
  CONSULTED = 'CONSULTED',
  PENDING_DETAILS = 'PENDING_DETAILS',
  WITH_DETAILS = 'WITH_DETAILS',
  NOT_FOUND_IN_SUNAT = 'NOT_FOUND_IN_SUNAT'
}

export const MONTH_NAMES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic'
]

export enum EXPORT_TYPE {
  CSV = 'csv',
  XLSX = 'excel',
  JSON = 'json',
  STARSOFT = 'starsoft'
}

export enum CURRENCY {
  PEN = 'PEN',
  USD = 'USD'
}

export enum INVOICE_DOCUMENT_TYPE {
  PURCHASE_INVOICES = 'RCE',
  SALES_INVOICES = 'RVIE'
}
