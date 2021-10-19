'use strict';
(self.webpackChunk = self.webpackChunk || []).push([
  [553],
  {
    5708: (e, t, n) => {
      n.r(t),
        n.d(t, {
          frontMatter: () => l,
          contentTitle: () => o,
          metadata: () => u,
          toc: () => c,
          default: () => g,
        });
      var a = n(7896),
        i = n(1461),
        s = (n(2784), n(876)),
        r = ['components'],
        l = { sidebar_position: 1 },
        o = 'Deci language intro',
        u = {
          unversionedId: 'language',
          id: 'language',
          isDocsHomePage: !1,
          title: 'Deci language intro',
          description:
            "Let's discover The Deci language in less than 5 minutes.",
          source: '@site/docs/language.md',
          sourceDirName: '.',
          slug: '/language',
          permalink: '/docs/docs/language',
          editUrl:
            'https://github.com/decipad/decipad/edit/main/apps/docs/docs/language.md',
          tags: [],
          version: 'current',
          sidebarPosition: 1,
          frontMatter: { sidebar_position: 1 },
          sidebar: 'tutorialSidebar',
          next: {
            title: 'Basic arithmetic functions',
            permalink:
              '/docs/docs/operations-with-numbers/basic-arithmetic-functions',
          },
        },
        c = [
          {
            value: 'Numbers and units',
            id: 'numbers-and-units',
            children: [],
            level: 2,
          },
        ],
        d = { toc: c };
      function g(e) {
        var t = e.components,
          n = (0, i.Z)(e, r);
        return (0, s.kt)(
          'wrapper',
          (0, a.Z)({}, d, n, { components: t, mdxType: 'MDXLayout' }),
          (0, s.kt)('h1', { id: 'deci-language-intro' }, 'Deci language intro'),
          (0, s.kt)(
            'p',
            null,
            "Let's discover The ",
            (0, s.kt)(
              'strong',
              { parentName: 'p' },
              'Deci language in less than 5 minutes'
            ),
            '.'
          ),
          (0, s.kt)(
            'p',
            null,
            'In this tutorial you will be able to try the Deci language by typing into our interactive editor and watch the results.'
          ),
          (0, s.kt)('h2', { id: 'numbers-and-units' }, 'Numbers and units'),
          (0, s.kt)(
            'p',
            null,
            'In Deci you can express simple integer numbers like this:'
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
              '42\n'
            )
          ),
          (0, s.kt)('p', null, 'You can also specify the units of a number:'),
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
              '12 bananas\n'
            )
          ),
          (0, s.kt)('p', null, 'Quantities can also be fractional:'),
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
              '2.5 coconuts\n'
            )
          )
        );
      }
      g.isMDXComponent = !0;
    },
  },
]);
