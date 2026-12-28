const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const dateTime = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' })

export const formatMoney = (value: number) => currency.format(value)

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso))
