export const evalUnsafeCode = (
  unsafeCode: string,
  onResult: (res: string) => void
) => {
  let result: any;

  try {
    result = eval(unsafeCode);
  } catch (e) {
    console.error(e);
  }

  if (typeof result === 'string') {
    onResult(result);
    return;
  }

  if (typeof result === 'object' && 'then' in result) {
    result.then((res: any) => {
      if (typeof res === 'string') {
        onResult(res);
      } else {
        onResult('NaN');
      }

      console.log('YIKES', res);
    });
  }
};
