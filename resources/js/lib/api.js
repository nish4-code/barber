export class ApiError extends Error {
    constructor(message, status, errors = {}) {
        super(message);
        this.status = status;
        this.errors = errors;
    }
}

const readCookie = (name) => {
    const prefix = `${name}=`;
    const match = document.cookie
        .split(';')
        .map((part) => part.trim())
        .find((part) => part.startsWith(prefix));

    return match ? decodeURIComponent(match.slice(prefix.length)) : '';
};

const readMetaCsrfToken = () => document.querySelector('meta[name="csrf-token"]')?.content ?? '';

const buildHeaders = (body) => {
    const isFormData = body instanceof FormData;
    const xsrfToken = readCookie('XSRF-TOKEN');
    const headers = {
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
    };

    if (xsrfToken) {
        headers['X-XSRF-TOKEN'] = xsrfToken;
    } else {
        headers['X-CSRF-TOKEN'] = readMetaCsrfToken();
    }

    if (body !== undefined && !isFormData) {
        headers['Content-Type'] = 'application/json';
    }

    return headers;
};

const executeFetch = (method, url, body) => {
    const isFormData = body instanceof FormData;

    return fetch(url, {
        method,
        headers: buildHeaders(body),
        credentials: 'same-origin',
        body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
    });
};

export async function apiRequest(method, url, body) {
    let response = await executeFetch(method, url, body);

    if (response.status === 419) {
        await fetch('/', { method: 'GET', credentials: 'same-origin' });
        response = await executeFetch(method, url, body);
    }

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
