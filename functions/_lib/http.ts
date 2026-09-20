export const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', ...headers },
  });

export const badRequest = (message: string) => json({ error: message }, 400);
export const unauthorized = () => json({ error: 'Unauthorized' }, 401);
export const notFound = () => json({ error: 'Not found' }, 404);

export const readJson = async <T>(request: Request): Promise<T | null> => {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
};
