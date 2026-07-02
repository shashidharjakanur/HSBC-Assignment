type ErrorResponse = {
  detail?: string;
  message?: string;
};

export async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;

  try {
    response = await fetch(url, init);
  } catch (error) {
    throw new Error(formatNetworkError(error));
  }

  if (!response.ok) {
    const error = await parseErrorResponse(response);
    throw new Error(error);
  }

  return response.json() as Promise<T>;
}

async function parseErrorResponse(response: Response) {
  const fallback = `Application API returned status ${response.status}. Please check that the related backend service is running and reachable.`;

  try {
    const body = (await response.json()) as ErrorResponse;
    const message = body.message ?? body.detail;

    if (message) {
      return message;
    }
  } catch {
    return fallback;
  }

  return fallback;
}

export function readableError(error: unknown, fallback: string) {
  return error instanceof Error && error.message ? error.message : fallback;
}

function formatNetworkError(error: unknown) {
  const detail = error instanceof Error && error.message ? ` Details: ${error.message}` : "";

  return `Unable to reach the application API. Please check that the frontend server is running and reachable.${detail}`;
}
