export class SyntaxError extends Error {
  private readonly line: number;
  private readonly column: number;

  constructor(message: string, codeSample: string, caretPos: string) {
    super(message);
  }

  static from(err: Error): SyntaxError {
    const error = err.message;
    const parts = error.split('\n');
    const [main, , codeSample, caretPos, message, , missing] = parts;

    return new SyntaxError(
      err.message,
      main,
      codeSample,
      caretPos,
      message,
      missing
    );
  }
}
