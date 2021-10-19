'use strict';
(self.webpackChunk = self.webpackChunk || []).push([
  [765],
  {
    7378: (e, i, t) => {
      t.r(i),
        t.d(i, {
          frontMatter: () => r,
          contentTitle: () => p,
          metadata: () => l,
          toc: () => u,
          default: () => m,
        });
      var n = t(7896),
        s = t(1461),
        o = (t(2784), t(876)),
        a = ['components'],
        r = { sidebar_position: 2 },
        p = 'Composing units',
        l = {
          unversionedId: 'operations-with-numbers/composing-units',
          id: 'operations-with-numbers/composing-units',
          isDocsHomePage: !1,
          title: 'Composing units',
          description:
            'Units can be simple, like in 4 apples, but it also can be composed:',
          source: '@site/docs/operations-with-numbers/composing-units.md',
          sourceDirName: 'operations-with-numbers',
          slug: '/operations-with-numbers/composing-units',
          permalink: '/docs/docs/operations-with-numbers/composing-units',
          editUrl:
            'https://github.com/decipad/decipad/edit/main/apps/docs/docs/operations-with-numbers/composing-units.md',
          tags: [],
          version: 'current',
          sidebarPosition: 2,
          frontMatter: { sidebar_position: 2 },
          sidebar: 'tutorialSidebar',
          previous: {
            title: 'Basic arithmetic functions',
            permalink:
              '/docs/docs/operations-with-numbers/basic-arithmetic-functions',
          },
        },
        u = [],
        c = { toc: u };
      function m(e) {
        var i = e.components,
          t = (0, s.Z)(e, a);
        return (0, o.kt)(
          'wrapper',
          (0, n.Z)({}, c, t, { components: i, mdxType: 'MDXLayout' }),
          (0, o.kt)('h1', { id: 'composing-units' }, 'Composing units'),
          (0, o.kt)(
            'p',
            null,
            'Units can be simple, like in ',
            (0, o.kt)('inlineCode', { parentName: 'p' }, '4 apples'),
            ', but it also can be composed:'
          ),
          (0, o.kt)(
            'pre',
            null,
            (0, o.kt)(
              'code',
              {
                parentName: 'pre',
                className: 'language-deci',
                metastring: 'live',
                live: !0,
              },
              '40 miles/hours\n'
            )
          ),
          (0, o.kt)(
            'p',
            null,
            'When operating over numbers with units, Deci will try to compute the units of the new values occordingly. For instance, when multiplying numbers, Deci will also multiply the units:'
          ),
          (0, o.kt)(
            'pre',
            null,
            (0, o.kt)(
              'code',
              {
                parentName: 'pre',
                className: 'language-deci',
                metastring: 'live',
                live: !0,
              },
              'speed = 40 miles/hours\ndistance = speed * 4 hours\n'
            )
          ),
          (0, o.kt)(
            'blockquote',
            null,
            (0, o.kt)(
              'p',
              { parentName: 'blockquote' },
              "Note: in the example above we're using variables to hold values.\nTo declare a variable and assign it a value you can simply type ",
              (0, o.kt)(
                'inlineCode',
                { parentName: 'p' },
                'variable_name = value'
              ),
              '.'
            )
          ),
          (0, o.kt)('p', null, 'The same goes for division:'),
          (0, o.kt)(
            'pre',
            null,
            (0, o.kt)(
              'code',
              {
                parentName: 'pre',
                className: 'language-deci',
                metastring: 'live',
                live: !0,
              },
              'distance = 40 miles\nduration = 2 hours\nspeed = distance / duration\n'
            )
          )
        );
      }
      m.isMDXComponent = !0;
    },
  },
]);
