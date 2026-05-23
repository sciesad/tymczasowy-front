import type { ServiceCategory } from './service.types'

export const serviceCategoryOptions: Array<{ label: ServiceCategory; value: ServiceCategory }> = [
  { label: 'Fryzjer', value: 'Fryzjer' },
  { label: 'Barber', value: 'Barber' },
  { label: 'Kosmetyka', value: 'Kosmetyka' },
  { label: 'Paznokcie', value: 'Paznokcie' },
  { label: 'Masaż', value: 'Masaż' },
  { label: 'Brwi i rzęsy', value: 'Brwi i rzęsy' },
]

export const serviceDurationOptions = [
  { label: '30 min', value: 1 },
  { label: '60 min', value: 2 },
  { label: '90 min', value: 3 },
  { label: '120 min', value: 4 },
  { label: '150 min', value: 5 },
  { label: '180 min', value: 6 },
]
