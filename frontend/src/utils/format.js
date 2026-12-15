const dateTime = new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export const formatDate = (iso) => dateTime.format(new Date(iso))

export const formatPoints = (value) => Number(value.toFixed(1)).toString()
