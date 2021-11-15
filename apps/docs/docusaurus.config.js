// eslint-disable-next-line import/no-extraneous-dependencies
const lightCodeTheme = require('prism-react-renderer/themes/github').default;
// eslint-disable-next-line import/no-extraneous-dependencies
const darkCodeTheme = require('prism-react-renderer/themes/dracula').default;

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Deci',
  tagline: 'Making sense out of numbers',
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
        language: {
          sidebarPath: require.resolve('./sidebars.js'),
          // Please change this to your repo.
          editUrl: 'https://github.com/decipad/decipad/edit/main/apps/docs/',
          routeBasePath: '/',
        },
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          // Please change this to your repo.
          editUrl: 'https://github.com/decipad/decipad/edit/main/apps/docs/',
          routeBasePath: '/',
        },
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
      }),
    ],
  ],

  themes: ['./src/lib/deci-language-live-codeblock'],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      navbar: {
        title: 'Deci',
        logo: {
          alt: 'Deci',
          src: 'img/deci-logo-brand.png',
        },
        items: [
          {
            href: '/docs/language/start',
            position: 'left',
            label: 'Language',
          },
          {
            href: 'https://dev.decipad.com/playground',
            label: 'Playground',
            position: 'left',
          },
          {
            href: 'https://github.com/decipad/decipad',
            label: 'GitHub',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Docs',
            items: [
              {
                label: 'Deci language',
                to: '/docs/language/start',
              },
            ],
          },
          {
            title: 'Community',
            items: [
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
                label: 'GitHub',
                href: 'https://github.com/decipad',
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
    }),
};

module.exports = config;
