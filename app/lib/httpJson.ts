/** Safe JSON from fetch/Response. Invalid bodies become `{}` instead of throwing. */
export async function readJsonBody<T extends object = Record<string, never>>(
  res: Response,
): Promise<T> {
  try {
    return (await res.json()) as T;
  } catch {
    return {} as T;
  }
}

/** Background poll/refresh failures retry on the next tick. */
export function ignoreBackgroundError(label: string) {
  return (error: unknown) => {
    if (process.env.NODE_ENV !== "production") {
      console.warn(label, error);
    }
  };
}
