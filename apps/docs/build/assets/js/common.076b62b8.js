/*! For license information please see common.076b62b8.js.LICENSE.txt */
'use strict';
(self.webpackChunk = self.webpackChunk || []).push([
  [592],
  {
    876: (e, t, n) => {
      n.d(t, { Zo: () => s, kt: () => m });
      var r = n(2784);
      function a(e, t, n) {
        return (
          t in e
            ? Object.defineProperty(e, t, {
                value: n,
                enumerable: !0,
                configurable: !0,
                writable: !0,
              })
            : (e[t] = n),
          e
        );
      }
      function o(e, t) {
        var n = Object.keys(e);
        if (Object.getOwnPropertySymbols) {
          var r = Object.getOwnPropertySymbols(e);
          t &&
            (r = r.filter(function (t) {
              return Object.getOwnPropertyDescriptor(e, t).enumerable;
            })),
            n.push.apply(n, r);
        }
        return n;
      }
      function i(e) {
        for (var t = 1; t < arguments.length; t++) {
          var n = null != arguments[t] ? arguments[t] : {};
          t % 2
            ? o(Object(n), !0).forEach(function (t) {
                a(e, t, n[t]);
              })
            : Object.getOwnPropertyDescriptors
            ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n))
            : o(Object(n)).forEach(function (t) {
                Object.defineProperty(
                  e,
                  t,
                  Object.getOwnPropertyDescriptor(n, t)
                );
              });
        }
        return e;
      }
      function c(e, t) {
        if (null == e) return {};
        var n,
          r,
          a = (function (e, t) {
            if (null == e) return {};
            var n,
              r,
              a = {},
              o = Object.keys(e);
            for (r = 0; r < o.length; r++)
              (n = o[r]), t.indexOf(n) >= 0 || (a[n] = e[n]);
            return a;
          })(e, t);
        if (Object.getOwnPropertySymbols) {
          var o = Object.getOwnPropertySymbols(e);
          for (r = 0; r < o.length; r++)
            (n = o[r]),
              t.indexOf(n) >= 0 ||
                (Object.prototype.propertyIsEnumerable.call(e, n) &&
                  (a[n] = e[n]));
        }
        return a;
      }
      var l = r.createContext({}),
        u = function (e) {
          var t = r.useContext(l),
            n = t;
          return e && (n = 'function' == typeof e ? e(t) : i(i({}, t), e)), n;
        },
        s = function (e) {
          var t = u(e.components);
          return r.createElement(l.Provider, { value: t }, e.children);
        },
        d = {
          inlineCode: 'code',
          wrapper: function (e) {
            var t = e.children;
            return r.createElement(r.Fragment, {}, t);
          },
        },
        f = r.forwardRef(function (e, t) {
          var n = e.components,
            a = e.mdxType,
            o = e.originalType,
            l = e.parentName,
            s = c(e, ['components', 'mdxType', 'originalType', 'parentName']),
            f = u(n),
            m = a,
            v = f[''.concat(l, '.').concat(m)] || f[m] || d[m] || o;
          return n
            ? r.createElement(v, i(i({ ref: t }, s), {}, { components: n }))
            : r.createElement(v, i({ ref: t }, s));
        });
      function m(e, t) {
        var n = arguments,
          a = t && t.mdxType;
        if ('string' == typeof e || a) {
          var o = n.length,
            i = new Array(o);
          i[0] = f;
          var c = {};
          for (var l in t) hasOwnProperty.call(t, l) && (c[l] = t[l]);
          (c.originalType = e),
            (c.mdxType = 'string' == typeof e ? e : a),
            (i[1] = c);
          for (var u = 2; u < o; u++) i[u] = n[u];
          return r.createElement.apply(null, i);
        }
        return r.createElement.apply(null, n);
      }
      f.displayName = 'MDXCreateElement';
    },
    1510: (e, t, n) => {
      n.d(t, { Z: () => m });
      var r = n(1461),
        a = n(2784),
        o = n(7933),
        i = n(7614),
        c = n(1344),
        l = n(1263),
        u = (0, a.createContext)({ collectLink: function () {} }),
        s = n(77),
        d = n(958),
        f = [
          'isNavLink',
          'to',
          'href',
          'activeClassName',
          'isActive',
          'data-noBrokenLinkCheck',
          'autoAddBaseUrl',
        ];
      const m = function (e) {
        var t,
          n,
          m = e.isNavLink,
          v = e.to,
          g = e.href,
          h = e.activeClassName,
          p = e.isActive,
          b = e['data-noBrokenLinkCheck'],
          y = e.autoAddBaseUrl,
          E = void 0 === y || y,
          w = (0, r.Z)(e, f),
          _ = (0, i.Z)().siteConfig,
          k = _.trailingSlash,
          Z = _.baseUrl,
          C = (0, s.C)().withBaseUrl,
          N = (0, a.useContext)(u),
          S = v || g,
          L = (0, c.Z)(S),
          P = null == S ? void 0 : S.replace('pathname://', ''),
          O =
            void 0 !== P
              ? ((n = P),
                E &&
                (function (e) {
                  return e.startsWith('/');
                })(n)
                  ? C(n)
                  : n)
              : void 0;
        O &&
          L &&
          (O = (0, d.applyTrailingSlash)(O, { trailingSlash: k, baseUrl: Z }));
        var T,
          D = (0, a.useRef)(!1),
          x = m ? o.OL : o.rU,
          I = l.Z.canUseIntersectionObserver;
        (0, a.useEffect)(
          function () {
            return (
              !I && L && null != O && window.docusaurus.prefetch(O),
              function () {
                I && T && T.disconnect();
              }
            );
          },
          [O, I, L]
        );
        var A =
            null !== (t = null == O ? void 0 : O.startsWith('#')) &&
            void 0 !== t &&
            t,
          j = !O || !L || A;
        return (
          O && L && !A && !b && N.collectLink(O),
          j
            ? a.createElement(
                'a',
                Object.assign(
                  { href: O },
                  S && !L && { target: '_blank', rel: 'noopener noreferrer' },
                  w
                )
              )
            : a.createElement(
                x,
                Object.assign(
                  {},
                  w,
                  {
                    onMouseEnter: function () {
                      D.current ||
                        null == O ||
                        (window.docusaurus.preload(O), (D.current = !0));
                    },
                    innerRef: function (e) {
                      var t, n;
                      I &&
                        e &&
                        L &&
                        ((t = e),
                        (n = function () {
                          null != O && window.docusaurus.prefetch(O);
                        }),
                        (T = new window.IntersectionObserver(function (e) {
                          e.forEach(function (e) {
                            t === e.target &&
                              (e.isIntersecting || e.intersectionRatio > 0) &&
                              (T.unobserve(t), T.disconnect(), n());
                          });
                        })).observe(t));
                    },
                    to: O || '',
                  },
                  m && { isActive: p, activeClassName: h }
                )
              )
        );
      };
    },
    5594: (e, t, n) => {
      n.d(t, { Z: () => r });
      const r = function () {
        return null;
      };
    },
    7921: (e, t, n) => {
      n.d(t, { Z: () => s, I: () => u });
      var r = n(2784),
        a = /{\w+}/g,
        o = '{}';
      function i(e, t) {
        var n = [],
          i = e.replace(a, function (e) {
            var a = e.substr(1, e.length - 2),
              i = null == t ? void 0 : t[a];
            if (void 0 !== i) {
              var c = r.isValidElement(i) ? i : String(i);
              return n.push(c), o;
            }
            return e;
          });
        return 0 === n.length
          ? e
          : n.every(function (e) {
              return 'string' == typeof e;
            })
          ? i.split(o).reduce(function (e, t, r) {
              var a;
              return e
                .concat(t)
                .concat(null !== (a = n[r]) && void 0 !== a ? a : '');
            }, '')
          : i.split(o).reduce(function (e, t, a) {
              return [].concat(e, [
                r.createElement(r.Fragment, { key: a }, t, n[a]),
              ]);
            }, []);
      }
      var c = n(7529);
      function l(e) {
        var t,
          n,
          r = e.id,
          a = e.message;
        if (void 0 === r && void 0 === a)
          throw new Error(
            'Docusaurus translation declarations must have at least a translation id or a default translation message'
          );
        return null !==
          (n = null !== (t = c[null != r ? r : a]) && void 0 !== t ? t : a) &&
          void 0 !== n
          ? n
          : r;
      }
      function u(e, t) {
        return i(l({ message: e.message, id: e.id }), t);
      }
      function s(e) {
        var t = e.children,
          n = e.id,
          r = e.values;
        if (t && 'string' != typeof t)
          throw (
            (console.warn('Illegal <Translate> children', t),
            new Error(
              'The Docusaurus <Translate> component only accept simple string values'
            ))
          );
        return i(l({ message: t, id: n }), r);
      }
    },
    1344: (e, t, n) => {
      function r(e) {
        return !0 === /^(\w*:|\/\/)/.test(e);
      }
      function a(e) {
        return void 0 !== e && !r(e);
      }
      n.d(t, { b: () => r, Z: () => a });
    },
    362: (e, t, n) => {
      n.r(t),
        n.d(t, {
          BrowserRouter: () => r.VK,
          HashRouter: () => r.UT,
          Link: () => r.rU,
          MemoryRouter: () => r.VA,
          NavLink: () => r.OL,
          Prompt: () => r.NL,
          Redirect: () => r.l_,
          Route: () => r.AW,
          Router: () => r.F0,
          StaticRouter: () => r.gx,
          Switch: () => r.rs,
          generatePath: () => r.Gn,
          matchPath: () => r.LX,
          useHistory: () => r.k6,
          useLocation: () => r.TH,
          useParams: () => r.UO,
          useRouteMatch: () => r.$B,
          withRouter: () => r.EN,
        });
      var r = n(7933);
    },
    77: (e, t, n) => {
      n.d(t, { C: () => o, Z: () => i });
      var r = n(7614),
        a = n(1344);
      function o() {
        var e = (0, r.Z)().siteConfig,
          t = (e = void 0 === e ? {} : e).baseUrl,
          n = void 0 === t ? '/' : t,
          o = e.url;
        return {
          withBaseUrl: function (e, t) {
            return (function (e, t, n, r) {
              var o = void 0 === r ? {} : r,
                i = o.forcePrependBaseUrl,
                c = void 0 !== i && i,
                l = o.absolute,
                u = void 0 !== l && l;
              if (!n) return n;
              if (n.startsWith('#')) return n;
              if ((0, a.b)(n)) return n;
              if (c) return t + n;
              var s = n.startsWith(t) ? n : t + n.replace(/^\//, '');
              return u ? e + s : s;
            })(o, n, e, t);
          },
        };
      }
      function i(e, t) {
        return void 0 === t && (t = {}), (0, o().withBaseUrl)(e, t);
      }
    },
    2408: (e, t, n) => {
      n.r(t),
        n.d(t, {
          default: () => a,
          useAllPluginInstancesData: () => o,
          usePluginData: () => i,
        });
      var r = n(7614);
      function a() {
        var e = (0, r.Z)().globalData;
        if (!e) throw new Error('Docusaurus global data not found.');
        return e;
      }
      function o(e) {
        var t = a()[e];
        if (!t)
          throw new Error(
            'Docusaurus plugin global data not found for "' + e + '" plugin.'
          );
        return t;
      }
      function i(e, t) {
        void 0 === t && (t = 'default');
        var n = o(e)[t];
        if (!n)
          throw new Error(
            'Docusaurus plugin global data not found for "' +
              e +
              '" plugin with id "' +
              t +
              '".'
          );
        return n;
      }
    },
    9741: (e, t, n) => {
      n.d(t, { Z: () => o });
      var r = n(2784),
        a = n(9105);
      function o() {
        return (0, r.useContext)(a._);
      }
    },
    3422: (e, t, n) => {
      Object.defineProperty(t, '__esModule', { value: !0 }),
        (t.getDocVersionSuggestions =
          t.getActiveDocContext =
          t.getActiveVersion =
          t.getLatestVersion =
          t.getActivePlugin =
            void 0);
      var r = n(362);
      t.getActivePlugin = function (e, t, n) {
        void 0 === n && (n = {});
        var a = Object.entries(e).find(function (e) {
            e[0];
            var n = e[1];
            return !!(0,
            r.matchPath)(t, { path: n.path, exact: !1, strict: !1 });
          }),
          o = a ? { pluginId: a[0], pluginData: a[1] } : void 0;
        if (!o && n.failfast)
          throw new Error(
            'Can\'t find active docs plugin for "' +
              t +
              '" pathname, while it was expected to be found. Maybe you tried to use a docs feature that can only be used on a docs-related page? Existing docs plugin paths are: ' +
              Object.values(e)
                .map(function (e) {
                  return e.path;
                })
                .join(', ')
          );
        return o;
      };
      t.getLatestVersion = function (e) {
        return e.versions.find(function (e) {
          return e.isLast;
        });
      };
      t.getActiveVersion = function (e, n) {
        var a = (0, t.getLatestVersion)(e);
        return []
          .concat(
            e.versions.filter(function (e) {
              return e !== a;
            }),
            [a]
          )
          .find(function (e) {
            return !!(0,
            r.matchPath)(n, { path: e.path, exact: !1, strict: !1 });
          });
      };
      t.getActiveDocContext = function (e, n) {
        var a,
          o,
          i = (0, t.getActiveVersion)(e, n),
          c =
            null == i
              ? void 0
              : i.docs.find(function (e) {
                  return !!(0,
                  r.matchPath)(n, { path: e.path, exact: !0, strict: !1 });
                });
        return {
          activeVersion: i,
          activeDoc: c,
          alternateDocVersions: c
            ? ((a = c.id),
              (o = {}),
              e.versions.forEach(function (e) {
                e.docs.forEach(function (t) {
                  t.id === a && (o[e.name] = t);
                });
              }),
              o)
            : {},
        };
      };
      t.getDocVersionSuggestions = function (e, n) {
        var r = (0, t.getLatestVersion)(e),
          a = (0, t.getActiveDocContext)(e, n);
        return {
          latestDocSuggestion:
            null == a ? void 0 : a.alternateDocVersions[r.name],
          latestVersionSuggestion: r,
        };
      };
    },
    583: (e, t, n) => {
      t.Jo = t.Iw = t.zu = t.yW = t.gB = t.gA = t.zh = t._r = void 0;
      var r = n(5163),
        a = n(362),
        o = (0, r.__importStar)(n(2408)),
        i = n(3422),
        c = {};
      t._r = function () {
        var e;
        return null !==
          (e = (0, o.default)()['docusaurus-plugin-content-docs']) &&
          void 0 !== e
          ? e
          : c;
      };
      t.zh = function (e) {
        return (0, o.usePluginData)('docusaurus-plugin-content-docs', e);
      };
      t.gA = function (e) {
        void 0 === e && (e = {});
        var n = (0, t._r)(),
          r = (0, a.useLocation)().pathname;
        return (0, i.getActivePlugin)(n, r, e);
      };
      t.gB = function (e) {
        return (0, t.zh)(e).versions;
      };
      t.yW = function (e) {
        var n = (0, t.zh)(e);
        return (0, i.getLatestVersion)(n);
      };
      t.zu = function (e) {
        var n = (0, t.zh)(e),
          r = (0, a.useLocation)().pathname;
        return (0, i.getActiveVersion)(n, r);
      };
      t.Iw = function (e) {
        var n = (0, t.zh)(e),
          r = (0, a.useLocation)().pathname;
        return (0, i.getActiveDocContext)(n, r);
      };
      t.Jo = function (e) {
        var n = (0, t.zh)(e),
          r = (0, a.useLocation)().pathname;
        return (0, i.getDocVersionSuggestions)(n, r);
      };
    },
    37: (e, t, n) => {
      n.d(t, { Z: () => o });
      var r = n(2784);
      const a = 'iconExternalLink_2hSm';
      const o = function (e) {
        var t = e.width,
          n = void 0 === t ? 13.5 : t,
          o = e.height,
          i = void 0 === o ? 13.5 : o;
        return r.createElement(
          'svg',
          {
            width: n,
            height: i,
            'aria-hidden': 'true',
            viewBox: '0 0 24 24',
            className: a,
          },
          r.createElement('path', {
            fill: 'currentColor',
            d: 'M21 13v10h-21v-19h12v2h-10v15h17v-8h2zm3-12h-10.988l4.035 4-6.977 7.07 2.828 2.828 6.977-7.07 4.125 4.172v-11z',
          })
        );
      };
    },
    151: (e, t, n) => {
      n.d(t, { Z: () => Ee });
      var r = n(2784),
        a = n(6277),
        o = n(4517),
        i = n(7921),
        c = n(9650);
      const l = 'skipToContent_2vEk';
      function u(e) {
        e.setAttribute('tabindex', '-1'),
          e.focus(),
          e.removeAttribute('tabindex');
      }
      const s = function () {
        var e = (0, r.useRef)(null),
          t = (0, o.k6)().action;
        return (
          (0, c.SL)(function (n) {
            var r = n.location;
            e.current && !r.hash && 'PUSH' === t && u(e.current);
          }),
          r.createElement(
            'div',
            { ref: e },
            r.createElement(
              'a',
              {
                href: '#',
                className: l,
                onClick: function (e) {
                  e.preventDefault();
                  var t =
                    document.querySelector('main:first-of-type') ||
                    document.querySelector('.main-wrapper');
                  t && u(t);
                },
              },
              r.createElement(
                i.Z,
                {
                  id: 'theme.common.skipToMainContent',
                  description:
                    'The skip to content label used for accessibility, allowing to rapidly navigate to main content with keyboard tab/enter navigation',
                },
                'Skip to main content'
              )
            )
          )
        );
      };
      var d = n(7896),
        f = n(1461),
        m = ['width', 'height', 'color', 'strokeWidth', 'className'];
      function v(e) {
        var t = e.width,
          n = void 0 === t ? 21 : t,
          a = e.height,
          o = void 0 === a ? 21 : a,
          i = e.color,
          c = void 0 === i ? 'currentColor' : i,
          l = e.strokeWidth,
          u = void 0 === l ? 1.2 : l,
          s = (e.className, (0, f.Z)(e, m));
        return r.createElement(
          'svg',
          (0, d.Z)({ viewBox: '0 0 15 15', width: n, height: o }, s),
          r.createElement(
            'g',
            { stroke: c, strokeWidth: u },
            r.createElement('path', {
              d: 'M.75.75l13.5 13.5M14.25.75L.75 14.25',
            })
          )
        );
      }
      const g = 'announcementBar_258Q',
        h = 'announcementBarPlaceholder_1HWQ',
        p = 'announcementBarClose_1RYH',
        b = 'announcementBarContent_3N_j';
      const y = function () {
        var e = (0, c.nT)(),
          t = e.isActive,
          n = e.close,
          o = (0, c.LU)().announcementBar;
        if (!t) return null;
        var l = o.content,
          u = o.backgroundColor,
          s = o.textColor,
          d = o.isCloseable;
        return r.createElement(
          'div',
          {
            className: g,
            style: { backgroundColor: u, color: s },
            role: 'banner',
          },
          d && r.createElement('div', { className: h }),
          r.createElement('div', {
            className: b,
            dangerouslySetInnerHTML: { __html: l },
          }),
          d
            ? r.createElement(
                'button',
                {
                  type: 'button',
                  className: (0, a.Z)('clean-btn close', p),
                  onClick: n,
                  'aria-label': (0, i.I)({
                    id: 'theme.AnnouncementBar.closeButtonAriaLabel',
                    message: 'Close',
                    description:
                      'The ARIA label for close button of announcement bar',
                  }),
                },
                r.createElement(v, { width: 14, height: 14, strokeWidth: 3.1 })
              )
            : null
        );
      };
      var E = n(5594),
        w = n(9741);
      const _ = {
        toggle: 'toggle_2wcW',
        toggleScreenReader: 'toggleScreenReader_3vdN',
        toggleDisabled: 'toggleDisabled_3XPa',
        toggleTrack: 'toggleTrack_1H1J',
        toggleTrackCheck: 'toggleTrackCheck_3QzB',
        toggleChecked: 'toggleChecked_3E9h',
        toggleTrackX: 'toggleTrackX_jDHA',
        toggleTrackThumb: 'toggleTrackThumb_WteN',
        toggleFocused: 'toggleFocused_l5Td',
        toggleIcon: 'toggleIcon_2Qw2',
      };
      var k = function (e) {
          var t = e.icon,
            n = e.style;
          return r.createElement(
            'span',
            { className: (0, a.Z)(_.toggleIcon, _.dark), style: n },
            t
          );
        },
        Z = function (e) {
          var t = e.icon,
            n = e.style;
          return r.createElement(
            'span',
            { className: (0, a.Z)(_.toggleIcon, _.light), style: n },
            t
          );
        },
        C = (0, r.memo)(function (e) {
          var t,
            n = e.className,
            o = e.icons,
            i = e.checked,
            c = e.disabled,
            l = e.onChange,
            u = (0, r.useState)(i),
            s = u[0],
            d = u[1],
            f = (0, r.useState)(!1),
            m = f[0],
            v = f[1],
            g = (0, r.useRef)(null);
          return r.createElement(
            'div',
            {
              className: (0, a.Z)(
                _.toggle,
                n,
                ((t = {}),
                (t[_.toggleChecked] = s),
                (t[_.toggleFocused] = m),
                (t[_.toggleDisabled] = c),
                t)
              ),
            },
            r.createElement(
              'div',
              {
                className: _.toggleTrack,
                role: 'button',
                tabIndex: -1,
                onClick: function () {
                  var e;
                  return null == (e = g.current) ? void 0 : e.click();
                },
              },
              r.createElement(
                'div',
                { className: _.toggleTrackCheck },
                o.checked
              ),
              r.createElement(
                'div',
                { className: _.toggleTrackX },
                o.unchecked
              ),
              r.createElement('div', { className: _.toggleTrackThumb })
            ),
            r.createElement('input', {
              ref: g,
              checked: s,
              type: 'checkbox',
              className: _.toggleScreenReader,
              'aria-label': 'Switch between dark and light mode',
              onChange: l,
              onClick: function () {
                return d(!s);
              },
              onFocus: function () {
                return v(!0);
              },
              onBlur: function () {
                return v(!1);
              },
              onKeyDown: function (e) {
                var t;
                'Enter' === e.key && (null == (t = g.current) || t.click());
              },
            })
          );
        });
      function N(e) {
        var t = (0, c.LU)().colorMode.switchConfig,
          n = t.darkIcon,
          a = t.darkIconStyle,
          o = t.lightIcon,
          i = t.lightIconStyle,
          l = (0, w.Z)();
        return r.createElement(
          C,
          (0, d.Z)(
            {
              disabled: !l,
              icons: {
                checked: r.createElement(k, { icon: n, style: a }),
                unchecked: r.createElement(Z, { icon: o, style: i }),
              },
            },
            e
          )
        );
      }
      var S = n(6097);
      const L = function (e) {
        var t = (0, r.useState)(e),
          n = t[0],
          a = t[1],
          o = (0, r.useRef)(!1),
          i = (0, r.useRef)(0),
          l = (0, r.useCallback)(function (e) {
            null !== e && (i.current = e.getBoundingClientRect().height);
          }, []);
        return (
          (0, c.RF)(function (t, n) {
            if (e)
              if (o.current) o.current = !1;
              else {
                var r = t.scrollY,
                  c = null == n ? void 0 : n.scrollY,
                  l = document.documentElement.scrollHeight - i.current,
                  u = window.innerHeight;
                c && r >= c ? a(!1) : r + u < l && a(!0);
              }
          }),
          (0, c.SL)(function (t) {
            if (e)
              return t.location.hash
                ? ((o.current = !0), void a(!1))
                : void a(!0);
          }),
          { navbarRef: l, isNavbarVisible: n }
        );
      };
      const P = function (e) {
        void 0 === e && (e = !0),
          (0, r.useEffect)(
            function () {
              return (
                (document.body.style.overflow = e ? 'hidden' : 'visible'),
                function () {
                  document.body.style.overflow = 'visible';
                }
              );
            },
            [e]
          );
      };
      var O = n(1233),
        T = n(5200),
        D = n(3824),
        x = n(3578),
        I = ['width', 'height', 'className'];
      const A = function (e) {
          var t = e.width,
            n = void 0 === t ? 30 : t,
            a = e.height,
            o = void 0 === a ? 30 : a,
            i = e.className,
            c = (0, f.Z)(e, I);
          return r.createElement(
            'svg',
            (0, d.Z)(
              {
                className: i,
                width: n,
                height: o,
                viewBox: '0 0 30 30',
                'aria-hidden': 'true',
              },
              c
            ),
            r.createElement('path', {
              stroke: 'currentColor',
              strokeLinecap: 'round',
              strokeMiterlimit: '10',
              strokeWidth: '2',
              d: 'M4 7h22M4 15h22M4 23h22',
            })
          );
        },
        j = {
          toggle: 'toggle_3SjR',
          navbarHideable: 'navbarHideable_rQcN',
          navbarHidden: 'navbarHidden_Ml81',
          navbarSidebarToggle: 'navbarSidebarToggle_vA1-',
        };
      var R = 'right';
      function B() {
        return (0, c.LU)().navbar.items;
      }
      function M() {
        var e = (0, c.LU)().colorMode.disableSwitch,
          t = (0, S.Z)(),
          n = t.isDarkTheme,
          a = t.setLightTheme,
          o = t.setDarkTheme;
        return {
          isDarkTheme: n,
          toggle: (0, r.useCallback)(
            function (e) {
              return e.target.checked ? o() : a();
            },
            [a, o]
          ),
          disabled: e,
        };
      }
      function H(e) {
        var t = e.sidebarShown,
          n = e.toggleSidebar;
        P(t);
        var o = B(),
          l = M(),
          u = (function (e) {
            var t,
              n = e.sidebarShown,
              a = e.toggleSidebar,
              o = null == (t = (0, c.g8)()) ? void 0 : t({ toggleSidebar: a }),
              i = (0, c.D9)(o),
              l = (0, r.useState)(function () {
                return !1;
              }),
              u = l[0],
              s = l[1];
            (0, r.useEffect)(
              function () {
                o && !i && s(!0);
              },
              [o, i]
            );
            var d = !!o;
            return (
              (0, r.useEffect)(
                function () {
                  d ? n || s(!0) : s(!1);
                },
                [n, d]
              ),
              {
                shown: u,
                hide: (0, r.useCallback)(function () {
                  s(!1);
                }, []),
                content: o,
              }
            );
          })({ sidebarShown: t, toggleSidebar: n });
        return r.createElement(
          'div',
          { className: 'navbar-sidebar' },
          r.createElement(
            'div',
            { className: 'navbar-sidebar__brand' },
            r.createElement(x.Z, {
              className: 'navbar__brand',
              imageClassName: 'navbar__logo',
              titleClassName: 'navbar__title',
            }),
            !l.disabled &&
              r.createElement(N, {
                className: j.navbarSidebarToggle,
                checked: l.isDarkTheme,
                onChange: l.toggle,
              }),
            r.createElement(
              'button',
              {
                type: 'button',
                className: 'clean-btn navbar-sidebar__close',
                onClick: n,
              },
              r.createElement(v, {
                color: 'var(--ifm-color-emphasis-600)',
                className: j.navbarSidebarCloseSvg,
              })
            )
          ),
          r.createElement(
            'div',
            {
              className: (0, a.Z)('navbar-sidebar__items', {
                'navbar-sidebar__items--show-secondary': u.shown,
              }),
            },
            r.createElement(
              'div',
              { className: 'navbar-sidebar__item menu' },
              r.createElement(
                'ul',
                { className: 'menu__list' },
                o.map(function (e, t) {
                  return r.createElement(
                    D.Z,
                    (0, d.Z)({ mobile: !0 }, e, { onClick: n, key: t })
                  );
                })
              )
            ),
            r.createElement(
              'div',
              { className: 'navbar-sidebar__item menu' },
              o.length > 0 &&
                r.createElement(
                  'button',
                  {
                    type: 'button',
                    className: 'clean-btn navbar-sidebar__back',
                    onClick: u.hide,
                  },
                  r.createElement(
                    i.Z,
                    {
                      id: 'theme.navbar.mobileSidebarSecondaryMenu.backButtonLabel',
                      description:
                        'The label of the back button to return to main menu, inside the mobile navbar sidebar secondary menu (notably used to display the docs sidebar)',
                    },
                    '\u2190 Back to main menu'
                  )
                ),
              u.content
            )
          )
        );
      }
      const U = function () {
        var e,
          t = (0, c.LU)().navbar,
          n = t.hideOnScroll,
          o = t.style,
          i = (function () {
            var e = (0, O.Z)(),
              t = 'mobile' === e,
              n = (0, r.useState)(!1),
              a = n[0],
              o = n[1];
            (0, c.Rb)(function () {
              if (a) return o(!1), !1;
            });
            var i = (0, r.useCallback)(function () {
              o(function (e) {
                return !e;
              });
            }, []);
            return (
              (0, r.useEffect)(
                function () {
                  'desktop' === e && o(!1);
                },
                [e]
              ),
              { shouldRender: t, toggle: i, shown: a }
            );
          })(),
          l = M(),
          u = (0, T.gA)(),
          s = L(n),
          f = s.navbarRef,
          m = s.isNavbarVisible,
          v = B(),
          g = v.some(function (e) {
            return 'search' === e.type;
          }),
          h = (function (e) {
            return {
              leftItems: e.filter(function (e) {
                var t;
                return 'left' === (null != (t = e.position) ? t : R);
              }),
              rightItems: e.filter(function (e) {
                var t;
                return 'right' === (null != (t = e.position) ? t : R);
              }),
            };
          })(v),
          p = h.leftItems,
          b = h.rightItems;
        return r.createElement(
          'nav',
          {
            ref: f,
            className: (0, a.Z)(
              'navbar',
              'navbar--fixed-top',
              ((e = {
                'navbar--dark': 'dark' === o,
                'navbar--primary': 'primary' === o,
                'navbar-sidebar--show': i.shown,
              }),
              (e[j.navbarHideable] = n),
              (e[j.navbarHidden] = n && !m),
              e)
            ),
          },
          r.createElement(
            'div',
            { className: 'navbar__inner' },
            r.createElement(
              'div',
              { className: 'navbar__items' },
              ((null == v ? void 0 : v.length) > 0 || u) &&
                r.createElement(
                  'button',
                  {
                    'aria-label': 'Navigation bar toggle',
                    className: 'navbar__toggle clean-btn',
                    type: 'button',
                    tabIndex: 0,
                    onClick: i.toggle,
                    onKeyDown: i.toggle,
                  },
                  r.createElement(A, null)
                ),
              r.createElement(x.Z, {
                className: 'navbar__brand',
                imageClassName: 'navbar__logo',
                titleClassName: 'navbar__title',
              }),
              p.map(function (e, t) {
                return r.createElement(D.Z, (0, d.Z)({}, e, { key: t }));
              })
            ),
            r.createElement(
              'div',
              { className: 'navbar__items navbar__items--right' },
              b.map(function (e, t) {
                return r.createElement(D.Z, (0, d.Z)({}, e, { key: t }));
              }),
              !l.disabled &&
                r.createElement(N, {
                  className: j.toggle,
                  checked: l.isDarkTheme,
                  onChange: l.toggle,
                }),
              !g && r.createElement(E.Z, null)
            )
          ),
          r.createElement('div', {
            role: 'presentation',
            className: 'navbar-sidebar__backdrop',
            onClick: i.toggle,
          }),
          i.shouldRender &&
            r.createElement(H, {
              sidebarShown: i.shown,
              toggleSidebar: i.toggle,
            })
        );
      };
      var V = n(1510),
        z = n(77),
        W = n(1344);
      const F = 'footerLogoLink_oJF0';
      var X = n(5513),
        G = n(37),
        J = ['to', 'href', 'label', 'prependBaseUrlToHref'];
      function q(e) {
        var t = e.to,
          n = e.href,
          a = e.label,
          o = e.prependBaseUrlToHref,
          i = (0, f.Z)(e, J),
          c = (0, z.Z)(t),
          l = (0, z.Z)(n, { forcePrependBaseUrl: !0 });
        return r.createElement(
          V.Z,
          (0, d.Z)(
            { className: 'footer__link-item' },
            n ? { href: o ? l : n } : { to: c },
            i
          ),
          n && !(0, W.Z)(n)
            ? r.createElement('span', null, a, r.createElement(G.Z, null))
            : a
        );
      }
      var Q = function (e) {
        var t = e.sources,
          n = e.alt;
        return r.createElement(X.Z, {
          className: 'footer__logo',
          alt: n,
          sources: t,
        });
      };
      const K = function () {
        var e = (0, c.LU)().footer,
          t = e || {},
          n = t.copyright,
          o = t.links,
          i = void 0 === o ? [] : o,
          l = t.logo,
          u = void 0 === l ? {} : l,
          s = { light: (0, z.Z)(u.src), dark: (0, z.Z)(u.srcDark || u.src) };
        return e
          ? r.createElement(
              'footer',
              {
                className: (0, a.Z)('footer', {
                  'footer--dark': 'dark' === e.style,
                }),
              },
              r.createElement(
                'div',
                { className: 'container' },
                i &&
                  i.length > 0 &&
                  r.createElement(
                    'div',
                    { className: 'row footer__links' },
                    i.map(function (e, t) {
                      return r.createElement(
                        'div',
                        { key: t, className: 'col footer__col' },
                        null != e.title
                          ? r.createElement(
                              'div',
                              { className: 'footer__title' },
                              e.title
                            )
                          : null,
                        null != e.items &&
                          Array.isArray(e.items) &&
                          e.items.length > 0
                          ? r.createElement(
                              'ul',
                              { className: 'footer__items' },
                              e.items.map(function (e, t) {
                                return e.html
                                  ? r.createElement('li', {
                                      key: t,
                                      className: 'footer__item',
                                      dangerouslySetInnerHTML: {
                                        __html: e.html,
                                      },
                                    })
                                  : r.createElement(
                                      'li',
                                      {
                                        key: e.href || e.to,
                                        className: 'footer__item',
                                      },
                                      r.createElement(q, e)
                                    );
                              })
                            )
                          : null
                      );
                    })
                  ),
                (u || n) &&
                  r.createElement(
                    'div',
                    { className: 'footer__bottom text--center' },
                    u &&
                      (u.src || u.srcDark) &&
                      r.createElement(
                        'div',
                        { className: 'margin-bottom--sm' },
                        u.href
                          ? r.createElement(
                              V.Z,
                              { href: u.href, className: F },
                              r.createElement(Q, { alt: u.alt, sources: s })
                            )
                          : r.createElement(Q, { alt: u.alt, sources: s })
                      ),
                    n
                      ? r.createElement('div', {
                          className: 'footer__copyright',
                          dangerouslySetInnerHTML: { __html: n },
                        })
                      : null
                  )
              )
            )
          : null;
      };
      var Y = n(1263),
        $ = (0, c.WA)('theme'),
        ee = 'light',
        te = 'dark',
        ne = function (e) {
          return e === te ? te : ee;
        },
        re = function (e) {
          (0, c.WA)('theme').set(ne(e));
        };
      const ae = function () {
        var e = (0, c.LU)().colorMode,
          t = e.defaultMode,
          n = e.disableSwitch,
          a = e.respectPrefersColorScheme,
          o = (0, r.useState)(
            (function (e) {
              return Y.Z.canUseDOM
                ? ne(document.documentElement.getAttribute('data-theme'))
                : ne(e);
            })(t)
          ),
          i = o[0],
          l = o[1],
          u = (0, r.useCallback)(function () {
            l(ee), re(ee);
          }, []),
          s = (0, r.useCallback)(function () {
            l(te), re(te);
          }, []);
        return (
          (0, r.useEffect)(
            function () {
              document.documentElement.setAttribute('data-theme', ne(i));
            },
            [i]
          ),
          (0, r.useEffect)(
            function () {
              if (!n)
                try {
                  var e = $.get();
                  null !== e && l(ne(e));
                } catch (t) {
                  console.error(t);
                }
            },
            [l]
          ),
          (0, r.useEffect)(function () {
            (n && !a) ||
              window
                .matchMedia('(prefers-color-scheme: dark)')
                .addListener(function (e) {
                  var t = e.matches;
                  l(t ? te : ee);
                });
          }, []),
          { isDarkTheme: i === te, setLightTheme: u, setDarkTheme: s }
        );
      };
      var oe = n(8077);
      const ie = function (e) {
        var t = ae(),
          n = t.isDarkTheme,
          a = t.setLightTheme,
          o = t.setDarkTheme;
        return r.createElement(
          oe.Z.Provider,
          { value: { isDarkTheme: n, setLightTheme: a, setDarkTheme: o } },
          e.children
        );
      };
      var ce = 'docusaurus.tab.';
      const le = function () {
        var e = (0, r.useState)({}),
          t = e[0],
          n = e[1],
          a = (0, r.useCallback)(function (e, t) {
            (0, c.WA)('docusaurus.tab.' + e).set(t);
          }, []);
        return (
          (0, r.useEffect)(function () {
            try {
              var e = {};
              (0, c._f)().forEach(function (t) {
                if (t.startsWith(ce)) {
                  var n = t.substring(ce.length);
                  e[n] = (0, c.WA)(t).get();
                }
              }),
                n(e);
            } catch (t) {
              console.error(t);
            }
          }, []),
          {
            tabGroupChoices: t,
            setTabGroupChoices: function (e, t) {
              n(function (n) {
                var r;
                return Object.assign({}, n, (((r = {})[e] = t), r));
              }),
                a(e, t);
            },
          }
        );
      };
      const ue = (0, r.createContext)(void 0);
      const se = function (e) {
        var t = le(),
          n = t.tabGroupChoices,
          a = t.setTabGroupChoices;
        return r.createElement(
          ue.Provider,
          { value: { tabGroupChoices: n, setTabGroupChoices: a } },
          e.children
        );
      };
      function de(e) {
        var t = e.children;
        return r.createElement(
          ie,
          null,
          r.createElement(
            c.pl,
            null,
            r.createElement(
              se,
              null,
              r.createElement(
                c.OC,
                null,
                r.createElement(c.L5, null, r.createElement(c.Cn, null, t))
              )
            )
          )
        );
      }
      var fe = n(6566),
        me = n(7614);
      function ve(e) {
        var t = e.locale,
          n = e.version,
          a = e.tag;
        return r.createElement(
          fe.Z,
          null,
          t &&
            r.createElement('meta', { name: 'docusaurus_locale', content: t }),
          n &&
            r.createElement('meta', { name: 'docusaurus_version', content: n }),
          a && r.createElement('meta', { name: 'docusaurus_tag', content: a })
        );
      }
      var ge = n(759);
      function he() {
        var e = (0, me.Z)().i18n,
          t = e.defaultLocale,
          n = e.locales,
          a = (0, c.l5)();
        return r.createElement(
          fe.Z,
          null,
          n.map(function (e) {
            return r.createElement('link', {
              key: e,
              rel: 'alternate',
              href: a.createUrl({ locale: e, fullyQualified: !0 }),
              hrefLang: e,
            });
          }),
          r.createElement('link', {
            rel: 'alternate',
            href: a.createUrl({ locale: t, fullyQualified: !0 }),
            hrefLang: 'x-default',
          })
        );
      }
      function pe(e) {
        var t = e.permalink,
          n = (0, me.Z)().siteConfig.url,
          a = (function () {
            var e = (0, me.Z)().siteConfig.url,
              t = (0, o.TH)().pathname;
            return e + (0, z.Z)(t);
          })(),
          i = t ? '' + n + t : a;
        return r.createElement(
          fe.Z,
          null,
          r.createElement('meta', { property: 'og:url', content: i }),
          r.createElement('link', { rel: 'canonical', href: i })
        );
      }
      function be(e) {
        var t = (0, me.Z)(),
          n = t.siteConfig.favicon,
          a = t.i18n,
          o = a.currentLocale,
          i = a.localeConfigs,
          l = (0, c.LU)(),
          u = l.metadatas,
          s = l.image,
          f = e.title,
          m = e.description,
          v = e.image,
          g = e.keywords,
          h = e.searchMetadatas,
          p = (0, z.Z)(n),
          b = (0, c.pe)(f),
          y = o,
          E = i[o].direction;
        return r.createElement(
          r.Fragment,
          null,
          r.createElement(
            fe.Z,
            null,
            r.createElement('html', { lang: y, dir: E }),
            n && r.createElement('link', { rel: 'shortcut icon', href: p }),
            r.createElement('title', null, b),
            r.createElement('meta', { property: 'og:title', content: b }),
            r.createElement('meta', {
              name: 'twitter:card',
              content: 'summary_large_image',
            })
          ),
          s && r.createElement(ge.Z, { image: s }),
          v && r.createElement(ge.Z, { image: v }),
          r.createElement(ge.Z, { description: m, keywords: g }),
          r.createElement(pe, null),
          r.createElement(he, null),
          r.createElement(ve, (0, d.Z)({ tag: c.HX, locale: o }, h)),
          r.createElement(
            fe.Z,
            null,
            u.map(function (e, t) {
              return r.createElement(
                'meta',
                (0, d.Z)({ key: 'metadata_' + t }, e)
              );
            })
          )
        );
      }
      const ye = function () {
        (0, r.useEffect)(function () {
          var e = 'navigation-with-keyboard';
          function t(t) {
            'keydown' === t.type &&
              'Tab' === t.key &&
              document.body.classList.add(e),
              'mousedown' === t.type && document.body.classList.remove(e);
          }
          return (
            document.addEventListener('keydown', t),
            document.addEventListener('mousedown', t),
            function () {
              document.body.classList.remove(e),
                document.removeEventListener('keydown', t),
                document.removeEventListener('mousedown', t);
            }
          );
        }, []);
      };
      const Ee = function (e) {
        var t = e.children,
          n = e.noFooter,
          o = e.wrapperClassName,
          i = e.pageClassName;
        return (
          ye(),
          r.createElement(
            de,
            null,
            r.createElement(be, e),
            r.createElement(s, null),
            r.createElement(y, null),
            r.createElement(U, null),
            r.createElement(
              'div',
              { className: (0, a.Z)(c.kM.wrapper.main, o, i) },
              t
            ),
            !n && r.createElement(K, null)
          )
        );
      };
    },
    3578: (e, t, n) => {
      n.d(t, { Z: () => f });
      var r = n(7896),
        a = n(1461),
        o = n(2784),
        i = n(1510),
        c = n(5513),
        l = n(77),
        u = n(7614),
        s = n(9650),
        d = ['imageClassName', 'titleClassName'];
      const f = function (e) {
        var t = (0, u.Z)().siteConfig.title,
          n = (0, s.LU)().navbar,
          f = n.title,
          m = n.logo,
          v = void 0 === m ? { src: '' } : m,
          g = e.imageClassName,
          h = e.titleClassName,
          p = (0, a.Z)(e, d),
          b = (0, l.Z)(v.href || '/'),
          y = { light: (0, l.Z)(v.src), dark: (0, l.Z)(v.srcDark || v.src) },
          E = o.createElement(c.Z, { sources: y, alt: v.alt || f || t });
        return o.createElement(
          i.Z,
          (0, r.Z)({ to: b }, p, v.target && { target: v.target }),
          v.src &&
            (g
              ? o.createElement('div', { className: g }, E)
              : o.createElement(o.Fragment, null, E)),
          null != f && o.createElement('b', { className: h }, f)
        );
      };
    },
    5741: (e, t, n) => {
      n.d(t, { O: () => h, Z: () => y });
      var r = n(7896),
        a = n(1461),
        o = n(2784),
        i = n(6277),
        c = n(1510),
        l = n(77),
        u = n(37),
        s = n(1344),
        d = n(3824),
        f = [
          'activeBasePath',
          'activeBaseRegex',
          'to',
          'href',
          'label',
          'activeClassName',
          'prependBaseUrlToHref',
        ],
        m = ['className', 'isDropdownItem'],
        v = ['className', 'isDropdownItem'],
        g = ['mobile', 'position'];
      function h(e) {
        var t,
          n = e.activeBasePath,
          i = e.activeBaseRegex,
          d = e.to,
          m = e.href,
          v = e.label,
          g = e.activeClassName,
          h = void 0 === g ? '' : g,
          p = e.prependBaseUrlToHref,
          b = (0, a.Z)(e, f),
          y = (0, l.Z)(d),
          E = (0, l.Z)(n),
          w = (0, l.Z)(m, { forcePrependBaseUrl: !0 }),
          _ = v && m && !(0, s.Z)(m),
          k = 'dropdown__link--active' === h;
        return o.createElement(
          c.Z,
          (0, r.Z)(
            {},
            m
              ? { href: p ? w : m }
              : Object.assign(
                  {
                    isNavLink: !0,
                    activeClassName:
                      null != (t = b.className) && t.includes(h) ? '' : h,
                    to: y,
                  },
                  n || i
                    ? {
                        isActive: function (e, t) {
                          return i
                            ? new RegExp(i).test(t.pathname)
                            : t.pathname.startsWith(E);
                        },
                      }
                    : null
                ),
            b
          ),
          _
            ? o.createElement(
                'span',
                null,
                v,
                o.createElement(u.Z, k && { width: 12, height: 12 })
              )
            : v
        );
      }
      function p(e) {
        var t = e.className,
          n = e.isDropdownItem,
          c = void 0 !== n && n,
          l = (0, a.Z)(e, m),
          u = o.createElement(
            h,
            (0, r.Z)(
              {
                className: (0, i.Z)(
                  c ? 'dropdown__link' : 'navbar__item navbar__link',
                  t
                ),
              },
              l
            )
          );
        return c ? o.createElement('li', null, u) : u;
      }
      function b(e) {
        var t = e.className,
          n = (e.isDropdownItem, (0, a.Z)(e, v));
        return o.createElement(
          'li',
          { className: 'menu__list-item' },
          o.createElement(
            h,
            (0, r.Z)({ className: (0, i.Z)('menu__link', t) }, n)
          )
        );
      }
      const y = function (e) {
        var t,
          n = e.mobile,
          i = void 0 !== n && n,
          c = (e.position, (0, a.Z)(e, g)),
          l = i ? b : p;
        return o.createElement(
          l,
          (0, r.Z)({}, c, {
            activeClassName: null != (t = c.activeClassName) ? t : (0, d.E)(i),
          })
        );
      };
    },
    9960: (e, t, n) => {
      n.d(t, { Z: () => m });
      var r = n(7896),
        a = n(1461),
        o = n(2784),
        i = n(5741),
        c = n(5200),
        l = n(6277),
        u = n(3824),
        s = n(9650),
        d = n(958),
        f = ['docId', 'label', 'docsPluginId'];
      function m(e) {
        var t,
          n = e.docId,
          m = e.label,
          v = e.docsPluginId,
          g = (0, a.Z)(e, f),
          h = (0, c.Iw)(v),
          p = h.activeVersion,
          b = h.activeDoc,
          y = (0, s.J)(v).preferredVersion,
          E = (0, c.yW)(v),
          w = (function (e, t) {
            var n = e.flatMap(function (e) {
                return e.docs;
              }),
              r = n.find(function (e) {
                return e.id === t;
              });
            if (!r) {
              var a = n
                .map(function (e) {
                  return e.id;
                })
                .join('\n- ');
              throw new Error(
                'DocNavbarItem: couldn\'t find any doc with id "' +
                  t +
                  '" in version' +
                  (e.length ? 's' : '') +
                  ' ' +
                  e
                    .map(function (e) {
                      return e.name;
                    })
                    .join(', ') +
                  '".\nAvailable doc ids are:\n- ' +
                  a
              );
            }
            return r;
          })((0, d.uniq)([p, y, E].filter(Boolean)), n),
          _ = (0, u.E)(g.mobile);
        return o.createElement(
          i.Z,
          (0, r.Z)({ exact: !0 }, g, {
            className: (0, l.Z)(
              g.className,
              ((t = {}),
              (t[_] =
                (null == b ? void 0 : b.sidebar) && b.sidebar === w.sidebar),
              t)
            ),
            activeClassName: _,
            label: null != m ? m : w.id,
            to: w.path,
          })
        );
      }
    },
    7316: (e, t, n) => {
      n.d(t, { Z: () => m });
      var r = n(7896),
        a = n(1461),
        o = n(2784),
        i = n(5741),
        c = n(1691),
        l = n(5200),
        u = n(9650),
        s = n(7921),
        d = [
          'mobile',
          'docsPluginId',
          'dropdownActiveClassDisabled',
          'dropdownItemsBefore',
          'dropdownItemsAfter',
        ],
        f = function (e) {
          return e.docs.find(function (t) {
            return t.id === e.mainDocId;
          });
        };
      function m(e) {
        var t,
          n,
          m = e.mobile,
          v = e.docsPluginId,
          g = e.dropdownActiveClassDisabled,
          h = e.dropdownItemsBefore,
          p = e.dropdownItemsAfter,
          b = (0, a.Z)(e, d),
          y = (0, l.Iw)(v),
          E = (0, l.gB)(v),
          w = (0, l.yW)(v),
          _ = (0, u.J)(v),
          k = _.preferredVersion,
          Z = _.savePreferredVersionName;
        var C,
          N =
            ((C = E.map(function (e) {
              var t =
                (null == y ? void 0 : y.alternateDocVersions[e.name]) || f(e);
              return {
                isNavLink: !0,
                label: e.label,
                to: t.path,
                isActive: function () {
                  return e === (null == y ? void 0 : y.activeVersion);
                },
                onClick: function () {
                  Z(e.name);
                },
              };
            })),
            [].concat(h, C, p)),
          S = null != (t = null != (n = y.activeVersion) ? n : k) ? t : w,
          L =
            m && N
              ? (0, s.I)({
                  id: 'theme.navbar.mobileVersionsDropdown.label',
                  message: 'Versions',
                  description:
                    'The label for the navbar versions dropdown on mobile view',
                })
              : S.label,
          P = m && N ? void 0 : f(S).path;
        return N.length <= 1
          ? o.createElement(
              i.Z,
              (0, r.Z)({}, b, {
                mobile: m,
                label: L,
                to: P,
                isActive: g
                  ? function () {
                      return !1;
                    }
                  : void 0,
              })
            )
          : o.createElement(
              c.Z,
              (0, r.Z)({}, b, {
                mobile: m,
                label: L,
                to: P,
                items: N,
                isActive: g
                  ? function () {
                      return !1;
                    }
                  : void 0,
              })
            );
      }
    },
    6542: (e, t, n) => {
      n.d(t, { Z: () => s });
      var r = n(7896),
        a = n(1461),
        o = n(2784),
        i = n(5741),
        c = n(5200),
        l = n(9650),
        u = ['label', 'to', 'docsPluginId'];
      function s(e) {
        var t,
          n = e.label,
          s = e.to,
          d = e.docsPluginId,
          f = (0, a.Z)(e, u),
          m = (0, c.zu)(d),
          v = (0, l.J)(d).preferredVersion,
          g = (0, c.yW)(d),
          h = null != (t = null != m ? m : v) ? t : g,
          p = null != n ? n : h.label,
          b =
            null != s
              ? s
              : (function (e) {
                  return e.docs.find(function (t) {
                    return t.id === e.mainDocId;
                  });
                })(h).path;
        return o.createElement(i.Z, (0, r.Z)({}, f, { label: p, to: b }));
      }
    },
    1691: (e, t, n) => {
      n.d(t, { Z: () => h });
      var r = n(7896),
        a = n(1461),
        o = n(2784),
        i = n(6277),
        c = n(9650),
        l = n(5741),
        u = n(3824),
        s = ['items', 'position', 'className'],
        d = ['items', 'className', 'position'],
        f = ['mobile'];
      function m(e, t) {
        return e.some(function (e) {
          return (function (e, t) {
            return (
              !!(0, c.Mg)(e.to, t) ||
              !(!e.activeBaseRegex || !new RegExp(e.activeBaseRegex).test(t)) ||
              !(!e.activeBasePath || !t.startsWith(e.activeBasePath))
            );
          })(e, t);
        });
      }
      function v(e) {
        var t,
          n = e.items,
          c = e.position,
          d = e.className,
          f = (0, a.Z)(e, s),
          m = (0, o.useRef)(null),
          v = (0, o.useRef)(null),
          g = (0, o.useState)(!1),
          h = g[0],
          p = g[1];
        return (
          (0, o.useEffect)(
            function () {
              var e = function (e) {
                m.current && !m.current.contains(e.target) && p(!1);
              };
              return (
                document.addEventListener('mousedown', e),
                document.addEventListener('touchstart', e),
                function () {
                  document.removeEventListener('mousedown', e),
                    document.removeEventListener('touchstart', e);
                }
              );
            },
            [m]
          ),
          o.createElement(
            'div',
            {
              ref: m,
              className: (0, i.Z)(
                'navbar__item',
                'dropdown',
                'dropdown--hoverable',
                { 'dropdown--right': 'right' === c, 'dropdown--show': h }
              ),
            },
            o.createElement(
              l.O,
              (0, r.Z)({ className: (0, i.Z)('navbar__link', d) }, f, {
                onClick: f.to
                  ? void 0
                  : function (e) {
                      return e.preventDefault();
                    },
                onKeyDown: function (e) {
                  'Enter' === e.key && (e.preventDefault(), p(!h));
                },
              }),
              null != (t = f.children) ? t : f.label
            ),
            o.createElement(
              'ul',
              { ref: v, className: 'dropdown__menu' },
              n.map(function (e, t) {
                return o.createElement(
                  u.Z,
                  (0, r.Z)(
                    {
                      isDropdownItem: !0,
                      onKeyDown: function (e) {
                        if (t === n.length - 1 && 'Tab' === e.key) {
                          e.preventDefault(), p(!1);
                          var r = m.current.nextElementSibling;
                          r && r.focus();
                        }
                      },
                      activeClassName: 'dropdown__link--active',
                    },
                    e,
                    { key: t }
                  )
                );
              })
            )
          )
        );
      }
      function g(e) {
        var t,
          n = e.items,
          s = e.className,
          f = (e.position, (0, a.Z)(e, d)),
          v = (0, c.be)(),
          g = m(n, v),
          h = (0, c.uR)({
            initialState: function () {
              return !g;
            },
          }),
          p = h.collapsed,
          b = h.toggleCollapsed,
          y = h.setCollapsed;
        return (
          (0, o.useEffect)(
            function () {
              g && y(!g);
            },
            [v, g]
          ),
          o.createElement(
            'li',
            {
              className: (0, i.Z)('menu__list-item', {
                'menu__list-item--collapsed': p,
              }),
            },
            o.createElement(
              l.O,
              (0, r.Z)(
                {
                  role: 'button',
                  className: (0, i.Z)('menu__link menu__link--sublist', s),
                },
                f,
                {
                  onClick: function (e) {
                    e.preventDefault(), b();
                  },
                }
              ),
              null != (t = f.children) ? t : f.label
            ),
            o.createElement(
              c.zF,
              { lazy: !0, as: 'ul', className: 'menu__list', collapsed: p },
              n.map(function (e, t) {
                return o.createElement(
                  u.Z,
                  (0, r.Z)(
                    {
                      mobile: !0,
                      isDropdownItem: !0,
                      onClick: f.onClick,
                      activeClassName: 'menu__link--active',
                    },
                    e,
                    { key: t }
                  )
                );
              })
            )
          )
        );
      }
      const h = function (e) {
        var t = e.mobile,
          n = void 0 !== t && t,
          r = (0, a.Z)(e, f),
          i = n ? g : v;
        return o.createElement(i, r);
      };
    },
    3824: (e, t, n) => {
      n.d(t, { Z: () => E, E: () => y });
      var r = n(1461),
        a = n(2784),
        o = n(5741),
        i = n(1691),
        c = n(7896),
        l = ['width', 'height'];
      const u = function (e) {
        var t = e.width,
          n = void 0 === t ? 20 : t,
          o = e.height,
          i = void 0 === o ? 20 : o,
          u = (0, r.Z)(e, l);
        return a.createElement(
          'svg',
          (0, c.Z)(
            {
              viewBox: '0 0 20 20',
              width: n,
              height: i,
              'aria-hidden': 'true',
            },
            u
          ),
          a.createElement('path', {
            fill: 'currentColor',
            d: 'M19.753 10.909c-.624-1.707-2.366-2.726-4.661-2.726-.09 0-.176.002-.262.006l-.016-2.063 3.525-.607c.115-.019.133-.119.109-.231-.023-.111-.167-.883-.188-.976-.027-.131-.102-.127-.207-.109-.104.018-3.25.461-3.25.461l-.013-2.078c-.001-.125-.069-.158-.194-.156l-1.025.016c-.105.002-.164.049-.162.148l.033 2.307s-3.061.527-3.144.543c-.084.014-.17.053-.151.143.019.09.19 1.094.208 1.172.018.08.072.129.188.107l2.924-.504.035 2.018c-1.077.281-1.801.824-2.256 1.303-.768.807-1.207 1.887-1.207 2.963 0 1.586.971 2.529 2.328 2.695 3.162.387 5.119-3.06 5.769-4.715 1.097 1.506.256 4.354-2.094 5.98-.043.029-.098.129-.033.207l.619.756c.08.096.206.059.256.023 2.51-1.73 3.661-4.515 2.869-6.683zm-7.386 3.188c-.966-.121-.944-.914-.944-1.453 0-.773.327-1.58.876-2.156a3.21 3.21 0 011.229-.799l.082 4.277a2.773 2.773 0 01-1.243.131zm2.427-.553l.046-4.109c.084-.004.166-.01.252-.01.773 0 1.494.145 1.885.361.391.217-1.023 2.713-2.183 3.758zm-8.95-7.668a.196.196 0 00-.196-.145h-1.95a.194.194 0 00-.194.144L.008 16.916c-.017.051-.011.076.062.076h1.733c.075 0 .099-.023.114-.072l1.008-3.318h3.496l1.008 3.318c.016.049.039.072.113.072h1.734c.072 0 .078-.025.062-.076-.014-.05-3.083-9.741-3.494-11.04zm-2.618 6.318l1.447-5.25 1.447 5.25H3.226z',
          })
        );
      };
      var s = n(7614),
        d = n(9650);
      const f = 'iconLanguage_3XGH';
      var m = ['mobile', 'dropdownItemsBefore', 'dropdownItemsAfter'];
      function v(e) {
        var t = e.mobile,
          n = e.dropdownItemsBefore,
          o = e.dropdownItemsAfter,
          l = (0, r.Z)(e, m),
          v = (0, s.Z)().i18n,
          g = v.currentLocale,
          h = v.locales,
          p = v.localeConfigs,
          b = (0, d.l5)();
        function y(e) {
          return p[e].label;
        }
        var E = h.map(function (e) {
            var t =
              'pathname://' + b.createUrl({ locale: e, fullyQualified: !1 });
            return {
              isNavLink: !0,
              label: y(e),
              to: t,
              target: '_self',
              autoAddBaseUrl: !1,
              className: e === g ? 'dropdown__link--active' : '',
              style: { textTransform: 'capitalize' },
            };
          }),
          w = [].concat(n, E, o),
          _ = t ? 'Languages' : y(g);
        return a.createElement(
          i.Z,
          (0, c.Z)({}, l, {
            href: '#',
            mobile: t,
            label: a.createElement(
              'span',
              null,
              a.createElement(u, { className: f }),
              a.createElement('span', null, _)
            ),
            items: w,
          })
        );
      }
      var g = n(5594);
      function h(e) {
        return e.mobile ? null : a.createElement(g.Z, null);
      }
      var p = ['type'],
        b = {
          default: function () {
            return o.Z;
          },
          localeDropdown: function () {
            return v;
          },
          search: function () {
            return h;
          },
          dropdown: function () {
            return i.Z;
          },
          docsVersion: function () {
            return n(6542).Z;
          },
          docsVersionDropdown: function () {
            return n(7316).Z;
          },
          doc: function () {
            return n(9960).Z;
          },
        };
      var y = function (e) {
        return e ? 'menu__link--active' : 'navbar__link--active';
      };
      function E(e) {
        var t = e.type,
          n = (0, r.Z)(e, p),
          o = (function (e, t) {
            return e && 'default' !== e ? e : t ? 'dropdown' : 'default';
          })(t, void 0 !== n.items),
          i = (function (e) {
            var t = b[e];
            if (!t)
              throw new Error(
                'No NavbarItem component found for type "' + e + '".'
              );
            return t();
          })(o);
        return a.createElement(i, n);
      }
    },
    759: (e, t, n) => {
      n.d(t, { Z: () => c });
      var r = n(2784),
        a = n(6566),
        o = n(9650),
        i = n(77);
      function c(e) {
        var t = e.title,
          n = e.description,
          c = e.keywords,
          l = e.image,
          u = e.children,
          s = (0, o.pe)(t),
          d = (0, i.C)().withBaseUrl,
          f = l ? d(l, { absolute: !0 }) : void 0;
        return r.createElement(
          a.Z,
          null,
          t && r.createElement('title', null, s),
          t && r.createElement('meta', { property: 'og:title', content: s }),
          n && r.createElement('meta', { name: 'description', content: n }),
          n &&
            r.createElement('meta', { property: 'og:description', content: n }),
          c &&
            r.createElement('meta', {
              name: 'keywords',
              content: Array.isArray(c) ? c.join(',') : c,
            }),
          f && r.createElement('meta', { property: 'og:image', content: f }),
          f && r.createElement('meta', { name: 'twitter:image', content: f }),
          u
        );
      }
    },
    8077: (e, t, n) => {
      n.d(t, { Z: () => r });
      const r = n(2784).createContext(void 0);
    },
    5513: (e, t, n) => {
      n.d(t, { Z: () => d });
      var r = n(7896),
        a = n(1461),
        o = n(2784),
        i = n(6277),
        c = n(9741),
        l = n(6097);
      const u = {
        themedImage: 'themedImage_2dpp',
        'themedImage--light': 'themedImage--light_2yWi',
        'themedImage--dark': 'themedImage--dark_2O_X',
      };
      var s = ['sources', 'className', 'alt'];
      const d = function (e) {
        var t = (0, c.Z)(),
          n = (0, l.Z)().isDarkTheme,
          d = e.sources,
          f = e.className,
          m = e.alt,
          v = void 0 === m ? '' : m,
          g = (0, a.Z)(e, s),
          h = t ? (n ? ['dark'] : ['light']) : ['light', 'dark'];
        return o.createElement(
          o.Fragment,
          null,
          h.map(function (e) {
            return o.createElement(
              'img',
              (0, r.Z)(
                {
                  key: e,
                  src: d[e],
                  alt: v,
                  className: (0, i.Z)(u.themedImage, u['themedImage--' + e], f),
                },
                g
              )
            );
          })
        );
      };
    },
    5200: (e, t, n) => {
      n.d(t, {
        Iw: () => r.Iw,
        gA: () => r.gA,
        zu: () => r.zu,
        _r: () => r._r,
        Jo: () => r.Jo,
        zh: () => r.zh,
        yW: () => r.yW,
        gB: () => r.gB,
      });
      var r = n(583);
    },
    6097: (e, t, n) => {
      n.d(t, { Z: () => o });
      var r = n(2784),
        a = n(8077);
      const o = function () {
        var e = (0, r.useContext)(a.Z);
        if (null == e)
          throw new Error(
            '"useThemeContext" is used outside of "Layout" component. Please see https://docusaurus.io/docs/api/themes/configuration#usethemecontext.'
          );
        return e;
      };
    },
    1233: (e, t, n) => {
      n.d(t, { Z: () => u });
      var r = n(2784),
        a = n(1263),
        o = 'desktop',
        i = 'mobile',
        c = 'ssr';
      function l() {
        return a.Z.canUseDOM ? (window.innerWidth > 996 ? o : i) : c;
      }
      const u = function () {
        var e = (0, r.useState)(function () {
            return l();
          }),
          t = e[0],
          n = e[1];
        return (
          (0, r.useEffect)(function () {
            function e() {
              n(l());
            }
            return (
              window.addEventListener('resize', e),
              function () {
                window.removeEventListener('resize', e),
                  clearTimeout(undefined);
              }
            );
          }, []),
          t
        );
      };
    },
    9650: (e, t, n) => {
      n.d(t, {
        pl: () => me,
        zF: () => B,
        HX: () => g,
        PO: () => G,
        L5: () => ae,
        Cv: () => Y,
        Cn: () => q,
        OC: () => Ze,
        kM: () => ce,
        WA: () => u,
        os: () => h,
        Mg: () => y,
        _f: () => s,
        bc: () => v,
        l5: () => f,
        nT: () => ve,
        uR: () => O,
        J: () => ie,
        Rb: () => he,
        be: () => ge,
        SL: () => C,
        g8: () => K,
        D9: () => Z,
        RF: () => Se,
        DA: () => _e,
        Si: () => Ee,
        LU: () => a,
        pe: () => E,
      });
      var r = n(7614);
      function a() {
        return (0, r.Z)().siteConfig.themeConfig;
      }
      var o = 'localStorage';
      function i(e) {
        if ((void 0 === e && (e = o), 'undefined' == typeof window))
          throw new Error(
            'Browser storage is not available on Node.js/Docusaurus SSR process.'
          );
        if ('none' === e) return null;
        try {
          return window[e];
        } catch (n) {
          return (
            (t = n),
            c ||
              (console.warn(
                'Docusaurus browser storage is not available.\nPossible reasons: running Docusaurus in an iframe, in an incognito browser session, or using too strict browser privacy settings.',
                t
              ),
              (c = !0)),
            null
          );
        }
        var t;
      }
      var c = !1;
      var l = {
        get: function () {
          return null;
        },
        set: function () {},
        del: function () {},
      };
      var u = function (e, t) {
        if ('undefined' == typeof window)
          return (function (e) {
            function t() {
              throw new Error(
                'Illegal storage API usage for storage key "' +
                  e +
                  '".\nDocusaurus storage APIs are not supposed to be called on the server-rendering process.\nPlease only call storage APIs in effects and event handlers.'
              );
            }
            return { get: t, set: t, del: t };
          })(e);
        var n = i(null == t ? void 0 : t.persistence);
        return null === n
          ? l
          : {
              get: function () {
                return n.getItem(e);
              },
              set: function (t) {
                return n.setItem(e, t);
              },
              del: function () {
                return n.removeItem(e);
              },
            };
      };
      function s(e) {
        void 0 === e && (e = o);
        var t = i(e);
        if (!t) return [];
        for (var n = [], r = 0; r < t.length; r += 1) {
          var a = t.key(r);
          null !== a && n.push(a);
        }
        return n;
      }
      var d = n(4517);
      function f() {
        var e = (0, r.Z)(),
          t = e.siteConfig,
          n = t.baseUrl,
          a = t.url,
          o = e.i18n,
          i = o.defaultLocale,
          c = o.currentLocale,
          l = (0, d.TH)().pathname,
          u = c === i ? n : n.replace('/' + c + '/', '/'),
          s = l.replace(n, '');
        return {
          createUrl: function (e) {
            var t = e.locale;
            return (
              '' +
              (e.fullyQualified ? a : '') +
              (function (e) {
                return e === i ? '' + u : '' + u + e + '/';
              })(t) +
              s
            );
          },
        };
      }
      var m = /title=(["'])(.*?)\1/;
      function v(e) {
        var t, n;
        return null !==
          (n =
            null === (t = null == e ? void 0 : e.match(m)) || void 0 === t
              ? void 0
              : t[2]) && void 0 !== n
          ? n
          : '';
      }
      var g = 'default';
      function h(e, t) {
        return 'docs-' + e + '-' + t;
      }
      var p = n(5200),
        b = !!p._r,
        y = function (e, t) {
          var n = function (e) {
            return !e || (null == e ? void 0 : e.endsWith('/')) ? e : e + '/';
          };
          return n(e) === n(t);
        },
        E = function (e) {
          var t = (0, r.Z)().siteConfig,
            n = t.title,
            a = t.titleDelimiter;
          return e && e.trim().length ? e.trim() + ' ' + a + ' ' + n : n;
        },
        w = n(2784),
        _ = ['zero', 'one', 'two', 'few', 'many', 'other'];
      function k(e) {
        return _.filter(function (t) {
          return e.includes(t);
        });
      }
      k(['one', 'other']);
      function Z(e) {
        var t = (0, w.useRef)();
        return (
          (0, w.useEffect)(function () {
            t.current = e;
          }),
          t.current
        );
      }
      function C(e) {
        var t = (0, d.TH)(),
          n = Z(t);
        (0, w.useEffect)(
          function () {
            e({ location: t, previousLocation: n });
          },
          [t]
        );
      }
      var N = n(1461),
        S = n(1263),
        L = ['collapsed'],
        P = ['lazy'];
      function O(e) {
        var t = e.initialState,
          n = (0, w.useState)(null != t && t),
          r = n[0],
          a = n[1],
          o = (0, w.useCallback)(function () {
            a(function (e) {
              return !e;
            });
          }, []);
        return { collapsed: r, setCollapsed: a, toggleCollapsed: o };
      }
      var T = { display: 'none', overflow: 'hidden', height: '0px' },
        D = { display: 'block', overflow: 'visible', height: 'auto' };
      function x(e, t) {
        var n = t ? T : D;
        (e.style.display = n.display),
          (e.style.overflow = n.overflow),
          (e.style.height = n.height);
      }
      function I(e) {
        var t = e.collapsibleRef,
          n = e.collapsed,
          r = e.animation,
          a = (0, w.useRef)(!1);
        (0, w.useEffect)(
          function () {
            var e,
              o = t.current;
            function i() {
              var e,
                t,
                n = o.scrollHeight,
                a =
                  null !== (e = null == r ? void 0 : r.duration) && void 0 !== e
                    ? e
                    : (function (e) {
                        var t = e / 36;
                        return Math.round(
                          10 * (4 + 15 * Math.pow(t, 0.25) + t / 5)
                        );
                      })(n);
              return {
                transition:
                  'height ' +
                  a +
                  'ms ' +
                  (null !== (t = null == r ? void 0 : r.easing) && void 0 !== t
                    ? t
                    : 'ease-in-out'),
                height: n + 'px',
              };
            }
            function c() {
              var e = i();
              (o.style.transition = e.transition), (o.style.height = e.height);
            }
            if (!a.current) return x(o, n), void (a.current = !0);
            return (
              (o.style.willChange = 'height'),
              (e = requestAnimationFrame(function () {
                n
                  ? (c(),
                    requestAnimationFrame(function () {
                      (o.style.height = T.height),
                        (o.style.overflow = T.overflow);
                    }))
                  : ((o.style.display = 'block'),
                    requestAnimationFrame(function () {
                      c();
                    }));
              })),
              function () {
                return cancelAnimationFrame(e);
              }
            );
          },
          [t, n, r]
        );
      }
      function A(e) {
        if (!S.Z.canUseDOM) return e ? T : D;
      }
      function j(e) {
        var t = e.as,
          n = void 0 === t ? 'div' : t,
          r = e.collapsed,
          a = e.children,
          o = e.animation,
          i = e.onCollapseTransitionEnd,
          c = e.className,
          l = e.disableSSRStyle,
          u = (0, w.useRef)(null);
        return (
          I({ collapsibleRef: u, collapsed: r, animation: o }),
          w.createElement(
            n,
            {
              ref: u,
              style: l ? void 0 : A(r),
              onTransitionEnd: function (e) {
                'height' === e.propertyName &&
                  (x(u.current, r), null == i || i(r));
              },
              className: c,
            },
            a
          )
        );
      }
      function R(e) {
        var t = e.collapsed,
          n = (0, N.Z)(e, L),
          r = (0, w.useState)(!t),
          a = r[0],
          o = r[1];
        (0, w.useLayoutEffect)(
          function () {
            t || o(!0);
          },
          [t]
        );
        var i = (0, w.useState)(t),
          c = i[0],
          l = i[1];
        return (
          (0, w.useLayoutEffect)(
            function () {
              a && l(t);
            },
            [a, t]
          ),
          a ? w.createElement(j, Object.assign({}, n, { collapsed: c })) : null
        );
      }
      function B(e) {
        var t = e.lazy,
          n = (0, N.Z)(e, P),
          r = t ? R : j;
        return w.createElement(r, Object.assign({}, n));
      }
      var M = n(9741),
        H = n(6277);
      const U = 'details_2gKV',
        V = 'isBrowser_xSJL',
        z = 'collapsibleContent_2kUy';
      var W = ['summary', 'children'];
      function F(e) {
        return !!e && ('SUMMARY' === e.tagName || F(e.parentElement));
      }
      function X(e, t) {
        return !!e && (e === t || X(e.parentElement, t));
      }
      const G = function (e) {
        var t,
          n = e.summary,
          r = e.children,
          a = (0, N.Z)(e, W),
          o = (0, M.Z)(),
          i = (0, w.useRef)(null),
          c = O({ initialState: !a.open }),
          l = c.collapsed,
          u = c.setCollapsed,
          s = (0, w.useState)(a.open),
          d = s[0],
          f = s[1];
        return w.createElement(
          'details',
          Object.assign({}, a, {
            ref: i,
            open: d,
            'data-collapsed': l,
            className: (0, H.Z)(U, ((t = {}), (t[V] = o), t), a.className),
            onMouseDown: function (e) {
              F(e.target) && e.detail > 1 && e.preventDefault();
            },
            onClick: function (e) {
              e.stopPropagation();
              var t = e.target;
              F(t) &&
                X(t, i.current) &&
                (e.preventDefault(), l ? (u(!1), f(!0)) : u(!0));
            },
          }),
          n,
          w.createElement(
            B,
            {
              lazy: !1,
              collapsed: l,
              disableSSRStyle: !0,
              onCollapseTransitionEnd: function (e) {
                u(e), f(!e);
              },
            },
            w.createElement('div', { className: z }, r)
          )
        );
      };
      var J = (0, w.createContext)(null);
      function q(e) {
        var t = e.children;
        return w.createElement(J.Provider, { value: (0, w.useState)(null) }, t);
      }
      function Q() {
        var e = (0, w.useContext)(J);
        if (null === e)
          throw new Error(
            'MobileSecondaryMenuProvider was not used correctly, context value is null'
          );
        return e;
      }
      function K() {
        var e = Q()[0];
        if (e) {
          var t = e.component;
          return function (n) {
            return w.createElement(t, Object.assign({}, e.props, n));
          };
        }
        return function () {};
      }
      function Y(e) {
        var t,
          n = e.component,
          r = e.props,
          a = Q()[1],
          o =
            ((t = r),
            (0, w.useMemo)(function () {
              return t;
            }, [].concat(Object.keys(t), Object.values(t))));
        return (
          (0, w.useEffect)(
            function () {
              a({ component: n, props: o });
            },
            [a, n, o]
          ),
          (0, w.useEffect)(
            function () {
              return function () {
                return a(null);
              };
            },
            [a]
          ),
          null
        );
      }
      var $ = function (e) {
        return 'docs-preferred-version-' + e;
      };
      const ee = {
        save: function (e, t, n) {
          u($(e), { persistence: t }).set(n);
        },
        read: function (e, t) {
          return u($(e), { persistence: t }).get();
        },
        clear: function (e, t) {
          u($(e), { persistence: t }).del();
        },
      };
      function te(e) {
        var t = e.pluginIds,
          n = e.versionPersistence,
          r = e.allDocsData;
        var a = {};
        return (
          t.forEach(function (e) {
            a[e] = (function (e) {
              var t = ee.read(e, n);
              return r[e].versions.some(function (e) {
                return e.name === t;
              })
                ? { preferredVersionName: t }
                : (ee.clear(e, n), { preferredVersionName: null });
            })(e);
          }),
          a
        );
      }
      function ne() {
        var e = (0, p._r)(),
          t = a().docs.versionPersistence,
          n = (0, w.useMemo)(
            function () {
              return Object.keys(e);
            },
            [e]
          ),
          r = (0, w.useState)(function () {
            return (function (e) {
              var t = {};
              return (
                e.forEach(function (e) {
                  t[e] = { preferredVersionName: null };
                }),
                t
              );
            })(n);
          }),
          o = r[0],
          i = r[1];
        return (
          (0, w.useEffect)(
            function () {
              i(te({ allDocsData: e, versionPersistence: t, pluginIds: n }));
            },
            [e, t, n]
          ),
          [
            o,
            (0, w.useMemo)(
              function () {
                return {
                  savePreferredVersion: function (e, n) {
                    ee.save(e, t, n),
                      i(function (t) {
                        var r;
                        return Object.assign(
                          {},
                          t,
                          (((r = {})[e] = { preferredVersionName: n }), r)
                        );
                      });
                  },
                };
              },
              [i]
            ),
          ]
        );
      }
      var re = (0, w.createContext)(null);
      function ae(e) {
        var t = e.children;
        return b
          ? w.createElement(oe, null, t)
          : w.createElement(w.Fragment, null, t);
      }
      function oe(e) {
        var t = e.children,
          n = ne();
        return w.createElement(re.Provider, { value: n }, t);
      }
      function ie(e) {
        void 0 === e && (e = 'default');
        var t = (0, p.zh)(e),
          n = (function () {
            var e = (0, w.useContext)(re);
            if (!e)
              throw new Error(
                'Can\'t find docs preferred context, maybe you forgot to use the "DocsPreferredVersionContextProvider"?'
              );
            return e;
          })(),
          r = n[0],
          a = n[1],
          o = r[e].preferredVersionName;
        return {
          preferredVersion: o
            ? t.versions.find(function (e) {
                return e.name === o;
              })
            : null,
          savePreferredVersionName: (0, w.useCallback)(
            function (t) {
              a.savePreferredVersion(e, t);
            },
            [a]
          ),
        };
      }
      var ce = {
          page: {
            blogListPage: 'blog-list-page',
            blogPostPage: 'blog-post-page',
            blogTagsListPage: 'blog-tags-list-page',
            blogTagPostListPage: 'blog-tags-post-list-page',
            docsDocPage: 'docs-doc-page',
            docsTagsListPage: 'docs-tags-list-page',
            docsTagDocListPage: 'docs-tags-doc-list-page',
            mdxPage: 'mdx-page',
          },
          wrapper: {
            main: 'main-wrapper',
            blogPages: 'blog-wrapper',
            docsPages: 'docs-wrapper',
            mdxPages: 'mdx-wrapper',
          },
          common: {
            editThisPage: 'theme-edit-this-page',
            lastUpdated: 'theme-last-updated',
            backToTopButton: 'theme-back-to-top-button',
          },
          layout: {},
          docs: {
            docVersionBanner: 'theme-doc-version-banner',
            docVersionBadge: 'theme-doc-version-badge',
            docMarkdown: 'theme-doc-markdown',
            docTocMobile: 'theme-doc-toc-mobile',
            docTocDesktop: 'theme-doc-toc-desktop',
            docFooter: 'theme-doc-footer',
            docFooterTagsRow: 'theme-doc-footer-tags-row',
            docFooterEditMetaRow: 'theme-doc-footer-edit-meta-row',
            docSidebarMenu: 'theme-doc-sidebar-menu',
            docSidebarItemCategory: 'theme-doc-sidebar-item-category',
            docSidebarItemLink: 'theme-doc-sidebar-item-link',
            docSidebarItemCategoryLevel: function (e) {
              return 'theme-doc-sidebar-item-category-level-' + e;
            },
            docSidebarItemLinkLevel: function (e) {
              return 'theme-doc-sidebar-item-link-level-' + e;
            },
          },
          blog: {},
        },
        le = u('docusaurus.announcement.dismiss'),
        ue = u('docusaurus.announcement.id'),
        se = function () {
          return 'true' === le.get();
        },
        de = function (e) {
          return le.set(String(e));
        },
        fe = (0, w.createContext)(null),
        me = function (e) {
          var t = e.children,
            n = (function () {
              var e = a().announcementBar,
                t = (0, M.Z)(),
                n = (0, w.useState)(function () {
                  return !!t && se();
                }),
                r = n[0],
                o = n[1];
              (0, w.useEffect)(function () {
                o(se());
              }, []);
              var i = (0, w.useCallback)(function () {
                de(!0), o(!0);
              }, []);
              return (
                (0, w.useEffect)(function () {
                  if (e) {
                    var t = e.id,
                      n = ue.get();
                    'annoucement-bar' === n && (n = 'announcement-bar');
                    var r = t !== n;
                    ue.set(t), r && de(!1), (!r && se()) || o(!1);
                  }
                }, []),
                (0, w.useMemo)(
                  function () {
                    return { isActive: !!e && !r, close: i };
                  },
                  [r]
                )
              );
            })();
          return w.createElement(fe.Provider, { value: n }, t);
        },
        ve = function () {
          var e = (0, w.useContext)(fe);
          if (!e)
            throw new Error(
              'useAnnouncementBar(): AnnouncementBar not found in React context: make sure to use the AnnouncementBarProvider on top of the tree'
            );
          return e;
        };
      function ge() {
        var e = (0, r.Z)().siteConfig.baseUrl;
        return (0, d.TH)().pathname.replace(e, '/');
      }
      n(7921);
      function he(e) {
        !(function (e) {
          var t = (0, d.k6)().block,
            n = (0, w.useRef)(e);
          (0, w.useEffect)(
            function () {
              n.current = e;
            },
            [e]
          ),
            (0, w.useEffect)(
              function () {
                return t(function (e, t) {
                  return n.current(e, t);
                });
              },
              [t, n]
            );
        })(function (t, n) {
          if ('POP' === n) return e(t, n);
        });
      }
      function pe(e) {
        var t = e.getBoundingClientRect();
        return t.top === t.bottom ? pe(e.parentNode) : t;
      }
      function be(e, t) {
        var n,
          r = t.anchorTopOffset,
          a = e.find(function (e) {
            return pe(e).top >= r;
          });
        return a
          ? (function (e) {
              return e.top > 0 && e.bottom < window.innerHeight / 2;
            })(pe(a))
            ? a
            : null !== (n = e[e.indexOf(a) - 1]) && void 0 !== n
            ? n
            : null
          : e[e.length - 1];
      }
      function ye() {
        var e = (0, w.useRef)(0),
          t = a().navbar.hideOnScroll;
        return (
          (0, w.useEffect)(
            function () {
              e.current = t
                ? 0
                : document.querySelector('.navbar').clientHeight;
            },
            [t]
          ),
          e
        );
      }
      const Ee = function (e) {
        var t = (0, w.useRef)(void 0),
          n = ye();
        (0, w.useEffect)(
          function () {
            if (!e) return function () {};
            var r = e.linkClassName,
              a = e.linkActiveClassName,
              o = e.minHeadingLevel,
              i = e.maxHeadingLevel;
            function c() {
              var e = (function (e) {
                  return Array.from(document.getElementsByClassName(e));
                })(r),
                c = (function (e) {
                  for (
                    var t = e.minHeadingLevel,
                      n = e.maxHeadingLevel,
                      r = [],
                      a = t;
                    a <= n;
                    a += 1
                  )
                    r.push('h' + a + '.anchor');
                  return Array.from(document.querySelectorAll(r.join()));
                })({ minHeadingLevel: o, maxHeadingLevel: i }),
                l = be(c, { anchorTopOffset: n.current }),
                u = e.find(function (e) {
                  return (
                    l &&
                    l.id ===
                      (function (e) {
                        return decodeURIComponent(
                          e.href.substring(e.href.indexOf('#') + 1)
                        );
                      })(e)
                  );
                });
              e.forEach(function (e) {
                !(function (e, n) {
                  var r;
                  n
                    ? (t.current &&
                        t.current !== e &&
                        (null === (r = t.current) ||
                          void 0 === r ||
                          r.classList.remove(a)),
                      e.classList.add(a),
                      (t.current = e))
                    : e.classList.remove(a);
                })(e, e === u);
              });
            }
            return (
              document.addEventListener('scroll', c),
              document.addEventListener('resize', c),
              c(),
              function () {
                document.removeEventListener('scroll', c),
                  document.removeEventListener('resize', c);
              }
            );
          },
          [e, n]
        );
      };
      function we(e) {
        var t = e.toc,
          n = e.minHeadingLevel,
          r = e.maxHeadingLevel;
        return t.flatMap(function (e) {
          var t = we({
            toc: e.children,
            minHeadingLevel: n,
            maxHeadingLevel: r,
          });
          return (function (e) {
            return e.level >= n && e.level <= r;
          })(e)
            ? [Object.assign({}, e, { children: t })]
            : t;
        });
      }
      function _e(e) {
        var t = e.toc,
          n = e.minHeadingLevel,
          r = e.maxHeadingLevel;
        return (0, w.useMemo)(
          function () {
            return we({ toc: t, minHeadingLevel: n, maxHeadingLevel: r });
          },
          [t, n, r]
        );
      }
      var ke = (0, w.createContext)(void 0);
      function Ze(e) {
        var t,
          n = e.children;
        return w.createElement(
          ke.Provider,
          {
            value:
              ((t = (0, w.useRef)(!0)),
              (0, w.useMemo)(function () {
                return {
                  scrollEventsEnabledRef: t,
                  enableScrollEvents: function () {
                    t.current = !0;
                  },
                  disableScrollEvents: function () {
                    t.current = !1;
                  },
                };
              }, [])),
          },
          n
        );
      }
      function Ce() {
        var e = (0, w.useContext)(ke);
        if (null == e)
          throw new Error(
            '"useScrollController" is used but no context provider was found in the React tree.'
          );
        return e;
      }
      var Ne = function () {
        return S.Z.canUseDOM
          ? { scrollX: window.pageXOffset, scrollY: window.pageYOffset }
          : null;
      };
      function Se(e, t) {
        void 0 === t && (t = []);
        var n = Ce().scrollEventsEnabledRef,
          r = (0, w.useRef)(Ne()),
          a = function () {
            if (n.current) {
              var t = Ne();
              e && e(t, r.current), (r.current = t);
            }
          };
        (0, w.useEffect)(function () {
          var e = { passive: !0 };
          return (
            a(),
            window.addEventListener('scroll', a, e),
            function () {
              return window.removeEventListener('scroll', a, e);
            }
          );
        }, t);
      }
    },
    1025: (e, t) => {
      Object.defineProperty(t, '__esModule', { value: !0 }),
        (t.default = function (e, t) {
          var n = t.trailingSlash,
            r = t.baseUrl;
          if (e.startsWith('#')) return e;
          if (void 0 === n) return e;
          var a,
            o = e.split(/[#?]/)[0],
            i =
              '/' === o || o === r
                ? o
                : ((a = o),
                  n
                    ? (function (e) {
                        return e.endsWith('/') ? e : e + '/';
                      })(a)
                    : (function (e) {
                        return e.endsWith('/') ? e.slice(0, -1) : e;
                      })(a));
          return e.replace(o, i);
        });
    },
    958: function (e, t, n) {
      var r =
        (this && this.__importDefault) ||
        function (e) {
          return e && e.__esModule ? e : { default: e };
        };
      Object.defineProperty(t, '__esModule', { value: !0 }),
        (t.uniq = t.applyTrailingSlash = void 0);
      var a = n(1025);
      Object.defineProperty(t, 'applyTrailingSlash', {
        enumerable: !0,
        get: function () {
          return r(a).default;
        },
      });
      var o = n(2217);
      Object.defineProperty(t, 'uniq', {
        enumerable: !0,
        get: function () {
          return r(o).default;
        },
      });
    },
    2217: (e, t) => {
      Object.defineProperty(t, '__esModule', { value: !0 }),
        (t.default = function (e) {
          return Array.from(new Set(e));
        });
    },
    6277: (e, t, n) => {
      function r(e) {
        var t,
          n,
          a = '';
        if ('string' == typeof e || 'number' == typeof e) a += e;
        else if ('object' == typeof e)
          if (Array.isArray(e))
            for (t = 0; t < e.length; t++)
              e[t] && (n = r(e[t])) && (a && (a += ' '), (a += n));
          else for (t in e) e[t] && (a && (a += ' '), (a += t));
        return a;
      }
      function a() {
        for (var e, t, n = 0, a = ''; n < arguments.length; )
          (e = arguments[n++]) && (t = r(e)) && (a && (a += ' '), (a += t));
        return a;
      }
      n.d(t, { Z: () => a });
    },
    5163: (e, t, n) => {
      n.r(t),
        n.d(t, {
          __extends: () => a,
          __assign: () => o,
          __rest: () => i,
          __decorate: () => c,
          __param: () => l,
          __metadata: () => u,
          __awaiter: () => s,
          __generator: () => d,
          __createBinding: () => f,
          __exportStar: () => m,
          __values: () => v,
          __read: () => g,
          __spread: () => h,
          __spreadArrays: () => p,
          __spreadArray: () => b,
          __await: () => y,
          __asyncGenerator: () => E,
          __asyncDelegator: () => w,
          __asyncValues: () => _,
          __makeTemplateObject: () => k,
          __importStar: () => C,
          __importDefault: () => N,
          __classPrivateFieldGet: () => S,
          __classPrivateFieldSet: () => L,
        });
      var r = function (e, t) {
        return (
          (r =
            Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array &&
              function (e, t) {
                e.__proto__ = t;
              }) ||
            function (e, t) {
              for (var n in t)
                Object.prototype.hasOwnProperty.call(t, n) && (e[n] = t[n]);
            }),
          r(e, t)
        );
      };
      function a(e, t) {
        if ('function' != typeof t && null !== t)
          throw new TypeError(
            'Class extends value ' + String(t) + ' is not a constructor or null'
          );
        function n() {
          this.constructor = e;
        }
        r(e, t),
          (e.prototype =
            null === t
              ? Object.create(t)
              : ((n.prototype = t.prototype), new n()));
      }
      var o = function () {
        return (
          (o =
            Object.assign ||
            function (e) {
              for (var t, n = 1, r = arguments.length; n < r; n++)
                for (var a in (t = arguments[n]))
                  Object.prototype.hasOwnProperty.call(t, a) && (e[a] = t[a]);
              return e;
            }),
          o.apply(this, arguments)
        );
      };
      function i(e, t) {
        var n = {};
        for (var r in e)
          Object.prototype.hasOwnProperty.call(e, r) &&
            t.indexOf(r) < 0 &&
            (n[r] = e[r]);
        if (null != e && 'function' == typeof Object.getOwnPropertySymbols) {
          var a = 0;
          for (r = Object.getOwnPropertySymbols(e); a < r.length; a++)
            t.indexOf(r[a]) < 0 &&
              Object.prototype.propertyIsEnumerable.call(e, r[a]) &&
              (n[r[a]] = e[r[a]]);
        }
        return n;
      }
      function c(e, t, n, r) {
        var a,
          o = arguments.length,
          i =
            o < 3
              ? t
              : null === r
              ? (r = Object.getOwnPropertyDescriptor(t, n))
              : r;
        if ('object' == typeof Reflect && 'function' == typeof Reflect.decorate)
          i = Reflect.decorate(e, t, n, r);
        else
          for (var c = e.length - 1; c >= 0; c--)
            (a = e[c]) &&
              (i = (o < 3 ? a(i) : o > 3 ? a(t, n, i) : a(t, n)) || i);
        return o > 3 && i && Object.defineProperty(t, n, i), i;
      }
      function l(e, t) {
        return function (n, r) {
          t(n, r, e);
        };
      }
      function u(e, t) {
        if ('object' == typeof Reflect && 'function' == typeof Reflect.metadata)
          return Reflect.metadata(e, t);
      }
      function s(e, t, n, r) {
        return new (n || (n = Promise))(function (a, o) {
          function i(e) {
            try {
              l(r.next(e));
            } catch (t) {
              o(t);
            }
          }
          function c(e) {
            try {
              l(r.throw(e));
            } catch (t) {
              o(t);
            }
          }
          function l(e) {
            var t;
            e.done
              ? a(e.value)
              : ((t = e.value),
                t instanceof n
                  ? t
                  : new n(function (e) {
                      e(t);
                    })).then(i, c);
          }
          l((r = r.apply(e, t || [])).next());
        });
      }
      function d(e, t) {
        var n,
          r,
          a,
          o,
          i = {
            label: 0,
            sent: function () {
              if (1 & a[0]) throw a[1];
              return a[1];
            },
            trys: [],
            ops: [],
          };
        return (
          (o = { next: c(0), throw: c(1), return: c(2) }),
          'function' == typeof Symbol &&
            (o[Symbol.iterator] = function () {
              return this;
            }),
          o
        );
        function c(o) {
          return function (c) {
            return (function (o) {
              if (n) throw new TypeError('Generator is already executing.');
              for (; i; )
                try {
                  if (
                    ((n = 1),
                    r &&
                      (a =
                        2 & o[0]
                          ? r.return
                          : o[0]
                          ? r.throw || ((a = r.return) && a.call(r), 0)
                          : r.next) &&
                      !(a = a.call(r, o[1])).done)
                  )
                    return a;
                  switch (((r = 0), a && (o = [2 & o[0], a.value]), o[0])) {
                    case 0:
                    case 1:
                      a = o;
                      break;
                    case 4:
                      return i.label++, { value: o[1], done: !1 };
                    case 5:
                      i.label++, (r = o[1]), (o = [0]);
                      continue;
                    case 7:
                      (o = i.ops.pop()), i.trys.pop();
                      continue;
                    default:
                      if (
                        !((a = i.trys),
                        (a = a.length > 0 && a[a.length - 1]) ||
                          (6 !== o[0] && 2 !== o[0]))
                      ) {
                        i = 0;
                        continue;
                      }
                      if (3 === o[0] && (!a || (o[1] > a[0] && o[1] < a[3]))) {
                        i.label = o[1];
                        break;
                      }
                      if (6 === o[0] && i.label < a[1]) {
                        (i.label = a[1]), (a = o);
                        break;
                      }
                      if (a && i.label < a[2]) {
                        (i.label = a[2]), i.ops.push(o);
                        break;
                      }
                      a[2] && i.ops.pop(), i.trys.pop();
                      continue;
                  }
                  o = t.call(e, i);
                } catch (c) {
                  (o = [6, c]), (r = 0);
                } finally {
                  n = a = 0;
                }
              if (5 & o[0]) throw o[1];
              return { value: o[0] ? o[1] : void 0, done: !0 };
            })([o, c]);
          };
        }
      }
      var f = Object.create
        ? function (e, t, n, r) {
            void 0 === r && (r = n),
              Object.defineProperty(e, r, {
                enumerable: !0,
                get: function () {
                  return t[n];
                },
              });
          }
        : function (e, t, n, r) {
            void 0 === r && (r = n), (e[r] = t[n]);
          };
      function m(e, t) {
        for (var n in e)
          'default' === n ||
            Object.prototype.hasOwnProperty.call(t, n) ||
            f(t, e, n);
      }
      function v(e) {
        var t = 'function' == typeof Symbol && Symbol.iterator,
          n = t && e[t],
          r = 0;
        if (n) return n.call(e);
        if (e && 'number' == typeof e.length)
          return {
            next: function () {
              return (
                e && r >= e.length && (e = void 0),
                { value: e && e[r++], done: !e }
              );
            },
          };
        throw new TypeError(
          t ? 'Object is not iterable.' : 'Symbol.iterator is not defined.'
        );
      }
      function g(e, t) {
        var n = 'function' == typeof Symbol && e[Symbol.iterator];
        if (!n) return e;
        var r,
          a,
          o = n.call(e),
          i = [];
        try {
          for (; (void 0 === t || t-- > 0) && !(r = o.next()).done; )
            i.push(r.value);
        } catch (c) {
          a = { error: c };
        } finally {
          try {
            r && !r.done && (n = o.return) && n.call(o);
          } finally {
            if (a) throw a.error;
          }
        }
        return i;
      }
      function h() {
        for (var e = [], t = 0; t < arguments.length; t++)
          e = e.concat(g(arguments[t]));
        return e;
      }
      function p() {
        for (var e = 0, t = 0, n = arguments.length; t < n; t++)
          e += arguments[t].length;
        var r = Array(e),
          a = 0;
        for (t = 0; t < n; t++)
          for (var o = arguments[t], i = 0, c = o.length; i < c; i++, a++)
            r[a] = o[i];
        return r;
      }
      function b(e, t, n) {
        if (n || 2 === arguments.length)
          for (var r, a = 0, o = t.length; a < o; a++)
            (!r && a in t) ||
              (r || (r = Array.prototype.slice.call(t, 0, a)), (r[a] = t[a]));
        return e.concat(r || Array.prototype.slice.call(t));
      }
      function y(e) {
        return this instanceof y ? ((this.v = e), this) : new y(e);
      }
      function E(e, t, n) {
        if (!Symbol.asyncIterator)
          throw new TypeError('Symbol.asyncIterator is not defined.');
        var r,
          a = n.apply(e, t || []),
          o = [];
        return (
          (r = {}),
          i('next'),
          i('throw'),
          i('return'),
          (r[Symbol.asyncIterator] = function () {
            return this;
          }),
          r
        );
        function i(e) {
          a[e] &&
            (r[e] = function (t) {
              return new Promise(function (n, r) {
                o.push([e, t, n, r]) > 1 || c(e, t);
              });
            });
        }
        function c(e, t) {
          try {
            (n = a[e](t)).value instanceof y
              ? Promise.resolve(n.value.v).then(l, u)
              : s(o[0][2], n);
          } catch (r) {
            s(o[0][3], r);
          }
          var n;
        }
        function l(e) {
          c('next', e);
        }
        function u(e) {
          c('throw', e);
        }
        function s(e, t) {
          e(t), o.shift(), o.length && c(o[0][0], o[0][1]);
        }
      }
      function w(e) {
        var t, n;
        return (
          (t = {}),
          r('next'),
          r('throw', function (e) {
            throw e;
          }),
          r('return'),
          (t[Symbol.iterator] = function () {
            return this;
          }),
          t
        );
        function r(r, a) {
          t[r] = e[r]
            ? function (t) {
                return (n = !n)
                  ? { value: y(e[r](t)), done: 'return' === r }
                  : a
                  ? a(t)
                  : t;
              }
            : a;
        }
      }
      function _(e) {
        if (!Symbol.asyncIterator)
          throw new TypeError('Symbol.asyncIterator is not defined.');
        var t,
          n = e[Symbol.asyncIterator];
        return n
          ? n.call(e)
          : ((e = v(e)),
            (t = {}),
            r('next'),
            r('throw'),
            r('return'),
            (t[Symbol.asyncIterator] = function () {
              return this;
            }),
            t);
        function r(n) {
          t[n] =
            e[n] &&
            function (t) {
              return new Promise(function (r, a) {
                (function (e, t, n, r) {
                  Promise.resolve(r).then(function (t) {
                    e({ value: t, done: n });
                  }, t);
                })(r, a, (t = e[n](t)).done, t.value);
              });
            };
        }
      }
      function k(e, t) {
        return (
          Object.defineProperty
            ? Object.defineProperty(e, 'raw', { value: t })
            : (e.raw = t),
          e
        );
      }
      var Z = Object.create
        ? function (e, t) {
            Object.defineProperty(e, 'default', { enumerable: !0, value: t });
          }
        : function (e, t) {
            e.default = t;
          };
      function C(e) {
        if (e && e.__esModule) return e;
        var t = {};
        if (null != e)
          for (var n in e)
            'default' !== n &&
              Object.prototype.hasOwnProperty.call(e, n) &&
              f(t, e, n);
        return Z(t, e), t;
      }
      function N(e) {
        return e && e.__esModule ? e : { default: e };
      }
      function S(e, t, n, r) {
        if ('a' === n && !r)
          throw new TypeError('Private accessor was defined without a getter');
        if ('function' == typeof t ? e !== t || !r : !t.has(e))
          throw new TypeError(
            'Cannot read private member from an object whose class did not declare it'
          );
        return 'm' === n ? r : 'a' === n ? r.call(e) : r ? r.value : t.get(e);
      }
      function L(e, t, n, r, a) {
        if ('m' === r) throw new TypeError('Private method is not writable');
        if ('a' === r && !a)
          throw new TypeError('Private accessor was defined without a setter');
        if ('function' == typeof t ? e !== t || !a : !t.has(e))
          throw new TypeError(
            'Cannot write private member to an object whose class did not declare it'
          );
        return 'a' === r ? a.call(e, n) : a ? (a.value = n) : t.set(e, n), n;
      }
    },
  },
]);
