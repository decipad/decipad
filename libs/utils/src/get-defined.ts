export type ErrorMessage = string | (() => string);

export const getDefined = <T>(
  anything: T | null | undefined,
  message: ErrorMessage = 'getDefined did not expect null or undefined'
): T => {
  if (anything == null) {
    throw new Error(
      `panic: ${typeof message === 'function' ? message() : message}`
    );
  } else {
    return anything;
  }
};
