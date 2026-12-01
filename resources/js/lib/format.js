export const weekdayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];

export const bookingStatusLabels = {
    pending: 'Pendiente',
    confirmed: 'Confirmada',
    cancelled: 'Cancelada',
    completed: 'Completada',
};

export const formatDateTime = (isoString) =>
    new Date(isoString).toLocaleString('es-PE', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });

export const formatMoney = (amount, currencySymbol = 'S/') => {
    const formatted = new Intl.NumberFormat('es-PE', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(amount));

    if (currencySymbol === '€') {
        return `${formatted} €`;
    }

    return `${currencySymbol} ${formatted}`;
};
