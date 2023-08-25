export const DeciNumberString = `
/**
 * @license Fraction.js v4.2.1 20/08/2023
 * https://www.xarg.org/2014/03/rational-numbers-in-javascript/
 *
 * Copyright (c) 2023, Robert Eisele (robert@raw.org)
 * Dual licensed under the MIT or GPL Version 2 licenses.
 **/


(function(root) {

  "use strict";

  // Set Identity function to downgrade BigInt to Number if needed
  if (typeof BigInt === 'undefined') BigInt = function(n) { if (isNaN(n)) throw new Error(""); return n; };

  const C_ONE = BigInt(1);
  const C_ZERO = BigInt(0);
  const C_TEN = BigInt(10);
  const C_TWO = BigInt(2);
  const C_FIVE = BigInt(5);

  // Maximum search depth for cyclic rational numbers. 2000 should be more than enough.
  // Example: 1/7 = 0.(142857) has 6 repeating decimal places.
  // If MAX_CYCLE_LEN gets reduced, long cycles will not be detected and toString() only gets the first 10 digits
  const MAX_CYCLE_LEN = 2000;

  // Parsed data to avoid calling "new" all the time
  const P = {
    "s": C_ONE,
    "n": C_ZERO,
    "d": C_ONE
  };

  function assign(n, s) {

    try {
      n = BigInt(n);
    } catch (e) {
      throw InvalidParameter();
    }
    return n * s;
  }

  // Creates a new Fraction internally without the need of the bulky constructor
  function newFraction(n, d) {

    if (d === C_ZERO) {
      throw DivisionByZero();
    }

    const f = Object.create(Fraction.prototype);
    f["s"] = n < C_ZERO ? -C_ONE : C_ONE;

    n = n < C_ZERO ? -n : n;

    const a = gcd(n, d);

    f["n"] = n / a;
    f["d"] = d / a;
    return f;
  }

  function factorize(num) {

    const factors = {};

    let n = num;
    let i = C_TWO;
    let s = C_FIVE - C_ONE;

    while (s <= n) {

      while (n % i === C_ZERO) {
        n/= i;
        factors[i] = (factors[i] || C_ZERO) + C_ONE;
      }
      s+= C_ONE + C_TWO * i++;
    }

    if (n !== num) {
      if (n > 1)
        factors[n] = (factors[n] || C_ZERO) + C_ONE;
    } else {
      factors[num] = (factors[num] || C_ZERO) + C_ONE;
    }
    return factors;
  }

  const parse = function(p1, p2) {

    let n = C_ZERO, d = C_ONE, s = C_ONE;

    if (p1 === undefined || p1 === null) {
      /* void */
    } else if (p2 !== undefined) {
      n = BigInt(p1);
      d = BigInt(p2);
      s = n * d;

      if (n % C_ONE !== C_ZERO || d % C_ONE !== C_ZERO) {
        throw NonIntegerParameter();
      }

    } else if (typeof p1 === "object") {
      if ("d" in p1 && "n" in p1) {
        n = BigInt(p1["n"]);
        d = BigInt(p1["d"]);
        if ("s" in p1)
          n*= BigInt(p1["s"]);
      } else if (0 in p1) {
        n = BigInt(p1[0]);
        if (1 in p1)
          d = BigInt(p1[1]);
      } else if (p1 instanceof BigInt) {
        n = BigInt(p1);
      } else {
        throw InvalidParameter();
      }
      s = n * d;
    } else if (typeof p1 === "bigint") {
      n = p1;
      s = p1;
      d = C_ONE;
    } else if (typeof p1 === "number") {

      if (isNaN(p1)) {
        throw InvalidParameter();
      }

      if (p1 < 0) {
        s = -C_ONE;
        p1 = -p1;
      }

      if (p1 % 1 === 0) {
        n = BigInt(p1);
      } else if (p1 > 0) { // check for != 0, scale would become NaN (log(0)), which converges really slow

        let z = 1;

        let A = 0, B = 1;
        let C = 1, D = 1;

        let N = 10000000;

        if (p1 >= 1) {
          z = 10 ** Math.floor(1 + Math.log10(p1));
          p1/= z;
        }

        // Using Farey Sequences

        while (B <= N && D <= N) {
          let M = (A + C) / (B + D);

          if (p1 === M) {
            if (B + D <= N) {
              n = A + C;
              d = B + D;
            } else if (D > B) {
              n = C;
              d = D;
            } else {
              n = A;
              d = B;
            }
            break;

          } else {

            if (p1 > M) {
              A+= C;
              B+= D;
            } else {
              C+= A;
              D+= B;
            }

            if (B > N) {
              n = C;
              d = D;
            } else {
              n = A;
              d = B;
            }
          }
        }
        n = BigInt(n) * BigInt(z);
        d = BigInt(d);

      }

    } else if (typeof p1 === "string") {

      let ndx = 0;

      let v = C_ZERO, w = C_ZERO, x = C_ZERO, y = C_ONE, z = C_ONE;

      let match = p1.match(/\d+|./g);

      if (match === null)
        throw InvalidParameter();

      if (match[ndx] === '-') {// Check for minus sign at the beginning
        s = -C_ONE;
        ndx++;
      } else if (match[ndx] === '+') {// Check for plus sign at the beginning
        ndx++;
      }

      if (match.length === ndx + 1) { // Check if it's just a simple number "1234"
        w = assign(match[ndx++], s);
      } else if (match[ndx + 1] === '.' || match[ndx] === '.') { // Check if it's a decimal number

        if (match[ndx] !== '.') { // Handle 0.5 and .5
          v = assign(match[ndx++], s);
        }
        ndx++;

        // Check for decimal places
        if (ndx + 1 === match.length || match[ndx + 1] === '(' && match[ndx + 3] === ')' || match[ndx + 1] === "'" && match[ndx + 3] === "'") {
          w = assign(match[ndx], s);
          y = C_TEN ** BigInt(match[ndx].length);
          ndx++;
        }

        // Check for repeating places
        if (match[ndx] === '(' && match[ndx + 2] === ')' || match[ndx] === "'" && match[ndx + 2] === "'") {
          x = assign(match[ndx + 1], s);
          z = C_TEN ** BigInt(match[ndx + 1].length) - C_ONE;
          ndx+= 3;
        }

      } else if (match[ndx + 1] === '/' || match[ndx + 1] === ':') { // Check for a simple fraction "123/456" or "123:456"
        w = assign(match[ndx], s);
        y = assign(match[ndx + 2], C_ONE);
        ndx+= 3;
      } else if (match[ndx + 3] === '/' && match[ndx + 1] === ' ') { // Check for a complex fraction "123 1/2"
        v = assign(match[ndx], s);
        w = assign(match[ndx + 2], s);
        y = assign(match[ndx + 4], C_ONE);
        ndx+= 5;
      }

      if (match.length <= ndx) { // Check for more tokens on the stack
        d = y * z;
        s = /* void */
        n = x + d * v + z * w;
      } else {
        throw InvalidParameter();
      }

    } else {
      throw InvalidParameter();
    }

    if (d === C_ZERO) {
      throw DivisionByZero();
    }

    P["s"] = s < C_ZERO ? -C_ONE : C_ONE;
    P["n"] = n < C_ZERO ? -n : n;
    P["d"] = d < C_ZERO ? -d : d;
  };

  function modpow(b, e, m) {

    let r = C_ONE;
    for (; e > C_ZERO; b = (b * b) % m, e >>= C_ONE) {

      if (e & C_ONE) {
        r = (r * b) % m;
      }
    }
    return r;
  }

  function cycleLen(n, d) {

    for (; d % C_TWO === C_ZERO;
      d/= C_TWO) {
    }

    for (; d % C_FIVE === C_ZERO;
      d/= C_FIVE) {
    }

    if (d === C_ONE) // Catch non-cyclic numbers
      return C_ZERO;

    // If we would like to compute really large numbers quicker, we could make use of Fermat's little theorem:
    // 10^(d-1) % d == 1
    // However, we don't need such large numbers and MAX_CYCLE_LEN should be the capstone,
    // as we want to translate the numbers to strings.

    let rem = C_TEN % d;
    let t = 1;

    for (; rem !== C_ONE; t++) {
      rem = rem * C_TEN % d;

      if (t > MAX_CYCLE_LEN)
        return C_ZERO; // Returning 0 here means that we don't print it as a cyclic number. It's likely that the answer is \`d-1\`
    }
    return BigInt(t);
  }

  function cycleStart(n, d, len) {

    let rem1 = C_ONE;
    let rem2 = modpow(C_TEN, len, d);

    for (let t = 0; t < 300; t++) { // s < ~log10(Number.MAX_VALUE)
      // Solve 10^s == 10^(s+t) (mod d)

      if (rem1 === rem2)
        return BigInt(t);

      rem1 = rem1 * C_TEN % d;
      rem2 = rem2 * C_TEN % d;
    }
    return 0;
  }

  function gcd(a, b) {

    if (!a)
      return b;
    if (!b)
      return a;

    while (1) {
      a%= b;
      if (!a)
        return b;
      b%= a;
      if (!b)
        return a;
    }
  }

  /**
   * Module constructor
   *
   * @constructor
   * @param {number|Fraction=} a
   * @param {number=} b
   */
  function Fraction(a, b) {

    parse(a, b);

    if (this instanceof Fraction) {
      a = gcd(P["d"], P["n"]); // Abuse a
      this["s"] = P["s"];
      this["n"] = P["n"] / a;
      this["d"] = P["d"] / a;
    } else {
      return newFraction(P['s'] * P['n'], P['d']);
    }
  }

  var DivisionByZero = function() {return new Error("Division by Zero");};
  var InvalidParameter = function() {return new Error("Invalid argument");};
  var NonIntegerParameter = function() {return new Error("Parameters must be integer");};

  Fraction.prototype = {

    "s": C_ONE,
    "n": C_ZERO,
    "d": C_ONE,

    /**
     * Calculates the absolute value
     *
     * Ex: new Fraction(-4).abs() => 4
     **/
    "abs": function() {

      return newFraction(this["n"], this["d"]);
    },

    /**
     * Inverts the sign of the current fraction
     *
     * Ex: new Fraction(-4).neg() => 4
     **/
    "neg": function() {

      return newFraction(-this["s"] * this["n"], this["d"]);
    },

    /**
     * Adds two rational numbers
     *
     * Ex: new Fraction({n: 2, d: 3}).add("14.9") => 467 / 30
     **/
    "add": function(a, b) {

      parse(a, b);
      return newFraction(
        this["s"] * this["n"] * P["d"] + P["s"] * this["d"] * P["n"],
        this["d"] * P["d"]
      );
    },

    /**
     * Subtracts two rational numbers
     *
     * Ex: new Fraction({n: 2, d: 3}).add("14.9") => -427 / 30
     **/
    "sub": function(a, b) {

      parse(a, b);
      return newFraction(
        this["s"] * this["n"] * P["d"] - P["s"] * this["d"] * P["n"],
        this["d"] * P["d"]
      );
    },

    /**
     * Multiplies two rational numbers
     *
     * Ex: new Fraction("-17.(345)").mul(3) => 5776 / 111
     **/
    "mul": function(a, b) {

      parse(a, b);
      return newFraction(
        this["s"] * P["s"] * this["n"] * P["n"],
        this["d"] * P["d"]
      );
    },

    /**
     * Divides two rational numbers
     *
     * Ex: new Fraction("-17.(345)").inverse().div(3)
     **/
    "div": function(a, b) {

      parse(a, b);
      return newFraction(
        this["s"] * P["s"] * this["n"] * P["d"],
        this["d"] * P["n"]
      );
    },

    /**
     * Clones the actual object
     *
     * Ex: new Fraction("-17.(345)").clone()
     **/
    "clone": function() {
      return newFraction(this['s'] * this['n'], this['d']);
    },

    /**
     * Calculates the modulo of two rational numbers - a more precise fmod
     *
     * Ex: new Fraction('4.(3)').mod([7, 8]) => (13/3) % (7/8) = (5/6)
     **/
    "mod": function(a, b) {

      if (a === undefined) {
        return newFraction(this["s"] * this["n"] % this["d"], C_ONE);
      }

      parse(a, b);
      if (0 === P["n"] && 0 === this["d"]) {
        throw DivisionByZero();
      }

      /*
       * First silly attempt, kinda slow
       *
       return that["sub"]({
       "n": num["n"] * Math.floor((this.n / this.d) / (num.n / num.d)),
       "d": num["d"],
       "s": this["s"]
       });*/

      /*
       * New attempt: a1 / b1 = a2 / b2 * q + r
       * => b2 * a1 = a2 * b1 * q + b1 * b2 * r
       * => (b2 * a1 % a2 * b1) / (b1 * b2)
       */
      return newFraction(
        this["s"] * (P["d"] * this["n"]) % (P["n"] * this["d"]),
        P["d"] * this["d"]
      );
    },

    /**
     * Calculates the fractional gcd of two rational numbers
     *
     * Ex: new Fraction(5,8).gcd(3,7) => 1/56
     */
    "gcd": function(a, b) {

      parse(a, b);

      // gcd(a / b, c / d) = gcd(a, c) / lcm(b, d)

      return newFraction(gcd(P["n"], this["n"]) * gcd(P["d"], this["d"]), P["d"] * this["d"]);
    },

    /**
     * Calculates the fractional lcm of two rational numbers
     *
     * Ex: new Fraction(5,8).lcm(3,7) => 15
     */
    "lcm": function(a, b) {

      parse(a, b);

      // lcm(a / b, c / d) = lcm(a, c) / gcd(b, d)

      if (P["n"] === C_ZERO && this["n"] === C_ZERO) {
        return newFraction(C_ZERO, C_ONE);
      }
      return newFraction(P["n"] * this["n"], gcd(P["n"], this["n"]) * gcd(P["d"], this["d"]));
    },

    /**
     * Gets the inverse of the fraction, means numerator and denominator are exchanged
     *
     * Ex: new Fraction([-3, 4]).inverse() => -4 / 3
     **/
    "inverse": function() {
      return newFraction(this["s"] * this["d"], this["n"]);
    },

    /**
     * Calculates the fraction to some integer exponent
     *
     * Ex: new Fraction(-1,2).pow(-3) => -8
     */
    "pow": function(a, b) {

      parse(a, b);

      // Trivial case when exp is an integer

      if (P['d'] === C_ONE) {

        if (P['s'] < C_ZERO) {
          return newFraction((this['s'] * this["d"]) ** P['n'], this["n"] ** P['n']);
        } else {
          return newFraction((this['s'] * this["n"]) ** P['n'], this["d"] ** P['n']);
        }
      }

      // Negative roots become complex
      //     (-a/b)^(c/d) = x
      // <=> (-1)^(c/d) * (a/b)^(c/d) = x
      // <=> (cos(pi) + i*sin(pi))^(c/d) * (a/b)^(c/d) = x
      // <=> (cos(c*pi/d) + i*sin(c*pi/d)) * (a/b)^(c/d) = x       # DeMoivre's formula
      // From which follows that only for c=0 the root is non-complex
      if (this['s'] < C_ZERO) return null;

      // Now prime factor n and d
      let N = factorize(this['n']);
      let D = factorize(this['d']);

      // Exponentiate and take root for n and d individually
      let n = C_ONE;
      let d = C_ONE;
      for (let k in N) {
        if (k === '1') continue;
        if (k === '0') {
          n = C_ZERO;
          break;
        }
        N[k]*= P['n'];

        if (N[k] % P['d'] === C_ZERO) {
          N[k]/= P['d'];
        } else return null;
        n*= BigInt(k) ** N[k];
      }

      for (let k in D) {
        if (k === '1') continue;
        D[k]*= P['n'];

        if (D[k] % P['d'] === C_ZERO) {
          D[k]/= P['d'];
        } else return null;
        d*= BigInt(k) ** D[k];
      }

      if (P['s'] < C_ZERO) {
        return newFraction(d, n);
      }
      return newFraction(n, d);
    },

    /**
     * Check if two rational numbers are the same
     *
     * Ex: new Fraction(19.6).equals([98, 5]);
     **/
    "equals": function(a, b) {

      parse(a, b);
      return this["s"] * this["n"] * P["d"] === P["s"] * P["n"] * this["d"]; // Same as compare() === 0
    },

    /**
     * Check if two rational numbers are the same
     *
     * Ex: new Fraction(19.6).equals([98, 5]);
     **/
    "compare": function(a, b) {

      parse(a, b);
      let t = (this["s"] * this["n"] * P["d"] - P["s"] * P["n"] * this["d"]);

      return (C_ZERO < t) - (t < C_ZERO);
    },

    /**
     * Calculates the ceil of a rational number
     *
     * Ex: new Fraction('4.(3)').ceil() => (5 / 1)
     **/
    "ceil": function(places) {

      places = C_TEN ** BigInt(places || 0);

      return newFraction(this["s"] * places * this["n"] / this["d"] +
        (places * this["n"] % this["d"] > C_ZERO && this["s"] >= C_ZERO ? C_ONE : C_ZERO),
        places);
    },

    /**
     * Calculates the floor of a rational number
     *
     * Ex: new Fraction('4.(3)').floor() => (4 / 1)
     **/
    "floor": function(places) {

      places = C_TEN ** BigInt(places || 0);

      return newFraction(this["s"] * places * this["n"] / this["d"] -
        (places * this["n"] % this["d"] > C_ZERO && this["s"] < C_ZERO ? C_ONE : C_ZERO),
        places);
    },

    /**
     * Rounds a rational numbers
     *
     * Ex: new Fraction('4.(3)').round() => (4 / 1)
     **/
    "round": function(places) {

      places = C_TEN ** BigInt(places || 0);

      /* Derivation:

      s >= 0:
        round(n / d) = trunc(n / d) + (n % d) / d >= 0.5 ? 1 : 0
                     = trunc(n / d) + 2(n % d) >= d ? 1 : 0
      s < 0:
        round(n / d) =-trunc(n / d) - (n % d) / d > 0.5 ? 1 : 0
                     =-trunc(n / d) - 2(n % d) > d ? 1 : 0

      =>:

      round(s * n / d) = s * trunc(n / d) + s * (C + 2(n % d) > d ? 1 : 0)
          where C = s >= 0 ? 1 : 0, to fix the >= for the positve case.
      */

      return newFraction(this["s"] * places * this["n"] / this["d"] +
        this["s"] * ((this["s"] >= C_ZERO ? C_ONE : C_ZERO) + C_TWO * (places * this["n"] % this["d"]) > this["d"] ? C_ONE : C_ZERO),
        places);
    },

    /**
     * Check if two rational numbers are divisible
     *
     * Ex: new Fraction(19.6).divisible(1.5);
     */
    "divisible": function(a, b) {

      parse(a, b);
      return !(!(P["n"] * this["d"]) || ((this["n"] * P["d"]) % (P["n"] * this["d"])));
    },

    /**
     * Returns a decimal representation of the fraction
     *
     * Ex: new Fraction("100.'91823'").valueOf() => 100.91823918239183
     **/
    'valueOf': function() {
      // Best we can do so far
      return Number(this["s"] * this["n"]) / Number(this["d"]);
    },

    /**
     * Creates a string representation of a fraction with all digits
     *
     * Ex: new Fraction("100.'91823'").toString() => "100.(91823)"
     **/
    'toString': function(dec) {

      let N = this["n"];
      let D = this["d"];

      function trunc(x) {
          return typeof x === 'bigint' ? x : Math.floor(x);
      }

      dec = dec || 15; // 15 = decimal places when no repetition

      let cycLen = cycleLen(N, D); // Cycle length
      let cycOff = cycleStart(N, D, cycLen); // Cycle start

      let str = this['s'] < C_ZERO ? "-" : "";

      // Append integer part
      str+= trunc(N / D);

      N%= D;
      N*= C_TEN;

      if (N)
        str+= ".";

      if (cycLen) {

        for (let i = cycOff; i--;) {
          str+= trunc(N / D);
          N%= D;
          N*= C_TEN;
        }
        str+= "(";
        for (let i = cycLen; i--;) {
          str+= trunc(N / D);
          N%= D;
          N*= C_TEN;
        }
        str+= ")";
      } else {
        for (let i = dec; N && i--;) {
          str+= trunc(N / D);
          N%= D;
          N*= C_TEN;
        }
      }
      return str;
    },

    /**
     * Returns a string-fraction representation of a Fraction object
     *
     * Ex: new Fraction("1.'3'").toFraction() => "4 1/3"
     **/
    'toFraction': function(excludeWhole) {

      let n = this["n"];
      let d = this["d"];
      let str = this['s'] < C_ZERO ? "-" : "";

      if (d === C_ONE) {
        str+= n;
      } else {
        let whole = n / d;
        if (excludeWhole && whole > C_ZERO) {
          str+= whole;
          str+= " ";
          n%= d;
        }

        str+= n;
        str+= '/';
        str+= d;
      }
      return str;
    },

    /**
     * Returns a latex representation of a Fraction object
     *
     * Ex: new Fraction("1.'3'").toLatex() => "\frac{4}{3}"
     **/
    'toLatex': function(excludeWhole) {

      let n = this["n"];
      let d = this["d"];
      let str = this['s'] < C_ZERO ? "-" : "";

      if (d === C_ONE) {
        str+= n;
      } else {
        let whole = n / d;
        if (excludeWhole && whole > C_ZERO) {
          str+= whole;
          n%= d;
        }

        str+= "\\frac{";
        str+= n;
        str+= '}{';
        str+= d;
        str+= '}';
      }
      return str;
    },

    /**
     * Returns an array of continued fraction elements
     *
     * Ex: new Fraction("7/8").toContinued() => [0,1,7]
     */
    'toContinued': function() {

      let a = this['n'];
      let b = this['d'];
      let res = [];

      do {
        res.push(a / b);
        let t = a % b;
        a = b;
        b = t;
      } while (a !== C_ONE);

      return res;
    },

    "simplify": function(eps) {

      eps = eps || 0.001;

      const thisABS = this['abs']();
      const cont = thisABS['toContinued']();

      for (let i = 1; i < cont.length; i++) {

        let s = newFraction(cont[i - 1], C_ONE);
        for (let k = i - 2; k >= 0; k--) {
          s = s['inverse']()['add'](cont[k]);
        }

        if (Math.abs(s['sub'](thisABS).valueOf()) < eps) {
          return s['mul'](this['s']);
        }
      }
      return this;
    }
  };

  if (typeof define === "function" && define["amd"]) {
    define([], function() {
      return Fraction;
    });
  } else if (typeof exports === "object") {
    Object.defineProperty(exports, "__esModule", { 'value': true });
    Fraction['default'] = Fraction;
    Fraction['Fraction'] = Fraction;
    module['exports'] = Fraction;
  } else {
    root['Fraction'] = Fraction;
  }

})(this);
//
// F
//
const isNumber = (n) => {
    const tof = typeof n;
    return tof === 'number' || tof === 'bigint';
};
const F = (n) => from(n);
const from = (n, d) => {
    if (d != null) {
        return from(n).div(from(d));
    }
    if (n instanceof Fraction) {
        return n;
    }
    if (typeof n === 'string') {
        return new Fraction(n);
    }
    if (isFractionLike(n) &&
        isNumber(n.s) &&
        isNumber(n.n) &&
        (n.d === undefined || isNumber(n.d))) {
        return new Fraction(BigInt(n.s) * BigInt(n.n), n.d);
    }
    return new Fraction(n);
};
//
// isFractionLike
//
const fractionLikeProps = ['n', 'd', 's'];
const isFractionLikeProp = (f, prop) => {
    if (!(prop in f)) {
        return false;
    }
    const tof = typeof f[prop];
    return tof === 'number' || tof === 'bigint' || tof === 'string';
};
const isFractionLike = (f) => {
    return (typeof f === 'object' &&
        f != null &&
        fractionLikeProps.every((prop) => isFractionLikeProp(f, prop)));
};
const isUndefined = (n) => {
    return n instanceof DeciNumber && n.n == null && n.d == null && n.s == null;
};
const isFinite = (n) => {
    return n instanceof DeciNumber && !isUndefined(n) && !isInfinite(n);
};
const isInfinite = (n) => n instanceof DeciNumber && !!n.infinite;
const isSameInfinite = (a, b) => {
    return a.s === b.s;
};
const isZero = (n) => isFinite(n) && n.n === 0n;
const binOp = (a, b, op) => {
    if (isUndefined(a) || isInfinite(a)) {
        return a;
    }
    if (b instanceof DeciNumber && (isUndefined(b) || isInfinite(b))) {
        return b;
    }
    const result = op.call(a, b);
    return fromNumber(result);
};
const isDeciNumberInput = (n) => {
    return (typeof n === 'bigint' ||
        (typeof n === 'object' &&
            n != null &&
            (n instanceof DeciNumber ||
                ('n' in n &&
                    (typeof n.n === 'number' ||
                        typeof n.n === 'bigint' ||
                        typeof n.n === 'string')) ||
                ('infinite' in n && typeof n.infinite === 'boolean'))));
};
const fromNumber = (n, d) => {
    if (n == null) {
        return new DeciNumber({});
    }
    if (n instanceof DeciNumber) {
        if (d == null) {
            return n;
        }
        return n.div(fromNumber(d));
    }
    const tofN = typeof n;
    if (tofN === 'number' || tofN === 'bigint' || tofN === 'string') {
        if (d == null) {
            return new DeciNumber(n);
        }
        else {
            return fromNumber(n).div(fromNumber(d));
        }
    }
    if (isFractionLike(n) || isDeciNumberInput(n)) {
        return new DeciNumber(n);
    }
    throw new Error(\`Could not convert \${n} of type \${typeof n} to number\`);
};
const N = fromNumber;
class DeciNumber {
    constructor(f) {
        this.__IS_DECINUMBER__ = true;
        this.infinite = false;
        if (f == null) {
            return;
        }
        const tof = typeof f;
        if (tof === 'number') {
            if (Number.isNaN(f)) {
                return;
            }
            if (!Number.isFinite(f)) {
                this.s = BigInt(Math.sign(f));
                this.infinite = true;
                return;
            }
        }
        if (tof === 'number' || tof === 'string' || tof === 'bigint') {
            const n = F(f);
            this.n = n.n;
            this.d = n.d;
            this.s = n.s;
            return;
        }
        const ff = f;
        if (ff.d == null && ff.n == null && !ff.infinite) {
            return;
        }
        if (typeof ff.n === 'number' && !Number.isFinite(ff.n)) {
            if (Number.isNaN(ff.n)) {
                return;
            }
            if (Number.isFinite(ff.d)) {
                this.infinite = true;
                this.s = ff.s != null ? BigInt(ff.s) : 1n;
            }
            return;
        }
        if (typeof ff.d === 'number' && !Number.isFinite(ff.d)) {
            this.n = 0n;
            this.d = 1n;
            this.s = BigInt(Math.sign(Number(ff.n)) * Math.sign(Number(ff.d)));
            return;
        }
        if (!ff.d) {
            if (ff.n) {
                this.infinite = true;
                this.s = BigInt(Math.sign(Number(ff.n)) * Math.sign(Number(ff.d)));
                return;
            }
            else if (!ff.infinite) {
                return;
            }
        }
        if (isFractionLike(ff)) {
            const fraction = F(ff);
            this.n = fraction.n;
            this.d = fraction.d;
            this.s = fraction.s;
        }
        else {
            this.s = BigInt(Number(ff.s ?? 1));
            this.infinite = !!ff.infinite;
        }
    }
    abs() {
        if (isUndefined(this) || isInfinite(this)) {
            return this;
        }
        return fromNumber(Fraction.prototype.abs.call(this));
    }
    neg() {
        if (isUndefined(this)) {
            return this;
        }
        if (isInfinite(this)) {
            return new DeciNumber({
                infinite: true,
                s: -this.s,
            });
        }
        return fromNumber(Fraction.prototype.neg.call(this));
    }
    add(n) {
        return binOp(this, n, Fraction.prototype.add);
    }
    sub(n) {
        return binOp(this, n, Fraction.prototype.sub);
    }
    mul(n) {
        return binOp(this, n, Fraction.prototype.mul);
    }
    div(d) {
        if (isFinite(d) && isZero(d)) {
            if (isFinite(this) && isZero(this)) {
                // 0 / 0 = undefined
                return new DeciNumber({
                    n: undefined,
                    d: undefined,
                    s: this.s ?? 0n * d.s,
                    infinite: false,
                });
            }
            // n / 0 = infinity
            return new DeciNumber({
                n: undefined,
                d: undefined,
                s: this.s ?? 0n * d.s,
                infinite: true,
            });
        }
        if (isInfinite(this) && isFinite(d)) {
            return new DeciNumber({
                n: undefined,
                d: undefined,
                s: this.s ?? 0n * d.s,
                infinite: true,
            });
        }
        if (isInfinite(d)) {
            if (isFinite(this)) {
                return ZERO;
            }
            else {
                return new DeciNumber({});
            }
        }
        return binOp(this, d, Fraction.prototype.div);
    }
    excelLikeRound(n) {
        const nr = n || 0;
        const powPart = F(10).pow(F(nr));
        const roundResult = this.mul(powPart);
        return Fraction.prototype.round.call(roundResult, 0).div(powPart);
    }
    internalPow(b) {
        let result;
        if (b.compare(ZERO) < 0) {
            return this.internalPow(b.neg()).inverse();
        }
        if (b.d === 1n) {
            result = Fraction.prototype.pow.call(this, b);
        }
        if (result == null || isZero(result)) {
            const resultNumber = this.valueOf() ** b.valueOf();
            if (Number.isNaN(resultNumber)) {
                throw new TypeError(\`**: result of raising to \${b.toString()} is not rational\`);
            }
            return N(resultNumber);
        }
        return result;
    }
    pow(n) {
        return binOp(this, n, DeciNumber.prototype.internalPow);
    }
    gcd(n) {
        return binOp(this, n, Fraction.prototype.gcd);
    }
    lcm(n) {
        return binOp(this, n, Fraction.prototype.lcm);
    }
    mod(n) {
        return binOp(this, n, Fraction.prototype.mod);
    }
    ceil(n) {
        return binOp(this, n, Fraction.prototype.ceil);
    }
    floor(n) {
        return binOp(this, n, Fraction.prototype.floor);
    }
    round(n) {
        return binOp(this, n, DeciNumber.prototype.excelLikeRound);
    }
    inverse() {
        return binOp(this, undefined, Fraction.prototype.inverse);
    }
    simplify(eps) {
        return binOp(this, eps, Fraction.prototype.simplify);
    }
    compare(that) {
        const a = isFinite(this)
            ? this
            : ZERO.mul(typeof this.s === 'number' || typeof this.s === 'bigint'
                ? N(this.s)
                : N(1));
        const b = isFinite(that)
            ? that
            : ZERO;
        return Fraction.prototype.compare.call(a, b);
    }
    equals(that) {
        if (isUndefined(this) || isUndefined(that)) {
            return isUndefined(this) && isUndefined(that);
        }
        if (isInfinite(this) || isInfinite(that)) {
            return ((isInfinite(this) && isInfinite(that) && isSameInfinite(this, that)) ||
                false);
        }
        return Fraction.prototype.equals.call(this, that);
    }
    divisible(that) {
        return (isFinite(this) &&
            isFinite(that) &&
            Fraction.prototype.divisible.call(this, that));
    }
    //
    // calling this function can be unprecise in very large numbers
    // do not call valueOf() unless for user presentation of calculation results
    // never for the operations, use fractions for that.
    //
    valueOf() {
        if (isUndefined(this)) {
            return NaN;
        }
        if (isInfinite(this)) {
            if (this.s < 0) {
                return -Infinity;
            }
            return Infinity;
        }
        return Fraction.prototype.valueOf.call(this);
    }
    toString(decimalPlaces) {
        if (isUndefined(this)) {
            return UNKNOWN_ASSTRING;
        }
        if (isInfinite(this)) {
            return \`\${this.s < 0 ? '-' : ''}∞\`;
        }
        return Fraction.prototype.toString.call(this, decimalPlaces);
    }
    toLatex(excludeWhole) {
        if (isUndefined(this) || isInfinite(this)) {
            return this.toString();
        }
        return Fraction.prototype.toLatex.call(this, excludeWhole);
    }
    toFraction(excludeWhole) {
        if (isUndefined(this) || isInfinite(this)) {
            return this.toString();
        }
        return Fraction.prototype.toFraction.call(this, excludeWhole);
    }
    toContinued() {
        if (isUndefined(this)) {
            return [];
        }
        if (isInfinite(this)) {
            return [Number(this.s) * Infinity, 1];
        }
        return Fraction.prototype.toContinued.call(this);
    }
    clone() {
        return fromNumber(this);
    }
    isZero() {
        return this.equals(ZERO);
    }
    static undefined() {
        return UNDEFINED;
    }
    static infinite(s = 1) {
        return N({ infinite: true, s });
    }
}
const UNDEFINED = N(undefined);
const ZERO = N(0);
const ONE = N(1);
const TWO = N(2);
const UNKNOWN_ASSTRING = '—';

const __arithmetic_operation__ = (a, operator, b) => {
  switch(operator) {
    case "+": {
      if (a instanceof DeciNumber) {
        return a.add(b);
      } else if (b instanceof DeciNumber) {
        return b.add(a);
      } else {
        return a + b;
      }
    }
    case "-": {
      if (a instanceof DeciNumber) {
        return a.sub(b);
      } else if (b instanceof DeciNumber) {
        return new DeciNumber(a).sub(b);
      } else {
        return a - b;
      }
    }
    case "*": {
      if (a instanceof DeciNumber) {
        return a.mul(b);
      } else if (b instanceof DeciNumber) {
        return b.mul(a);
      } else {
        return a * b;
      }
    }
    case "/": {
      if (a instanceof DeciNumber) {
        return a.div(b);
      } else if (b instanceof DeciNumber) {
        return new DeciNumber(a).div(b);
      } else {
        return a / b;
      }
    }
    case "**": {
      if (a instanceof DeciNumber) {
        return a.pow(b);
      } else if (b instanceof DeciNumber) {
        return new DeciNumber(a).pow(b);
      } else {
        return a ** b;
      }
    }
    case "%": {
      if (a instanceof DeciNumber) {
        return a.mod(b);
      } else if (b instanceof DeciNumber) {
        return new DeciNumber(a).mod(b);
      } else {
        return a % b;
      }
    }
  }
}

Math = ((JSMath) => {
  return  {
    pow(lhs, rhs) {
      return new DeciNumber(lhs).pow(rhs);
    },
    ceil(x) {
      return new DeciNumber(x).ceil();
    },
    floor(x) {
      return new DeciNumber(x).floor();
    },
    round(x) {
      return new DeciNumber(x).round();
    },
    ...JSMath
  };
})(Math)
`;
