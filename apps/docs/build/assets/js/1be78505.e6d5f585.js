(self.webpackChunk = self.webpackChunk || []).push([
  [514],
  {
    6491: (e, t, n) => {
      'use strict';
      n.d(t, { Z: () => _ });
      var r = n(7896),
        a = n(2784),
        s = n(1461),
        o = n(4795),
        i = n(7162),
        u = n.n(i),
        l = n(4883),
        c = n(6540),
        p = n(7175),
        f = n(9741),
        m = n(2894);
      const d = 'playgroundContainer_3u8W',
        g = 'playgroundEditor_3xS0',
        b = 'playgroundPreview_1EuU',
        h = 'playgroundError_2OD6';
      var y = ['children'],
        x = n(8834).Buffer;
      'Buffer' in n.g || (n.g.Buffer = x);
      var v = n(8466);
      'process' in n.g || (n.g.process = v), 'React' in n.g || (n.g.React = a);
      var w = n(3335),
        k = w.TextEncoder,
        C = w.TextDecoder;
      C && !('TextDecoder' in n.g) && (n.g.TextDecoder = C),
        k && !('TextEncoder' in n.g) && (n.g.TextEncoder = k);
      var $ = n(5045).runCode,
        S = n(4388).ResultContent;
      function T(e) {
        return e;
      }
      function D(e) {
        var t = e.result;
        return a.createElement('div', { className: b }, a.createElement(S, t));
      }
      function E(e) {
        var t = e.code,
          n = (0, a.useState)(null),
          r = n[0],
          s = n[1],
          i = (0, a.useState)(void 0),
          l = i[0],
          c = i[1],
          p = (0, a.useState)(null),
          f = p[0],
          m = p[1];
        return (
          (0, a.useEffect)(
            function () {
              (0, o.Z)(
                u().mark(function e() {
                  var n, a;
                  return u().wrap(
                    function (e) {
                      for (;;)
                        switch ((e.prev = e.next)) {
                          case 0:
                            if (r === t) {
                              e.next = 7;
                              break;
                            }
                            if (null != r) {
                              e.next = 5;
                              break;
                            }
                            s(t), (e.next = 7);
                            break;
                          case 5:
                            return (
                              (n = setTimeout(function () {
                                s(t);
                              }, 500)),
                              e.abrupt('return', function () {
                                return clearTimeout(n);
                              })
                            );
                          case 7:
                            if (!r) {
                              e.next = 25;
                              break;
                            }
                            return (
                              (e.prev = 8), (e.t0 = c), (e.next = 12), $(r)
                            );
                          case 12:
                            (e.t1 = e.sent),
                              (0, e.t0)(e.t1),
                              m(null),
                              (e.next = 25);
                            break;
                          case 17:
                            if (
                              ((e.prev = 17), (e.t2 = e.catch(8)), null != l)
                            ) {
                              e.next = 23;
                              break;
                            }
                            m(e.t2), (e.next = 25);
                            break;
                          case 23:
                            return (
                              (a = setTimeout(function () {
                                m(e.t2);
                              }, 2e3)),
                              e.abrupt('return', function () {
                                return clearTimeout(a);
                              })
                            );
                          case 25:
                          case 'end':
                            return e.stop();
                        }
                    },
                    e,
                    null,
                    [[8, 17]]
                  );
                })
              )();
            },
            [t, r, f, l]
          ),
          f
            ? a.createElement(M, { error: f })
            : a.createElement(D, { result: l })
        );
      }
      function M(e) {
        var t = e.error;
        return a.createElement('div', { className: h }, t.message || t);
      }
      function O(e) {
        var t = e.code;
        return a.createElement(
          a.Fragment,
          null,
          a.createElement('div', null, a.createElement(E, { code: t }))
        );
      }
      function A(e) {
        var t = e.code,
          n = e.transformCode,
          r = void 0 === n ? T : n,
          s = (0, a.useState)(t),
          o = s[0],
          i = s[1],
          u = (0, m.Z)();
        return a.createElement(
          a.Fragment,
          null,
          a.createElement(
            'div',
            { className: g },
            a.createElement(l.Z, {
              value: o,
              onValueChange: function (e) {
                return i(r(e));
              },
              highlight: function (e) {
                return a.createElement(
                  c.ZP,
                  { Prism: p.default, code: e, theme: u, language: 'js' },
                  function (e) {
                    var t = e.tokens,
                      n = e.getLineProps,
                      r = e.getTokenProps;
                    return a.createElement(
                      a.Fragment,
                      null,
                      t.map(function (e, t) {
                        return a.createElement(
                          'div',
                          n({ line: e, key: t }),
                          e.map(function (e, t) {
                            return a.createElement(
                              'span',
                              r({ token: e, key: t })
                            );
                          })
                        );
                      })
                    );
                  }
                );
              },
            })
          ),
          a.createElement(O, { code: o })
        );
      }
      function Z(e) {
        var t = e.children,
          n = (0, s.Z)(e, y),
          o = (0, f.Z)();
        return a.createElement(
          'div',
          { className: d },
          o && a.createElement(A, (0, r.Z)({ code: t.replace(/\n$/, '') }, n))
        );
      }
      const R = Object.assign({ React: a }, a);
      var N = n(8653);
      const _ =
        ((I = N.Z),
        function (e) {
          return e.live
            ? a.createElement(Z, (0, r.Z)({ scope: R }, e))
            : a.createElement(I, e);
        });
      var I;
    },
    3391: (e) => {
      var t = Object.entries({
        meters: 'meter',
        metre: 'meter',
        metres: 'meter',
        angstroms: 'angstrom',
        liters: 'liter',
        l: 'liter',
        quarts: 'quart',
        gallons: 'gallon',
        pascals: 'pascal',
        pa: 'pascal',
        atmospheres: 'atmosphere',
        bars: 'bar',
        ounces: 'ounce',
        tons: 'ton',
        joules: 'joule',
        j: 'joule',
        calories: 'calorie',
        kilograms: 'kilogram',
        kg: 'kilogram',
        pounds: 'pound',
        lb: 'pound',
        kelvins: 'kelvin',
        k: 'kelvin',
        '\xb0c': 'celcius',
        '\xb0F': 'fahrenheit',
        seconds: 'second',
        s: 'second',
        minutes: 'minute',
        m: 'minute',
        min: 'minute',
        hours: 'hour',
        days: 'day',
        weeks: 'week',
        moles: 'mole',
        mol: 'mole',
        amperes: 'ampere',
        a: 'ampere',
        candelas: 'candela',
        cd: 'candela',
        bits: 'bit',
        bytes: 'byte',
        watts: 'watt',
      }).reduce(function (e, t) {
        var n = t[0],
          r = t[1];
        return e.add(n.toLowerCase()), e.add(r.toLowerCase()), e;
      }, new Set());
      e.exports.Z = {
        has: function (e) {
          return t.has(e.toLowerCase());
        },
      };
    },
    5045: (e, t, n) => {
      'use strict';
      n.r(t),
        n.d(t, {
          AST: () => s,
          Column: () => y,
          Date: () => g,
          ExternalData: () => i,
          Interpreter: () => u,
          Parser: () => o,
          Range: () => h,
          Scalar: () => d,
          Time: () => r,
          TimeQuantity: () => b,
          Type: () => Me,
          buildType: () => a,
          deserializeType: () => De,
          getBuiltinsForAutocomplete: () => Dr,
          getContextFromProgram: () => Pt,
          getShouldDelayResponse: () => Cr,
          inferTargetStatement: () => vn,
          makeComputeStream: () => Sr,
          makeContext: () => jt,
          parse: () => Dt,
          parseOneBlock: () => Fn,
          prettyPrintAST: () => Pn,
          runAST: () => Bn,
          runCode: () => Vn,
          serializeType: () => Te,
          tokenize: () => tt,
        });
      var r = {};
      n.r(r);
      var a = {};
      n.r(a),
        n.d(a, {
          boolean: () => be,
          column: () => ke,
          date: () => ye,
          functionPlaceholder: () => $e,
          importedData: () => Ce,
          impossible: () => Se,
          number: () => de,
          range: () => he,
          row: () => we,
          scalar: () => me,
          string: () => ge,
          table: () => ve,
          timeQuantity: () => xe,
        });
      var s = {};
      n.r(s);
      var o = {};
      n.r(o);
      var i = {};
      n.r(i);
      var u = {};
      n.r(u);
      var l = n(7371),
        c = n(5729),
        p = n(7162),
        f = n.n(p),
        m = n(5172),
        d = (function () {
          function e(e) {
            (this.cardinality = 1), (this.value = e);
          }
          return (
            (e.fromValue = function (t) {
              return new e(t);
            }),
            (e.prototype.getData = function () {
              return this.value;
            }),
            e
          );
        })(),
        g = (function () {
          function e(e, t) {
            (this.cardinality = 1),
              (this.specificity = 'time'),
              (this.moment = _(e, t)),
              (this.specificity = t);
          }
          e.fromDateAndSpecificity = function (t, n) {
            return new e(t, n);
          };
          var t = e.prototype;
          return (
            (t.getData = function () {
              return this.moment;
            }),
            (t.getEnd = function () {
              return 'time' === this.specificity
                ? this.moment
                : w(this.moment, new b((((e = {})[this.specificity] = 1), e))) -
                    1;
              var e;
            }),
            e
          );
        })(),
        b = (function () {
          function e(e) {
            (this.cardinality = 1), (this.timeUnits = new Map());
            for (
              var t,
                n = e instanceof Map ? e.entries() : Object.entries(e),
                r = new Map(n),
                a = (0, m.Z)(R(r.keys()));
              !(t = a()).done;

            ) {
              var s = t.value;
              this.timeUnits.set(s, W(r.get(s)));
            }
          }
          return (
            (e.fromASTArgs = function (t) {
              return new e(new Map(X(t)));
            }),
            (e.prototype.getData = function () {
              return [].concat(this.timeUnits.entries());
            }),
            e
          );
        })(),
        h = (function () {
          function e(e) {
            var t = e.start,
              n = e.end;
            (this.cardinality = 1), (this.start = t), (this.end = n);
          }
          return (
            (e.fromBounds = function (t, n) {
              if (t instanceof g && n instanceof g)
                return e.fromBounds(
                  d.fromValue(t.moment),
                  d.fromValue(n.getEnd())
                );
              if (t instanceof d && n instanceof d)
                return new e({ start: t, end: n });
              throw new Error(
                'panic: bad Range.fromBounds arguments ' +
                  t.constructor.name +
                  ' and ' +
                  n.constructor.name
              );
            }),
            (e.prototype.getData = function () {
              return [this.start.getData(), this.end.getData()];
            }),
            e
          );
        })(),
        y = (function () {
          function e(e) {
            (this.valueNames = null), (this.values = e);
          }
          (e.fromValues = function (t) {
            return new e(t);
          }),
            (e.fromNamedValues = function (t, n) {
              var r = e.fromValues(t);
              return (r.valueNames = n), r;
            }),
            (e.fromSequence = function (t, n, r) {
              for (
                var a = [t, n, r].map(function (e) {
                    return e.getData();
                  }),
                  s = a[0],
                  o = a[1],
                  i = a[2],
                  u = [],
                  l = s;
                l <= o;
                l += i
              )
                u.push(d.fromValue(l));
              return e.fromValues(u);
            }),
            (e.fromDateSequence = function (t, n, r) {
              var a = t.getData(),
                s = n.getData();
              if (Z(M(r), t.specificity) > 0)
                throw new Error(
                  'panic: time quantity more specific than the input date'
                );
              for (
                var o = [], i = a;
                i <= s;
                i = w(i, new b((((u = {})[r] = 1), u)))
              ) {
                var u;
                o.push(g.fromDateAndSpecificity(i, t.specificity));
              }
              return e.fromValues(o);
            });
          var t = e.prototype;
          return (
            (t.atIndex = function (e) {
              return W(this.values[e], 'index ' + e + ' out of bounds');
            }),
            (t.getData = function () {
              return this.values.map(function (e) {
                return e.getData();
              });
            }),
            (0, l.Z)(e, [
              {
                key: 'rowCount',
                get: function () {
                  return this.values.length;
                },
              },
              {
                key: 'cardinality',
                get: function () {
                  return (
                    1 +
                    Math.max.apply(
                      Math,
                      this.values.map(function (e) {
                        return e.cardinality;
                      })
                    )
                  );
                },
              },
            ]),
            e
          );
        })(),
        x = function e(t) {
          return Array.isArray(t)
            ? y.fromValues(
                t.map(function (t) {
                  return e(t);
                })
              )
            : d.fromValue(t);
        },
        v = function (e, t) {
          var n,
            r,
            a,
            s = I(e),
            o = I(z([s[0], s[1] + t])),
            i = o[0],
            u = o[1],
            l =
              ((n = i),
              (r = u),
              (a = new Date(0)).setFullYear(n, r, 0),
              a.setHours(0, 0, 0, 0),
              a.getDate()),
            c = s[2],
            p = s.slice(3);
          return z([i, u, Math.min(c, l)].concat(p));
        },
        w = function (e, t) {
          return [].concat(t.timeUnits.entries()).reduce(function (e, t) {
            var n = t[0];
            return (function (e, t, n) {
              var r = W(T[n], 'bad time unit ' + n),
                a = r[0];
              if (((t *= r[1]), 'year' === (n = a))) return v(e, 12 * t);
              if ('month' === n) return v(e, t);
              var s = I(e);
              return (s[D[O(n)]] += t), z(s);
            })(e, t[1], n);
          }, e);
        },
        k = function (e, t) {
          for (
            var n,
              r = new Map(e.timeUnits),
              a = (0, m.Z)(t.timeUnits.entries());
            !(n = a()).done;

          ) {
            var s = n.value,
              o = s[0],
              i = s[1],
              u = r.get(o);
            null != u ? r.set(o, u + i) : r.set(o, i);
          }
          return new b(r);
        },
        C = function (e) {
          var t = new Map();
          return (
            e.timeUnits.forEach(function (e, n) {
              t.set(n, -e);
            }),
            new b(t)
          );
        },
        $ = ['year', 'month', 'day', 'time'],
        S = ['hour', 'minute', 'second', 'millisecond'],
        T = {
          year: ['year', 1],
          quarter: ['month', 3],
          month: ['month', 1],
          week: ['day', 7],
          day: ['day', 1],
          hour: ['hour', 1],
          minute: ['minute', 1],
          second: ['second', 1],
          millisecond: ['millisecond', 1],
        },
        D = {
          year: 0,
          month: 1,
          day: 2,
          hour: 3,
          minute: 4,
          second: 5,
          millisecond: 6,
        },
        E = {
          year: 0,
          quarter: 1,
          month: 2,
          week: 3,
          day: 4,
          hour: 5,
          minute: 6,
          second: 7,
          millisecond: 8,
        },
        M = function (e) {
          if ('string' == typeof e) {
            if (e in T) e = T[e][0];
            if ($.includes(e)) return e;
            if (S.includes(e)) return 'time';
          }
          throw new Error('panic: expected Time.Specificity, got ' + e);
        },
        O = function (e) {
          e in T && (e = T[e][0]);
          if (e in D) return e;
          throw new Error('panic: Expected Time.JSDateUnit, got ' + e);
        },
        A = function (e) {
          if (e in T) return e;
          throw new Error('panic: Expected Time.Unit, got ' + e);
        },
        Z = function (e, t) {
          var n = $.indexOf(M(e)),
            r = $.indexOf(M(t));
          return Math.sign(n - r);
        },
        R = function (e) {
          return [].concat(new Set(e)).sort(function (e, t) {
            return Math.sign(E[e] - E[t]);
          });
        },
        N = function (e) {
          return W(
            (function (e) {
              return []
                .concat(
                  new Set(
                    e.map(function (e) {
                      return M(e);
                    })
                  )
                )
                .sort(function (e, t) {
                  return Z(e, t);
                });
            })(e).pop()
          );
        },
        _ = function (e, t) {
          return 'time' === t ? e : z(I(e).slice(0, D[t] + 1));
        },
        I = function (e) {
          var t = new Date(e);
          return [
            t.getUTCFullYear(),
            t.getUTCMonth() + 1,
            t.getUTCDate(),
            t.getUTCHours(),
            t.getUTCMinutes(),
            t.getUTCSeconds(),
            t.getUTCMilliseconds(),
          ];
        };
      function z(e) {
        for (
          var t,
            n,
            r = [],
            a = 0,
            s = [
              ['year', e[0]],
              ['month', e[1]],
              ['day', e[2]],
              ['time', e[3]],
              ['time', e[4]],
              ['time', e[5]],
              ['time', e[6]],
            ];
          a < s.length;
          a++
        ) {
          var o = s[a],
            i = o[0],
            u = o[1],
            l =
              ((n = 'month' === i),
              'string' == typeof (t = u) && (t = Number(t.replace(/^0+/, ''))),
              'number' != typeof t || Number.isNaN(t) ? null : t - Number(n));
          if (null == l) break;
          r.push(l);
        }
        return Date.UTC.apply(Date, [r[0], r[1] || 0].concat(r.slice(2)));
      }
      var U = function (e) {
          for (var t, n = 'year', r = (0, m.Z)(X(e)); !(t = r()).done; ) {
            var a = t.value[0];
            n = M(a);
          }
          return n;
        },
        j = function (e) {
          return [z([e[1], e[3], e[5], e[7], e[9], e[11]]), U(e)];
        },
        P = f().mark(X),
        F = function e(t, n, r) {
          if ((void 0 === r && (r = []), n(t, r), 'literal' !== t.type))
            for (var a = 0; a < t.args.length; a++) {
              var s = t.args[a];
              q(s) && e(s, n, [].concat(r, [a]));
            }
        };
      function B(e) {
        for (
          var t = arguments.length, n = new Array(t > 1 ? t - 1 : 0), r = 1;
          r < t;
          r++
        )
          n[r - 1] = arguments[r];
        var a = { type: e, args: n };
        return a;
      }
      function V(e, t) {
        if (W(t).type !== e)
          throw new Error('getOfType: expected ' + e + ', found ' + t.type);
        return t;
      }
      var q = function (e) {
          if (null == e || 'object' != typeof e || Array.isArray(e)) return !1;
          var t = e;
          return 'string' == typeof t.type && Array.isArray(t.args);
        },
        G = new Set([
          'function-call',
          'ref',
          'property-access',
          'literal',
          'time-quantity',
          'column',
          'table',
          'range',
          'sequence',
          'date',
          'given',
        ]),
        L = function (e) {
          return q(e) && G.has(e.type);
        },
        H = new Set(['assign', 'function-definition']),
        Q = function (e) {
          var t = e.type,
            n = e.args;
          if (
            ('ref' !== t &&
              'def' !== t &&
              'funcdef' !== t &&
              'funcref' !== t &&
              'coldef' !== t &&
              'externalref' !== t) ||
            'string' != typeof n[0]
          )
            throw new Error('panic: identifier expected');
          return n[0];
        },
        W = function (e, t) {
          if (
            (void 0 === t &&
              (t = 'getDefined did not expect null or undefined'),
            null == e)
          )
            throw new Error('panic: ' + t);
          return e;
        },
        J = function (e, t, n) {
          var r;
          void 0 === n &&
            (n =
              'getInstanceof expected an instance of ' +
              (null != (r = null == t ? void 0 : t.name)
                ? r
                : 'a specific class'));
          if (e instanceof t) return e;
          throw new Error('panic: ' + n);
        },
        Y = function (e, t) {
          if (e.length !== t.length)
            throw new Error('panic: cannot zip arrays of different lengths');
          for (var n = [], r = 0; r < e.length; r++) {
            var a = [e[r], t[r]];
            n.push(a);
          }
          return n;
        };
      function X(e) {
        var t;
        return f().wrap(function (n) {
          for (;;)
            switch ((n.prev = n.next)) {
              case 0:
                t = 0;
              case 1:
                if (!(t < e.length - 1)) {
                  n.next = 7;
                  break;
                }
                return (n.next = 4), [e[t], e[t + 1]];
              case 4:
                (t += 2), (n.next = 1);
                break;
              case 7:
              case 'end':
                return n.stop();
            }
        }, P);
      }
      var K = function (e, t) {
          return e.every(function (n, r) {
            var a = e[r + 1];
            return null == a || t(n, a);
          });
        },
        ee = function (e) {
          return e instanceof Map || Array.isArray(e)
            ? new Map(e)
            : new Map(Object.entries(e));
        };
      var te = (function () {
          function e(e) {
            this.spec =
              'string' == typeof e ? { errType: 'free-form', message: e } : e;
          }
          return (
            (e.missingVariable = function (t) {
              return new e({
                errType: 'missingVariable',
                missingVariable: [t],
              });
            }),
            (e.expectedButGot = function (t, n) {
              return new e({
                errType: 'expectedButGot',
                expectedButGot: [t, n],
              });
            }),
            (e.expectedArgCount = function (t, n, r) {
              return new e({
                errType: 'expectedArgCount',
                expectedArgCount: [t, n, r],
              });
            }),
            (e.expectedUnit = function (t, n) {
              return new e({ errType: 'expectedUnit', expectedUnit: [t, n] });
            }),
            (e.unexpectedEmptyColumn = function () {
              return new e({ errType: 'unexpectedEmptyColumn' });
            }),
            (e.mismatchedSpecificity = function (t, n) {
              return new e({
                errType: 'mismatchedSpecificity',
                expectedSpecificity: t,
                gotSpecificity: n,
              });
            }),
            (e.columnContainsInconsistentType = function (t, n) {
              return new e({
                errType: 'columnContainsInconsistentType',
                cellType: t,
                got: n,
              });
            }),
            (e.badOverloadedBuiltinCall = function (t, n) {
              return new e({
                errType: 'badOverloadedBuiltinCall',
                functionName: t,
                gotArgTypes: n,
              });
            }),
            (0, l.Z)(e, [
              {
                key: 'message',
                get: function () {
                  return (function (e) {
                    switch (e.errType) {
                      case 'free-form':
                        return e.message;
                      case 'missingVariable':
                        return (
                          'The variable ' + e.missingVariable[0] + ' is missing'
                        );
                      case 'expectedButGot':
                        var t = e.expectedButGot.map(function (e) {
                          return 'string' == typeof e ? e : e.toBasicString();
                        });
                        return (
                          'This operation requires a ' +
                          t[0] +
                          ' and a ' +
                          t[1] +
                          ' was entered'
                        );
                      case 'expectedUnit':
                        return 'This operation requires matching units';
                      case 'expectedArgCount':
                        var n = e.expectedArgCount;
                        return (
                          'The function ' +
                          n[0] +
                          ' requires ' +
                          n[1] +
                          ' parameters and ' +
                          n[2] +
                          ' parameters were entered'
                        );
                      case 'unexpectedEmptyColumn':
                        return 'Unexpected empty column';
                      case 'mismatchedSpecificity':
                        return (
                          'Expected time specific up to the ' +
                          e.expectedSpecificity +
                          ', but got ' +
                          e.gotSpecificity
                        );
                      case 'columnContainsInconsistentType':
                        var r = e.cellType,
                          a = e.got;
                        return (
                          'Column cannot contain both ' +
                          r.toBasicString() +
                          ' and ' +
                          a.toBasicString()
                        );
                      case 'badOverloadedBuiltinCall':
                        var s = e.gotArgTypes
                          .map(function (e) {
                            return e.replace('-', ' ');
                          })
                          .join(', ');
                        return (
                          'The function ' +
                          e.functionName +
                          ' cannot be called with (' +
                          s +
                          ')'
                        );
                    }
                  })(this.spec);
                },
              },
            ]),
            e
          );
        })(),
        ne = n(9928);
      (0, ne.addIrregularRule)('USD', 'USD'),
        (0, ne.addIrregularRule)('EUR', 'EUR');
      var re = function (e, t) {
          return t.exp - e.exp;
        },
        ae = function (e) {
          var t = e.unit,
            n = (0, ne.plural)(t);
          return n === t
            ? e
            : (0, c.Uy)(e, function (e) {
                e.unit = n;
              });
        },
        se = function (e, t) {
          return (
            e.length === t.length &&
            e.every(function (e, n) {
              return (function (e, t) {
                return (
                  (0, ne.singular)(e.unit) === (0, ne.singular)(t.unit) &&
                  e.exp === t.exp
                );
              })(e, t[n]);
            })
          );
        },
        oe = function (e) {
          if (null == e) return null;
          var t = e
            .filter(function (e) {
              return 0 !== e.exp;
            })
            .map(ae);
          return 0 === t.length
            ? null
            : t.sort(function (e, t) {
                return e.unit > t.unit ? 1 : e.unit < t.unit ? -1 : 0;
              });
        },
        ie = function (e) {
          return (function (e, t) {
            return (0, c.Uy)(e, function (e) {
              e.exp = t;
            });
          })(e, -e.exp);
        },
        ue = {
          1e-18: 'a',
          1e-15: 'f',
          1e-12: 'p',
          1e-9: 'n',
          1e-6: '\u03bc',
          0.001: 'm',
          0.01: 'c',
          0.1: 'd',
          1: '',
          10: 'da',
          100: 'h',
          1e3: 'k',
          1e6: 'M',
          1e9: 'g',
          1e12: 't',
          1e15: 'p',
          1e18: 'e',
          1e21: 'z',
          1e24: 'y',
        },
        le = function (e) {
          var t = [ue[e.multiplier], e.unit];
          return 1 !== e.exp && t.push('^' + e.exp), t.join('');
        },
        ce = function (e) {
          if (null == e || 0 === e.length) return 'unitless';
          var t = (0, c.Uy)(e, function (e) {
            return e.sort(re);
          });
          return t
            .reduce(function (e, t) {
              if (e.length > 0) {
                var n = t.exp > 0 ? '.' : '/';
                e.push(n),
                  e.push(
                    le(
                      (0, c.Uy)(t, function (e) {
                        e.exp < 0 && (e.unit = (0, ne.singular)(e.unit)),
                          (e.exp = Math.abs(e.exp));
                      })
                    )
                  );
              } else e.push(le(ae(t)));
              return e;
            }, [])
            .join('');
        },
        pe = function (e, t) {
          var n, r;
          (e = null != (n = oe(e)) ? n : []),
            (t = null != (r = oe(t)) ? r : []);
          for (
            var a,
              s = new Set(
                [].concat(
                  e.map(function (e) {
                    return e.unit;
                  })
                )
              ),
              o = [].concat(e),
              i = function () {
                var t = a.value;
                if (s.has(t.unit)) {
                  var n = e.findIndex(function (e) {
                    return e.unit === t.unit;
                  });
                  o[n] = (0, c.Uy)(o[n], function (e) {
                    e.exp += t.exp;
                  });
                } else o.push(t);
              },
              u = (0, m.Z)(t);
            !(a = u()).done;

          )
            i();
          return oe(o);
        },
        fe = function (e, t) {
          return (0, c.Uy)(e, function (e) {
            'number' === e.type && (e.unit = t);
          });
        },
        me = function (e) {
          return (0, c.ZP)(new Me(), function (t) {
            t.type = e;
          });
        },
        de = function (e) {
          return (
            void 0 === e && (e = null),
            (0, c.ZP)(me('number'), function (t) {
              t.unit = e;
            })
          );
        },
        ge = function () {
          return me('string');
        },
        be = function () {
          return me('boolean');
        },
        he = function (e) {
          return (0, c.ZP)(new Me(), function (t) {
            t.rangeOf = e;
          });
        },
        ye = function (e) {
          return (0, c.ZP)(new Me(), function (t) {
            t.date = e;
          });
        },
        xe = function (e) {
          return (0, c.ZP)(new Me(), function (t) {
            t.timeUnits = e;
          });
        },
        ve = function (e) {
          var t = e.length,
            n = e.columnTypes,
            r = e.columnNames,
            a = new Me();
          (a.tableLength = t), (a.columnTypes = n), (a.columnNames = r);
          var s = a.columnTypes.find(function (e) {
            return null != e.errorCause;
          });
          return null != s ? a.withErrorCause(W(s.errorCause)) : a;
        },
        we = function (e, t) {
          var n = new Me();
          (n.rowCellTypes = e), (n.rowCellNames = t);
          var r = n.rowCellTypes.find(function (e) {
            return null != e.errorCause;
          });
          return null != r ? n.withErrorCause(W(r.errorCause)) : n;
        },
        ke = function (e, t) {
          var n = new Me();
          return (
            (n.cellType = e),
            (n.columnSize = t),
            null != e.errorCause ? n.withErrorCause(e.errorCause) : n
          );
        },
        Ce = function (e) {
          return (0, c.ZP)(new Me(), function (t) {
            t.dataUrl = e;
          });
        },
        $e = function () {
          return (0, c.ZP)(new Me(), function (e) {
            e.functionness = !0;
          });
        },
        Se = function (e) {
          var t = (0, c.ZP)(de(), function (e) {
            e.type = null;
          });
          return null != e ? t.withErrorCause(e) : t;
        };
      function Te(e) {
        if ('number' === e.type) return { kind: 'number', unit: e.unit };
        if (e.type) return { kind: 'scalar', type: e.type };
        if (e.date) return { kind: 'date', date: e.date };
        if (e.timeUnits)
          return { kind: 'time-quantity', timeUnits: e.timeUnits };
        if (e.rangeOf) return { kind: 'range', rangeOf: Te(e.rangeOf) };
        if (e.cellType && e.columnSize)
          return {
            kind: 'column',
            cellType: Te(e.cellType),
            columnSize: e.columnSize,
          };
        if (e.columnTypes && e.columnNames && e.tableLength)
          return {
            kind: 'table',
            tableLength: e.tableLength,
            columnTypes: e.columnTypes.map(function (e) {
              return Te(e);
            }),
            columnNames: e.columnNames,
          };
        if (e.rowCellTypes && e.rowCellNames)
          return {
            kind: 'row',
            rowCellTypes: e.rowCellTypes.map(function (e) {
              return Te(e);
            }),
            rowCellNames: e.rowCellNames,
          };
        if (e.dataUrl) return { kind: 'imported-data', dataUrl: e.dataUrl };
        if (e.functionness) return { kind: 'function' };
        if (e.errorCause)
          return { kind: 'type-error', errorCause: e.errorCause.spec };
        throw new Error('panic: serializing invalid type');
      }
      function De(e) {
        switch (e.kind) {
          case 'number':
            return de(e.unit);
          case 'scalar':
            return me(e.type);
          case 'date':
            return ye(e.date);
          case 'range':
            return he(De(e.rangeOf));
          case 'column':
            return ke(De(e.cellType), e.columnSize);
          case 'table':
            var t = e.tableLength,
              n = e.columnTypes,
              r = e.columnNames;
            return ve({
              length: t,
              columnTypes: n.map(function (e) {
                return De(e);
              }),
              columnNames: r,
            });
          case 'row':
            return we(
              e.rowCellTypes.map(function (e) {
                return De(e);
              }),
              e.rowCellNames
            );
          case 'time-quantity':
            return xe(e.timeUnits);
          case 'imported-data':
            return Ce(e.dataUrl);
          case 'function':
            return $e();
          case 'type-error':
            return Se(new te(e.errorCause));
        }
      }
      var Ee = function (e) {
          return function () {
            for (var t = arguments.length, n = new Array(t), r = 0; r < t; r++)
              n[r] = arguments[r];
            if (
              this.functionness ||
              n.some(function (e) {
                return e instanceof Me && e.functionness;
              })
            )
              throw new Error('panic: functions cannot be used');
            var a = [this].concat(n).find(function (e) {
              return e instanceof Me && null != e.errorCause;
            });
            return null != a ? a : e.call.apply(e, [this].concat(n));
          };
        },
        Me = (function () {
          function e() {
            (this[c.sc] = !0),
              (this.node = null),
              (this.errorCause = null),
              (this.type = null),
              (this.unit = null),
              (this.date = null),
              (this.rangeOf = null),
              (this.cellType = null),
              (this.columnSize = null),
              (this.tableLength = null),
              (this.columnTypes = null),
              (this.columnNames = null),
              (this.rowCellTypes = null),
              (this.rowCellNames = null),
              (this.timeUnits = null),
              (this.dataUrl = null),
              (this.functionness = !1);
          }
          e.combine = function () {
            for (var e = arguments.length, t = new Array(e), n = 0; n < e; n++)
              t[n] = arguments[n];
            for (var r = 0; r < t.length; r++)
              if (null != t[r].errorCause || r === t.length - 1) return t[r];
            throw new Error('panic: Type.combine() called with 0 arguments');
          };
          var t = e.prototype;
          return (
            (t.toString = function () {
              return null != this.errorCause
                ? 'Error: ' + this.errorCause.message
                : null != this.columnSize && null != this.cellType
                ? this.cellType.toString() + ' x ' + this.columnSize
                : null != this.columnTypes && null != this.columnNames
                ? 'table { ' +
                  Y(this.columnNames, this.columnTypes)
                    .map(function (e) {
                      return e[0] + ' = ' + e[1].toString();
                    })
                    .join(', ') +
                  ' }'
                : null != this.rowCellTypes && null != this.rowCellNames
                ? 'row [ ' +
                  Y(this.rowCellNames, this.rowCellTypes)
                    .map(function (e) {
                      return e[0] + ' = ' + e[1].toString();
                    })
                    .join(', ') +
                  ' ]'
                : null != this.rangeOf
                ? 'range of ' + this.rangeOf.toString()
                : null != this.unit && this.unit.length > 0
                ? ce(this.unit)
                : null != this.date
                ? this.date
                : null != this.dataUrl
                ? '<data url="' + this.dataUrl + '">'
                : '<' + this.type + '>';
            }),
            (t.toBasicString = function () {
              if (this.functionness) return 'function';
              if (null != this.errorCause)
                throw new Error('toBasicString: errors not supported');
              if (null != this.unit) return ce(this.unit);
              if (null != this.type) return this.type;
              if (null != this.date) return 'date(' + this.date + ')';
              if (null != this.rangeOf) return 'range';
              if (null != this.columnSize) return 'column';
              if (null != this.columnTypes) return 'table';
              if (null != this.rowCellTypes) return 'row';
              if (null != this.timeUnits) return 'time quantity';
              if (null != this.dataUrl) return 'imported data';
              throw new Error('toBasicString: unknown type');
            }),
            (t.mapType = function (e) {
              return this.errorCause ? this : e(this);
            }),
            (t.inNode = function (e) {
              return (0, c.Uy)(this, function (t) {
                t.node = e;
              });
            }),
            (t.withErrorCause = function (e) {
              return Ee(function (e) {
                return 'string' == typeof e
                  ? this.withErrorCause(new te(e))
                  : (0, c.Uy)(this, function (t) {
                      (t.type = null), (t.unit = null), (t.errorCause = e);
                    });
              }).call(this, e);
            }),
            (t.expected = function (e) {
              return Ee(function (e) {
                return this.withErrorCause(te.expectedButGot(e, this));
              }).call(this, e);
            }),
            (t.sameAs = function (e) {
              return Ee(function (e) {
                return this.sameScalarnessAs(e)
                  .sameColumnessAs(e)
                  .sameDatenessAs(e)
                  .sameRangenessAs(e);
              }).call(this, e);
            }),
            (t.isScalar = function (e) {
              return Ee(function (e) {
                return e === this.type ? this : this.expected(me(e));
              }).call(this, e);
            }),
            (t.sameScalarnessAs = function (e) {
              return Ee(function (e) {
                var t,
                  n,
                  r,
                  a,
                  s,
                  o = null != this.type,
                  i = null != this.type;
                if (o && i) {
                  var u,
                    l,
                    c = this.type === e.type,
                    p = se(
                      null != (u = this.unit) ? u : [],
                      null != (l = e.unit) ? l : []
                    ),
                    f =
                      ((n = e),
                      (a = 'number' === (t = this).type && 'number' === n.type),
                      (s = (null == t.unit) != (null == n.unit)),
                      a && s ? W(null != (r = t.unit) ? r : n.unit) : null);
                  return c && p
                    ? this
                    : c
                    ? null != f
                      ? fe(this, f)
                      : this.withErrorCause(te.expectedUnit(e.unit, this.unit))
                    : this.expected(e);
                }
                return o || i ? this.expected(e) : this;
              }).call(this, e);
            }),
            (t.isColumn = function (e) {
              return Ee(function (e) {
                return (void 0 === e && null != this.columnSize) ||
                  this.columnSize === e ||
                  'unknown' === this.columnSize ||
                  'unknown' === e
                  ? this
                  : this.withErrorCause(
                      'Incompatible column sizes: ' +
                        this.columnSize +
                        ' and ' +
                        (null != e ? e : 'any')
                    );
              }).call(this, e);
            }),
            (t.isTable = function () {
              return Ee(function () {
                return null != this.columnNames && null != this.columnTypes
                  ? this
                  : this.expected('table');
              }).call(this);
            }),
            (t.reduced = function () {
              return Ee(function () {
                return null != this.cellType
                  ? this.cellType
                  : this.expected('column');
              }).call(this);
            }),
            (t.withColumnSize = function (e) {
              return Ee(function (e) {
                return this.columnSize === e ||
                  'unknown' === this.columnSize ||
                  'unknown' === e
                  ? this
                  : this.withErrorCause(
                      'Incompatible column sizes: ' +
                        this.columnSize +
                        ' and ' +
                        e
                    );
              }).call(this, e);
            }),
            (t.sameColumnessAs = function (e) {
              return Ee(function (e) {
                return this.withColumnSize(e.columnSize).mapType(function (t) {
                  return t.columnSize
                    ? t
                        .reduced()
                        .sameAs(e.reduced())
                        .mapType(function () {
                          return t;
                        })
                    : t;
                });
              }).call(this, e);
            }),
            (t.isRange = function () {
              return Ee(function () {
                return null != this.rangeOf ? this : this.expected('range');
              }).call(this);
            }),
            (t.getRangeOf = function () {
              return Ee(function () {
                var e;
                return null != (e = this.rangeOf) ? e : this.expected('range');
              }).call(this);
            }),
            (t.sameRangenessAs = function (e) {
              return Ee(function (e) {
                var t = this;
                return null != this.rangeOf && null != e.rangeOf
                  ? this.rangeOf.sameAs(e.rangeOf).mapType(function () {
                      return t;
                    })
                  : null == this.rangeOf && null == e.rangeOf
                  ? this
                  : this.expected(e);
              }).call(this, e);
            }),
            (t.isTimeQuantity = function () {
              return Ee(function () {
                return null != this.timeUnits
                  ? this
                  : this.expected('time quantity');
              }).call(this);
            }),
            (t.isDate = function (e) {
              return Ee(function (e) {
                return null == this.date || (null != e && this.date !== e)
                  ? this.expected(e ? ye(e) : 'date')
                  : this;
              }).call(this, e);
            }),
            (t.sameDatenessAs = function (e) {
              return Ee(function (e) {
                return this.date === e.date ? this : this.expected(e);
              }).call(this, e);
            }),
            (t.multiplyUnit = function (e) {
              return Ee(function (e) {
                return fe(this, pe(this.unit, e));
              }).call(this, e);
            }),
            (t.divideUnit = function (e) {
              return Ee(function (e) {
                var t =
                  null == e
                    ? null
                    : e.map(function (e) {
                        return ie(e);
                      });
                return fe(this, pe(this.unit, t));
              }).call(this, e);
            }),
            (0, l.Z)(e, [
              {
                key: 'cardinality',
                get: function () {
                  return null != this.columnTypes
                    ? 2 +
                        Math.max.apply(
                          Math,
                          this.columnTypes.map(function (e) {
                            return e.cardinality;
                          })
                        )
                    : null != this.rowCellTypes
                    ? 1 +
                      Math.max.apply(
                        Math,
                        this.rowCellTypes.map(function (e) {
                          return e.cardinality;
                        })
                      )
                    : null != this.cellType
                    ? 1 + this.cellType.cardinality
                    : 1;
                },
              },
            ]),
            e
          );
        })(),
        Oe = function (e) {
          return Array.from({ length: e }, function () {
            return 1;
          });
        },
        Ae = function (e, t) {
          return e.every(function (e, n) {
            return e.cardinality >= t[n];
          });
        },
        Ze = function (e, t, n) {
          return (
            void 0 === n && (n = Oe(e.length)),
            Ae(e, n)
              ? (function e(r) {
                  var a,
                    s = r.filter(function (e, t) {
                      return e.cardinality > n[t];
                    }),
                    o = null == (a = s[0]) ? void 0 : a.columnSize;
                  if (null != o) {
                    if (
                      K(s, function (e, t) {
                        return (
                          'unknown' === e.columnSize ||
                          'unknown' === t.columnSize ||
                          e.columnSize === t.columnSize
                        );
                      })
                    ) {
                      var i = r.map(function (e) {
                        return s.includes(e) ? W(e.cellType) : e;
                      });
                      return ke(e(i), o);
                    }
                    return Se('Mismatched column lengths');
                  }
                  return t(r);
                })(e)
              : Se('A column is required')
          );
        },
        Re = function (e) {
          var t;
          return null != (t = null == e ? void 0 : e.rowCount) ? t : null;
        },
        Ne = function (e, t, n) {
          var r = new Map(
            n.map(function (e) {
              return [_e(e.argTypes), e];
            })
          );
          return {
            argCount: t,
            fnValues: function () {
              for (
                var t = arguments.length, n = new Array(t), a = 0;
                a < t;
                a++
              )
                n[a] = arguments[a];
              var s = n.map(Ie),
                o = W(
                  r.get(_e(s)),
                  'panic: did not find version of function ' +
                    e +
                    ' for arg types ' +
                    s.join(', ')
                );
              return o.fnValues.apply(o, n);
            },
            functor: function () {
              for (
                var t = arguments.length, n = new Array(t), a = 0;
                a < t;
                a++
              )
                n[a] = arguments[a];
              var s = n.map(ze),
                o = r.get(_e(s));
              return null == o
                ? Se(te.badOverloadedBuiltinCall(e, s))
                : o.functor.apply(o, n);
            },
          };
        },
        _e = function (e) {
          return e.join(';');
        },
        Ie = function (e) {
          if (e instanceof d) return typeof e.value;
          if (e instanceof g) return 'date';
          if (e instanceof b) return 'time-quantity';
          throw new Error('Could not call overloaded function');
        },
        ze = function (e) {
          if (null != e.type) return e.type;
          if (null != e.date) return 'date';
          if (null != e.timeUnits) return 'time-quantity';
          throw new Error('Could not call overloaded function');
        },
        Ue = function (e, t) {
          var n = w(e.getData(), t);
          return g.fromDateAndSpecificity(n, e.specificity);
        },
        je = function (e, t) {
          return Me.combine(e.isDate(), t.isTimeQuantity()).mapType(
            function () {
              var n = W(e.date),
                r = N(W(t.timeUnits));
              return Z(n, r) < 0 ? Se(te.mismatchedSpecificity(n, r)) : e;
            }
          );
        },
        Pe = function (e, t) {
          return Me.combine(e.isTimeQuantity(), t.isTimeQuantity()).mapType(
            function () {
              var n = new Set([].concat(W(e.timeUnits), W(t.timeUnits)));
              return xe([].concat(n));
            }
          );
        },
        Fe = {
          '+': [
            {
              argTypes: ['date', 'time-quantity'],
              fnValues: function (e, t) {
                return Ue(J(e, g), J(t, b));
              },
              functor: function (e, t) {
                return je(e, t);
              },
            },
            {
              argTypes: ['time-quantity', 'date'],
              fnValues: function (e, t) {
                return Ue(J(t, g), J(e, b));
              },
              functor: function (e, t) {
                return je(t, e);
              },
            },
            {
              argTypes: ['time-quantity', 'time-quantity'],
              fnValues: function (e, t) {
                return k(J(e, b), J(t, b));
              },
              functor: function (e, t) {
                return Pe(e, t);
              },
            },
          ],
          '-': [
            {
              argTypes: ['time-quantity', 'time-quantity'],
              fnValues: function (e, t) {
                return k(J(e, b), C(J(t, b)));
              },
              functor: function (e, t) {
                return Pe(e, t);
              },
            },
            {
              argTypes: ['date', 'time-quantity'],
              fnValues: function (e, t) {
                return Ue(J(e, g), C(J(t, b)));
              },
              functor: function (e, t) {
                return je(e, t);
              },
            },
          ],
        },
        Be = function (e, t) {
          return Me.combine(e.isScalar('number'), t.sameAs(e));
        },
        Ve = (0, c.Uy)(function (e) {
          'number' === e.type && (e.unit = null);
        }),
        qe = function (e, t) {
          return Be(e, Ve(t));
        },
        Ge = function (e, t) {
          return Me.combine(e.isDate(), t.sameAs(e), be());
        },
        Le = function (e, t) {
          return Me.combine(e.isScalar('number'), t.sameAs(e), be());
        },
        He = function (e, t) {
          return Me.combine(e.isScalar('boolean'), t.isScalar('boolean'), be());
        },
        Qe = {
          sqrt: {
            argCount: 1,
            fn: function (e) {
              return Math.sqrt(e);
            },
            functor: function (e) {
              return e.isScalar('number');
            },
          },
          ln: {
            argCount: 1,
            fn: function (e) {
              return Math.log(e);
            },
            functor: function (e) {
              return e.isScalar('number');
            },
          },
          '+': Ne(
            '+',
            2,
            [
              {
                argTypes: ['number', 'number'],
                fnValues: function (e, t) {
                  return new d(Number(e.getData()) + Number(t.getData()));
                },
                functor: Be,
              },
              {
                argTypes: ['string', 'string'],
                fnValues: function (e, t) {
                  return new d(String(e.getData()) + String(t.getData()));
                },
                functor: function (e, t) {
                  return Me.combine(e.isScalar('string'), t.isScalar('string'));
                },
              },
            ].concat(Fe['+'])
          ),
          '-': Ne(
            '-',
            2,
            [
              {
                argTypes: ['number', 'number'],
                fnValues: function (e, t) {
                  return x(e.getData() - t.getData());
                },
                functor: Be,
              },
            ].concat(Fe['-'])
          ),
          'unary-': {
            argCount: 1,
            fn: function (e) {
              return -e;
            },
            functor: function (e) {
              return e.isScalar('number');
            },
          },
          '*': {
            argCount: 2,
            fn: function (e, t) {
              return e * t;
            },
            functor: function (e, t) {
              return Me.combine(
                e.isScalar('number'),
                t.isScalar('number'),
                e.multiplyUnit(t.unit)
              );
            },
          },
          '/': {
            argCount: 2,
            fn: function (e, t) {
              return e / t;
            },
            functor: function (e, t) {
              return Me.combine(
                e.isScalar('number'),
                t.isScalar('number'),
                e.divideUnit(t.unit)
              );
            },
          },
          '%': {
            argCount: 2,
            fn: function (e, t) {
              return e % t;
            },
            functor: Be,
          },
          '**': {
            argCount: 2,
            fn: function (e, t) {
              return Math.pow(e, t);
            },
            functor: qe,
          },
          '^': {
            argCount: 2,
            fn: function (e, t) {
              return Math.pow(e, t);
            },
            functor: qe,
          },
          '<': {
            argCount: 2,
            fn: function (e, t) {
              return e < t;
            },
            functor: Le,
          },
          '>': {
            argCount: 2,
            fn: function (e, t) {
              return e > t;
            },
            functor: Le,
          },
          '<=': {
            argCount: 2,
            fn: function (e, t) {
              return e <= t;
            },
            functor: Le,
          },
          '>=': {
            argCount: 2,
            fn: function (e, t) {
              return e >= t;
            },
            functor: Le,
          },
          '==': {
            argCount: 2,
            fn: function (e, t) {
              return e === t;
            },
            functor: Le,
          },
          '!=': {
            argCount: 2,
            fn: function (e, t) {
              return e !== t;
            },
            functor: Le,
          },
          '!': {
            argCount: 1,
            fn: function (e) {
              return !e;
            },
            functor: function (e) {
              return e.isScalar('boolean');
            },
          },
          '&&': {
            argCount: 2,
            fn: function (e, t) {
              return e && t;
            },
            functor: He,
          },
          '||': {
            argCount: 2,
            fn: function (e, t) {
              return e || t;
            },
            functor: He,
          },
          if: {
            argCount: 3,
            fn: function (e, t, n) {
              return e ? t : n;
            },
            functor: function (e, t, n) {
              return Me.combine(e.isScalar('boolean'), n.sameAs(t));
            },
          },
          stepgrowth: {
            argCount: 1,
            argCardinalities: [2],
            fn: function (e) {
              return e.map(function (t, n) {
                var r;
                return t - (null != (r = e[n - 1]) ? r : 0);
              });
            },
            functor: function (e) {
              return Me.combine(e.isColumn().reduced().isScalar('number'), e);
            },
          },
          grow: {
            argCount: 3,
            argCardinalities: [1, 1, 2],
            fn: function (e, t, n) {
              var r = n.length;
              return Array.from({ length: r }, function (n, r) {
                var a = Math.pow(1 + t, r);
                return e * a;
              });
            },
            functor: function (e, t, n) {
              return Me.combine(
                e.isScalar('number'),
                t.isScalar('number'),
                n.isColumn()
              ).mapType(function () {
                return ke(de(), W(n.columnSize));
              });
            },
          },
          transpose: {
            argCount: 1,
            argCardinalities: [3],
            fn: function (e) {
              return Array.from({ length: e[0].length }, function (t, n) {
                return Array.from({ length: e.length }, function (t, r) {
                  return W(e[r][n]);
                });
              });
            },
            functor: function (e) {
              return Me.combine(
                e.isColumn().reduced().isColumn().reduced().isScalar('number'),
                e
              ).mapType(function (e) {
                var t = W(e.columnSize),
                  n = W(e.reduced().columnSize);
                return ke(ke(de(), t), n);
              });
            },
          },
          approximateSubsetSum: {
            argCount: 3,
            argCardinalities: [1, 3, 1],
            fnValues: function (e, t, n) {
              var r = J(t, y),
                a = W(r.valueNames),
                s = a.indexOf(n.getData());
              if (s < 0) throw new Error('Column ' + n + ' does not exist');
              var o = (function (e, t, n) {
                for (
                  var r = [{ value: 0, rows: [] }],
                    a = function (a) {
                      var s = []
                        .concat(
                          r,
                          r.map(function (e) {
                            var r = e.value,
                              s = e.rows;
                            return {
                              value: r + t[n][a],
                              rows: [].concat(s, [a]),
                            };
                          })
                        )
                        .sort(function (e, t) {
                          return e.value - t.value;
                        });
                      r = [];
                      var o = s[0];
                      r.push(o);
                      for (var i, u = (0, m.Z)(s); !(i = u()).done; ) {
                        var l = i.value;
                        o.value + 0.01 < l.value &&
                          l.value <= e &&
                          ((o = l), r.push(l));
                      }
                    },
                    s = 0;
                  s < t[n].length;
                  s++
                )
                  a(s);
                return r.slice(-1)[0].rows;
              })(e.getData(), t.getData(), s);
              return y.fromNamedValues(
                r.values.map(function (e) {
                  return y.fromValues(
                    J(e, y).values.filter(function (e, t) {
                      return o.includes(t);
                    })
                  );
                }),
                W(a)
              );
            },
            functor: function (e, t, n) {
              return Me.combine(
                e.isScalar('number'),
                t.isTable(),
                n.isScalar('string')
              ).mapType(function () {
                return ve({
                  length: 'unknown',
                  columnNames: W(t.columnNames),
                  columnTypes: W(t.columnTypes),
                });
              });
            },
          },
          contains: {
            argCount: 2,
            fn: function (e, t) {
              var n = e[0],
                r = e[1];
              return t >= n && t <= r;
            },
            functor: function (e, t) {
              return Me.combine(t.sameAs(e.getRangeOf()), be());
            },
          },
          containsdate: {
            argCount: 2,
            fnValues: function (e, t) {
              var n = e.getData(),
                r = n[0],
                a = n[1],
                s = J(t, g);
              return x(r <= s.getData() && a >= s.getEnd());
            },
            functor: function (e, t) {
              return Me.combine(e.getRangeOf().isDate(), t.isDate(), be());
            },
          },
          dateequals: {
            argCount: 2,
            fn: function (e, t) {
              return e === t;
            },
            functor: Ge,
          },
          dategte: {
            argCount: 2,
            fn: function (e, t) {
              return e >= t;
            },
            functor: Ge,
          },
          total: {
            argCount: 1,
            argCardinalities: [2],
            fn: function (e) {
              return e.reduce(function (e, t) {
                return e + t;
              }, 0);
            },
            functor: function (e) {
              return e.reduced().isScalar('number');
            },
          },
        },
        We = function (e) {
          var t = Qe[e];
          if (null == t) return Se('The function ' + e + ' does not exist');
          for (
            var n = arguments.length, r = new Array(n > 1 ? n - 1 : 0), a = 1;
            a < n;
            a++
          )
            r[a - 1] = arguments[a];
          return r.length !== t.argCount
            ? Se(
                'The function ' +
                  e +
                  ' requires ' +
                  t.argCount +
                  ' parameters and ' +
                  r.length +
                  ' parameters were entered'
              )
            : Ze(
                r,
                function (e) {
                  return Me.combine.apply(Me, e).mapType(function () {
                    return t.functor.apply(t, e);
                  });
                },
                t.argCardinalities
              );
        };
      function Je(e, t) {
        var n = W(Qe[e], 'panic: builtin not found: ' + e);
        return (function (e, t, n) {
          if ((void 0 === n && (n = Oe(e.length)), Ae(e, n)))
            return (function e(r) {
              var a,
                s = r.filter(function (e, t) {
                  return e.cardinality > n[t];
                }),
                o = null == (a = s[0]) ? void 0 : a.rowCount;
              if (null != o) {
                if (
                  K(s, function (e, t) {
                    return Re(e) === Re(t);
                  })
                ) {
                  var i = Array.from({ length: o }, function (t, n) {
                    return e(
                      r.map(function (e) {
                        var t;
                        return s.includes(e)
                          ? W(null == (t = e.values) ? void 0 : t[n])
                          : e;
                      })
                    );
                  });
                  return y.fromValues(i);
                }
                throw new Error('panic: mismatched column lengths');
              }
              return t(r);
            })(e);
          throw new Error('panic: one or more cardinalities are too low');
        })(
          t,
          function (e) {
            if (null != n.fn) {
              var t = e.map(function (e) {
                return e.getData();
              });
              return x(n.fn.apply(n, t));
            }
            if (null != n.fnValues) return n.fnValues.apply(n, e);
            throw new Error('unreachable');
          },
          n.argCardinalities
        );
      }
      var Ye = n(2569),
        Xe = n.n(Ye),
        Ke = Xe().keywords(
          Object.fromEntries(
            [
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
            ].map(function (e) {
              return [e + ' keyword', e];
            })
          )
        ),
        et = Xe().states({
          main: {
            ws: { match: /[ \t\n\v\f]+/, lineBreaks: !0 },
            notEquals: '!=',
            equals: '==',
            lessThanOrEquals: '<=',
            greaterThanOrEquals: '>=',
            arrow: '=>',
            twoStars: '**',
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
            beginDate: { match: /date *\(/, push: 'date' },
            identifier: { match: /[a-zA-Z$][a-zA-Z0-9_$]*/, type: Ke },
            number: /[0-9]+(?:\.[0-9]+)?/,
            string: {
              match: /"(?:[^\\"\0-\x1F\x7F]|\\u[0-9a-fA-F]{4}|\\["\\/bfnrt])+"/,
              value: function (e) {
                return JSON.parse(e);
              },
            },
            error: Ye.error,
          },
          date: {
            digits: /[0-9]+/,
            punc: /[T.:/+-]/,
            ws: /[ \t]+/,
            monthName: /[a-zA-Z]+/,
            endDate: { match: /\)/, pop: 1 },
          },
        }),
        tt = function (e) {
          return Array.from(et.reset(e));
        };
      function nt(e) {
        return e[0];
      }
      var rt = {
          y: 'yocto',
          z: 'zepto',
          a: 'atto',
          f: 'femto',
          p: 'pico',
          n: 'nano',
          '\u03bc': 'micro',
          m: 'milli',
          c: 'centi',
          d: 'deci',
          da: 'deca',
          h: 'hecto',
          k: 'kilo',
          M: 'mega',
          G: 'giga',
          T: 'tera',
          P: 'peta',
          E: 'exa',
          Z: 'zetta',
          Y: 'yotta',
        },
        at = {
          yocto: 1e-24,
          zepto: 1e-21,
          atto: 1e-18,
          femto: 1e-15,
          pico: 1e-12,
          nano: 1e-9,
          micro: 1e-6,
          milli: 0.001,
          centi: 0.01,
          deci: 0.1,
          deca: 10,
          hecto: 100,
          kilo: 1e3,
          mega: 1e6,
          giga: 1e9,
          tera: 1e12,
          peta: 1e15,
          exa: 1e18,
          zetta: 1e21,
          yotta: 1e24,
        },
        st = function (e) {
          if (lt.has(e)) return { unit: e, exp: 1, multiplier: 1, known: !0 };
          var t = (function (e) {
              if (e.startsWith('da')) return [at.deca, e.slice(2)];
              if (e[0] in rt) {
                var t = rt[e[0]];
                return [at[t], e.slice(1)];
              }
              for (var n = 0, r = Object.entries(at); n < r.length; n++) {
                var a = r[n],
                  s = a[0],
                  o = a[1];
                if (e.startsWith(s)) return [o, e.slice(s.length)];
              }
              return [1, e];
            })(e),
            n = t[0],
            r = t[1],
            a = lt.has(r);
          return (
            a || ((r = e), (n = 1)),
            { unit: r, exp: 1, multiplier: n, known: a }
          );
        },
        ot = function (e) {
          return function () {
            return { month: e };
          };
        },
        it = function e(t) {
          var n = t.args;
          return (
            t.nextDateInner && (n = n.concat(e(t.nextDateInner))),
            t.timezone && (n = n.concat(t.timezone)),
            n
          );
        },
        ut = function (e, t, n, r) {
          return function (a, s, o) {
            var i,
              u = a[0].text,
              l = parseInt(u);
            return u.length !== t || Number.isNaN(l) || l < n || l > r
              ? o
              : (((i = {})[e] = l), i);
          };
        },
        lt = n(3391).Z,
        ct = new Set([
          'in',
          'where',
          'given',
          'per',
          'true',
          'false',
          'if',
          'then',
          'else',
          'through',
          'date',
          'function',
        ]),
        pt =
          (new Set([
            'Jan',
            'January',
            'Feb',
            'February',
            'Mar',
            'March',
            'Apr',
            'April',
            'May',
            'Jun',
            'June',
            'Jul',
            'July',
            'Aug',
            'August',
            'Sep',
            'September',
            'Oct',
            'October',
            'Nov',
            'November',
            'Dec',
            'December',
          ]),
          new Set([
            'year',
            'years',
            'quarter',
            'quarters',
            'month',
            'months',
            'weeks',
            'week',
            'day',
            'days',
            'hour',
            'hours',
            'minute',
            'minutes',
            'second',
            'seconds',
            'millisecond',
            'milliseconds',
          ]));
      var ft = function (e) {
          return null != e.offset ? e.offset : e.start;
        },
        mt = function (e) {
          return null != e.offset ? e.offset + e.text.length - 1 : e.end;
        };
      Symbol('no end token was passed');
      function dt(e, t, n) {
        if (
          (void 0 === n && (n = t),
          (e.start = ft(t)),
          (e.end = mt(n)),
          'number' != typeof e.start || 'number' != typeof e.end)
        )
          throw new Error(
            'Bad start or end at ' +
              JSON.stringify(e, null, 2) +
              '\n\n-- given: ' +
              JSON.stringify({ start: t, end: n }, null, 2)
          );
        return e;
      }
      function gt(e) {
        var t = e[0] && ft(e[0]),
          n = e[e.length - 1] && mt(e[e.length - 1]);
        if (null != n && null != t) return [t, n];
        var r = null,
          a = null;
        return (
          (function e(t) {
            if (null != t)
              if (Array.isArray(t))
                for (var n, s = (0, m.Z)(t); !(n = s()).done; ) {
                  e(n.value);
                }
              else
                !(function (e) {
                  if (null != e) {
                    var t = ft(e),
                      n = mt(e);
                    null != t && null != n && (null == r && (r = t), (a = n));
                  }
                })(t);
          })(e),
          [r, a]
        );
      }
      function bt(e, t) {
        var n = gt(t),
          r = n[0],
          a = n[1];
        if (
          ((e.start = r),
          (e.end = a),
          'number' != typeof e.start || 'number' != typeof e.end)
        )
          throw new Error(
            'Bad start or end at ' +
              JSON.stringify(e, null, 2) +
              '\n\n-- given: ' +
              JSON.stringify({ start: r, end: a }, null, 2)
          );
        return e;
      }
      var ht = et,
        yt = [
          {
            name: '_$ebnf$1',
            symbols: [et.has('ws') ? { type: 'ws' } : ws],
            postprocess: nt,
          },
          {
            name: '_$ebnf$1',
            symbols: [],
            postprocess: function (e) {
              return null;
            },
          },
          { name: '_', symbols: ['_$ebnf$1'], postprocess: nt },
          {
            name: '__',
            symbols: [et.has('ws') ? { type: 'ws' } : ws],
            postprocess: nt,
          },
          {
            name: '___',
            symbols: [et.has('ws') ? { type: 'ws' } : ws],
            postprocess: function (e, t, n) {
              return e[0].value.includes('\n') || 0 === e[0].length ? n : e[0];
            },
          },
          {
            name: '__n',
            symbols: [et.has('ws') ? { type: 'ws' } : ws],
            postprocess: function (e, t, n) {
              return e[0].value.includes('\n') ? e[0] : n;
            },
          },
          { name: 'literal', symbols: ['boolean'], postprocess: nt },
          { name: 'literal', symbols: ['string'], postprocess: nt },
          { name: 'literal', symbols: ['number'], postprocess: nt },
          { name: 'literal', symbols: ['percentage'], postprocess: nt },
          { name: 'literal', symbols: ['timeQuantity'], postprocess: nt },
          { name: 'literal', symbols: ['column'], postprocess: nt },
          { name: 'literal', symbols: ['date'], postprocess: nt },
          { name: 'literal', symbols: ['range'], postprocess: nt },
          { name: 'literal', symbols: ['sequence'], postprocess: nt },
          {
            name: 'boolean',
            symbols: [{ literal: 'true' }],
            postprocess: function (e) {
              return dt({ type: 'literal', args: ['boolean', !0, null] }, e[0]);
            },
          },
          {
            name: 'boolean',
            symbols: [{ literal: 'false' }],
            postprocess: function (e) {
              return dt({ type: 'literal', args: ['boolean', !1, null] }, e[0]);
            },
          },
          {
            name: 'number',
            symbols: ['unitlessNumber'],
            postprocess: function (e) {
              var t = e[0];
              return dt({ type: 'literal', args: ['number', t.n, null] }, t);
            },
          },
          { name: 'number$ebnf$1', symbols: ['___'], postprocess: nt },
          {
            name: 'number$ebnf$1',
            symbols: [],
            postprocess: function (e) {
              return null;
            },
          },
          {
            name: 'number',
            symbols: ['unitlessNumber', 'number$ebnf$1', 'units'],
            postprocess: function (e) {
              var t = e[0];
              e[2];
              return bt(
                { type: 'literal', args: ['number', t.n, e[2].units] },
                e
              );
            },
          },
          {
            name: 'percentage',
            symbols: ['decimal', { literal: '%' }],
            postprocess: function (e) {
              return bt(
                { type: 'literal', args: ['number', e[0].n / 100, null] },
                e
              );
            },
          },
          {
            name: 'unitlessNumber',
            symbols: [et.has('number') ? { type: 'number' } : number],
            postprocess: function (e) {
              var t = e[0];
              return dt({ n: parseFloat(t.value) }, t);
            },
          },
          {
            name: 'int',
            symbols: [et.has('number') ? { type: 'number' } : number],
            postprocess: function (e, t, n) {
              var r = e[0];
              return /[.eE]/.test(r.value)
                ? n
                : dt({ n: parseInt(r.value) }, r);
            },
          },
          {
            name: 'decimal',
            symbols: [et.has('number') ? { type: 'number' } : number],
            postprocess: function (e, t, n) {
              var r = e[0];
              return /[eE]/.test(r.value)
                ? n
                : dt({ n: parseFloat(r.value) }, r);
            },
          },
          {
            name: 'units',
            symbols: ['unit'],
            postprocess: function (e) {
              var t = e[0];
              return dt({ units: [t] }, t);
            },
          },
          {
            name: 'units',
            symbols: ['unit', { literal: '*' }, 'units'],
            postprocess: function (e) {
              return bt({ units: [e[0]].concat(e[2].units) }, e);
            },
          },
          {
            name: 'units',
            symbols: ['unit', { literal: '/' }, 'units'],
            postprocess: function (e) {
              var t = e[2].units,
                n = t[0],
                r = t.slice(1);
              return bt(
                {
                  units: [e[0], Object.assign({}, n, { exp: -n.exp })].concat(
                    r
                  ),
                },
                e
              );
            },
          },
          { name: 'unit', symbols: ['unitName'], postprocess: nt },
          {
            name: 'unitName',
            symbols: [
              et.has('identifier') ? { type: 'identifier' } : identifier,
            ],
            postprocess: function (e) {
              var t = e[0];
              return dt(st(t.value), t);
            },
          },
          {
            name: 'unit',
            symbols: ['unitName', { literal: '^' }, 'int'],
            postprocess: function (e) {
              var t = e[0],
                n = (e[1], e[2]);
              return (t.exp *= n.n), dt(t, t, n);
            },
          },
          {
            name: 'string',
            symbols: [et.has('string') ? { type: 'string' } : string],
            postprocess: function (e) {
              var t = e[0];
              return dt(
                { type: 'literal', args: ['string', t.value, null] },
                t
              );
            },
          },
          {
            name: 'date',
            symbols: [
              et.has('beginDate') ? { type: 'beginDate' } : beginDate,
              '_',
              'dateInner',
              '_',
              et.has('endDate') ? { type: 'endDate' } : endDate,
            ],
            postprocess: function (e) {
              return dt({ type: 'date', args: it(e[2]) }, e[0], e[4]);
            },
          },
          {
            name: 'dateInner$ebnf$1',
            symbols: ['dateInnerMonth'],
            postprocess: nt,
          },
          {
            name: 'dateInner$ebnf$1',
            symbols: [],
            postprocess: function (e) {
              return null;
            },
          },
          {
            name: 'dateInner',
            symbols: ['dateYear', 'dateInner$ebnf$1'],
            postprocess: function (e) {
              return {
                type: 'date',
                args: ['year', e[0].year],
                nextDateInner: e[1],
              };
            },
          },
          {
            name: 'dateInnerMonth$ebnf$1',
            symbols: ['dateInnerDay'],
            postprocess: nt,
          },
          {
            name: 'dateInnerMonth$ebnf$1',
            symbols: [],
            postprocess: function (e) {
              return null;
            },
          },
          {
            name: 'dateInnerMonth',
            symbols: ['dateSeparator', 'dateMonth', 'dateInnerMonth$ebnf$1'],
            postprocess: function (e) {
              return {
                type: 'date',
                args: ['month', e[1].month],
                nextDateInner: e[2],
              };
            },
          },
          {
            name: 'dateInnerDay$ebnf$1',
            symbols: ['dateInnerHour'],
            postprocess: nt,
          },
          {
            name: 'dateInnerDay$ebnf$1',
            symbols: [],
            postprocess: function (e) {
              return null;
            },
          },
          {
            name: 'dateInnerDay',
            symbols: ['dateSeparator', 'dateDay', 'dateInnerDay$ebnf$1'],
            postprocess: function (e) {
              return {
                type: 'date',
                args: ['day', e[1].day],
                nextDateInner: e[2],
              };
            },
          },
          {
            name: 'dateInnerHour$subexpression$1',
            symbols: [{ literal: ' ' }],
          },
          {
            name: 'dateInnerHour$subexpression$1',
            symbols: [{ literal: 'T' }],
          },
          {
            name: 'dateInnerHour$ebnf$1',
            symbols: ['dateInnerMinute'],
            postprocess: nt,
          },
          {
            name: 'dateInnerHour$ebnf$1',
            symbols: [],
            postprocess: function (e) {
              return null;
            },
          },
          {
            name: 'dateInnerHour$ebnf$2',
            symbols: ['dateTimeZone'],
            postprocess: nt,
          },
          {
            name: 'dateInnerHour$ebnf$2',
            symbols: [],
            postprocess: function (e) {
              return null;
            },
          },
          {
            name: 'dateInnerHour',
            symbols: [
              'dateInnerHour$subexpression$1',
              'dateHour',
              'dateInnerHour$ebnf$1',
              'dateInnerHour$ebnf$2',
            ],
            postprocess: function (e) {
              return {
                type: 'date',
                args: ['hour', e[1].hour],
                nextDateInner: e[2],
                timezone: e[3] ? ['timezone', e[3].timezone] : [],
              };
            },
          },
          {
            name: 'dateInnerMinute$ebnf$1',
            symbols: ['dateInnerSecond'],
            postprocess: nt,
          },
          {
            name: 'dateInnerMinute$ebnf$1',
            symbols: [],
            postprocess: function (e) {
              return null;
            },
          },
          {
            name: 'dateInnerMinute',
            symbols: [{ literal: ':' }, 'dateMinute', 'dateInnerMinute$ebnf$1'],
            postprocess: function (e) {
              return {
                type: 'date',
                args: ['minute', e[1].minute],
                nextDateInner: e[2],
              };
            },
          },
          {
            name: 'dateInnerSecond$ebnf$1',
            symbols: ['dateInnerMillisecond'],
            postprocess: nt,
          },
          {
            name: 'dateInnerSecond$ebnf$1',
            symbols: [],
            postprocess: function (e) {
              return null;
            },
          },
          {
            name: 'dateInnerSecond',
            symbols: [{ literal: ':' }, 'dateSecond', 'dateInnerSecond$ebnf$1'],
            postprocess: function (e) {
              return {
                type: 'date',
                args: ['second', e[1].second],
                nextDateInner: e[2],
              };
            },
          },
          {
            name: 'dateInnerMillisecond',
            symbols: [{ literal: '.' }, 'dateMillisecond'],
            postprocess: function (e) {
              return {
                type: 'date',
                args: ['millisecond', e[1].millisecond],
                nextDateInner: null,
              };
            },
          },
          {
            name: 'dateYear',
            symbols: [et.has('digits') ? { type: 'digits' } : digits],
            postprocess: ut('year', 4, 0, 9999),
          },
          {
            name: 'dateMonth',
            symbols: [et.has('digits') ? { type: 'digits' } : digits],
            postprocess: ut('month', 2, 1, 12),
          },
          { name: 'dateMonth', symbols: ['literalMonth'], postprocess: nt },
          {
            name: 'dateDay',
            symbols: [et.has('digits') ? { type: 'digits' } : digits],
            postprocess: ut('day', 2, 1, 31),
          },
          {
            name: 'dateHour',
            symbols: [et.has('digits') ? { type: 'digits' } : digits],
            postprocess: ut('hour', 2, 0, 23),
          },
          {
            name: 'dateMinute',
            symbols: [et.has('digits') ? { type: 'digits' } : digits],
            postprocess: ut('minute', 2, 0, 59),
          },
          {
            name: 'dateSecond',
            symbols: [et.has('digits') ? { type: 'digits' } : digits],
            postprocess: ut('second', 2, 0, 59),
          },
          {
            name: 'dateMillisecond',
            symbols: [et.has('digits') ? { type: 'digits' } : digits],
            postprocess: ut('millisecond', 3, 0, 999),
          },
          {
            name: 'literalMonth$subexpression$1',
            symbols: [{ literal: 'Jan' }],
          },
          {
            name: 'literalMonth$subexpression$1',
            symbols: [{ literal: 'January' }],
          },
          {
            name: 'literalMonth',
            symbols: ['literalMonth$subexpression$1'],
            postprocess: ot(1),
          },
          {
            name: 'literalMonth$subexpression$2',
            symbols: [{ literal: 'Feb' }],
          },
          {
            name: 'literalMonth$subexpression$2',
            symbols: [{ literal: 'February' }],
          },
          {
            name: 'literalMonth',
            symbols: ['literalMonth$subexpression$2'],
            postprocess: ot(2),
          },
          {
            name: 'literalMonth$subexpression$3',
            symbols: [{ literal: 'Mar' }],
          },
          {
            name: 'literalMonth$subexpression$3',
            symbols: [{ literal: 'March' }],
          },
          {
            name: 'literalMonth',
            symbols: ['literalMonth$subexpression$3'],
            postprocess: ot(3),
          },
          {
            name: 'literalMonth$subexpression$4',
            symbols: [{ literal: 'Apr' }],
          },
          {
            name: 'literalMonth$subexpression$4',
            symbols: [{ literal: 'April' }],
          },
          {
            name: 'literalMonth',
            symbols: ['literalMonth$subexpression$4'],
            postprocess: ot(4),
          },
          {
            name: 'literalMonth',
            symbols: [{ literal: 'May' }],
            postprocess: ot(5),
          },
          {
            name: 'literalMonth$subexpression$5',
            symbols: [{ literal: 'Jun' }],
          },
          {
            name: 'literalMonth$subexpression$5',
            symbols: [{ literal: 'June' }],
          },
          {
            name: 'literalMonth',
            symbols: ['literalMonth$subexpression$5'],
            postprocess: ot(6),
          },
          {
            name: 'literalMonth$subexpression$6',
            symbols: [{ literal: 'Jul' }],
          },
          {
            name: 'literalMonth$subexpression$6',
            symbols: [{ literal: 'July' }],
          },
          {
            name: 'literalMonth',
            symbols: ['literalMonth$subexpression$6'],
            postprocess: ot(7),
          },
          {
            name: 'literalMonth$subexpression$7',
            symbols: [{ literal: 'Aug' }],
          },
          {
            name: 'literalMonth$subexpression$7',
            symbols: [{ literal: 'August' }],
          },
          {
            name: 'literalMonth',
            symbols: ['literalMonth$subexpression$7'],
            postprocess: ot(8),
          },
          {
            name: 'literalMonth$subexpression$8',
            symbols: [{ literal: 'Sep' }],
          },
          {
            name: 'literalMonth$subexpression$8',
            symbols: [{ literal: 'September' }],
          },
          {
            name: 'literalMonth',
            symbols: ['literalMonth$subexpression$8'],
            postprocess: ot(9),
          },
          {
            name: 'literalMonth$subexpression$9',
            symbols: [{ literal: 'Oct' }],
          },
          {
            name: 'literalMonth$subexpression$9',
            symbols: [{ literal: 'October' }],
          },
          {
            name: 'literalMonth',
            symbols: ['literalMonth$subexpression$9'],
            postprocess: ot(10),
          },
          {
            name: 'literalMonth$subexpression$10',
            symbols: [{ literal: 'Nov' }],
          },
          {
            name: 'literalMonth$subexpression$10',
            symbols: [{ literal: 'November' }],
          },
          {
            name: 'literalMonth',
            symbols: ['literalMonth$subexpression$10'],
            postprocess: ot(11),
          },
          {
            name: 'literalMonth$subexpression$11',
            symbols: [{ literal: 'Dec' }],
          },
          {
            name: 'literalMonth$subexpression$11',
            symbols: [{ literal: 'December' }],
          },
          {
            name: 'literalMonth',
            symbols: ['literalMonth$subexpression$11'],
            postprocess: ot(12),
          },
          {
            name: 'dateTimeZone',
            symbols: [{ literal: 'Z' }],
            postprocess: function (e) {
              return { timezone: { hours: 0, minutes: 0 } };
            },
          },
          { name: 'dateTimeZone$subexpression$1', symbols: [{ literal: '+' }] },
          { name: 'dateTimeZone$subexpression$1', symbols: [{ literal: '-' }] },
          {
            name: 'dateTimeZone$ebnf$1$subexpression$1',
            symbols: [
              { literal: ':' },
              et.has('digits') ? { type: 'digits' } : digits,
            ],
          },
          {
            name: 'dateTimeZone$ebnf$1',
            symbols: ['dateTimeZone$ebnf$1$subexpression$1'],
            postprocess: nt,
          },
          {
            name: 'dateTimeZone$ebnf$1',
            symbols: [],
            postprocess: function (e) {
              return null;
            },
          },
          {
            name: 'dateTimeZone',
            symbols: [
              'dateTimeZone$subexpression$1',
              et.has('digits') ? { type: 'digits' } : digits,
              'dateTimeZone$ebnf$1',
            ],
            postprocess: function (e) {
              var t = e[0],
                n = e[1],
                r = e[2],
                a = parseInt(n.value),
                s = r ? parseInt(r[1].value) : 0;
              return (
                '-' === t[0].value && ((a = -a), (s = -s)),
                { timezone: { hours: a, minutes: s } }
              );
            },
          },
          {
            name: 'dateSeparator$subexpression$1',
            symbols: [{ literal: '-' }],
          },
          {
            name: 'dateSeparator$subexpression$1',
            symbols: [{ literal: '/' }],
          },
          {
            name: 'dateSeparator',
            symbols: ['dateSeparator$subexpression$1'],
            postprocess: nt,
          },
          {
            name: 'column',
            symbols: [{ literal: '[' }, '_', { literal: ']' }],
            postprocess: function (e) {
              return dt({ type: 'column', args: [[]] }, e[0], e[2]);
            },
          },
          { name: 'column$ebnf$1', symbols: [] },
          {
            name: 'column$ebnf$1$subexpression$1',
            symbols: ['_', { literal: ',' }, '_', 'expression'],
          },
          {
            name: 'column$ebnf$1',
            symbols: ['column$ebnf$1', 'column$ebnf$1$subexpression$1'],
            postprocess: function (e) {
              return e[0].concat([e[1]]);
            },
          },
          {
            name: 'column',
            symbols: [
              { literal: '[' },
              '_',
              'expression',
              'column$ebnf$1',
              '_',
              { literal: ']' },
            ],
            postprocess: function (e, t, n) {
              var r = [e[2]].concat(
                e[3].map(function (e) {
                  return e[3];
                })
              );
              return r.every(function (e) {
                return (
                  'literal' === e.type &&
                  'number' === e.args[0] &&
                  e.args[2] &&
                  1 === e.args[2].length &&
                  pt.has(e.args[2][0].unit)
                );
              })
                ? n
                : bt({ type: 'column', args: [r] }, e);
            },
          },
          {
            name: 'given',
            symbols: [
              { literal: 'given' },
              '__',
              'ref',
              '_',
              { literal: ':' },
              '_',
              'expression',
            ],
            postprocess: function (e) {
              return bt({ type: 'given', args: [e[2], e[6]] }, e);
            },
          },
          {
            name: 'table',
            symbols: [{ literal: '{' }, 'tableColDef', { literal: '}' }],
            postprocess: function (e) {
              return bt({ type: 'table', args: e[1] }, e);
            },
          },
          {
            name: 'tableColDef',
            symbols: ['_'],
            postprocess: function (e) {
              return [];
            },
          },
          { name: 'tableColDef$ebnf$1', symbols: [] },
          {
            name: 'tableColDef$ebnf$1$subexpression$1',
            symbols: ['tableDefSeparator', 'tableOneColDef'],
          },
          {
            name: 'tableColDef$ebnf$1',
            symbols: [
              'tableColDef$ebnf$1',
              'tableColDef$ebnf$1$subexpression$1',
            ],
            postprocess: function (e) {
              return e[0].concat([e[1]]);
            },
          },
          {
            name: 'tableColDef',
            symbols: ['_', 'tableOneColDef', 'tableColDef$ebnf$1', '_'],
            postprocess: function (e) {
              e[0];
              for (
                var t,
                  n = e[1],
                  r = e[2],
                  a = [].concat(n),
                  s = (0, m.Z)(null != r ? r : []);
                !(t = s()).done;

              ) {
                var o = t.value,
                  i = (o[0], o[1]);
                a.push.apply(a, i);
              }
              return a;
            },
          },
          {
            name: 'tableOneColDef',
            symbols: ['identifier'],
            postprocess: function (e) {
              var t = e[0];
              return [
                dt({ type: 'coldef', args: [t.name] }, t),
                dt({ type: 'ref', args: [t.name] }, t),
              ];
            },
          },
          {
            name: 'tableOneColDef',
            symbols: ['identifier', '_', { literal: '=' }, '_', 'expression'],
            postprocess: function (e) {
              var t = e[0];
              return [dt({ type: 'coldef', args: [t.name] }, t), e[4]];
            },
          },
          { name: 'tableDefSeparator$subexpression$1', symbols: ['__n'] },
          {
            name: 'tableDefSeparator$subexpression$1',
            symbols: ['_', { literal: ',' }, '_'],
          },
          {
            name: 'tableDefSeparator',
            symbols: ['tableDefSeparator$subexpression$1'],
            postprocess: nt,
          },
          { name: 'expression', symbols: ['nonGivenExp'], postprocess: nt },
          { name: 'expression', symbols: ['given'], postprocess: nt },
          { name: 'nonGivenExp', symbols: ['divMulOp'], postprocess: nt },
          { name: 'nonGivenExp', symbols: ['table'], postprocess: nt },
          { name: 'nonGivenExp', symbols: ['importData'], postprocess: nt },
          { name: 'divMulOp', symbols: ['addSubOp'], postprocess: nt },
          {
            name: 'divMulOp',
            symbols: ['divMulOp', '_', 'additiveOperator', '_', 'addSubOp'],
            postprocess: function (e, t, n) {
              var r = e[0],
                a = e[2],
                s = e[4];
              return '+' === a.name &&
                'date' === r.type &&
                'literal' === s.type &&
                'number' === s.args[0]
                ? n
                : bt(
                    {
                      type: 'function-call',
                      args: [
                        dt({ type: 'funcref', args: [a.name] }, a),
                        bt({ type: 'argument-list', args: [r, s] }, e),
                      ],
                    },
                    e
                  );
            },
          },
          { name: 'addSubOp', symbols: ['primary'], postprocess: nt },
          {
            name: 'addSubOp',
            symbols: [
              'addSubOp',
              '_',
              'multiplicativeOperator',
              '_',
              'primary',
            ],
            postprocess: function (e) {
              var t = e[0],
                n = e[2],
                r = e[4];
              return bt(
                {
                  type: 'function-call',
                  args: [
                    dt({ type: 'funcref', args: [n.name] }, n),
                    bt({ type: 'argument-list', args: [t, r] }, e),
                  ],
                },
                e
              );
            },
          },
          {
            name: 'ref',
            symbols: ['identifier'],
            postprocess: function (e, t, n) {
              var r = e[0].name;
              return ct.has(r) ? n : dt({ type: 'ref', args: [r] }, e[0]);
            },
          },
          { name: 'primary', symbols: ['functionCall'], postprocess: nt },
          { name: 'primary', symbols: ['literal'], postprocess: nt },
          { name: 'primary', symbols: ['ref'], postprocess: nt },
          {
            name: 'primary',
            symbols: [
              { literal: '(' },
              '_',
              'expression',
              '_',
              { literal: ')' },
            ],
            postprocess: function (e) {
              return bt(e[2], e);
            },
          },
          {
            name: 'primary',
            symbols: [{ literal: '-' }, '_', 'expression'],
            postprocess: function (e) {
              var t = e[2];
              return 'literal' === t.type && 'number' === t.args[0]
                ? ((t.args[1] = -t.args[1]),
                  bt({ type: t.type, args: t.args }, e))
                : bt(
                    {
                      type: 'function-call',
                      args: [
                        dt({ type: 'funcref', args: ['unary-'] }, e[0]),
                        dt({ type: 'argument-list', args: [e[2]] }, e[2]),
                      ],
                    },
                    e
                  );
            },
          },
          {
            name: 'primary',
            symbols: [{ literal: '!' }, '_', 'expression'],
            postprocess: function (e) {
              return bt(
                {
                  type: 'function-call',
                  args: [
                    dt({ type: 'funcref', args: ['!'] }, e[0]),
                    dt({ type: 'argument-list', args: [e[2]] }, e[2]),
                  ],
                },
                e
              );
            },
          },
          {
            name: 'primary',
            symbols: ['ref', '_', { literal: '.' }, '_', 'ref'],
            postprocess: function (e) {
              return bt(
                { type: 'property-access', args: [e[0], e[4].args[0]] },
                e
              );
            },
          },
          {
            name: 'additiveOperator$subexpression$1',
            symbols: [{ literal: '-' }],
          },
          {
            name: 'additiveOperator$subexpression$1',
            symbols: [{ literal: '+' }],
          },
          {
            name: 'additiveOperator$subexpression$1',
            symbols: [{ literal: '&&' }],
          },
          {
            name: 'additiveOperator$subexpression$1',
            symbols: [{ literal: '||' }],
          },
          {
            name: 'additiveOperator',
            symbols: ['additiveOperator$subexpression$1'],
            postprocess: function (e) {
              return bt({ name: e[0][0].value }, e);
            },
          },
          {
            name: 'additiveOperator',
            symbols: [{ literal: 'in' }],
            postprocess: function (e) {
              return bt({ name: e[0].value }, e);
            },
          },
          {
            name: 'multiplicativeOperator$subexpression$1',
            symbols: [{ literal: '**' }],
          },
          {
            name: 'multiplicativeOperator$subexpression$1',
            symbols: [{ literal: '>' }],
          },
          {
            name: 'multiplicativeOperator$subexpression$1',
            symbols: [{ literal: '<' }],
          },
          {
            name: 'multiplicativeOperator$subexpression$1',
            symbols: [{ literal: '<=' }],
          },
          {
            name: 'multiplicativeOperator$subexpression$1',
            symbols: [{ literal: '>=' }],
          },
          {
            name: 'multiplicativeOperator$subexpression$1',
            symbols: [{ literal: '==' }],
          },
          {
            name: 'multiplicativeOperator$subexpression$1',
            symbols: [{ literal: '!=' }],
          },
          {
            name: 'multiplicativeOperator',
            symbols: ['multiplicativeOperator$subexpression$1'],
            postprocess: function (e) {
              return bt({ name: e[0][0].value }, e[0]);
            },
          },
          {
            name: 'multiplicativeOperator$subexpression$2',
            symbols: [{ literal: '*' }],
          },
          {
            name: 'multiplicativeOperator$subexpression$2',
            symbols: [{ literal: '/' }],
          },
          {
            name: 'multiplicativeOperator$subexpression$2',
            symbols: [{ literal: '%' }],
          },
          {
            name: 'multiplicativeOperator$subexpression$2',
            symbols: [{ literal: '^' }],
          },
          {
            name: 'multiplicativeOperator',
            symbols: ['__', 'multiplicativeOperator$subexpression$2', '__'],
            postprocess: function (e) {
              return bt({ name: e[1][0].value }, e);
            },
          },
          { name: 'timeQuantity$ebnf$1', symbols: [] },
          {
            name: 'timeQuantity$ebnf$1$subexpression$1',
            symbols: [
              'timeQuantityDefParcelSeparator',
              'timeQuantityDefParcel',
            ],
          },
          {
            name: 'timeQuantity$ebnf$1',
            symbols: [
              'timeQuantity$ebnf$1',
              'timeQuantity$ebnf$1$subexpression$1',
            ],
            postprocess: function (e) {
              return e[0].concat([e[1]]);
            },
          },
          {
            name: 'timeQuantity',
            symbols: [
              { literal: '[' },
              '_',
              'timeQuantityDefParcel',
              'timeQuantity$ebnf$1',
              '_',
              { literal: ']' },
            ],
            postprocess: function (e) {
              var t = e[2],
                n = (e[3] || []).flatMap(function (e) {
                  e[0];
                  return e[1];
                });
              return bt({ type: 'time-quantity', args: [].concat(t, n) }, e);
            },
          },
          {
            name: 'timeQuantityDefParcel',
            symbols: ['int', '__', 'timeQuantityUnit'],
            postprocess: function (e) {
              var t = e[0];
              e[1];
              return [e[2], t.n];
            },
          },
          {
            name: 'timeQuantityUnit',
            symbols: ['identifier'],
            postprocess: function (e, t, n) {
              var r = e[0].name.replace(/s$/, '');
              return pt.has(r) ? r : n;
            },
          },
          {
            name: 'timeQuantityDefParcelSeparator$subexpression$1$subexpression$1',
            symbols: ['_', { literal: ',' }, '_'],
          },
          {
            name: 'timeQuantityDefParcelSeparator$subexpression$1',
            symbols: [
              'timeQuantityDefParcelSeparator$subexpression$1$subexpression$1',
            ],
          },
          {
            name: 'timeQuantityDefParcelSeparator$subexpression$1$subexpression$2',
            symbols: ['__', { literal: 'and' }, '__'],
          },
          {
            name: 'timeQuantityDefParcelSeparator$subexpression$1',
            symbols: [
              'timeQuantityDefParcelSeparator$subexpression$1$subexpression$2',
            ],
          },
          {
            name: 'timeQuantityDefParcelSeparator$subexpression$1$subexpression$3',
            symbols: ['_', { literal: ',' }, '_', { literal: 'and' }, '__'],
          },
          {
            name: 'timeQuantityDefParcelSeparator$subexpression$1',
            symbols: [
              'timeQuantityDefParcelSeparator$subexpression$1$subexpression$3',
            ],
          },
          {
            name: 'timeQuantityDefParcelSeparator',
            symbols: ['timeQuantityDefParcelSeparator$subexpression$1'],
            postprocess: nt,
          },
          {
            name: 'range',
            symbols: [
              { literal: '[' },
              '_',
              'rangeSpec',
              '_',
              { literal: ']' },
            ],
            postprocess: function (e) {
              return bt(e[2], e);
            },
          },
          {
            name: 'rangeSpec',
            symbols: ['expression', 'rangeParcelSeparator', 'expression'],
            postprocess: function (e) {
              return bt({ type: 'range', args: [e[0], e[2]] }, e);
            },
          },
          {
            name: 'rangeParcelSeparator$subexpression$1',
            symbols: [{ literal: 'through' }],
          },
          {
            name: 'rangeParcelSeparator$subexpression$1',
            symbols: [{ literal: '..' }],
          },
          {
            name: 'rangeParcelSeparator',
            symbols: ['_', 'rangeParcelSeparator$subexpression$1', '_'],
            postprocess: function () {
              return null;
            },
          },
          {
            name: 'sequence',
            symbols: [
              { literal: '[' },
              '_',
              'sequenceInner',
              '_',
              { literal: ']' },
            ],
            postprocess: function (e) {
              return bt(e[2], e);
            },
          },
          {
            name: 'sequenceInner',
            symbols: ['rangeSpec', '_', { literal: 'by' }, '_', 'expression'],
            postprocess: function (e) {
              var t = e[0];
              return { type: 'sequence', args: [t.args[0], t.args[1], e[4]] };
            },
          },
          {
            name: 'importData',
            symbols: [
              { literal: 'import_data' },
              '__',
              et.has('string') ? { type: 'string' } : string,
            ],
            postprocess: function (e) {
              return bt({ type: 'imported-data', args: [e[2].value] }, e);
            },
          },
          {
            name: 'functionDef',
            symbols: [
              { literal: 'function' },
              '___',
              'functionDefName',
              '_',
              'functionDefArgs',
              '_',
              { literal: '=>' },
              '_',
              'functionBody',
            ],
            postprocess: function (e) {
              return bt(
                { type: 'function-definition', args: [e[2], e[4], e[8]] },
                e
              );
            },
          },
          {
            name: 'functionDefName',
            symbols: ['identifier'],
            postprocess: function (e) {
              return dt({ type: 'funcdef', args: [e[0].name] }, e[0]);
            },
          },
          { name: 'functionDefArgs$ebnf$1', symbols: [] },
          {
            name: 'functionDefArgs$ebnf$1$subexpression$1',
            symbols: ['optionalComma', 'argName'],
          },
          {
            name: 'functionDefArgs$ebnf$1',
            symbols: [
              'functionDefArgs$ebnf$1',
              'functionDefArgs$ebnf$1$subexpression$1',
            ],
            postprocess: function (e) {
              return e[0].concat([e[1]]);
            },
          },
          {
            name: 'functionDefArgs',
            symbols: [
              { literal: '(' },
              '_',
              'argName',
              'functionDefArgs$ebnf$1',
              '_',
              { literal: ')' },
            ],
            postprocess: function (e) {
              return bt(
                {
                  type: 'argument-names',
                  args: [e[2]].concat(
                    e[3].map(function (e) {
                      e[0];
                      return e[1];
                    })
                  ),
                },
                e
              );
            },
          },
          {
            name: 'optionalComma$subexpression$1',
            symbols: ['_', { literal: ',' }, '_'],
          },
          { name: 'optionalComma$subexpression$1', symbols: ['__'] },
          {
            name: 'optionalComma',
            symbols: ['optionalComma$subexpression$1'],
            postprocess: nt,
          },
          {
            name: 'argName',
            symbols: ['identifier'],
            postprocess: function (e) {
              return dt({ type: 'def', args: [e[0].name] }, e[0]);
            },
          },
          {
            name: 'functionBody',
            symbols: ['expression'],
            postprocess: function (e) {
              var t = e[0];
              return dt({ type: 'block', args: [t] }, t);
            },
          },
          {
            name: 'functionCall',
            symbols: ['identifier', '_', 'callArgs'],
            postprocess: function (e) {
              var t = e[0],
                n = e[2];
              return bt(
                {
                  type: 'function-call',
                  args: [
                    dt({ type: 'funcref', args: [t.name] }, t),
                    dt({ type: 'argument-list', args: n.args }, n),
                  ],
                },
                e
              );
            },
          },
          { name: 'callArgs$ebnf$1', symbols: [] },
          {
            name: 'callArgs$ebnf$1$subexpression$1',
            symbols: ['_', { literal: ',' }, '_', 'expression'],
          },
          {
            name: 'callArgs$ebnf$1',
            symbols: ['callArgs$ebnf$1', 'callArgs$ebnf$1$subexpression$1'],
            postprocess: function (e) {
              return e[0].concat([e[1]]);
            },
          },
          {
            name: 'callArgs',
            symbols: [
              { literal: '(' },
              '_',
              'expression',
              'callArgs$ebnf$1',
              '_',
              { literal: ')' },
            ],
            postprocess: function (e) {
              return bt(
                {
                  type: 'argument-list',
                  args: [e[2]].concat(
                    e[3].map(function (e) {
                      e[0], e[1], e[2];
                      return e[3];
                    })
                  ),
                },
                e
              );
            },
          },
          { name: 'block$ebnf$1', symbols: [] },
          {
            name: 'block$ebnf$1$subexpression$1',
            symbols: ['__n', 'statement'],
          },
          {
            name: 'block$ebnf$1',
            symbols: ['block$ebnf$1', 'block$ebnf$1$subexpression$1'],
            postprocess: function (e) {
              return e[0].concat([e[1]]);
            },
          },
          {
            name: 'block',
            symbols: ['_', 'statement', 'block$ebnf$1', '_'],
            postprocess: function (e) {
              var t = e[1],
                n = e[2].map(function (e) {
                  e[0];
                  return e[1];
                });
              return bt({ type: 'block', args: [t].concat(n) }, e);
            },
          },
          { name: 'statement', symbols: ['assign'], postprocess: nt },
          { name: 'statement', symbols: ['functionDef'], postprocess: nt },
          { name: 'statement', symbols: ['expression'], postprocess: nt },
          {
            name: 'assign',
            symbols: ['identifier', '_', { literal: '=' }, '_', 'expression'],
            postprocess: function (e) {
              return bt(
                {
                  type: 'assign',
                  args: [dt({ type: 'def', args: [e[0].name] }, e[0]), e[4]],
                },
                e
              );
            },
          },
          {
            name: 'identifier',
            symbols: [
              et.has('identifier') ? { type: 'identifier' } : identifier,
            ],
            postprocess: function (e, t, n) {
              var r,
                a = e[0].value;
              return (r = a), ct.has(r) ? n : dt({ name: a }, e[0]);
            },
          },
          {
            name: 'expression',
            symbols: [
              { literal: 'if' },
              '__',
              'expression',
              '__',
              { literal: 'then' },
              '__',
              'expression',
              '__',
              { literal: 'else' },
              '__',
              'expression',
            ],
            postprocess: function (e) {
              return bt(
                {
                  type: 'function-call',
                  args: [
                    dt({ type: 'funcref', args: ['if'] }, e[0]),
                    bt(
                      { type: 'argument-list', args: [e[2], e[6], e[10]] },
                      e.slice(2)
                    ),
                  ],
                },
                e
              );
            },
          },
        ];
      var xt = { Lexer: ht, ParserRules: yt, ParserStart: 'block' },
        vt = n(3614),
        wt = n.n(vt),
        kt = new Set([
          'argument-list',
          'function-call',
          'assign',
          'argument-names',
          'function-definition',
          'block',
          'table',
          'given',
          'range',
          'sequence',
        ]);
      function Ct(e, t) {
        for (var n, r = (0, m.Z)(e); !(n = r()).done; ) {
          var a = n.value,
            s = a[0],
            o = a[1];
          if (t <= s) return o;
        }
        return -1;
      }
      var $t = wt().Grammar.fromCompiled(xt),
        St = (function () {
          function e() {
            (this.chunks = []), (this.parser = new (wt().Parser)($t));
          }
          var t = e.prototype;
          return (
            (t.feed = function (e) {
              this.chunks.push(e), this.parser.feed(e);
            }),
            (t.finish = function () {
              this.parser.finish(),
                (this.sourceDecorator = (function (e) {
                  for (
                    var t,
                      n = e.split('\n'),
                      r = [],
                      a = [],
                      s = 0,
                      o = 0,
                      i = (0, m.Z)(n);
                    !(t = i()).done;

                  ) {
                    var u = t.value;
                    s++,
                      a.push([s, o]),
                      (o += u.length + 1),
                      r.push([o - 1, s]);
                  }
                  return function e(t) {
                    var n = Ct(r, t.start),
                      s = t.start - Ct(a, n) + 1;
                    t.start = { char: t.start, line: n, column: s };
                    var o = t.end,
                      i = Ct(r, o),
                      u = o - Ct(a, i) + 1;
                    if (
                      ((t.end = { char: o, line: i, column: u }),
                      kt.has(t.type))
                    )
                      t.args = t.args.map(function (t) {
                        return e(t);
                      });
                    else if ('property-access' === t.type)
                      t.args[0] = e(t.args[0]);
                    else if ('literal' === t.type) {
                      var l = t;
                      if ('number' === l.args[0]) {
                        var c = l.args[2];
                        null != c &&
                          (l.args[2] = c.map(function (t) {
                            return e(t);
                          }));
                      }
                    }
                    return t;
                  };
                })(this.chunks.join(''))),
                (this.chunks = []);
            }),
            (0, l.Z)(e, [
              {
                key: 'solutions',
                get: function () {
                  if (void 0 === this.sourceDecorator)
                    throw new Error('Not yet finished');
                  return this.parser.results.map(this.sourceDecorator);
                },
              },
            ]),
            e
          );
        })();
      function Tt(e) {
        var t = e.source,
          n = e.id,
          r = function (e) {
            return Object.assign({}, e, { id: n });
          };
        if ('' === t.trim())
          return { id: n, solutions: [r(B('block'))], errors: [] };
        var a = new St();
        return (
          a.feed(t.trimEnd()),
          a.finish(),
          {
            id: n,
            solutions: a.solutions.map(function (e) {
              return r(e);
            }),
            errors: [],
          }
        );
      }
      function Dt(e) {
        return e.map(function (e) {
          try {
            return Tt(e);
          } catch (t) {
            return { id: e.id, solutions: [], errors: [Et(e.id, t)] };
          }
        });
      }
      function Et(e, t) {
        var n = t.message.split('\n'),
          r = n[0].match(/Syntax error at line (\d) col (\d)/);
        return {
          message: null === r ? t.message : r[0],
          details: n.slice(2).join('\n'),
          fileName: e,
          lineNumber: Number(null === r ? 0 : r[1]),
          columnNumber: Number(null === r ? 0 : r[2]),
        };
      }
      var Mt = n(4795),
        Ot = n(10),
        At = n.n(Ot),
        Zt = (function () {
          function e(e) {
            void 0 === e && (e = new Map()),
              (this[c.sc] = !0),
              (this.stack = []),
              this.push(ee(e));
          }
          var t = e.prototype;
          return (
            (t.push = function (e) {
              void 0 === e && (e = new Map()), this.stack.push(ee(e));
            }),
            (t.pop = function () {
              if ((this.stack.pop(), 0 === this.stack.length))
                throw new Error('panic: stack became empty');
            }),
            (t.set = function (e, t) {
              this.top.set(e, t);
            }),
            (t.has = function (e) {
              return this.stack.some(function (t) {
                return t.has(e);
              });
            }),
            (t.get = function (e) {
              for (var t = this.stack.length - 1; t >= 0; t--) {
                var n = this.stack[t].get(e);
                if (null != n) return n;
              }
              return null;
            }),
            (t.delete = function (e) {
              for (var t = this.stack.length - 1; t >= 0; t--)
                if (this.stack[t].has(e)) return void this.stack[t].delete(e);
            }),
            (t.withPush = (function () {
              var e = (0, Mt.Z)(
                f().mark(function e(t) {
                  return f().wrap(
                    function (e) {
                      for (;;)
                        switch ((e.prev = e.next)) {
                          case 0:
                            return (e.prev = 0), this.push(), (e.next = 4), t();
                          case 4:
                            return e.abrupt('return', e.sent);
                          case 5:
                            return (e.prev = 5), this.pop(), e.finish(5);
                          case 8:
                          case 'end':
                            return e.stop();
                        }
                    },
                    e,
                    this,
                    [[0, , 5, 8]]
                  );
                })
              );
              return function (t) {
                return e.apply(this, arguments);
              };
            })()),
            (0, l.Z)(e, [
              {
                key: 'top',
                get: function () {
                  return this.stack[this.stack.length - 1];
                },
              },
            ]),
            e
          );
        })(),
        Rt = n(1665),
        Nt = (function (e) {
          function t() {
            for (
              var t, n = arguments.length, r = new Array(n), a = 0;
              a < n;
              a++
            )
              r[a] = arguments[a];
            return (
              ((t = e.call.apply(e, [this].concat(r)) || this).code = 500), t
            );
          }
          return (0, Rt.Z)(t, e), t;
        })((0, n(1166).Z)(Error));
      function _t(e) {
        return It.apply(this, arguments);
      }
      function It() {
        return (It = (0, Mt.Z)(
          f().mark(function e(t) {
            var n, r, a;
            return f().wrap(function (e) {
              for (;;)
                switch ((e.prev = e.next)) {
                  case 0:
                    return (e.next = 2), t.text();
                  case 2:
                    n = e.sent;
                    try {
                      r = JSON.parse(n);
                    } catch (a) {}
                    if (!r) {
                      e.next = 9;
                      break;
                    }
                    return (
                      ((a = new Nt(r.message || r.toString())).code = r.code),
                      (a.stack = r.stack),
                      e.abrupt('return', a)
                    );
                  case 9:
                    return e.abrupt('return', new Error(n));
                  case 10:
                  case 'end':
                    return e.stop();
                }
            }, e);
          })
        )).apply(this, arguments);
      }
      function zt(e) {
        return Ut.apply(this, arguments);
      }
      function Ut() {
        return (Ut = (0, Mt.Z)(
          f().mark(function e(t) {
            var n, r, a, s;
            return f().wrap(function (e) {
              for (;;)
                switch ((e.prev = e.next)) {
                  case 0:
                    return (e.next = 2), fetch(t);
                  case 2:
                    if ((r = e.sent).ok) {
                      e.next = 7;
                      break;
                    }
                    return (e.next = 6), _t(r);
                  case 6:
                    throw e.sent;
                  case 7:
                    return (
                      ((n = {})[Symbol.asyncIterator] = function () {
                        var e = !1;
                        return {
                          next: function () {
                            return (0, Mt.Z)(
                              f().mark(function t() {
                                var n;
                                return f().wrap(function (t) {
                                  for (;;)
                                    switch ((t.prev = t.next)) {
                                      case 0:
                                        if (!e) {
                                          t.next = 2;
                                          break;
                                        }
                                        return t.abrupt('return', {
                                          done: !0,
                                          value: void 0,
                                        });
                                      case 2:
                                        return (
                                          (t.t0 = Uint8Array),
                                          (t.next = 5),
                                          r.arrayBuffer()
                                        );
                                      case 5:
                                        return (
                                          (t.t1 = t.sent),
                                          (n = new t.t0(t.t1)),
                                          (e = !0),
                                          t.abrupt('return', { value: n })
                                        );
                                      case 9:
                                      case 'end':
                                        return t.stop();
                                    }
                                }, t);
                              })
                            )();
                          },
                        };
                      }),
                      (a = n),
                      (s = r.headers.get('Content-Type')),
                      e.abrupt('return', { contentType: s, result: a })
                    );
                  case 10:
                  case 'end':
                    return e.stop();
                }
            }, e);
          })
        )).apply(this, arguments);
      }
      var jt = function (e) {
          var t = void 0 === e ? {} : e,
            n = t.initialGlobalScope,
            r = void 0 === n ? new Map() : n,
            a = t.fetch,
            s = void 0 === a ? zt : a,
            o = t.externalData,
            i = void 0 === o ? new Map() : o;
          return {
            stack: new Zt(r),
            functionDefinitions: new Map(),
            hasPrevious: !1,
            nodeTypes: new Map(),
            fetch: s,
            externalData: ee(i),
          };
        },
        Pt = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t) {
              var n;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      return (n = jt()), (e.next = 3), xn(t, n);
                    case 3:
                      return e.abrupt('return', n);
                    case 4:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          );
          return function (t) {
            return e.apply(this, arguments);
          };
        })(),
        Ft = function e(t, n, r) {
          return t === n
            ? 1
            : t > n
            ? e(n, t, -r)
            : r === BigInt(0)
            ? 'Sequence interval must not be zero'
            : r < 0
            ? 'Divergent sequence'
            : Number((n - t) / r) + 1;
        },
        Bt = function (e, t, n) {
          return Ft(BigInt(e), BigInt(t), BigInt(n));
        },
        Vt = {
          year: ['month', 12],
          hour: ['millisecond', 36e5],
          minute: ['millisecond', 6e4],
          second: ['millisecond', 1e3],
        },
        qt = function (e, t, n) {
          var r = T[n],
            a = r[0],
            s = r[1];
          if (a in Vt) {
            var o = Vt[a];
            (a = o[0]), (s *= o[1]);
          }
          switch (a) {
            case 'month':
              var i = I(e),
                u = i[0],
                l = i[1],
                c = I(t),
                p = c[0],
                f = c[1];
              return Bt(0, 12 * (p - u) + (f - l), s);
            case 'day':
              var m = Math.round((t - e) / 864e5);
              return Bt(0, m, s);
            case 'millisecond':
              return Bt(e, t, s);
            default:
              throw new Error('panic: unexpected step unit ' + a);
          }
        },
        Gt = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n) {
              var r, a, s, o, i, u, l, c, p, m, d, g, b, h, y;
              return f().wrap(
                function (e) {
                  for (;;)
                    switch ((e.prev = e.next)) {
                      case 0:
                        return (
                          (r = n.args),
                          (a = r[0]),
                          (s = r[1]),
                          (o = r[2]),
                          (e.next = 3),
                          bn(t, a)
                        );
                      case 3:
                        return (e.t0 = e.sent), (e.next = 6), bn(t, s);
                      case 6:
                        if (
                          ((e.t1 = e.sent),
                          null == (i = e.t0.sameAs.call(e.t0, e.t1)).errorCause)
                        ) {
                          e.next = 12;
                          break;
                        }
                        return e.abrupt('return', i);
                      case 12:
                        if ('date' !== a.type || 'date' !== s.type) {
                          e.next = 30;
                          break;
                        }
                        (e.prev = 13),
                          (l = V('ref', o).args),
                          (u = l[0]),
                          M(u),
                          (e.next = 22);
                        break;
                      case 19:
                        return (
                          (e.prev = 19),
                          (e.t2 = e.catch(13)),
                          e.abrupt(
                            'return',
                            Se('Invalid increment clause in date sequence')
                          )
                        );
                      case 22:
                        if (
                          ((c = j(a.args)),
                          (p = c[0]),
                          (m = c[1]),
                          (d = j(s.args)),
                          (g = d[0]),
                          (b = d[1]),
                          0 === Z(M(u), m) && 0 === Z(m, b))
                        ) {
                          e.next = 26;
                          break;
                        }
                        return e.abrupt(
                          'return',
                          Se('Mismatched specificities in date sequence')
                        );
                      case 26:
                        return (
                          (h = qt(p, g, A(u))),
                          e.abrupt(
                            'return',
                            'string' == typeof h ? Se(h) : ke(i, h)
                          )
                        );
                      case 30:
                        if (
                          !n.args.every(function (e) {
                            return (
                              'literal' === e.type &&
                              'number' === e.args[0] &&
                              'number' == typeof e.args[1]
                            );
                          })
                        ) {
                          e.next = 35;
                          break;
                        }
                        return (
                          (y = Bt(a.args[1], s.args[1], o.args[1])),
                          e.abrupt(
                            'return',
                            'string' == typeof y ? Se(y) : ke(i, y)
                          )
                        );
                      case 35:
                        return e.abrupt(
                          'return',
                          Se('Sequence parameters must be literal')
                        );
                      case 36:
                      case 'end':
                        return e.stop();
                    }
                },
                e,
                null,
                [[13, 19]]
              );
            })
          );
          return function (t, n) {
            return e.apply(this, arguments);
          };
        })(),
        Lt = function (e, t) {
          var n,
            r =
              null !=
              (n = (function (e) {
                var t = new Set(
                  [].concat(e).map(function (e) {
                    return e.columnSize;
                  })
                );
                return t.delete(null), t.delete('unknown'), [].concat(t)[0];
              })(e))
                ? n
                : 1,
            a = e.map(function (e) {
              return e.columnSize === r || 'unknown' === e.columnSize
                ? e.reduced()
                : null != e.columnSize
                ? Se('Incompatible column sizes')
                : e;
            });
          return ve({ length: r, columnTypes: a, columnNames: t });
        },
        Ht = n(5011),
        Qt = n(6739),
        Wt = n.n(Qt),
        Jt = n(8834),
        Yt = function (e) {
          var t = null,
            n = e.trim();
          return (
            null != t ||
              (t = (function (e) {
                if ('0' === e.trim()) return 0;
                if ('' === (e = e.replace(/^0+/, ''))) return null;
                var t = Number(e);
                return Number.isNaN(t) ? null : t;
              })(n)),
            null != t ||
              (t = (function (e) {
                return 'true' === e || 'false' === e ? 'true' === e : null;
              })(n)),
            null != t ||
              (t = (function (e) {
                e.startsWith('date(') && (e = e.slice('date('.length, -1));
                var t = Date.parse(e + 'Z');
                return (
                  Number.isNaN(t) && (t = Date.parse(e)),
                  Number.isNaN(t) ? null : new Date(t)
                );
              })(n)),
            null != t || (t = e),
            t
          );
        },
        Xt = n(9621);
      function Kt(e) {
        return en.apply(this, arguments);
      }
      function en() {
        return (en = (0, Mt.Z)(
          f().mark(function e(t) {
            var n, r, a, s, o, i, u;
            return f().wrap(
              function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      (n = []),
                        (r = !1),
                        (a = !1),
                        (e.prev = 3),
                        (o = (0, Xt.Z)(t));
                    case 5:
                      return (e.next = 7), o.next();
                    case 7:
                      if (!(r = !(i = e.sent).done)) {
                        e.next = 13;
                        break;
                      }
                      (u = i.value), n.push(u);
                    case 10:
                      (r = !1), (e.next = 5);
                      break;
                    case 13:
                      e.next = 19;
                      break;
                    case 15:
                      (e.prev = 15), (e.t0 = e.catch(3)), (a = !0), (s = e.t0);
                    case 19:
                      if (
                        ((e.prev = 19), (e.prev = 20), !r || null == o.return)
                      ) {
                        e.next = 24;
                        break;
                      }
                      return (e.next = 24), o.return();
                    case 24:
                      if (((e.prev = 24), !a)) {
                        e.next = 27;
                        break;
                      }
                      throw s;
                    case 27:
                      return e.finish(24);
                    case 28:
                      return e.finish(19);
                    case 29:
                      return e.abrupt('return', tn(n));
                    case 30:
                    case 'end':
                      return e.stop();
                  }
              },
              e,
              null,
              [
                [3, 15, 19, 29],
                [20, , 24, 28],
              ]
            );
          })
        )).apply(this, arguments);
      }
      function tn(e) {
        for (
          var t,
            n = (function (e) {
              return e.reduce(function (e, t) {
                return e + t.byteLength;
              }, 0);
            })(e),
            r = new Uint8Array(n),
            a = 0,
            s = (0, m.Z)(e);
          !(t = s()).done;

        ) {
          var o = t.value;
          r.set(new Uint8Array(o), a), (a += o.byteLength);
        }
        return r;
      }
      function nn() {
        return (nn = (0, Mt.Z)(
          f().mark(function e(t) {
            var n;
            return f().wrap(function (e) {
              for (;;)
                switch ((e.prev = e.next)) {
                  case 0:
                    return (e.t0 = Jt.Buffer), (e.next = 3), Kt(t);
                  case 3:
                    return (
                      (e.t1 = e.sent),
                      (n = e.t0.from.call(e.t0, e.t1).toString('utf-8')),
                      e.abrupt('return', rn(n))
                    );
                  case 6:
                  case 'end':
                    return e.stop();
                }
            }, e);
          })
        )).apply(this, arguments);
      }
      function rn(e) {
        return new Promise(function (t, n) {
          var r,
            a = [],
            s = Wt()({ cast: Yt }),
            o = !1,
            i = !1;
          s.on('readable', function () {
            for (var e; (e = s.read()); )
              o ||
                (i
                  ? a.push(e)
                  : ((r = e.map(function (e) {
                      return e.toString();
                    })),
                    (i = !0)));
          }),
            s.once('end', function () {
              (o = !0),
                t(
                  (function (e, t) {
                    for (
                      var n,
                        r = e.map(function (e, n) {
                          var r = (function (e, t) {
                              for (var n = 0; n < e.length; n += 1) {
                                var r = (e[n] || [])[t];
                                if (r instanceof Date) return new Ht.wRI();
                                switch (typeof r) {
                                  case 'boolean':
                                    return new Ht.tWr();
                                  case 'number':
                                    return new Ht.DhY();
                                  case 'string':
                                    return new Ht.diG();
                                }
                              }
                              return new Ht.diG();
                            })(t, n),
                            a = !0;
                          return new Ht.gNt(e, r, a);
                        }),
                        a = new Ht.AUF(r),
                        s = Ht.IbL.new({ type: a }),
                        o = (0, m.Z)(t);
                      !(n = o()).done;

                    ) {
                      var i = n.value;
                      s.append(i);
                    }
                    return s.finish(), Ht.iA_.fromStruct(s.toVector());
                  })(r, a)
                );
            }),
            s.once('error', n),
            s.end(e);
        });
      }
      function an() {
        return (an = (0, Mt.Z)(
          f().mark(function e(t) {
            return f().wrap(function (e) {
              for (;;)
                switch ((e.prev = e.next)) {
                  case 0:
                    return (e.t0 = Ht.iA_), (e.next = 3), Kt(t);
                  case 3:
                    return (
                      (e.t1 = e.sent),
                      (e.t2 = [e.t1]),
                      e.abrupt('return', e.t0.from.call(e.t0, e.t2))
                    );
                  case 6:
                  case 'end':
                    return e.stop();
                }
            }, e);
          })
        )).apply(this, arguments);
      }
      var sn = {
        'text/csv': function (e) {
          return nn.apply(this, arguments);
        },
        'application/x-apache-arrow-stream': function (e) {
          return an.apply(this, arguments);
        },
      };
      function on(e) {
        return un.apply(this, arguments);
      }
      function un() {
        return (un = (0, Mt.Z)(
          f().mark(function e(t) {
            var n, r, a, s, o, i;
            return f().wrap(function (e) {
              for (;;)
                switch ((e.prev = e.next)) {
                  case 0:
                    return (
                      (n = t.url),
                      (r = t.contentType),
                      (a = t.maxRows),
                      (s = void 0 === a ? 1 / 0 : a),
                      (o = t.fetch),
                      (e.next = 3),
                      o(n)
                    );
                  case 3:
                    return (
                      (i = e.sent),
                      r || (r = i.contentType),
                      e.abrupt('return', ln(i.result, r || 'text/csv', s))
                    );
                  case 6:
                  case 'end':
                    return e.stop();
                }
            }, e);
          })
        )).apply(this, arguments);
      }
      function ln(e, t, n) {
        var r = sn[t];
        if (!r) throw new Error("don't know how to handle content type " + t);
        return r(e, n);
      }
      function cn(e, t) {
        if ((void 0 === t && (t = 'is not defined'), null == e))
          throw new Error(t);
        return e;
      }
      function pn(e) {
        var t = e;
        switch (
          ('object' == typeof e &&
            'function' == typeof e.toString &&
            (t = e.toString()),
          t)
        ) {
          case 'Bool':
          case Ht.DyG.Bool:
            return be();
          case 'Date':
          case 'DateMillisecond':
          case 'Date64<MILLISECOND>':
          case Ht.DyG.DateMillisecond:
            return ye('time');
          case 'Float':
          case 'Float16':
          case 'Float32':
          case 'Float64':
          case Ht.DyG.Float:
          case Ht.DyG.Float16:
          case Ht.DyG.Float32:
          case Ht.DyG.Float64:
            return de();
          case 'Utf8':
          case Ht.DyG.Utf8:
            return ge();
          default:
            throw new Error(
              "Don't know how to convert from arrow type " +
                t +
                ' to internal type'
            );
        }
      }
      function fn(e, t) {
        return mn.apply(this, arguments);
      }
      function mn() {
        return (
          (mn = (0, Mt.Z)(
            f().mark(function e(t, n) {
              var r;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      return (
                        (e.next = 2),
                        n.stack.withPush(function () {
                          var e = [],
                            n = [];
                          console.log(t);
                          for (var r = 0; r < t.numCols; r += 1) {
                            var a = cn(t.getColumnAt(r)),
                              s = pn(a.type.toString());
                            e.push(s), n.push(a.name);
                          }
                          return ve({
                            length: t.length,
                            columnTypes: e,
                            columnNames: n,
                          });
                        })
                      );
                    case 2:
                      return (r = e.sent), e.abrupt('return', r);
                    case 4:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          )),
          mn.apply(this, arguments)
        );
      }
      var dn = function (e) {
          return (function () {
            var t = (0, Mt.Z)(
              f().mark(function t(n, r) {
                var a;
                return f().wrap(function (t) {
                  for (;;)
                    switch ((t.prev = t.next)) {
                      case 0:
                        return (t.next = 2), e(n, r);
                      case 2:
                        if (
                          ((a = t.sent),
                          n.nodeTypes.set(r, a),
                          null == a.errorCause || null != a.node)
                        ) {
                          t.next = 8;
                          break;
                        }
                        return t.abrupt('return', a.inNode(r));
                      case 8:
                        return t.abrupt('return', a);
                      case 9:
                      case 'end':
                        return t.stop();
                    }
                }, t);
              })
            );
            return function (e, n) {
              return t.apply(this, arguments);
            };
          })();
        },
        gn = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n) {
              var r;
              return f().wrap(
                function (e) {
                  for (;;)
                    switch ((e.prev = e.next)) {
                      case 0:
                        return (
                          (r = t.hasPrevious),
                          (t.hasPrevious = !0),
                          (e.prev = 2),
                          (e.next = 5),
                          t.stack.withPush(n)
                        );
                      case 5:
                        return e.abrupt('return', e.sent);
                      case 6:
                        return (e.prev = 6), (t.hasPrevious = r), e.finish(6);
                      case 9:
                      case 'end':
                        return e.stop();
                    }
                },
                e,
                null,
                [[2, , 6, 9]]
              );
            })
          );
          return function (t, n) {
            return e.apply(this, arguments);
          };
        })(),
        bn = dn(
          (function () {
            var e = (0, Mt.Z)(
              f().mark(function e(t, n) {
                var r,
                  s,
                  o,
                  i,
                  u,
                  l,
                  p,
                  d,
                  g,
                  b,
                  h,
                  y,
                  x,
                  v,
                  w,
                  k,
                  C,
                  $,
                  S,
                  T,
                  D,
                  E,
                  M,
                  O,
                  A,
                  Z,
                  R,
                  N,
                  _,
                  I,
                  z,
                  U,
                  P,
                  F,
                  B,
                  q,
                  G,
                  L,
                  H,
                  J,
                  Y,
                  K,
                  ee,
                  ne,
                  re;
                return f().wrap(
                  function (e) {
                    for (;;)
                      switch ((e.prev = e.next)) {
                        case 0:
                          (e.t0 = n.type),
                            (e.next =
                              'ref' === e.t0
                                ? 3
                                : 'externalref' === e.t0
                                ? 6
                                : 'literal' === e.t0
                                ? 9
                                : 'time-quantity' === e.t0
                                ? 11
                                : 'range' === e.t0
                                ? 13
                                : 'sequence' === e.t0
                                ? 19
                                : 'date' === e.t0
                                ? 20
                                : 'column' === e.t0
                                ? 22
                                : 'table' === e.t0
                                ? 42
                                : 'property-access' === e.t0
                                ? 44
                                : 'function-call' === e.t0
                                ? 61
                                : 'given' === e.t0
                                ? 74
                                : 'imported-data' === e.t0
                                ? 83
                                : 96);
                          break;
                        case 3:
                          return (
                            (r = Q(n)),
                            (s = t.stack.get(r)),
                            e.abrupt(
                              'return',
                              null != s ? s : Se(te.missingVariable(r))
                            )
                          );
                        case 6:
                          return (
                            (o = n.args),
                            (i = o[0]),
                            (u = W(
                              t.externalData.get(i),
                              'missing external data with ID ' + i
                            )),
                            (l = u.type),
                            e.abrupt('return', l)
                          );
                        case 9:
                          return (
                            (p = n.args),
                            (d = p[0]),
                            (g = p[2]),
                            e.abrupt('return', 'number' === d ? de(g) : a[d]())
                          );
                        case 11:
                          return (
                            (b = n.args.filter(function (e) {
                              return 'string' == typeof e;
                            })),
                            e.abrupt('return', xe(b))
                          );
                        case 13:
                          return (
                            (e.next = 15),
                            At()(
                              n.args.map(function (e) {
                                return function () {
                                  return bn(t, W(e));
                                };
                              })
                            )
                          );
                        case 15:
                          return (
                            (h = e.sent),
                            (y = h[0]),
                            (x = h[1]),
                            e.abrupt(
                              'return',
                              Me.combine(y, x).mapType(function () {
                                var e =
                                  null != y.date
                                    ? y.sameAs(x)
                                    : y.isScalar('number').sameAs(x);
                                return he(e);
                              })
                            )
                          );
                        case 19:
                          return e.abrupt('return', Gt(t, n));
                        case 20:
                          return (
                            (v = j(n.args)),
                            (w = v[1]),
                            e.abrupt('return', ye(w))
                          );
                        case 22:
                          return (
                            (e.next = 24),
                            At()(
                              n.args[0].map(function (e) {
                                return function () {
                                  return bn(t, e);
                                };
                              })
                            )
                          );
                        case 24:
                          if (
                            ((k = e.sent),
                            null ==
                              (C = k.find(function (e) {
                                return null != e.errorCause;
                              })))
                          ) {
                            e.next = 28;
                            break;
                          }
                          return e.abrupt('return', C);
                        case 28:
                          if (0 !== k.length) {
                            e.next = 32;
                            break;
                          }
                          return e.abrupt(
                            'return',
                            Se(te.unexpectedEmptyColumn())
                          );
                        case 32:
                          ($ = k[0]), (S = k.slice(1)), (T = (0, m.Z)(S));
                        case 34:
                          if ((D = T()).done) {
                            e.next = 41;
                            break;
                          }
                          if (((E = D.value), !E.sameAs($).errorCause)) {
                            e.next = 39;
                            break;
                          }
                          return e.abrupt(
                            'return',
                            Se(te.columnContainsInconsistentType($, E))
                          );
                        case 39:
                          e.next = 34;
                          break;
                        case 41:
                          return e.abrupt('return', ke($, k.length));
                        case 42:
                          return (
                            (M = n.args),
                            e.abrupt(
                              'return',
                              gn(
                                t,
                                (0, Mt.Z)(
                                  f().mark(function e() {
                                    var n, r, a, s, o, i, u, l, c;
                                    return f().wrap(function (e) {
                                      for (;;)
                                        switch ((e.prev = e.next)) {
                                          case 0:
                                            (n = []),
                                              (r = []),
                                              (a = (0, m.Z)(X(M)));
                                          case 3:
                                            if ((s = a()).done) {
                                              e.next = 16;
                                              break;
                                            }
                                            return (
                                              (o = s.value),
                                              (i = o[0]),
                                              (u = o[1]),
                                              (l = Q(i)),
                                              (e.next = 8),
                                              bn(t, u)
                                            );
                                          case 8:
                                            if (!(c = e.sent).errorCause) {
                                              e.next = 11;
                                              break;
                                            }
                                            return e.abrupt('return', c);
                                          case 11:
                                            t.stack.set(l, c),
                                              n.push(c),
                                              r.push(l);
                                          case 14:
                                            e.next = 3;
                                            break;
                                          case 16:
                                            return e.abrupt('return', Lt(n, r));
                                          case 17:
                                          case 'end':
                                            return e.stop();
                                        }
                                    }, e);
                                  })
                                )
                              )
                            )
                          );
                        case 44:
                          if (
                            ((O = Q(n.args[0])),
                            (A = n.args[1]),
                            (Z = t.stack.get(O)),
                            (R = function (e, t) {
                              var n = e.indexOf(A);
                              return -1 !== n
                                ? t[n]
                                : Se(
                                    'The property ' +
                                      A +
                                      ' does not exist in ' +
                                      O
                                  );
                            }),
                            null == (null == Z ? void 0 : Z.rowCellNames) ||
                              null == (null == Z ? void 0 : Z.rowCellTypes))
                          ) {
                            e.next = 52;
                            break;
                          }
                          return e.abrupt(
                            'return',
                            R(Z.rowCellNames, Z.rowCellTypes)
                          );
                        case 52:
                          if (
                            null == (null == Z ? void 0 : Z.columnNames) ||
                            null == (null == Z ? void 0 : Z.columnTypes) ||
                            null == (null == Z ? void 0 : Z.tableLength)
                          ) {
                            e.next = 56;
                            break;
                          }
                          return e.abrupt(
                            'return',
                            ke(R(Z.columnNames, Z.columnTypes), Z.tableLength)
                          );
                        case 56:
                          if (null == Z) {
                            e.next = 60;
                            break;
                          }
                          return e.abrupt('return', Se(O + ' is not a table'));
                        case 60:
                          return e.abrupt('return', Se(te.missingVariable(O)));
                        case 61:
                          return (
                            (N = Q(n.args[0])),
                            (_ = V('argument-list', n.args[1]).args),
                            (e.next = 65),
                            At()(
                              _.map(function (e) {
                                return function () {
                                  return bn(t, e);
                                };
                              })
                            )
                          );
                        case 65:
                          if (
                            ((I = e.sent), !t.hasPrevious || 'previous' !== N)
                          ) {
                            e.next = 68;
                            break;
                          }
                          return e.abrupt('return', I[0]);
                        case 68:
                          if (null == (z = t.functionDefinitions.get(N))) {
                            e.next = 73;
                            break;
                          }
                          return e.abrupt('return', hn(t, z, I));
                        case 73:
                          return e.abrupt(
                            'return',
                            We.apply(void 0, [N].concat(I))
                          );
                        case 74:
                          return (
                            (U = n.args),
                            (P = U[0]),
                            (F = U[1]),
                            (B = Q(P)),
                            (e.next = 78),
                            bn(t, P)
                          );
                        case 78:
                          if (!(q = e.sent).errorCause) {
                            e.next = 81;
                            break;
                          }
                          return e.abrupt('return', q);
                        case 81:
                          return (
                            (G = q.cellType),
                            (L = q.columnSize),
                            (H = q.tableLength),
                            (J = q.columnTypes),
                            (Y = q.columnNames),
                            e.abrupt(
                              'return',
                              gn(
                                t,
                                (0, Mt.Z)(
                                  f().mark(function e() {
                                    var n, r;
                                    return f().wrap(function (e) {
                                      for (;;)
                                        switch ((e.prev = e.next)) {
                                          case 0:
                                            if (null == G || null == L) {
                                              e.next = 8;
                                              break;
                                            }
                                            return (
                                              t.stack.set(B, G),
                                              (e.next = 4),
                                              bn(t, F)
                                            );
                                          case 4:
                                            return (
                                              (n = e.sent),
                                              e.abrupt('return', ke(n, L))
                                            );
                                          case 8:
                                            if (
                                              null == H ||
                                              null == J ||
                                              null == Y
                                            ) {
                                              e.next = 24;
                                              break;
                                            }
                                            return (
                                              t.stack.set(B, we(J, Y)),
                                              (e.next = 12),
                                              bn(t, F)
                                            );
                                          case 12:
                                            if (
                                              1 !== (r = e.sent).tableLength ||
                                              null == r.columnTypes ||
                                              null == r.columnNames
                                            ) {
                                              e.next = 17;
                                              break;
                                            }
                                            return e.abrupt(
                                              'return',
                                              (0, c.Uy)(r, function (e) {
                                                e.tableLength = H;
                                              })
                                            );
                                          case 17:
                                            if (null == r.tableLength) {
                                              e.next = 21;
                                              break;
                                            }
                                            return e.abrupt(
                                              'return',
                                              Se('Cannot nest tables')
                                            );
                                          case 21:
                                            return e.abrupt('return', ke(r, H));
                                          case 22:
                                            e.next = 25;
                                            break;
                                          case 24:
                                            return e.abrupt(
                                              'return',
                                              Se('Column or table expected')
                                            );
                                          case 25:
                                          case 'end':
                                            return e.stop();
                                        }
                                    }, e);
                                  })
                                )
                              )
                            )
                          );
                        case 83:
                          if (((K = n.args), (ee = K[0]), (ne = K[1]), ee)) {
                            e.next = 86;
                            break;
                          }
                          return e.abrupt('return', Se('No data URL defined'));
                        case 86:
                          return (
                            (e.prev = 86),
                            (e.next = 89),
                            on({ url: ee, contentType: ne, fetch: t.fetch })
                          );
                        case 89:
                          return (re = e.sent), e.abrupt('return', fn(re, t));
                        case 93:
                          return (
                            (e.prev = 93),
                            (e.t1 = e.catch(86)),
                            e.abrupt('return', Se(e.t1.message))
                          );
                        case 96:
                        case 'end':
                          return e.stop();
                      }
                  },
                  e,
                  null,
                  [[86, 93]]
                );
              })
            );
            return function (t, n) {
              return e.apply(this, arguments);
            };
          })()
        ),
        hn = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n, r) {
              var a, s, o, i, u, l, c, p, d, g, b, h, y, x;
              return f().wrap(
                function (e) {
                  for (;;)
                    switch ((e.prev = e.next)) {
                      case 0:
                        if (
                          ((e.prev = 0),
                          t.stack.push(),
                          (a = n.args),
                          (s = a[0]),
                          (o = a[1]),
                          (i = a[2]),
                          r.length === o.args.length)
                        ) {
                          e.next = 6;
                          break;
                        }
                        return (
                          (u = te.expectedArgCount(
                            Q(s),
                            o.args.length,
                            r.length
                          )),
                          e.abrupt('return', Se(u))
                        );
                      case 6:
                        for (l = (0, m.Z)(Y(o.args, r)); !(c = l()).done; )
                          (p = c.value),
                            (d = p[0]),
                            (g = p[1]),
                            t.stack.set(Q(d), g);
                        h = (0, m.Z)(i.args);
                      case 8:
                        if ((y = h()).done) {
                          e.next = 15;
                          break;
                        }
                        return (x = y.value), (e.next = 12), yn(t, x);
                      case 12:
                        b = e.sent;
                      case 13:
                        e.next = 8;
                        break;
                      case 15:
                        return e.abrupt(
                          'return',
                          W(b, 'panic: function did not return')
                        );
                      case 16:
                        return (e.prev = 16), t.stack.pop(), e.finish(16);
                      case 19:
                      case 'end':
                        return e.stop();
                    }
                },
                e,
                null,
                [[0, , 16, 19]]
              );
            })
          );
          return function (t, n, r) {
            return e.apply(this, arguments);
          };
        })(),
        yn = dn(
          (function () {
            var e = (0, Mt.Z)(
              f().mark(function e(t, n) {
                var r, a, s, o, i, u;
                return f().wrap(function (e) {
                  for (;;)
                    switch ((e.prev = e.next)) {
                      case 0:
                        (e.t0 = n.type),
                          (e.next =
                            'assign' === e.t0
                              ? 3
                              : 'function-definition' === e.t0
                              ? 10
                              : 13);
                        break;
                      case 3:
                        return (
                          (r = n.args),
                          (a = r[0]),
                          (s = r[1]),
                          (o = Q(a)),
                          (e.next = 7),
                          t.stack.top.has(o)
                            ? Se(
                                'A variable with the name ' +
                                  o +
                                  ' already exists'
                              )
                            : bn(t, s)
                        );
                      case 7:
                        return (
                          (i = e.sent), t.stack.set(o, i), e.abrupt('return', i)
                        );
                      case 10:
                        return (
                          (u = Q(n.args[0])),
                          t.functionDefinitions.set(u, n),
                          e.abrupt('return', $e())
                        );
                      case 13:
                        return e.abrupt('return', bn(t, n));
                      case 14:
                      case 'end':
                        return e.stop();
                    }
                }, e);
              })
            );
            return function (t, n) {
              return e.apply(this, arguments);
            };
          })()
        ),
        xn = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n) {
              var r, a, s, o, i, u;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      void 0 === n && (n = jt()), (r = []), (a = (0, m.Z)(t));
                    case 3:
                      if ((s = a()).done) {
                        e.next = 18;
                        break;
                      }
                      if (0 !== (o = s.value).args.length) {
                        e.next = 7;
                        break;
                      }
                      throw new Error('panic: unexpected empty block');
                    case 7:
                      i = 0;
                    case 8:
                      if (!(i < o.args.length)) {
                        e.next = 16;
                        break;
                      }
                      return (e.next = 11), yn(n, o.args[i]);
                    case 11:
                      (u = e.sent), i === o.args.length - 1 && r.push(W(u));
                    case 13:
                      i++, (e.next = 8);
                      break;
                    case 16:
                      e.next = 3;
                      break;
                    case 18:
                      return e.abrupt('return', {
                        variables: n.stack.top,
                        blockReturns: r,
                      });
                    case 19:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          );
          return function (t, n) {
            return e.apply(this, arguments);
          };
        })(),
        vn = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n, r) {
              var a, s, o, i, u, l;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      (a = n[0]),
                        (s = n[1]),
                        void 0 === r && (r = jt()),
                        (o = 0);
                    case 3:
                      if (!(o < t.length)) {
                        e.next = 22;
                        break;
                      }
                      (i = t[o]), (u = 0);
                    case 6:
                      if (!(u < i.args.length)) {
                        e.next = 19;
                        break;
                      }
                      return (e.next = 9), yn(r, i.args[u]);
                    case 9:
                      if (((l = e.sent), o !== a || s !== u)) {
                        e.next = 16;
                        break;
                      }
                      if (!(l instanceof Me)) {
                        e.next = 15;
                        break;
                      }
                      return e.abrupt('return', l);
                    case 15:
                      throw new Error(
                        'panic: trying to infer the type of a function'
                      );
                    case 16:
                      u++, (e.next = 6);
                      break;
                    case 19:
                      o++, (e.next = 3);
                      break;
                    case 22:
                      throw new Error(
                        'panic: target not found: ' + JSON.stringify([a, s])
                      );
                    case 23:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          );
          return function (t, n, r) {
            return e.apply(this, arguments);
          };
        })(),
        wn = n(249),
        kn = n(8288),
        Cn = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n) {
              var r, a, s, o, i, u, l, c;
              return f().wrap(
                function (e) {
                  for (;;)
                    switch ((e.prev = e.next)) {
                      case 0:
                        (r = []),
                          (a = t.previousValue),
                          (t.previousValue = null),
                          (s = !1),
                          (o = !1),
                          (e.prev = 5),
                          (u = (0, Xt.Z)(n()));
                      case 7:
                        return (e.next = 9), u.next();
                      case 9:
                        if (!(s = !(l = e.sent).done)) {
                          e.next = 16;
                          break;
                        }
                        (c = l.value), r.push(c), (t.previousValue = c);
                      case 13:
                        (s = !1), (e.next = 7);
                        break;
                      case 16:
                        e.next = 22;
                        break;
                      case 18:
                        (e.prev = 18),
                          (e.t0 = e.catch(5)),
                          (o = !0),
                          (i = e.t0);
                      case 22:
                        if (
                          ((e.prev = 22), (e.prev = 23), !s || null == u.return)
                        ) {
                          e.next = 27;
                          break;
                        }
                        return (e.next = 27), u.return();
                      case 27:
                        if (((e.prev = 27), !o)) {
                          e.next = 30;
                          break;
                        }
                        throw i;
                      case 30:
                        return e.finish(27);
                      case 31:
                        return e.finish(22);
                      case 32:
                        return (t.previousValue = a), e.abrupt('return', r);
                      case 34:
                      case 'end':
                        return e.stop();
                    }
                },
                e,
                null,
                [
                  [5, 18, 22, 32],
                  [23, , 27, 31],
                ]
              );
            })
          );
          return function (t, n) {
            return e.apply(this, arguments);
          };
        })(),
        $n = function (e) {
          var t = !1;
          return (
            F(e, function (e) {
              L(e) &&
                (function (e) {
                  return (
                    'function-call' === e.type && 'previous' === Q(e.args[0])
                  );
                })(e) &&
                (t = !0);
            }),
            t
          );
        },
        Sn = function (e, t, n) {
          return (
            e instanceof y ||
              (e = y.fromValues(
                Array.from({ length: t }, function () {
                  return e;
                })
              )),
            e.atIndex(n)
          );
        },
        Tn = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n, r) {
              var a;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      if ($n(n)) {
                        e.next = 2;
                        break;
                      }
                      return e.abrupt('return', Zn(t, n));
                    case 2:
                      return (
                        (e.next = 4),
                        Cn(
                          t,
                          (function () {
                            var e = (0, kn.Z)(
                              f().mark(function e() {
                                var a, s;
                                return f().wrap(function (e) {
                                  for (;;)
                                    switch ((e.prev = e.next)) {
                                      case 0:
                                        a = 0;
                                      case 1:
                                        if (!(a < r)) {
                                          e.next = 15;
                                          break;
                                        }
                                        return (
                                          (e.t0 = Sn),
                                          (e.next = 5),
                                          (0, wn.Z)(Zn(t, n))
                                        );
                                      case 5:
                                        return (
                                          (e.t1 = e.sent),
                                          (e.t2 = r),
                                          (e.t3 = a),
                                          (s = (0, e.t0)(e.t1, e.t2, e.t3)),
                                          (t.previousValue = s),
                                          (e.next = 12),
                                          s
                                        );
                                      case 12:
                                        a++, (e.next = 1);
                                        break;
                                      case 15:
                                      case 'end':
                                        return e.stop();
                                    }
                                }, e);
                              })
                            );
                            return function () {
                              return e.apply(this, arguments);
                            };
                          })()
                        )
                      );
                    case 4:
                      return (a = e.sent), e.abrupt('return', y.fromValues(a));
                    case 6:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          );
          return function (t, n, r) {
            return e.apply(this, arguments);
          };
        })(),
        Dn = function (e, t) {
          return Array.from({ length: t }, function () {
            return e;
          });
        },
        En = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n) {
              var r, a, s, o, i;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      if (
                        ((r = []),
                        (a = []),
                        (s = n.args),
                        (o = t.getTypeAt(n)),
                        'number' == typeof (i = o.tableLength))
                      ) {
                        e.next = 6;
                        break;
                      }
                      throw new Error('panic: unknown table length');
                    case 6:
                      return e.abrupt(
                        'return',
                        t.stack.withPush(
                          (0, Mt.Z)(
                            f().mark(function e() {
                              var n, o, u, l, c, p, d;
                              return f().wrap(function (e) {
                                for (;;)
                                  switch ((e.prev = e.next)) {
                                    case 0:
                                      n = (0, m.Z)(X(s));
                                    case 1:
                                      if ((o = n()).done) {
                                        e.next = 12;
                                        break;
                                      }
                                      return (
                                        (u = o.value),
                                        (l = u[0]),
                                        (c = u[1]),
                                        (p = Q(l)),
                                        (e.next = 6),
                                        Tn(t, c, i)
                                      );
                                    case 6:
                                      (d = e.sent),
                                        t.stack.set(p, d),
                                        a.push(
                                          1 === d.cardinality
                                            ? y.fromValues(Dn(d, i))
                                            : d
                                        ),
                                        r.push(p);
                                    case 10:
                                      e.next = 1;
                                      break;
                                    case 12:
                                      return e.abrupt(
                                        'return',
                                        y.fromNamedValues(a, r)
                                      );
                                    case 13:
                                    case 'end':
                                      return e.stop();
                                  }
                              }, e);
                            })
                          )
                        )
                      );
                    case 7:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          );
          return function (t, n) {
            return e.apply(this, arguments);
          };
        })(),
        Mn = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n) {
              var r, a, s, o, i;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      return (
                        (r = n.args),
                        (a = r[0]),
                        (s = r[1]),
                        (o = Q(a)),
                        (e.next = 4),
                        Zn(t, a)
                      );
                    case 4:
                      if ((i = e.sent) instanceof y) {
                        e.next = 7;
                        break;
                      }
                      throw new Error('panic: expected column');
                    case 7:
                      return e.abrupt(
                        'return',
                        t.stack.withPush(
                          (0, Mt.Z)(
                            f().mark(function e() {
                              var n, r, a, u, l, c;
                              return f().wrap(function (e) {
                                for (;;)
                                  switch ((e.prev = e.next)) {
                                    case 0:
                                      if (null == i.valueNames) {
                                        e.next = 15;
                                        break;
                                      }
                                      return (
                                        (n = i.values),
                                        (r = i.valueNames),
                                        (a = W(n[0].values.length)),
                                        (e.next = 6),
                                        Cn(
                                          t,
                                          (function () {
                                            var e = (0, kn.Z)(
                                              f().mark(function e() {
                                                var i, u;
                                                return f().wrap(function (e) {
                                                  for (;;)
                                                    switch ((e.prev = e.next)) {
                                                      case 0:
                                                        (i = f().mark(
                                                          function e(a) {
                                                            var i;
                                                            return f().wrap(
                                                              function (e) {
                                                                for (;;)
                                                                  switch (
                                                                    (e.prev =
                                                                      e.next)
                                                                  ) {
                                                                    case 0:
                                                                      return (
                                                                        (i =
                                                                          y.fromNamedValues(
                                                                            n.map(
                                                                              function (
                                                                                e
                                                                              ) {
                                                                                return e
                                                                                  .values[
                                                                                  a
                                                                                ];
                                                                              }
                                                                            ),
                                                                            r
                                                                          )),
                                                                        t.stack.set(
                                                                          o,
                                                                          i
                                                                        ),
                                                                        (e.next = 4),
                                                                        Zn(t, s)
                                                                      );
                                                                    case 4:
                                                                    case 'end':
                                                                      return e.stop();
                                                                  }
                                                              },
                                                              e
                                                            );
                                                          }
                                                        )),
                                                          (u = 0);
                                                      case 2:
                                                        if (!(u < a)) {
                                                          e.next = 7;
                                                          break;
                                                        }
                                                        return e.delegateYield(
                                                          i(u),
                                                          't0',
                                                          4
                                                        );
                                                      case 4:
                                                        u++, (e.next = 2);
                                                        break;
                                                      case 7:
                                                      case 'end':
                                                        return e.stop();
                                                    }
                                                }, e);
                                              })
                                            );
                                            return function () {
                                              return e.apply(this, arguments);
                                            };
                                          })()
                                        )
                                      );
                                    case 6:
                                      if (
                                        !(u = e.sent).some(function (e) {
                                          return (
                                            e instanceof y &&
                                            null != e.valueNames
                                          );
                                        })
                                      ) {
                                        e.next = 12;
                                        break;
                                      }
                                      return (
                                        (l = n.map(function (e) {
                                          return y.fromValues(
                                            Array.from(
                                              { length: a },
                                              function (t, n) {
                                                return e.values[n];
                                              }
                                            )
                                          );
                                        })),
                                        e.abrupt(
                                          'return',
                                          y.fromNamedValues(l, r)
                                        )
                                      );
                                    case 12:
                                      return e.abrupt(
                                        'return',
                                        y.fromValues(u)
                                      );
                                    case 13:
                                      e.next = 19;
                                      break;
                                    case 15:
                                      return (
                                        (e.next = 17),
                                        Cn(
                                          t,
                                          (function () {
                                            var e = (0, kn.Z)(
                                              f().mark(function e() {
                                                var n, r, a;
                                                return f().wrap(function (e) {
                                                  for (;;)
                                                    switch ((e.prev = e.next)) {
                                                      case 0:
                                                        n = (0, m.Z)(i.values);
                                                      case 1:
                                                        if ((r = n()).done) {
                                                          e.next = 8;
                                                          break;
                                                        }
                                                        return (
                                                          (a = r.value),
                                                          t.stack.set(o, a),
                                                          (e.next = 6),
                                                          Zn(t, s)
                                                        );
                                                      case 6:
                                                        e.next = 1;
                                                        break;
                                                      case 8:
                                                      case 'end':
                                                        return e.stop();
                                                    }
                                                }, e);
                                              })
                                            );
                                            return function () {
                                              return e.apply(this, arguments);
                                            };
                                          })()
                                        )
                                      );
                                    case 17:
                                      return (
                                        (c = e.sent),
                                        e.abrupt('return', y.fromValues(c))
                                      );
                                    case 19:
                                    case 'end':
                                      return e.stop();
                                  }
                              }, e);
                            })
                          )
                        )
                      );
                    case 8:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          );
          return function (t, n) {
            return e.apply(this, arguments);
          };
        })();
      function On(e, t) {
        return An.apply(this, arguments);
      }
      function An() {
        return (
          (An = (0, Mt.Z)(
            f().mark(function e(t, n) {
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      return e.abrupt(
                        'return',
                        t.stack.withPush(
                          (0, Mt.Z)(
                            f().mark(function e() {
                              var t, r, a, s;
                              return f().wrap(function (e) {
                                for (;;)
                                  switch ((e.prev = e.next)) {
                                    case 0:
                                      for (
                                        t = [],
                                          r = [],
                                          a = function (e) {
                                            for (
                                              var t = cn(
                                                  n.getColumnAt(e),
                                                  'expected column at ' + e
                                                ),
                                                a = [],
                                                s = 0;
                                              s < t.length;
                                              s += 1
                                            )
                                              a.push(t.get(s));
                                            r.push({
                                              cardinality: 1,
                                              getData: function () {
                                                return a;
                                              },
                                            });
                                          },
                                          s = 0;
                                        s < n.numCols;
                                        s += 1
                                      )
                                        a(s);
                                      return e.abrupt(
                                        'return',
                                        y.fromNamedValues(r, t)
                                      );
                                    case 5:
                                    case 'end':
                                      return e.stop();
                                  }
                              }, e);
                            })
                          )
                        )
                      );
                    case 1:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          )),
          An.apply(this, arguments)
        );
      }
      function Zn(e, t) {
        return Rn.apply(this, arguments);
      }
      function Rn() {
        return (
          (Rn = (0, Mt.Z)(
            f().mark(function e(t, n) {
              var r,
                a,
                s,
                o,
                i,
                u,
                l,
                c,
                p,
                m,
                x,
                v,
                w,
                k,
                C,
                $,
                S,
                T,
                D,
                E,
                M,
                O,
                Z,
                R,
                N;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      (e.t0 = n.type),
                        (e.next =
                          'literal' === e.t0
                            ? 3
                            : 'time-quantity' === e.t0
                            ? 8
                            : 'assign' === e.t0
                            ? 9
                            : 'ref' === e.t0
                            ? 15
                            : 'externalref' === e.t0
                            ? 16
                            : 'function-call' === e.t0
                            ? 18
                            : 'range' === e.t0
                            ? 33
                            : 'sequence' === e.t0
                            ? 39
                            : 'date' === e.t0
                            ? 56
                            : 'column' === e.t0
                            ? 58
                            : 'table' === e.t0
                            ? 62
                            : 'property-access' === e.t0
                            ? 63
                            : 'function-definition' === e.t0
                            ? 66
                            : 'given' === e.t0
                            ? 69
                            : 'imported-data' === e.t0
                            ? 70
                            : 77);
                      break;
                    case 3:
                      (e.t1 = n.args[0]),
                        (e.next =
                          'number' === e.t1 ||
                          'string' === e.t1 ||
                          'boolean' === e.t1
                            ? 6
                            : 7);
                      break;
                    case 6:
                      return e.abrupt('return', d.fromValue(n.args[1]));
                    case 7:
                      throw new Error(
                        'not implemented: literals with type ' + n.args[0]
                      );
                    case 8:
                      return e.abrupt('return', b.fromASTArgs(n.args));
                    case 9:
                      return (
                        (r = Q(n.args[0])), (e.next = 12), Zn(t, n.args[1])
                      );
                    case 12:
                      return (
                        (a = e.sent), t.stack.set(r, a), e.abrupt('return', a)
                      );
                    case 15:
                      return e.abrupt('return', W(t.stack.get(Q(n))));
                    case 16:
                      return (
                        (s = W(t.externalData.get(n.args[0]))),
                        (o = s.value),
                        e.abrupt('return', o)
                      );
                    case 18:
                      return (
                        (i = Q(n.args[0])),
                        (u = V('argument-list', n.args[1]).args),
                        (e.next = 22),
                        At()(
                          u.map(function (e) {
                            return function () {
                              return Zn(t, e);
                            };
                          })
                        )
                      );
                    case 22:
                      if (((l = e.sent), 'previous' !== i)) {
                        e.next = 27;
                        break;
                      }
                      return e.abrupt(
                        'return',
                        null != (c = t.previousValue) ? c : l[0]
                      );
                    case 27:
                      if (!t.functions.has(i)) {
                        e.next = 32;
                        break;
                      }
                      return (
                        (p = W(t.functions.get(i))),
                        e.abrupt(
                          'return',
                          t.stack.withPush(
                            (0, Mt.Z)(
                              f().mark(function e() {
                                var n, r, a, s, o;
                                return f().wrap(function (e) {
                                  for (;;)
                                    switch ((e.prev = e.next)) {
                                      case 0:
                                        for (n = 0; n < l.length; n++)
                                          (r = Q(p.args[1].args[n])),
                                            t.stack.set(r, l[n]);
                                        (a = p.args[2]), (s = 0);
                                      case 3:
                                        if (!(s < a.args.length)) {
                                          e.next = 12;
                                          break;
                                        }
                                        return (e.next = 6), Zn(t, a.args[s]);
                                      case 6:
                                        if (
                                          ((o = e.sent),
                                          s !== a.args.length - 1)
                                        ) {
                                          e.next = 9;
                                          break;
                                        }
                                        return e.abrupt('return', o);
                                      case 9:
                                        s++, (e.next = 3);
                                        break;
                                      case 12:
                                        throw new Error('function is empty');
                                      case 13:
                                      case 'end':
                                        return e.stop();
                                    }
                                }, e);
                              })
                            )
                          )
                        )
                      );
                    case 32:
                      return e.abrupt('return', Je(i, l));
                    case 33:
                      return (
                        (e.next = 35),
                        At()(
                          n.args.map(function (e) {
                            return function () {
                              return Zn(t, W(e));
                            };
                          })
                        )
                      );
                    case 35:
                      return (
                        (m = e.sent),
                        (x = m[0]),
                        (v = m[1]),
                        e.abrupt('return', h.fromBounds(x, v))
                      );
                    case 39:
                      return (e.next = 41), Zn(t, W(n.args[0]));
                    case 41:
                      return (w = e.sent), (e.next = 44), Zn(t, W(n.args[1]));
                    case 44:
                      if (((k = e.sent), !(w instanceof g && k instanceof g))) {
                        e.next = 49;
                        break;
                      }
                      return e.abrupt(
                        'return',
                        y.fromDateSequence(w, k, A(Q(n.args[2])))
                      );
                    case 49:
                      return (
                        (e.t2 = y),
                        (e.t3 = w),
                        (e.t4 = k),
                        (e.next = 54),
                        Zn(t, n.args[2])
                      );
                    case 54:
                      return (
                        (e.t5 = e.sent),
                        e.abrupt(
                          'return',
                          e.t2.fromSequence.call(e.t2, e.t3, e.t4, e.t5)
                        )
                      );
                    case 56:
                      return (
                        (C = j(n.args)),
                        ($ = C[0]),
                        (S = C[1]),
                        e.abrupt('return', g.fromDateAndSpecificity($, S))
                      );
                    case 58:
                      return (
                        (e.next = 60),
                        At()(
                          n.args[0].map(function (e) {
                            return function () {
                              return Zn(t, e);
                            };
                          })
                        )
                      );
                    case 60:
                      return (T = e.sent), e.abrupt('return', y.fromValues(T));
                    case 62:
                      return e.abrupt('return', En(t, n));
                    case 63:
                      return (
                        (E = W(t.stack.get(Q(n.args[0])))),
                        (M = W(
                          null == (D = E.valueNames)
                            ? void 0
                            : D.indexOf(n.args[1])
                        )),
                        e.abrupt('return', W(E.values[M]))
                      );
                    case 66:
                      return (
                        (O = Q(W(n.args[0]))),
                        t.functions.set(O, n),
                        e.abrupt('return', d.fromValue(NaN))
                      );
                    case 69:
                      return e.abrupt('return', Mn(t, n));
                    case 70:
                      return (
                        (Z = n.args),
                        (R = Z[0]),
                        (N = Z[1]),
                        (e.t6 = On),
                        (e.t7 = t),
                        (e.next = 75),
                        on({ url: R, contentType: N, fetch: t.fetch })
                      );
                    case 75:
                      return (
                        (e.t8 = e.sent),
                        e.abrupt('return', (0, e.t6)(e.t7, e.t8))
                      );
                    case 77:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          )),
          Rn.apply(this, arguments)
        );
      }
      var Nn = function (e, t) {
        return t.map(function (t) {
          var n;
          if (Array.isArray(t))
            return W(
              null == (n = e[t[0]]) ? void 0 : n.args[t[1]],
              'Could not find target ' + JSON.stringify(t)
            );
          if ('number' == typeof t) {
            var r = e[t].args;
            return W(
              r[r.length - 1],
              'Cannot get the result of an empty block'
            );
          }
          for (var a, s = (0, m.Z)(e); !(a = s()).done; )
            for (var o, i = a.value, u = (0, m.Z)(i.args); !(o = u()).done; ) {
              var l = o.value;
              if ('assign' === l.type && Q(l.args[0]) === t) return l;
            }
          throw new Error('Did not find requested variable ' + t);
        });
      };
      function _n(e, t, n) {
        return In.apply(this, arguments);
      }
      function In() {
        return (
          (In = (0, Mt.Z)(
            f().mark(function e(t, n, r) {
              var a, s, o, i, u, l, c, p;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      (a = new Map(
                        Nn(t, n).map(function (e) {
                          return [e, d.fromValue(NaN)];
                        })
                      )),
                        (s = (0, m.Z)(t));
                    case 2:
                      if ((o = s()).done) {
                        e.next = 15;
                        break;
                      }
                      (i = o.value), (u = (0, m.Z)(i.args));
                    case 5:
                      if ((l = u()).done) {
                        e.next = 13;
                        break;
                      }
                      return (c = l.value), (e.next = 9), Zn(r, c);
                    case 9:
                      (p = e.sent), a.has(c) && a.set(c, p);
                    case 11:
                      e.next = 5;
                      break;
                    case 13:
                      e.next = 2;
                      break;
                    case 15:
                      return e.abrupt('return', Array.from(a.values()));
                    case 16:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          )),
          In.apply(this, arguments)
        );
      }
      var zn = (function () {
          function e(e) {
            (this.stack = new Zt()),
              (this.functions = new Map()),
              (this.previousValue = null),
              (this.inferContext = e);
          }
          return (
            (e.prototype.getTypeAt = function (e) {
              return W(
                this.inferContext.nodeTypes.get(e),
                'Could not find type for ' + e.type
              );
            }),
            (0, l.Z)(e, [
              {
                key: 'fetch',
                get: function () {
                  return this.inferContext.fetch;
                },
                set: function (e) {
                  this.inferContext.fetch = e;
                },
              },
              {
                key: 'externalData',
                get: function () {
                  return this.inferContext.externalData;
                },
                set: function (e) {
                  this.inferContext.externalData = e;
                },
              },
            ]),
            e
          );
        })(),
        Un = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n, r) {
              var a;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      if (null == (a = r)) {
                        e.next = 4;
                        break;
                      }
                      (e.t0 = a), (e.next = 9);
                      break;
                    case 4:
                      return (e.t1 = zn), (e.next = 7), Pt(t);
                    case 7:
                      (e.t2 = e.sent), (e.t0 = new e.t1(e.t2));
                    case 9:
                      return (r = e.t0), (e.next = 12), _n(t, n, r);
                    case 12:
                      return e.abrupt(
                        'return',
                        e.sent.map(function (e) {
                          return e.getData();
                        })
                      );
                    case 13:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          );
          return function (t, n, r) {
            return e.apply(this, arguments);
          };
        })(),
        jn = function e(t, n) {
          var r,
            a,
            s =
              (function (e) {
                return q(e) && H.has(e.type);
              })(t) || ['block', 'table'].includes(t.type);
          switch (t.type) {
            case 'literal':
              var o = t.args,
                i = o[0],
                u = o[1],
                l = o[2];
              return 'number' === i && null != l && l.length > 0
                ? '' + u + ce(l)
                : JSON.stringify(u);
            case 'property-access':
              var c = t.args,
                p = c[0],
                f = c[1];
              return '(prop ' + Q(p) + '.' + f + ')';
            case 'function-call':
              (a = t.args[0].args[0]),
                (r = t.args[1].args.map(function (t) {
                  return e(t, n + 1);
                }));
              break;
            case 'table':
              (a = 'table'),
                (r = Array.from(X(t.args), function (t) {
                  var r = t[0],
                    a = t[1];
                  return r.args[0] + ' ' + e(a, n + 1);
                }));
              break;
            default:
              (a = t.type),
                (r = t.args.flatMap(function t(r) {
                  return q(r)
                    ? e(r, n + 1)
                    : Array.isArray(r)
                    ? r.flatMap(t)
                    : String(r);
                }));
          }
          return s
            ? '(' +
                a +
                '\n' +
                r
                  .map(function (e) {
                    return '  '.repeat(n + 1) + e;
                  })
                  .join('\n') +
                ')'
            : '(' + a + ' ' + r.join(' ') + ')';
        },
        Pn = function (e) {
          return jn(e, 0);
        },
        Fn = function (e) {
          var t = Dt([{ id: 'block-id', source: e }])[0];
          if (t.errors.length > 0) throw new TypeError(t.errors[0].message);
          if (1 !== t.solutions.length) {
            var n = t.solutions.map(function (e) {
              return Pn(e);
            });
            throw (
              (console.error('Multiple solutions: \n' + n.join('\n')),
              new TypeError('Multiple solutions'))
            );
          }
          return t.solutions[0];
        },
        Bn = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n) {
              var r, a, s, o, i, u;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      return (
                        (r = (void 0 === n ? {} : n).externalData),
                        (a = jt({ externalData: r })),
                        (e.next = 4),
                        vn([t], [0, t.args.length - 1], a)
                      );
                    case 4:
                      if (((s = e.sent), !(null != s.errorCause ? s : null))) {
                        e.next = 8;
                        break;
                      }
                      throw new TypeError(
                        (null == (o = s.errorCause) ? void 0 : o.message) ||
                          'Type error'
                      );
                    case 8:
                      return (e.next = 10), Un([t], [0], new zn(a));
                    case 10:
                      return (
                        (i = e.sent),
                        (u = i[0]),
                        e.abrupt('return', { value: u, type: s })
                      );
                    case 13:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          );
          return function (t, n) {
            return e.apply(this, arguments);
          };
        })(),
        Vn = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n) {
              var r, a;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      return (
                        (r = (void 0 === n ? {} : n).externalData),
                        (a = Fn(t)),
                        e.abrupt('return', Bn(a, { externalData: r }))
                      );
                    case 3:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          );
          return function (t, n) {
            return e.apply(this, arguments);
          };
        })(),
        qn = n(5120),
        Gn = n(7984),
        Ln = n(9369),
        Hn = n(4884),
        Qn = n(3705),
        Wn = n(3804),
        Jn = n(2335),
        Yn = n(9444),
        Xn = function (e, t) {
          return (
            void 0 === t && (t = []),
            e.map(function (e) {
              var n = t.find(function (t) {
                return t.id === e.id;
              });
              if ('unparsed-block' === e.type)
                return null != n && n.source === e.source
                  ? n
                  : (function (e) {
                      var t = e.id,
                        n = e.source;
                      try {
                        var r = Tt({ id: t, source: n });
                        if (1 !== r.solutions.length)
                          throw new Error(
                            'Syntax error: ' + r.solutions.length + ' solutions'
                          );
                        return {
                          type: 'identified-block',
                          id: t,
                          source: n,
                          block: Object.assign({}, r.solutions[0], { id: t }),
                        };
                      } catch (a) {
                        return {
                          type: 'identified-error',
                          id: t,
                          source: n,
                          error: a,
                        };
                      }
                    })(e);
              var r = (function (e) {
                var t = e.id,
                  n = e.block;
                return {
                  type: 'identified-block',
                  id: t,
                  source: '',
                  block: Object.assign({}, n),
                };
              })(e);
              return n && (0, Yn.J)(r, n) ? n : r;
            })
          );
        },
        Kn = n(1461),
        er = function (e) {
          return e.join('/');
        },
        tr = function (e) {
          var t = e.split('/'),
            n = t[0],
            r = t[1],
            a = t[2],
            s = Number(r);
          if (!n || Number.isNaN(s) || null != a)
            throw new Error('invalid ValueLocation: ' + JSON.stringify(e));
          return [n, s];
        },
        nr = (function (e) {
          function t(e) {
            this.set = new Set();
            for (var t, n = (0, m.Z)(null != e ? e : []); !(t = n()).done; ) {
              var r = t.value;
              this.add(r);
            }
          }
          var n = t.prototype;
          return (
            (n.add = function (e) {
              return this.set.add(er(e)), this;
            }),
            (n.has = function (e) {
              return this.set.has(er(e));
            }),
            (n.delete = function (e) {
              this.set.delete(er(e));
            }),
            (n[e] = function () {
              return []
                .concat(this.set)
                .map(function (e) {
                  return tr(e);
                })
                [Symbol.iterator]();
            }),
            t
          );
        })(Symbol.iterator),
        rr = (function (e) {
          function t(e) {
            this.map = new Map();
            for (var t, n = (0, m.Z)(null != e ? e : []); !(t = n()).done; ) {
              var r = t.value,
                a = r[0],
                s = r[1];
              this.set(a, s);
            }
          }
          var n = t.prototype;
          return (
            (n.set = function (e, t) {
              return this.map.set(er(e), t), this;
            }),
            (n.get = function (e) {
              return this.map.get(er(e));
            }),
            (n.delete = function (e) {
              this.map.delete(er(e));
            }),
            (n[e] = function () {
              return []
                .concat(this.map)
                .map(function (e) {
                  var t = e[0],
                    n = e[1];
                  return [tr(t), n];
                })
                [Symbol.iterator]();
            }),
            t
          );
        })(Symbol.iterator),
        ar = function (e, t) {
          var n,
            r = t[0],
            a = t[1];
          return W(
            null ==
              (n = e.find(function (e) {
                return e.id === r;
              }))
              ? void 0
              : n.args[a],
            'ComputationGraph: Could not find location [' + r + ', ' + a + ']'
          );
        },
        sr = function (e, t) {
          e.forEach(function (e) {
            var n = e.id;
            e.args.forEach(function (e, r) {
              t(e, [n, r]);
            });
          });
        },
        or = function (e) {
          return e.args.map(function (t, n) {
            return [e.id, n];
          });
        },
        ir = function (e) {
          switch (e.type) {
            case 'assign':
              return 'var:' + Q(e.args[0]);
            case 'function-definition':
              return 'fn:' + Q(e.args[0]);
            default:
              return null;
          }
        },
        ur = function (e) {
          return e.flatMap(function (e) {
            return 'identified-block' === e.type ? [e.block] : [];
          });
        },
        lr = function (e) {
          var t = [];
          return (
            F(e, function (e) {
              var n = (function (e) {
                switch (e.type) {
                  case 'ref':
                    return 'var:' + Q(e);
                  case 'funcref':
                    return 'fn:' + Q(e);
                  case 'externalref':
                    return 'externaldata:' + Q(e);
                  default:
                    return null;
                }
              })(e);
              null != n && t.push(n);
            }),
            t
          );
        },
        cr = function (e, t) {
          return t.flatMap(function (t) {
            var n = ir(ar(e, t));
            return null != n ? [n] : [];
          });
        },
        pr = function (e, t) {
          var n = new Set([].concat(e.keys(), t.keys()));
          return [].concat(n).filter(function (n) {
            var r = e.get(n),
              a = t.get(n);
            return !(0, Yn.J)(r, a);
          });
        },
        fr = function (e) {
          return new Map(
            e.map(function (e) {
              return [e.id, e];
            })
          );
        },
        mr = function (e, t) {
          return pr(fr(e), fr(t));
        },
        dr = function (e) {
          var t = new Set(),
            n = new Set(),
            r = new Set();
          sr(e, function (e) {
            for (var a, s = (0, m.Z)(lr(e)); !(a = s()).done; ) {
              var o = a.value;
              r.has(o) || n.add(o);
            }
            var i = ir(e);
            null != i && (r.has(i) && t.add(i), r.add(i));
          });
          var a,
            s =
              ((a = r),
              new Set(
                [].concat(n).filter(function (e) {
                  return a.has(e);
                })
              ));
          return new Set([].concat(t, s));
        },
        gr = function (e, t) {
          var n = mr(e, t),
            r = [].concat(e, t).filter(function (t) {
              return (
                n.includes(t.id) ||
                !e.some(function (e) {
                  return e.id === t.id;
                })
              );
            }),
            a = new Set(
              r.flatMap(function (e) {
                return e.args.flatMap(function (e) {
                  var t = ir(e);
                  return null != t ? [t] : [];
                });
              })
            );
          return a;
        },
        br = function (e) {
          for (
            var t,
              n,
              r = e.oldBlocks,
              a = e.newBlocks,
              s = e.oldExternalData,
              o = void 0 === s ? new Map() : s,
              i = e.newExternalData,
              u = void 0 === i ? new Map() : i,
              l = mr(r, a),
              c = new nr(
                ((t = l),
                r.flatMap(function (e) {
                  return t.includes(e.id) ? or(e) : [];
                }))
              ),
              p = new Set(
                [].concat(
                  (function (e, t) {
                    return pr(e, t).map(function (e) {
                      return 'externaldata:' + e;
                    });
                  })(o, u),
                  gr(r, a),
                  dr(r),
                  dr(a)
                )
              ),
              f = (function (e, t, n) {
                void 0 === n && (n = new Set());
                var r = [],
                  a = new Set([].concat(cr(e, t), n));
                return (
                  sr(e, function (t, n) {
                    var s,
                      o =
                        lr(t).some(function (e) {
                          return a.has(e);
                        }) || a.has(null != (s = ir(t)) ? s : '');
                    if (o) {
                      r.push(n);
                      var i = ir(ar(e, n));
                      null != i && a.add(i);
                    }
                  }),
                  r
                );
              })(r, [].concat(c), p),
              d = (0, m.Z)(f);
            !(n = d()).done;

          ) {
            var g = n.value;
            c.add(g);
          }
          var b = [];
          return (
            sr(r, function (e, t) {
              c.has(t) && b.push(t);
            }),
            b
          );
        },
        hr = ['oldBlocks'],
        yr = (function () {
          function e() {
            (this.inferContext = jt()),
              (this.interpreterRealm = new zn(this.inferContext)),
              (this.locCache = new rr()),
              (this.errorLocs = new nr());
          }
          var t = e.prototype;
          return (
            (t.setExternalData = function (e) {
              (this.interpreterRealm.externalData = e),
                (this.inferContext.externalData = e);
            }),
            (t.evictCache = function (e) {
              for (
                var t,
                  n = e.oldBlocks,
                  r = (0, Kn.Z)(e, hr),
                  a = (0, m.Z)(this.errorLocs);
                !(t = a()).done;

              ) {
                var s = t.value;
                this.evictStatement(n, s);
              }
              for (
                var o,
                  i = br(Object.assign({ oldBlocks: n }, r)),
                  u = (0, m.Z)(i);
                !(o = u()).done;

              ) {
                var l = o.value;
                this.evictStatement(n, l);
              }
            }),
            (t.evictStatement = function (e, t) {
              this.errorLocs.delete(t), this.locCache.delete(t);
              var n = (function (e, t) {
                var n = ar(e, t);
                return null != n ? ir(n) : null;
              })(e, t);
              if (n) {
                var r = (function (e) {
                    var t = W(
                      e.match(/^(var|fn):(.*)$/),
                      'Expected defname to be in the format var:{name} or fn:{name}'
                    );
                    return [t[1], t[2]];
                  })(n),
                  a = r[0],
                  s = r[1];
                'var' === a
                  ? (this.interpreterRealm.stack.delete(s),
                    this.inferContext.stack.delete(s))
                  : (this.interpreterRealm.functions.delete(s),
                    this.inferContext.functionDefinitions.delete(s));
              }
            }),
            (t.getFromCache = function (e) {
              var t;
              return null != (t = this.locCache.get(e)) ? t : null;
            }),
            (t.addToCache = function (e, t) {
              var n;
              null ==
              (null == t || null == (n = t.valueType) ? void 0 : n.errorCause)
                ? this.locCache.set(e, t)
                : this.errorLocs.add(e);
            }),
            e
          );
        })(),
        xr = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n, r) {
              var a, s, o, i, u, l, c, p;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      if (null != (a = r.getFromCache(n))) {
                        e.next = 17;
                        break;
                      }
                      if (null == (s = r.getFromCache(n))) {
                        e.next = 5;
                        break;
                      }
                      return e.abrupt('return', s);
                    case 5:
                      return (
                        (o = n[0]),
                        (i = n[1]),
                        (u = ar(t, n)),
                        (e.next = 9),
                        yn(r.inferContext, u)
                      );
                    case 9:
                      if (
                        ((l = e.sent),
                        (c = null),
                        null != l.errorCause && !l.functionness)
                      ) {
                        e.next = 16;
                        break;
                      }
                      return (e.next = 14), Zn(r.interpreterRealm, u);
                    case 14:
                      (p = e.sent), (c = p.getData());
                    case 16:
                      a = {
                        blockId: o,
                        statementIndex: i,
                        value: c,
                        valueType: l,
                      };
                    case 17:
                      return r.addToCache(n, a), e.abrupt('return', a);
                    case 19:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          );
          return function (t, n, r) {
            return e.apply(this, arguments);
          };
        })(),
        vr = function (e) {
          for (
            var t,
              n = [],
              r = function () {
                var e = t.value,
                  r = e.blockId,
                  a = n.find(function (e) {
                    return e.blockId === r;
                  });
                null == a &&
                  ((a = { blockId: r, isSyntaxError: !1, results: [] }),
                  n.push(a)),
                  a.results.push(e);
              },
              a = (0, m.Z)(e);
            !(t = a()).done;

          )
            r();
          return n;
        },
        wr = (function () {
          var e = (0, Mt.Z)(
            f().mark(function e(t, n) {
              var r, a, s, o, i;
              return f().wrap(function (e) {
                for (;;)
                  switch ((e.prev = e.next)) {
                    case 0:
                      (r = []),
                        (a = (0, m.Z)(
                          t.flatMap(function (e) {
                            return or(e);
                          })
                        ));
                    case 2:
                      if ((s = a()).done) {
                        e.next = 10;
                        break;
                      }
                      return (o = s.value), (e.next = 6), xr(t, o, n);
                    case 6:
                      (i = e.sent), r.push(i);
                    case 8:
                      e.next = 2;
                      break;
                    case 10:
                      return e.abrupt('return', r);
                    case 11:
                    case 'end':
                      return e.stop();
                  }
              }, e);
            })
          );
          return function (t, n) {
            return e.apply(this, arguments);
          };
        })(),
        kr = (function () {
          function e() {
            (this.previouslyParsed = []),
              (this.previousExternalData = new Map()),
              (this.computationRealm = new yr());
          }
          var t = e.prototype;
          return (
            (t.ingestComputeRequest = function (e) {
              var t = e.program,
                n = e.externalData,
                r = ee(null != n ? n : new Map()),
                a = Xn(t, this.previouslyParsed);
              return (
                this.computationRealm.evictCache({
                  oldBlocks: ur(this.previouslyParsed),
                  newBlocks: ur(a),
                  oldExternalData: this.previousExternalData,
                  newExternalData: r,
                }),
                this.computationRealm.setExternalData(r),
                (this.previousExternalData = r),
                (this.previouslyParsed = a),
                a
              );
            }),
            (t.compute = (function () {
              var e = (0, Mt.Z)(
                f().mark(function e(t) {
                  var n, r, a, s, o, i, u;
                  return f().wrap(
                    function (e) {
                      for (;;)
                        switch ((e.prev = e.next)) {
                          case 0:
                            return (
                              (e.prev = 0),
                              (n = this.ingestComputeRequest(t)),
                              (r = ur(n)),
                              (e.next = 5),
                              wr(r, this.computationRealm)
                            );
                          case 5:
                            for (
                              a = e.sent, s = [], o = (0, m.Z)(n);
                              !(i = o()).done;

                            )
                              'identified-error' === (u = i.value).type &&
                                s.push({
                                  blockId: u.id,
                                  isSyntaxError: !0,
                                  results: [],
                                });
                            return (
                              s.push.apply(s, vr(a)),
                              e.abrupt('return', {
                                type: 'compute-response',
                                updates: s,
                              })
                            );
                          case 12:
                            return (
                              (e.prev = 12),
                              (e.t0 = e.catch(0)),
                              console.error(e.t0),
                              this.reset(),
                              e.abrupt('return', {
                                type: 'compute-panic',
                                message: e.t0.message,
                              })
                            );
                          case 17:
                          case 'end':
                            return e.stop();
                        }
                    },
                    e,
                    this,
                    [[0, 12]]
                  );
                })
              );
              return function (t) {
                return e.apply(this, arguments);
              };
            })()),
            (t.reset = function () {
              this.constructor.call(this);
            }),
            (t.getAutocompleteNames = (function () {
              var e = (0, Mt.Z)(
                f().mark(function e(t) {
                  var n, r, a, s, o, i, u, l;
                  return f().wrap(
                    function (e) {
                      for (;;)
                        switch ((e.prev = e.next)) {
                          case 0:
                            if (
                              ((l = function () {
                                var e, t, n, a, s, l, c;
                                return f().wrap(function (r) {
                                  for (;;)
                                    switch ((r.prev = r.next)) {
                                      case 0:
                                        e = (0, m.Z)(o);
                                      case 1:
                                        if ((t = e()).done) {
                                          r.next = 19;
                                          break;
                                        }
                                        (n = t.value), (a = (0, m.Z)(n.args));
                                      case 4:
                                        if ((s = a()).done) {
                                          r.next = 17;
                                          break;
                                        }
                                        if (
                                          ((l = s.value),
                                          (c = u.get(l)),
                                          'assign' !== l.type || !c)
                                        ) {
                                          r.next = 10;
                                          break;
                                        }
                                        return (
                                          (r.next = 10),
                                          {
                                            kind: 'variable',
                                            type: Te(c),
                                            name: l.args[0].args[0],
                                          }
                                        );
                                      case 10:
                                        if (
                                          'function-definition' !== l.type ||
                                          !c
                                        ) {
                                          r.next = 13;
                                          break;
                                        }
                                        return (
                                          (r.next = 13),
                                          {
                                            kind: 'function',
                                            type: Te(c),
                                            name: l.args[0].args[0],
                                          }
                                        );
                                      case 13:
                                        if (l !== i) {
                                          r.next = 15;
                                          break;
                                        }
                                        return r.abrupt('return');
                                      case 15:
                                        r.next = 4;
                                        break;
                                      case 17:
                                        r.next = 1;
                                        break;
                                      case 19:
                                      case 'end':
                                        return r.stop();
                                    }
                                }, r);
                              }),
                              (r = f().mark(l)),
                              (a = t[0]),
                              (s = t[1]),
                              (o = ur(this.previouslyParsed)),
                              (i =
                                null ==
                                (n = o.find(function (e) {
                                  return e.id === a;
                                }))
                                  ? void 0
                                  : n.args[s]))
                            ) {
                              e.next = 7;
                              break;
                            }
                            return e.abrupt('return', []);
                          case 7:
                            return (
                              (u =
                                this.computationRealm.inferContext.nodeTypes),
                              e.abrupt('return', Array.from(l()))
                            );
                          case 9:
                          case 'end':
                            return e.stop();
                        }
                    },
                    e,
                    this
                  );
                })
              );
              return function (t) {
                return e.apply(this, arguments);
              };
            })()),
            (t.cursorPosToValueLocation = function (e) {
              var t;
              if (null == e) return null;
              var n = e[0],
                r = e[1],
                a =
                  null ==
                  (t = this.previouslyParsed.find(function (e) {
                    return e.id === n;
                  }))
                    ? void 0
                    : t.block;
              if (null == a) return null;
              var s = a.args.findIndex(function (e) {
                var t = e.start,
                  n = e.end;
                return t && t.line >= r && n && n.line <= r;
              });
              return -1 !== s ? [n, s] : null;
            }),
            e
          );
        })(),
        Cr = function (e, t) {
          if ('compute-panic' === e.type) return !1;
          var n = e.updates.find(function (e) {
            return e.blockId === t;
          });
          return (
            null != n &&
            (n.isSyntaxError ||
              n.results.some(function (e) {
                return null != e.valueType.errorCause;
              }))
          );
        },
        $r = function (e, t) {
          return e.pipe(
            (0, Gn.U)(function (e) {
              return t(e);
            }),
            (0, Ln.x)(Yn.J)
          );
        },
        Sr = function (e) {
          var t = (void 0 === e ? {} : e).pipeErrors,
            n =
              void 0 === t
                ? function () {
                    return (0, Hn.g)(2e3);
                  }
                : t;
          return function (e) {
            var t = new kr(),
              r = $r(e, function (e) {
                return e[0];
              }),
              a = $r(e, function (e) {
                return e[1];
              }),
              s = $r(a, function (e) {
                var t;
                return null != (t = null == e ? void 0 : e[0]) ? t : '';
              }),
              o = r.pipe(
                (0, Qn.b)(
                  (function () {
                    var e = (0, Mt.Z)(
                      f().mark(function e(n) {
                        return f().wrap(function (e) {
                          for (;;)
                            switch ((e.prev = e.next)) {
                              case 0:
                                return e.abrupt('return', t.compute(n));
                              case 1:
                              case 'end':
                                return e.stop();
                            }
                        }, e);
                      })
                    );
                    return function (t) {
                      return e.apply(this, arguments);
                    };
                  })()
                ),
                (0, Wn.V)(s),
                (0, Jn.w)(function (e) {
                  var t = e[0],
                    r = e[1];
                  return Cr(t, r) ? (0, qn.of)(t).pipe(n()) : (0, qn.of)(t);
                }),
                (0, Wn.V)(a),
                (0, Gn.U)(function (e) {
                  var n = e[0],
                    r = e[1];
                  return [n, t.cursorPosToValueLocation(r)];
                })
              );
            return o;
          };
        },
        Tr = null,
        Dr = function () {
          return (
            Tr ||
              (Tr = Object.keys(Qe).map(function (e) {
                return { kind: 'function', type: Te($e()), name: e };
              })),
            Tr
          );
        };
    },
    4388: (e, t, n) => {
      'use strict';
      n.r(t),
        n.d(t, {
          Result: () => ke,
          ResultContent: () => we,
          ResultErrorStyles: () => me,
          ResultNumber: () => Ce,
          ResultStyles: () => de,
          formatUTCDate: () => $e,
        });
      var r = n(5172),
        a = n(6291),
        s = n(1491),
        o = n(6400),
        i = n(6581),
        u = n(4737),
        l = n(1328),
        c = n(8165),
        p =
          ((0, c.css)({
            borderRadius: '16px',
            padding: '24px',
            backgroundColor: 'rgba(240, 240, 242, 0.2)',
            border: '1px solid #F0F0F2',
            lineHeight: '2.5',
            margin: '16px 0',
            fontFamily: 'monospace',
            boxShadow: '0px 2px 24px -4px rgba(36, 36, 41, 0.06)',
          }),
          n(2784));
      (0, c.css)({ float: 'left', marginRight: '1em' });
      var f = (0, p.createContext)({ cursor: null, blockResults: {} });
      f.Provider;
      function m(e, t, n) {
        return {
          red: e,
          green: t,
          blue: n,
          rgb: 'rgb(' + e + ', ' + t + ', ' + n + ')',
        };
      }
      function d(e, t) {
        var n = e.red,
          r = e.green,
          a = e.blue;
        return {
          red: n,
          green: r,
          blue: a,
          rgba: 'rgba(' + n + ', ' + r + ', ' + a + ', ' + t + ')',
        };
      }
      m(157, 139, 241), m(235, 249, 186), m(225, 249, 128);
      var g = m(255, 255, 255),
        b = m(249, 249, 250),
        h = m(240, 240, 242),
        y = m(223, 223, 224),
        x = m(137, 137, 142),
        v = m(67, 67, 71),
        w = m(18, 18, 20),
        k = m(51, 41, 66),
        C = m(119, 126, 137),
        $ = m(236, 240, 246),
        S = {
          backgroundColor: g.rgb,
          offColor: b.rgb,
          highlightColor: h.rgb,
          weakTextColor: x.rgb,
          normalTextColor: v.rgb,
          strongTextColor: w.rgb,
          get currentTextColor() {
            return T('normalTextColor');
          },
        };
      function T(e) {
        return 'var(--deci-' + e + ', ' + S[e] + ')';
      }
      function D(e, t) {
        var n;
        return ((n = {})['--deci-' + e] = t), n;
      }
      var E = Object.assign({}, D('currentTextColor', T('strongTextColor')), {
          color: T('currentTextColor'),
          fontFamily:
            '"Neue Haas Grotesk Display Pro", Helvetica, "Open Sans", sans-serif',
          fontStyle: 'normal',
          fontWeight: 600,
          fontSize: '1.5rem',
          lineHeight: '100%',
          letterSpacing: '0.01em',
          fontFeatureSettings: 'unset',
        }),
        M = Object.assign({}, E, {
          fontSize: '2.25rem',
          lineHeight: '113%',
          fontFeatureSettings: "'ss04' on, 'ss08' on, 'ss06' on",
        }),
        O = Object.assign({}, E, {
          fontSize: '1.5rem',
          lineHeight: '130%',
          fontFeatureSettings: "'ss04' on, 'ss02' on",
        }),
        A = Object.assign({}, E, { fontSize: '1.25rem' }),
        Z = Object.assign({}, D('currentTextColor', T('normalTextColor')), {
          color: T('currentTextColor'),
          fontFamily: 'Inter, sans-serif',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontSize: '1rem',
          lineHeight: '100%',
          letterSpacing: 'unset',
          fontFeatureSettings: 'unset',
        }),
        R = Object.assign({}, Z, D('currentTextColor', T('weakTextColor')), {
          fontSize: '0.75rem',
        }),
        N =
          (Object.assign({}, Z, {
            fontWeight: 500,
            fontSize: '0.75rem',
            lineHeight: '140%',
          }),
          Object.assign({}, Z, D('currentTextColor', T('strongTextColor')), {
            fontWeight: 600,
            fontSize: '0.75rem',
            lineHeight: '136%',
            letterSpacing: '-0.008em',
          })),
        _ = Object.assign({}, Z, { fontSize: '0.8125rem' }),
        I = Object.assign({}, Z, {
          fontWeight: 600,
          fontSize: '0.8125rem',
          lineHeight: '136%',
          letterSpacing: '-0.008em',
        }),
        z = Object.assign({}, Z, {
          fontSize: '0.875rem',
          lineHeight: '140%',
          letterSpacing: '-0.002em',
        }),
        U = Object.assign({}, Z, { fontWeight: 500, fontSize: '0.875rem' }),
        j = Object.assign({}, Z, D('currentTextColor', T('strongTextColor')), {
          fontWeight: 500,
          fontSize: '0.9375rem',
        }),
        P = Object.assign({}, Z, {
          lineHeight: '170%',
          letterSpacing: '-0.004em',
          fontFeatureSettings: "'ss04' on, 'ss02' on",
        }),
        F = Object.assign({}, D('currentTextColor', T('normalTextColor')), {
          color: T('currentTextColor'),
          fontFamily: '"JetBrains Mono", monospace',
          fontStyle: 'normal',
          fontWeight: 'normal',
          fontSize: '1rem',
          lineHeight: '100%',
          letterSpacing: 'unset',
          fontFeatureSettings: 'unset',
        });
      Object.assign({}, Z, {
        textRendering: 'optimizeLegibility',
        fontSmoothing: 'antialiased',
      });
      function B(e, t) {
        var n = Math.min(e, t),
          r = Math.max(e, t);
        return {
          portrait: { width: n, height: r },
          landscape: { width: r, height: n },
        };
      }
      var V = B(360, 640),
        q = B(1280, 720),
        G =
          (B(3840, 2160),
          (0, c.css)(I, {
            flexGrow: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '8px 14px',
            borderRadius: '6px',
            transition: 'box-shadow 120ms ease-out',
            ':hover, :focus': { boxShadow: '0px 4px 8px ' + d(w, 0.08).rgba },
          }),
          (0, c.css)({
            backgroundColor: w.rgb,
            color: g.rgb,
            boxShadow: '0 0 0 1px ' + g.rgb,
          }),
          (0, c.css)({ padding: '6px 14px' }),
          (0, p.createContext)({})),
        L = (G.Provider, G.Consumer, (0, p.createContext)({}));
      L.Provider,
        L.Consumer,
        (0, c.css)({
          borderRadius: '16px',
          padding: '12px',
          backgroundColor: 'rgba(140, 240, 142, 0.2)',
          border: '1px solid #F0F0F2',
          lineHeight: '2.5',
          margin: '16px 0',
          boxShadow: '0px 2px 24px -4px rgba(36, 36, 41, 0.06)',
        }),
        (0, c.css)({ color: '#f55', fontWeight: 'bold' });
      n(5735);
      var H,
        Q,
        W,
        J = n(6760),
        Y = n(6636),
        X = n(1338),
        K =
          ((0, J.chakra)(i.xu, {
            baseStyle: {
              minH: '100vh',
              w: '100vw',
              bgImage: 'url(/assets/landing-wallpaper.png)',
              bgPos: 'center center',
              bgSize: 'cover',
              bgRepeat: 'no-repeat',
            },
          }),
          (0, J.chakra)(Y.r, {
            baseStyle: {
              minH: '100vh',
              w: '100%',
              gridTemplateRows: 'auto 1fr auto',
              p: '50px 150px',
            },
          }),
          (0, J.chakra)(X.x, { baseStyle: { opacity: 0.7 } }),
          n(6324)),
        ee = (0, n(6319)._)({
          sm: '576px',
          md: '768px',
          lg: '992px',
          xl: '1200px',
        }),
        te =
          ((0, K.B)({ breakpoints: ee }),
          (0, c.css)(
            P,
            Object.assign({}, D('currentTextColor', T('weakTextColor')), {
              borderLeft: '5px solid ' + k.rgb,
              padding: '8px 24px',
              margin: '16px 0',
            })
          ),
          (0, c.css)(P, { padding: '8px 0' }),
          (0, c.css)(A, { padding: '16px 0' }),
          (0, c.css)(O, { padding: '16px 0' }),
          (0, c.css)(M, {
            borderBottom: '1px solid',
            borderColor: T('highlightColor'),
            paddingBottom: '24px',
            marginBottom: '16px',
          }),
          (0, c.css)({
            listStyleType: 'disc',
            paddingLeft: '1.25rem',
            lineHeight: '1.75',
          }),
          (0, c.css)({
            display: 'flex',
            alignItems: 'center',
            border: '1px solid #ECF0F6',
            width: '100%',
            fontFamily: 'monospace',
            borderTop: 'none',
            backgroundColor: '#fff',
            height: '35px',
            paddingLeft: '12px',
            fontSize: '14px',
            color: '#777E89',
            cursor: 'pointer',
            gap: '6px',
            '> svg': { fill: '#777E89', stroke: '#777E89' },
          }),
          (0, c.css)({ width: '16px', height: '16px', marginRight: '6px' }),
          (0, c.css)({
            width: '100%',
            borderCollapse: 'collapse',
            borderRadius: '6px',
            fontFamily: 'monospace',
            tableLayout: 'fixed',
          }),
          (0, c.css)({
            fontWeight: 'bold',
            padding: '16px 12px',
            border: '1px solid #fff',
            backgroundColor: '#fff',
            fontSize: '18px',
            color: '#161e2c',
          }),
          (0, c.css)({ width: '18px', height: '18px' }),
          (0, c.css)({ display: 'flex', alignItems: 'center', gap: '12px' }),
          (0, c.css)({
            border: '1px solid #ECF0F6',
            borderCollapse: 'collapse',
            fontSize: '14px',
          }),
          (0, c.css)({
            border: '1px solid #ECF0F6',
            borderCollapse: 'collapse',
            fontSize: '14px',
            textAlign: 'center',
          }),
          (0, c.css)({
            border: '1px solid #ECF0F6',
            borderCollapse: 'collapse',
            fontSize: '14px',
            padding: '12px 12px',
          }),
          (0, c.css)(N, {
            aspectRatio: '1 / 1',
            minWidth: '24px',
            minHeight: '24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            '@supports not (aspect-ratio: 1 / 1)': {
              position: 'relative',
              paddingBottom: '100%',
              '> *': { position: 'absolute', top: 0, left: 0 },
            },
          }),
          (0, c.css)(N, {
            dominantBaseline: 'central',
            textAnchor: 'middle',
            textTransform: 'uppercase',
          }),
          (0, c.css)({
            border: 'none',
            boxShadow: '0 0 0 0.5px ' + T('highlightColor'),
          }),
          (0, c.css)({
            borderRadius: '6px',
            backgroundColor: T('highlightColor'),
          }),
          (0, c.css)({
            display: 'flex',
            flexDirection: 'column',
            maxWidth: '32px',
            maxHeight: '32px',
            padding: '20%',
          }),
          (0, c.css)({
            display: 'grid',
            gridTemplateRows: 'minmax(32px, min-content)',
          }),
          (0, c.css)({
            backgroundColor: T('highlightColor'),
            boxShadow: '0px 0px 0px 8px ' + T('highlightColor'),
          })),
        ne =
          ((0, c.css)(
            R,
            Object.assign({}, D('currentTextColor', T('strongTextColor')), {
              display: 'flex',
              alignItems: 'center',
              clipPath: 'inset(0 -8px 0 -8px round 8px)',
              ':hover, :focus': te,
            })
          ),
          (0, c.css)({
            height: 0,
            minHeight: '50%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            aspectRatio: '1.5 / 1',
            alignItems: 'start',
            '@supports not (aspect-ratio: 1.5 / 1)': {
              minWidth: '24px',
              paddingRight: '8px',
            },
          }),
          (0, c.css)({
            display: 'flex',
            minHeight: '8px',
            backgroundColor: T('highlightColor'),
            borderRadius: '4px',
          }),
          (0, c.css)({ borderRadius: '2px' }),
          (0, c.css)(N, {
            display: 'grid',
            alignItems: 'center',
            gridTemplateColumns: '28px 6px',
            columnGap: '6px',
          }),
          (0, c.css)(
            Object.assign(
              {
                width: '38px',
                height: '40px',
                display: 'grid',
                justifyContent: 'center',
                alignContent: 'center',
                border: '1px solid ' + T('highlightColor'),
                borderRadius: '8px',
                backgroundColor: T('backgroundColor'),
              },
              D('currentTextColor', T('strongTextColor'))
            )
          ),
          (0, c.css)({
            width: '32px',
            height: '32px',
            display: 'grid',
            padding: '8px',
            borderRadius: '8px',
            '*:hover > &, *:focus &': { backgroundColor: T('highlightColor') },
          }),
          n(8570),
          (0, c.css)({ display: 'grid', rowGap: '8px' }),
          (0, c.css)({
            display: 'flex',
            columnGap: '8px',
            flexWrap: 'wrap',
            rowGap: '4px',
          }),
          {
            backgroundColor: T('backgroundColor'),
            border: '1px solid ' + T('highlightColor'),
            borderRadius: '8px',
          }),
        re = function (e, t, n) {
          return 'vmax' === t || ('vmin' !== t && n)
            ? e.landscape.width
            : e.landscape.height;
        },
        ae = function (e, t, n, r, a, s) {
          void 0 === s && (s = 'vmin');
          var o = r - t,
            i = re(n, s, !0) - re(e, s, !1),
            u = (100 * o) / i;
          return (
            'calc(' + (t - (o * re(e, s, !1)) / i) + a + ' + ' + u + s + ')'
          );
        },
        se = ae(V, 20, q, 48, 'px', 'vw'),
        oe = {
          width: '100%',
          display: 'grid',
          gridTemplate:
            '\n    "icon title       updated emptycol actions" 1fr\n    "icon description updated emptycol actions" 1fr\n    /32px 506fr       282fr   240fr    28px\n  ',
          alignItems: 'center',
          rowGap: '8px',
          columnGap: '14px',
        },
        ie =
          ((0, c.css)(Object.assign({}, ne, { padding: '4px 12px' })),
          (0, c.css)(z, {
            height: '40px',
            padding: '10px 0',
            display: 'grid',
            rowGap: '10px',
          }),
          oe),
        ue =
          ((0, c.css)(ie, { alignItems: 'end', padding: '3px 0' }),
          (0, c.css)({ margin: '-3px 0', height: '38px', display: 'grid' }),
          (0, c.css)({
            height: '12px',
            maxWidth: 12400 / 506 + '%',
            display: 'grid',
          }),
          (0, c.css)({
            height: '12px',
            maxWidth: 44e3 / 506 + '%',
            display: 'grid',
          }),
          (0, c.css)({ height: '12px', maxWidth: '64px', display: 'grid' }),
          Object.assign({}, ne, {
            border: '1px solid ' + $.rgb,
            boxShadow:
              '0px 1px 2px ' +
              d(C, 0.02).rgba +
              ', 0px 2px 12px ' +
              d(C, 0.08).rgba,
            padding: 6,
            display: 'grid',
            backgroundColor: g.rgb,
          })),
        le =
          ((0, c.css)(
            Object.assign({}, ue, {
              borderTopLeftRadius: 0,
              borderTopRightRadius: 0,
              borderTop: '0 none',
              minWidth: 195,
            })
          ),
          (0, c.css)(
            Object.assign({}, ue, {
              width: 180,
              position: 'absolute',
              left: '100%',
              top: -6,
            })
          ),
          (0, c.css)(z, {
            display: 'grid',
            position: 'relative',
            height: '32px',
            rowGap: '10px',
          }),
          (0, c.css)({ marginRight: 6, width: 16, height: 16 }),
          (0, c.css)(
            Object.assign(
              { width: 8, height: 8, marginLeft: 'auto', marginRight: 2 },
              D('currentTextColor', T('weakTextColor'))
            )
          ),
          (0, c.css)(
            z,
            Object.assign(
              {},
              {
                display: 'flex',
                alignItems: 'center',
                borderRadius: 6,
                padding: '0 6px',
              },
              { color: v.rgb },
              D('currentTextColor', v.rgb),
              { height: 30, ':hover, :focus': { backgroundColor: h.rgb } }
            )
          ),
          (0, c.css)({
            padding: '8px 0',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            rowGap: '4px',
          }),
          (0, c.css)({
            position: 'relative',
            fontWeight: 'normal',
            padding: '12px',
            textAlign: 'left',
            backgroundColor: '#F5F7FA',
            fontSize: '14px',
            paddingRight: 40,
            color: '#4D5664',
          }),
          (0, c.css)({ position: 'absolute', left: 0, right: 0, top: '100%' }),
          (0, c.css)({
            display: 'inline-flex',
            position: 'absolute',
            right: 0,
            top: 0,
            height: '100%',
            width: 40,
            boxSizing: 'content-box',
            userSelect: 'none',
            justifyContent: 'center',
            alignItems: 'center',
          }),
          (0, c.css)({ width: 8.5, display: 'block' }),
          (0, c.css)({ fontWeight: 'bold' }),
          (0, c.css)(F, {
            borderRadius: '100vh',
            backgroundColor: T('highlightColor'),
            padding: '6px 12px',
            margin: '0 6px',
          }),
          (0, c.css)({ fontStyle: 'italic' }),
          (0, c.css)({ textDecoration: 'line-through' }),
          (0, c.css)({ textDecoration: 'underline' }),
          (0, c.css)({
            display: 'grid',
            rowGap: '4px',
            padding: '16px',
            paddingBottom: '8px',
            backgroundColor: T('backgroundColor'),
            border: '1px solid ' + T('highlightColor'),
            borderRadius: '8px',
            boxShadow: '3px 3px 24px ' + T('highlightColor'),
          }),
          (0, c.css)({ overflow: 'hidden' }),
          (0, c.css)({
            display: 'grid',
            gridTemplateRows:
              '\n    [banner] 68px\n    24px\n    [heading] auto\n    16px\n    [text] auto\n    20px\n    [button] auto\n  ',
            justifyItems: 'center',
            alignContent: 'center',
          }),
          oe),
        ce =
          ((0, c.css)(le, {
            padding: '18px 0',
            whiteSpace: 'nowrap',
            clipPath: 'inset(0 -12px 0 -12px round 12px)',
            transition:
              'background-color 120ms ease-out, box-shadow 120ms ease-out',
            ':hover, :focus': {
              backgroundColor: T('offColor'),
              boxShadow: '0px 0px 0px 12px ' + T('offColor'),
            },
          }),
          (0, c.css)(
            Object.assign(
              {
                gridArea: 'icon',
                height: '38px',
                display: 'grid',
                gridTemplateColumns: '8px',
                justifyContent: 'center',
                alignContent: 'center',
                border: '2px solid ' + T('highlightColor'),
                borderRadius: '4px',
                backgroundColor: T('backgroundColor'),
              },
              D('currentTextColor', T('strongTextColor'))
            )
          ),
          (0, c.css)(
            Object.assign(
              {
                gridArea: 'title',
                gridColumnEnd: 'emptycol',
                alignSelf: 'end',
                overflowX: 'clip',
                '@supports not (overflow-x: clip)': { overflowX: 'hidden' },
                textOverflow: 'ellipsis',
              },
              U,
              D('currentTextColor', T('strongTextColor'))
            )
          ),
          (0, c.css)({ gridRowEnd: 'description', alignSelf: 'center' }),
          (0, c.css)(
            Object.assign({}, D('currentTextColor', T('weakTextColor')))
          ),
          (0, c.css)(_, {
            gridArea: 'description',
            gridColumnEnd: 'emptycol',
            alignSelf: 'start',
            overflowX: 'clip',
            '@supports not (overflow-x: clip)': { overflowX: 'hidden' },
            textOverflow: 'ellipsis',
          }),
          (0, c.css)(
            Object.assign(
              {
                gridArea: 'actions',
                display: 'grid',
                gridTemplateRows: '28px',
                transition: 'opacity 120ms ease-out',
              },
              D('currentTextColor', T('strongTextColor'))
            )
          ),
          n(7162),
          (0, c.css)(
            Object.assign({}, ne, {
              padding: '16px',
              display: 'grid',
              rowGap: '8px',
            })
          ),
          (0, c.css)({
            paddingTop: '4px',
            paddingBottom: '2px',
            display: 'grid',
            gridTemplateColumns: 'auto 16px',
            alignItems: 'center',
          }),
          (0, c.css)({
            display: 'grid',
            gridTemplateRows: 'auto 1fr auto',
            rowGap: '24px',
          }),
          (0, c.css)(z, D('currentTextColor', T('strongTextColor')), {
            padding: '8px 0',
          }),
          (0, c.css)(j, { height: '40px', padding: '12px 0' }),
          (0, c.css)({
            boxSizing: 'content-box',
            width: '9px',
            paddingLeft: '7.5px',
            paddingRight: '3.5px',
            verticalAlign: 'middle',
            display: 'inline-grid',
          }),
          (0, c.css)({
            padding: '20px 24px 56px',
            display: 'grid',
            gridTemplateRows: '[switcher] auto [navigation] 1fr',
            rowGap: '20px',
          }),
          (0, c.css)({
            padding:
              '\n    ' +
              ae(V, 20, q, 36, 'px', 'vmax') +
              '\n    ' +
              se +
              '\n    ' +
              ae(V, 12, q, 20, 'px', 'vmax') +
              '\n  ',
            display: 'flex',
            justifyContent: 'space-between',
            columnGap: '32px',
            flexWrap: 'wrap-reverse',
            rowGap: '32px',
          }),
          (0, c.css)({ flexGrow: 9999, display: 'grid', alignItems: 'end' }),
          (0, c.css)({
            flexGrow: 1,
            display: 'grid',
            gridAutoFlow: 'column',
            justifyContent: 'space-between',
            alignItems: 'center',
            columnGap: '16px',
          }),
          n(3099),
          n(5148),
          Object.assign(
            {},
            D('backgroundColor', w.rgb),
            D('offColor', v.rgb),
            D('highlightColor', v.rgb),
            D('weakTextColor', y.rgb),
            D('normalTextColor', h.rgb),
            D('strongTextColor', g.rgb),
            D('currentTextColor', T('normalTextColor'))
          ),
          (0, c.css)({ padding: '26px ' + se, display: 'grid' }),
          (0, c.css)({
            height: '100%',
            overflow: 'hidden',
            padding: '26px ' + se,
            display: 'grid',
            gridTemplateRows: 'auto 1fr',
            rowGap: '28px',
          }),
          oe),
        pe =
          ((0, c.css)(ce),
          (0, c.css)({
            display: 'grid',
            alignContent: 'start',
            rowGap: '32px',
            overflow: 'hidden',
          }),
          '@media (min-width: ' + q.portrait.width + 'px)'),
        fe =
          ((0, c.css)(
            (((H = {
              height: '100%',
              position: 'relative',
              display: 'grid',
              gridTemplate:
                '\n    "sidebar      " auto\n    "topbar       " auto\n    "notebook-list" auto\n    /1fr\n  ',
            })[pe] = {
              gridTemplate:
                '\n      "sidebar topbar       " auto\n      "sidebar notebook-list" 1fr\n      /272px   1fr\n    ',
            }),
            (H['> *'] = { display: 'grid' }),
            H)
          ),
          (0, c.css)(
            (((Q = {})[pe] = {
              borderRight: '1px solid ' + T('highlightColor'),
            }),
            Q)
          ),
          (0, c.css)(
            (((W = { position: 'absolute', right: '26px' })[pe] = {
              bottom: '82px',
            }),
            W)
          ),
          { py: 2, px: 6, d: 'inline-block', borderBottomRadius: 6, mb: 3 }),
        me = (0, a.m$)(i.xu, {
          baseStyle: Object.assign(
            { bg: 'red.100', color: 'red.500', fontWeight: 'bold' },
            fe
          ),
        }),
        de = (0, a.m$)(i.xu, {
          baseStyle: Object.assign(
            { bg: 'rgb(252,252,263)', color: 'black' },
            fe,
            { w: '100%' }
          ),
        }),
        ge = (0, a.m$)(i.xu, { baseStyle: { userSelect: 'none' } }),
        be = (0, a.m$)(u.iA, { baseStyle: {} }),
        he = (0, a.m$)(u.Th, {
          baseStyle: {
            textTransform: 'none',
            fontSize: 'md',
            borderTop: 0,
            borderRight: '1px',
            borderColor: 'gray.100',
            color: 'black',
            wordWrap: 'no-wrap',
            bg: 'transparent',
            _last: { borderRight: 0 },
          },
        }),
        ye = (0, a.m$)(i.xu, {
          baseStyle: { d: 'inline', color: 'gray.500', marginRight: '0.5em' },
        }),
        xe = (0, a.m$)(u.Tr, {
          baseStyle: {
            borderBottom: '1px',
            borderBottomColor: 'gray.100',
            _last: { borderBottom: 0 },
          },
        }),
        ve = (0, a.m$)(u.Td, {
          baseStyle: {
            bg: 'white',
            borderRight: '1px',
            borderColor: 'gray.100',
            px: 3,
            py: 2.5,
            borderBottom: 0,
            _last: { borderRight: 0 },
          },
        }),
        we = function (e) {
          var t = e.type,
            n = e.value;
          return null == t
            ? null
            : 'number' === t.type
            ? React.createElement(
                React.Fragment,
                null,
                React.createElement(Ce, { value: n }),
                t.unit ? ' ' + t.toString() : ''
              )
            : 'boolean' === t.type || 'string' === t.type
            ? React.createElement(React.Fragment, null, String(n))
            : t.date
            ? React.createElement(Se, e)
            : null != t.columnTypes
            ? React.createElement(Te, e)
            : null != t.columnSize && Array.isArray(n)
            ? React.createElement(De, e)
            : t.functionness
            ? React.createElement(React.Fragment, null, '\u0192')
            : null;
        },
        ke = function (e) {
          var t = e.blockId,
            n = (0, p.useContext)(f),
            r = n.cursor,
            a = n.blockResults[t];
          if (null == a) return null;
          if (a.isSyntaxError)
            return React.createElement(me, { contentEditable: !1 }, 'Error');
          if (0 === a.results.length) return null;
          var s = (function (e, t) {
              var n,
                r = null;
              return (
                null != e &&
                  (r = t.find(function (t) {
                    var n = t.blockId,
                      r = t.statementIndex;
                    return n === e[0] && r === e[1];
                  })),
                null != (n = r) ? n : t[t.length - 1]
              );
            })(r, a.results),
            o = s.valueType,
            i = s.value;
          return null != o.errorCause
            ? React.createElement(
                me,
                { contentEditable: !1 },
                o.errorCause.message
              )
            : null != i
            ? React.createElement(
                de,
                { contentEditable: !1 },
                React.createElement(we, { type: o, value: i })
              )
            : null;
        },
        Ce = function (e) {
          var t = e.value,
            n = String(t),
            r = n.match(/^(-?)(\d+)(\.\d+)?$/);
          if (null != r) {
            var a = r[1],
              s = r[2],
              o = r[3],
              i =
                s.length > 3
                  ? (function (e) {
                      var t = e.length % 3 || 3,
                        n = [];
                      t > 0 && n.push(e.slice(0, t));
                      for (var r = t; r < e.length; r += 3) {
                        var a = e.slice(r, r + 3);
                        n.push(
                          React.createElement(ge, { as: 'span', key: r }, ',')
                        ),
                          n.push(a);
                      }
                      return n;
                    })(s)
                  : s;
            return React.createElement(
              React.Fragment,
              null,
              a,
              i,
              o &&
                (function (e) {
                  if (e.length > 8) {
                    var t,
                      n =
                        null !=
                        (t = Number('0' + e)
                          .toFixed(8)
                          .match(/0\.(\d+?)(0+)$/))
                          ? t
                          : [],
                      r = n[1],
                      a = n[2];
                    if (r && a) return '.' + r;
                  }
                  return e;
                })(o)
            );
          }
          return React.createElement(React.Fragment, null, n);
        },
        $e = function (e, t) {
          var n = (0, s.Z)(e, 'UTC');
          return (0, o.Z)(n, t, { timeZone: 'UTC' });
        };
      function Se(e) {
        var t,
          n = e.type,
          r = e.value,
          a = new Date(Array.isArray(r) ? r[0] : r);
        switch (n.date) {
          case 'year':
            t = 'uuuu';
            break;
          case 'month':
            t = 'MMM uuuu';
            break;
          case 'day':
            t = 'MMM do uuuu';
            break;
          case 'time':
            0 === a.getUTCSeconds() &&
              0 === a.getUTCMilliseconds() &&
              (t = 'MMM do uuuu kk:mm');
        }
        var s = t ? $e(a, t) : a.toISOString();
        return React.createElement('span', null, s);
      }
      function Te(e) {
        var t = e.type,
          n = e.value,
          a = e.depth,
          s = void 0 === a ? 0 : a,
          o = (function (e, t) {
            for (
              var n = e.columnNames, a = e.columnTypes, s = [], o = 0;
              null != (i = o < (null == (u = t[0]) ? void 0 : u.length)) && i;
              o += 1
            ) {
              for (var i, u, l, c = [], p = (0, r.Z)(t); !(l = p()).done; ) {
                var f = l.value;
                c.push(f[o]);
              }
              s.push(c);
            }
            return { columnTypes: a, columnNames: n, rows: s };
          })(t, n),
          l = { borderTopRadius: 6, border: '1px', borderColor: 'gray.100' };
        return React.createElement(
          i.xu,
          l,
          React.createElement(
            be,
            null,
            React.createElement(
              u.hr,
              null,
              React.createElement(
                xe,
                null,
                o.columnNames.map(function (e, t) {
                  var n = o.columnTypes[t];
                  return React.createElement(
                    he,
                    { key: t },
                    React.createElement(Ee, { type: n }),
                    '\xa0',
                    e
                  );
                })
              )
            ),
            React.createElement(
              u.p3,
              null,
              o.rows.map(function (e, t) {
                return React.createElement(
                  xe,
                  { key: t },
                  e.map(function (e, t) {
                    var n = o.columnTypes[t];
                    return React.createElement(
                      ve,
                      { key: t, isNumeric: 'number' === n.type },
                      React.createElement(we, {
                        key: t,
                        type: n,
                        value: e,
                        depth: s + 1,
                      })
                    );
                  })
                );
              })
            )
          )
        );
      }
      function De(e) {
        var t = e.type,
          n = e.value,
          r = e.depth,
          a = void 0 === r ? 0 : r,
          s = { borderTopRadius: 6, border: '1px', borderColor: 'gray.100' };
        return React.createElement(
          i.xu,
          s,
          React.createElement(
            be,
            { role: 'table' },
            React.createElement(
              u.p3,
              null,
              n.map(function (e, n) {
                return React.createElement(
                  xe,
                  { key: n },
                  React.createElement(
                    ve,
                    { isNumeric: 'number' === t.cellType.type },
                    React.createElement(we, {
                      type: t.cellType,
                      value: e,
                      depth: a + 1,
                    })
                  )
                );
              })
            )
          )
        );
      }
      function Ee(e) {
        var t,
          n = e.type;
        return (
          (t = n.date
            ? l.vlc
            : 'number' === n.type
            ? l.wBW
            : 'boolean' === n.type
            ? l.bax
            : l.RUS),
          React.createElement(
            ye,
            null,
            React.createElement(t, {
              style: { display: 'inline', verticalAlign: 'text-top' },
            })
          )
        );
      }
    },
    7267: () => {},
    9255: () => {},
  },
]);
