export const parseJSONResponse = (
  response: string,
  originalError?: Error,
  triedHalving = false
): unknown => {
  try {
    return JSON.parse(response);
  } catch (err) {
    if (!triedHalving) {
      return parseJSONResponse(
        response.slice(0, Math.round(response.length / 2)),
        err as Error,
        true
      );
    }
    throw new Error(
      `Error parsing your response: ${
        (originalError ?? (err as Error)).message
      }.`
    );
  }
};
