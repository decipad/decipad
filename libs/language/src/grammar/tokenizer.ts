import moo, { error, Token } from 'moo';
import { BracketCounter, doSeparateStatement } from './containmentCounting';

export { BracketCounter };

const keywordStrings = [
  'if',
  'then',
  'else',
  'true',
  'false',
  'and',
  'in',
  'by',
  'date',
  'through',
  'fetch',
];
const keywords = moo.keywords(
  Object.fromEntries(keywordStrings.map((kw) => [`${kw} keyword`, kw]))
);

const regexHack = (...args: [string, string]) => new RegExp(args[0], args[1]);

const identifierRe = regexHack(
  ...(() => {
    const re = [
      '[\\p{L}\\p{Sc}\\p{Emoji_Presentation}_μ°][\\p{L}\\p{Nd}\\p{Sc}\\p{Emoji_Presentation}_μ°]*',
    ];
    re.push('u');
    return re as [string, string];
  })()
);

export const tokenRules = {
  main: {
    ws: { match: /[ \t\n\v\f]+/u, lineBreaks: true },

    // Punctuation
    notEquals: '!=',
    equals: '==',
    lessThanOrEquals: '<=',
    greaterThanOrEquals: '>=',
    arrow: '=>',
    twoStars: '**',
    threeDots: '...',
    twoDots: '..',

    dot: '.',
    bang: '!',
    percent: '%',
    leftParen: '(',
    rightParen: ')',
    leftSquareBracket: '[',
    rightSquareBracket: ']',
    leftCurlyBracket: '{',
    rightCurlyBracket: '}',
    // This is a RegExp because if we use '-', moo will place `\-` (an invalid escape) into
    // a RegExp, and then cause a SyntaxError
    minus: /-/u,
    plus: '+',
    times: '*',
    caret: '^',
    slash: '/',
    lessThan: '<',
    greaterThan: '>',
    colon: ':',
    comma: ',',
    equalSign: '=',

    andSign: '&&',
    orSign: '||',

    // Move into the "date" state
    // https://www.npmjs.com/package/moo#states
    beginDate: {
      match: /date *\(/u,
      push: 'date',
    },

    identifier: {
      match: identifierRe,
      type: keywords,
    },
    number: /[0-9]+(?:\.[0-9]+)?/u,
    string: {
      // Adding control characters to comply with https://json.org
      /* eslint-disable-next-line no-control-regex */
      match: /"(?:\\["bfnrt/\\]|\\u[a-fA-F0-9]{4}|[^"\\])*"/u,
      value: (validJsonString: string) => JSON.parse(validJsonString),
    },
    // Moo crashes by default, but we can give it an error token to return us
    error,
  },
  date: {
    digits: /[0-9]+/u,
    punc: /[T.:/+-]/u,
    ws: /[ \t]+/u,
    monthName: /[a-zA-Z]+/u,
    endDate: {
      match: /\)/u,
      pop: 1,
    },
    // See above. This needs to be passed into date mode as well
    error,
  },
} as const;

export const STATEMENT_SEP_TOKEN_TYPE = 'statementSep';

const basicTokenizer = moo.states(tokenRules);

export interface ParensCountingTokenizer extends moo.Lexer {
  peek: () => moo.Token | undefined;
  prev: () => moo.Token | undefined;
}
/**
 * A tokenizer that keeps track of how many parens are open,
 * so that it knows when there's a new statement.
 *
 * Emits the special token type "statementSep" for this purpose
 */
export const tokenizer = (() => {
  let openCounter = new BracketCounter();
  let peeked: moo.Token | undefined;
  let prev: moo.Token | undefined;

  const getNextToken = () => {
    if (peeked) {
      const tok = peeked;
      peeked = undefined;
      return tok;
    }
    return basicTokenizer.next();
  };

  const extendedTokenizer: ParensCountingTokenizer = Object.assign(
    Object.create(basicTokenizer),
    {
      next() {
        const tok = getNextToken();
        openCounter.feed(tok);

        if (
          tok &&
          doSeparateStatement({
            tok,
            prevTok: this.prev(),
            nextTok: this.peek(),
            openCounter,
          })
        ) {
          // Clear any negative parens
          openCounter = new BracketCounter();

          prev = Object.assign(Object.create(tok), {
            type: STATEMENT_SEP_TOKEN_TYPE,
          });
        } else {
          prev = tok;
        }

        return prev;
      },
      peek() {
        // if peek() has been called already, don't call next() again
        if (peeked) return peeked;

        peeked = basicTokenizer.next();
        return peeked;
      },
      prev() {
        return prev;
      },
      reset(code: string, info?: moo.LexerState) {
        openCounter = new BracketCounter();
        basicTokenizer.reset(code, info);
        peeked = undefined;
        return this;
      },
    }
  );

  return extendedTokenizer;
})();

export const tokenize = (source: string): Token[] =>
  Array.from(tokenizer.reset(source));
