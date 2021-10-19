'use strict';
(self.webpackChunk = self.webpackChunk || []).push([
  [572],
  {
    8233: (e, t, i) => {
      i.r(t),
        i.d(t, {
          frontMatter: () => r,
          contentTitle: () => c,
          metadata: () => u,
          toc: () => l,
          default: () => m,
        });
      var n = i(7896),
        a = i(1461),
        s = (i(2784), i(876)),
        o = ['components'],
        r = { sidebar_position: 1 },
        c = 'Basic arithmetic functions',
        u = {
          unversionedId: 'operations-with-numbers/basic-arithmetic-functions',
          id: 'operations-with-numbers/basic-arithmetic-functions',
          isDocsHomePage: !1,
          title: 'Basic arithmetic functions',
          description:
            'In the Deci language you can do all the basic arithmetic operations with numbers you would expect:',
          source:
            '@site/docs/operations-with-numbers/basic-arithmetic-functions.md',
          sourceDirName: 'operations-with-numbers',
          slug: '/operations-with-numbers/basic-arithmetic-functions',
          permalink:
            '/docs/docs/operations-with-numbers/basic-arithmetic-functions',
          editUrl:
            'https://github.com/decipad/decipad/edit/main/apps/docs/docs/operations-with-numbers/basic-arithmetic-functions.md',
          tags: [],
          version: 'current',
          sidebarPosition: 1,
          frontMatter: { sidebar_position: 1 },
          sidebar: 'tutorialSidebar',
          previous: {
            title: 'Deci language intro',
            permalink: '/docs/docs/language',
          },
          next: {
            title: 'Composing units',
            permalink: '/docs/docs/operations-with-numbers/composing-units',
          },
        },
        l = [],
        p = { toc: l };
      function m(e) {
        var t = e.components,
          i = (0, a.Z)(e, o);
        return (0, s.kt)(
          'wrapper',
          (0, n.Z)({}, p, i, { components: t, mdxType: 'MDXLayout' }),
          (0, s.kt)(
            'h1',
            { id: 'basic-arithmetic-functions' },
            'Basic arithmetic functions'
          ),
          (0, s.kt)(
            'p',
            null,
            'In the Deci language you can do all the basic arithmetic operations with numbers you would expect:'
          ),
          (0, s.kt)(
            'pre',
            null,
            (0, s.kt)(
              'code',
              {
                parentName: 'pre',
                className: 'language-deci',
                metastring: 'live',
                live: !0,
              },
              '3 + 5 / 2 * 4 - 7\n'
            )
          ),
          (0, s.kt)(
            'p',
            null,
            'When you have numbers with units, these operations also result in numbers with units:'
          ),
          (0, s.kt)(
            'pre',
            null,
            (0, s.kt)(
              'code',
              {
                parentName: 'pre',
                className: 'language-deci',
                metastring: 'live',
                live: !0,
              },
              '7 oranges + 2 oranges\n'
            )
          ),
          (0, s.kt)(
            'p',
            null,
            'Depending on the operations, the units must match. For instance, when adding or subtracting, the units in the numbers should be the same.'
          ),
          (0, s.kt)(
            'p',
            null,
            'Here you can see what happens when you try to add numbers with different units:'
          ),
          (0, s.kt)(
            'pre',
            null,
            (0, s.kt)(
              'code',
              {
                parentName: 'pre',
                className: 'language-deci',
                metastring: 'live',
                live: !0,
              },
              '5 apples + 5 oranges\n'
            )
          ),
          (0, s.kt)(
            'p',
            null,
            "But if you're adding or subtracting two numbers, you can omit the units in one of them:"
          ),
          (0, s.kt)(
            'pre',
            null,
            (0, s.kt)(
              'code',
              {
                parentName: 'pre',
                className: 'language-deci',
                metastring: 'live',
                live: !0,
              },
              '5 apples - 2\n'
            )
          ),
          (0, s.kt)(
            'p',
            null,
            'Deci tries its best to match plural and singular units:'
          ),
          (0, s.kt)(
            'pre',
            null,
            (0, s.kt)(
              'code',
              {
                parentName: 'pre',
                className: 'language-deci',
                metastring: 'live',
                live: !0,
              },
              '5 bananas + 1 banana\n'
            )
          )
        );
      }
      m.isMDXComponent = !0;
    },
  },
]);
