import DOMPurify from 'dompurify';
import { isValidURL } from './isUrl';

export const sanitizeInput = ({
  input,
  isURL = false,
}: {
  input: string;
  isURL: boolean;
}) => {
  if (isURL) {
    if (isValidURL(input)) {
      return input;
    }
    return '';
  }
  return DOMPurify.sanitize(input);
};
