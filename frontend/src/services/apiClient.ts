export class ApiRequestError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status = 0, code = 'REQUEST_ERROR') {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.code = code;
  }
}

function getBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  return typeof configured === 'string' ? configured.replace(/\/+$/, '') : '';
}

async function parseErrorResponse(response: Response): Promise<ApiRequestError> {
  let message =
    response.status === 413
      ? 'Uploaded media exceeds the 4 MB serverless request size limit.'
      : response.status === 504
        ? 'The analysis request timed out at the gateway. Call 112 if urgent and retry.'
        : `Request failed with status ${response.status}`;
  let code =
    response.status === 413
      ? 'PAYLOAD_TOO_LARGE'
      : response.status === 504
        ? 'AI_TIMEOUT'
        : 'REQUEST_ERROR';

  try {
    const payload = (await response.json()) as {
      error?: { code?: string; message?: string };
    };
    if (payload?.error?.message) {
      message = payload.error.message;
    }
    if (payload?.error?.code) {
      code = payload.error.code;
    }
  } catch {
    // Ignore non-JSON error bodies
  }

  return new ApiRequestError(message, response.status, code);
}

export async function apiGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  const url = `${getBaseUrl()}${path}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
    signal,
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  return (await response.json()) as T;
}

export async function apiPostFormData<T>(
  path: string,
  formData: FormData,
  timeoutMs = 35000,
): Promise<T> {
  const url = `${getBaseUrl()}${path}`;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: formData,
      signal: controller.signal,
    });

    if (!response.ok) {
      throw await parseErrorResponse(response);
    }

    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiRequestError(
        'The analysis request timed out. If this is an active emergency, contact emergency services immediately.',
        504,
        'CLIENT_TIMEOUT',
      );
    }
    throw new ApiRequestError(
      'Network error while reaching the RescueAI backend. Check your connection and try again.',
      0,
      'NETWORK_ERROR',
    );
  } finally {
    window.clearTimeout(timer);
  }
}
