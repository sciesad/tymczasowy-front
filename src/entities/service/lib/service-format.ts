export function formatDuration(timeSpan: number) {
  return `${timeSpan * 30} min`
}

export function formatPrice(price: number) {
  return `${price} zł`
}

export function reservationCountLabel(count: number) {
  if (count === 1) {
    return '1 przyszła rezerwacja'
  }

  if (count > 1 && count < 5) {
    return `${count} przyszłe rezerwacje`
  }

  return `${count} przyszłych rezerwacji`
}
