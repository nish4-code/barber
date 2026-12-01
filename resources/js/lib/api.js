export class ApiError extends Error {
    constructor(message, status, errors = {}) {
        super(message);
        this.status = status;
        this.errors = errors;
    }
}

const readCsrfToken = () => document.querySelector('meta[name="csrf-token"]')?.content ?? '';

export async function apiRequest(method, url, body) {
    const isFormData = body instanceof FormData;
    const headers = {
        Accept: 'application/json',
        'X-CSRF-TOKEN': readCsrfToken(),
        'X-Requested-With': 'XMLHttpRequest',
    };

    if (body !== undefined && !isFormData) {
        headers['Content-Type'] = 'application/json';
    }

    const response = await fetch(url, {
        method,
        headers,
        credentials: 'same-origin',
        body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });

    if (response.status === 204) {
        return null;
    }

    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
        const firstError = payload.errors ? Object.values(payload.errors)[0]?.[0] : null;
        throw new ApiError(firstError ?? payload.message ?? 'Ocurrió un error inesperado.', response.status, payload.errors ?? {});
    }

    return payload;
}

export const apiGet = (url) => apiRequest('GET', url);
export const apiPost = (url, body) => apiRequest('POST', url, body ?? {});
export const apiPut = (url, body) => apiRequest('PUT', url, body ?? {});
export const apiDelete = (url) => apiRequest('DELETE', url);
