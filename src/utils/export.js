import { formatDate, formatCurrency } from './calculations.js'

/**
 * Export trips to CSV and trigger browser download.
 */
export function exportToCSV(trips, settings) {
  if (!trips.length) return

  const headers = ['Date', 'Start Location', 'End Location', 'Distance (mi)', 'Purpose', 'Type', 'Deduction ($)']

  const rows = trips.map((t) => [
    formatDate(t.date),
    `"${t.start.replace(/"/g, '""')}"`,
    `"${t.end.replace(/"/g, '""')}"`,
    t.distance.toFixed(1),
    `"${t.purpose.replace(/"/g, '""')}"`,
    t.type,
    formatCurrency(t.deduction),
  ])

  const totalMiles = trips.reduce((s, t) => s + t.distance, 0)
  const totalDeduction = trips.reduce((s, t) => s + t.deduction, 0)

  const totalsRow = [
    'TOTALS',
    '',
    '',
    totalMiles.toFixed(1),
    '',
    `${trips.length} trips`,
    formatCurrency(totalDeduction),
  ]

  const rateRow = [`Rate: $${settings.mileageRate}/mile`, '', '', '', '', '', '']

  const csvContent = [
    headers.join(','),
    ...rows.map((r) => r.join(',')),
    totalsRow.join(','),
    rateRow.join(','),
  ].join('\n')

  downloadFile(csvContent, 'mileage-log.csv', 'text/csv')
}

/**
 * Export trips in QuickBooks IIF format and trigger download.
 * Maps trips as vehicle expense transactions.
 */
export function exportToQuickBooks(trips, settings) {
  if (!trips.length) return

  // IIF format for QuickBooks Desktop
  const lines = [
    '!TRNS\tTRNSTYPE\tDATE\tACCNT\tNAME\tAMOUNT\tMEMO',
    '!SPL\tTRNSTYPE\tDATE\tACCNT\tAMOUNT\tMEMO',
    '!ENDTRNS',
  ]

  trips.forEach((t) => {
    const date = formatDate(t.date)
    const memo = `${t.purpose} (${t.distance.toFixed(1)} mi @ $${settings.mileageRate}/mi)`
    lines.push(`TRNS\tCHECK\t${date}\tVehicle Expenses\t${t.purpose}\t-${formatCurrency(t.deduction)}\t${memo}`)
    lines.push(`SPL\tCHECK\t${date}\tMileage Expense\t${formatCurrency(t.deduction)}\t${memo}`)
    lines.push('ENDTRNS')
  })

  downloadFile(lines.join('\n'), 'mileage-quickbooks.iif', 'text/plain')
}

function downloadFile(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
