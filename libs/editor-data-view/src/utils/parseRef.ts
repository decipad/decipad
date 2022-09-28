export interface ParsedRef {
  ref: string;
  rest?: string;
}

export const parseRef = (ref: string): ParsedRef => {
  const dotIndex = ref.indexOf('.');
  if (dotIndex < 0) {
    return { ref };
  }
  return {
    ref: ref.substring(0, dotIndex),
    rest: ref.substring(dotIndex),
  };
};
