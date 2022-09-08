import { camelCase, capitalize } from 'lodash';

export const varNamify = (text: string): string => capitalize(camelCase(text));
