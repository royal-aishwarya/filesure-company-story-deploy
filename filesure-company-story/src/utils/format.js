export const money = (value, digits = 1) =>
  value == null ? '—' : `₹${Number(value).toLocaleString('en-IN',{minimumFractionDigits:digits,maximumFractionDigits:digits})}L`

export const compactMoney = value =>
  value == null ? '—' : `₹${Number(value).toLocaleString('en-IN',{maximumFractionDigits:1})}L`

export const formatDate = value => {
  if (!value) return 'Date unavailable'
  const date = new Date(`${value}T00:00:00`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})
}
