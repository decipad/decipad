const lightCodeTheme = require('prism-react-renderer/themes/github').default;
const darkCodeTheme = require('prism-react-renderer/themes/dracula').default;

const plugins = [];
if (process.env.NEXT_PUBLIC_ANALYTICS_WRITE_KEY) {
  plugins.push([
    'docusaurus-plugin-segment',
    {
      apiKey: process.env.NEXT_PUBLIC_ANALYTICS_WRITE_KEY,
    },
  ]);
}

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Decipad',
  tagline: 'Make sense of numbers',
  url: 'https://decipad.com',
  baseUrl: '/docs/',
  onBrokenLinks: 'warn',
  onBrokenMarkdownLinks: 'warn',
  favicon: 'img/deci-logo-brand.png',
  organizationName: 'decipad', // Usually your GitHub org/user name.
  projectName: 'decipad', // Usually your repo name.

  presets: [
    [
      '@docusaurus/preset-classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          // Please change this to your repo.
          editUrl: 'https://github.com/decipad/decipad/edit/main/apps/docs',
        },
        blog: {
          showReadingTime: true,
          // Please change this to your repo.
          editUrl: 'https://github.com/decipad/decipad/edit/main/apps/docs',
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  plugins,

  themes: ['./src/lib/deci-language-live-codeblock'],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: {
        defaultMode: 'light',
        disableSwitch: false,
        respectPrefersColorScheme: false,
        switchConfig: {
          darkIcon: ' ',
          lightIcon: ' ',
        },
      },
      navbar: {
        title: 'Decipad',
        logo: {
          alt: 'Decipad',
          src: '/img/deci-logo-brand.png',
        },
        items: [
          {
            type: 'doc',
            docId: 'language/start',
            position: 'left',
            label: 'Getting started',
          },
          {
            type: 'doc',
            docId: 'examples/start',
            position: 'left',
            label: 'Examples',
          },
          { to: '/blog', label: 'Articles', position: 'left' },
          {
            href: 'https://github.com/decipad/docs',
            label: 'GitHub',
            position: 'left',
          },
        ],
      },
      footer: {
        style: 'light',
        links: [
          {
            title: 'Docs',
            items: [
              {
                label: 'Examples',
                to: '/docs/docs/examples',
              },
              {
                label: 'Technical Docs',
                to: '/docs/docs/language',
              },
              {
                label: 'Help Articles',
                to: '/docs/blog',
              },
            ],
          },
          {
            title: 'Community',
            items: [
              {
                label: 'Stack Overflow',
                href: 'https://stackoverflow.com/questions/tagged/deci',
              },
              {
                label: 'Discord',
                href: 'https://discordapp.com/invite/HwDMqwbGmc',
              },
              {
                label: 'Twitter',
                href: 'https://twitter.com/decipad',
              },
            ],
          },
          {
            title: 'More',
            items: [
              {
                label: 'Articles',
                to: '/docs/blog',
              },
              {
                label: 'GitHub',
                href: 'https://github.com/decipad/docs',
              },
            ],
          },
        ],
        copyright: `Copyright © ${new Date().getFullYear()} N1N, Ltd.`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
      },
      algolia: {
        appId: 'TV8XZ0RFSZ',
        // Public API key: it is safe to commit it
        apiKey: '79605e8d8a0277fe1804b4899df3ce42',
        indexName: 'docs.decipad.com',
      },
      segment: {
        apiKey: process.env.NEXT_PUBLIC_ANALYTICS_WRITE_KEY,
      },
    }),
};

module.exports = config;
