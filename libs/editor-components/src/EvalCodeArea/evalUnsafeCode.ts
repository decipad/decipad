import { isEnabled } from '@decipad/feature-flags';

export const evalUnsafeCode = (
  unsafeCode: string,
  onResult: (res: string) => void
) => {
  let result: any;

  if (!isEnabled('UNSAFE_JS_EVAL'))
    throw new Error('eval is only available for developers');

  try {
    // We allow eval only for developers.
    // Please sandbox execution if we ever decide to ship it to the users.
    // eslint-disable-next-line no-eval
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
    });
  }
};
