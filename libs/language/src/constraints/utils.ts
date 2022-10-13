/* eslint-disable camelcase */
interface WithType {
  type: string;
}

export const has_type = (obj: unknown, type: string): boolean => {
  return (
    typeof obj === 'object' &&
    typeof (obj as WithType).type !== 'undefined' &&
    (obj as WithType).type === type
  );
};
