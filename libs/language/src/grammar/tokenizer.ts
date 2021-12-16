import moo, { error, Token } from 'moo';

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
  'import_data',
];
const keywords = moo.keywords(
  Object.fromEntries(keywordStrings.map((kw) => [`${kw} keyword`, kw]))
);

export const tokenRules = {
  main: {
    ws: { match: /[ \t\n\v\f]+/, lineBreaks: true },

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
    minus: '-',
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
      match: /date *\(/,
      push: 'date',
    },

    identifier: {
      match: /[a-zA-Z°€£$$][a-zA-Z0-9_°€£$$]*/,
      type: keywords,
    },
    number: /[0-9]+(?:\.[0-9]+)?/,
    string: {
      // Adding control characters to comply with https://json.org
      /* eslint-disable-next-line no-control-regex */
      match: /"(?:[^\\"\0-\x1F\x7F]|\\u[0-9a-fA-F]{4}|\\["\\/bfnrt])+"/,
      value: (validJsonString: string) => JSON.parse(validJsonString),
    },
    // Moo crashes by default, but we can give it an error token to return us
    error,
  },
  date: {
    digits: /[0-9]+/,
    punc: /[T.:/+-]/,
    ws: /[ \t]+/,
    monthName: /[a-zA-Z]+/,
    endDate: {
      match: /\)/,
      pop: 1,
    },
    // See above. This needs to be passed into date mode as well
    error,
  },
} as const;

export const tokenizer = moo.states(tokenRules);

const parenTypes = ['Paren', 'SquareBracket', 'CurlyBracket'];
const openers = parenTypes.map((type) => `left${type}`);
const closers = parenTypes.map((type) => `right${type}`);

/**
 * Keeps track of open ([{}])
 * Helps implement https://xkcd.com/859/
 */
class BracketCounter {
  counts: Record<string, number> = {
    Paren: 0,
    SquareBracket: 0,
    CurlyBracket: 0,
  };
  feed(tok?: moo.Token) {
    if (tok?.text.length !== 1) return;

    const opener = openers.indexOf(tok.type ?? '');
    const closer = closers.indexOf(tok.type ?? '');

    const isOpen = opener >= 0;
    const isClose = closer >= 0;

    if (!isOpen && !isClose) return;

    const parenType = parenTypes[isOpen ? opener : closer];

    this.counts[parenType] += isOpen ? 1 : -1;
  }
  noBrackets() {
    return Object.values(this.counts).every((count) => count <= 0);
  }
}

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
export const parensCountingTokenizer = (() => {
  let openCounter = new BracketCounter();
  let peeked: moo.Token | undefined;
  let prev: moo.Token | undefined;

  const getNextToken = () => {
    if (peeked) {
      const tok = peeked;
      peeked = undefined;
      return tok;
    }
    return tokenizer.next();
  };

  const doSeparateStatement = (
    tok: moo.Token,
    prevTok?: moo.Token,
    nextTok?: moo.Token
  ) => {
    const { type, text } = tok;

    if (type === 'ws' && text.includes('\n') && openCounter.noBrackets()) {
      // allow "then" and "else" to head the line for breaking up if exprs
      // And allow to break line after "=>" denoting function
      if (
        ['if keyword', 'then keyword', 'else keyword'].includes(
          nextTok?.type ?? ''
        )
      ) {
        return false;
      }
      return prevTok?.type !== 'arrow';
    }

    return false;
  };

  const extendedTokenizer: ParensCountingTokenizer = Object.assign(
    Object.create(tokenizer),
    {
      next() {
        const tok = getNextToken();

        openCounter.feed(tok);

        if (tok && doSeparateStatement(tok, this.prev(), this.peek())) {
          // Clear any negative parens
          openCounter = new BracketCounter();

          prev = { ...tok, type: 'statementSep' };
        } else {
          prev = tok;
        }

        return prev;
      },
      peek() {
        // if peek() has been called already, don't call next() again
        if (peeked) return peeked;

        peeked = tokenizer.next();
        return peeked;
      },
      prev() {
        return prev;
      },
      reset(code: string, info?: moo.LexerState) {
        openCounter = new BracketCounter();
        tokenizer.reset(code, info);
        peeked = undefined;
        return this;
      },
    }
  );

  return extendedTokenizer;
})();

export const tokenize = (source: string): Token[] =>
  Array.from(tokenizer.reset(source));
