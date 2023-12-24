// eslint-disable-next-line no-restricted-imports
import { AST, Time, getDateFromAstForm } from '@decipad/language';
import { functionCallToML } from './functionCallToML';
import { formatDate } from '@decipad/utils';
import htmlescape from 'htmlescape';
import { Computer } from '../computer/Computer';

const defaultFormatForSpecificity = (s: Time.Specificity) => {
  switch (s) {
    case 'year':
      return 'yyyy';
    case 'quarter':
      return "yyyy'Q'q";
    case 'month':
      return 'yyyy-MM';
    case 'day':
      return 'yyyy-MM-dd';
    case 'hour':
      return 'yyyy-MM-dd HH';
    case 'minute':
      return 'yyyy-MM-dd HH:mm';
    default:
      return 'yyyy-MM-dd HH:mm:ss';
  }
};

export const expressionToML = async (
  expression: AST.Expression,
  computer: Computer
): Promise<string> => {
  switch (expression?.type) {
    case 'ref': {
      return `<mi>${expression.args[0]}</mi>`;
    }
    case 'function-call': {
      return functionCallToML(expression, computer);
    }
    case 'date': {
      const [dateMs, specificity] = getDateFromAstForm(expression.args);
      if (dateMs == null) {
        return '<mo>date()<mo>';
      }
      return `<mo>date(${formatDate(
        dateMs,
        defaultFormatForSpecificity(specificity)
      )})<mo>`;
    }
    case 'literal': {
      const litArgs = expression.args;
      switch (litArgs[0]) {
        case 'string': {
          return `<mo fence="true">"</mo>
            <ms>${htmlescape(litArgs[1])}</ms>
            <mo fence="true">"</mo>`;
        }
        case 'number': {
          const n = litArgs[1];
          if (n.d === 1n) {
            return `<mn>${n.toString()}</mn>`;
          }
          const parts: string[] = [];
          if (n.s === -1n) {
            parts.push('<mo>-</mo>');
          }
          parts.push(`<mfrac>
            <mrow>
              <mn>${n.n?.toString()}</mn>
            </mrow>
            <mrow>
              <mn>${n.d?.toString()}</mn>
            </mrow>
          </mfrac>`);
          return parts.join('');
        }
        case 'boolean': {
          return `<mo fence="true">(</mo>
            <mo>${litArgs[1] ? 'true' : 'false'}</mo>
            <mo fence="true">)</mo>`;
        }
      }
    }
  }
  return '';
};
