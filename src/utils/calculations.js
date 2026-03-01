/**
 * Haversine formula: calculate driving distance between two GPS coordinates.
 * Returns distance in miles.
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 3958.8 // Earth radius in miles
  const toRad = (deg) => (deg * Math.PI) / 180
  const dLat = toRad(lat2 - lat1)
  const dLon = toRad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

/**
 * Calculate deduction amount.
 */
export function calcDeduction(miles, rate) {
  return parseFloat((miles * rate).toFixed(2))
}

/**
 * Format miles to 1 decimal place.
 */
export function formatMiles(miles) {
  return parseFloat(miles).toFixed(1)
}

/**
 * Format currency to 2 decimal places.
 */
export function formatCurrency(amount) {
  return parseFloat(amount).toFixed(2)
}

/**
 * Format date as M/D/YYYY.
 */
export function formatDate(dateStr) {
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`
}

/**
 * Compute dashboard metrics from trips array + settings.
 */
export function getMetrics(trips, settings) {
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth()

  const yearTrips = trips.filter((t) => {
    const d = new Date(t.date)
    return d.getFullYear() === currentYear
  })

  const monthTrips = trips.filter((t) => {
    const d = new Date(t.date)
    return d.getFullYear() === currentYear && d.getMonth() === currentMonth
  })

  const totalMiles = trips.reduce((sum, t) => sum + t.distance, 0)
  const monthMiles = monthTrips.reduce((sum, t) => sum + t.distance, 0)
  const estDeduction = calcDeduction(totalMiles, settings.mileageRate)

  return {
    totalTrips: yearTrips.length,
    totalMiles: parseFloat(totalMiles.toFixed(1)),
    monthMiles: parseFloat(monthMiles.toFixed(1)),
    estDeduction,
    currentYear,
    currentMonth,
  }
}

/**
 * Month name from index.
 */
export function monthName(index) {
  return [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ][index]
}
