import React from 'react';
import Desktop from '@theme-original/BlogSidebar/Desktop';

import { useBlogPost } from '@docusaurus/theme-common/internal';

import {
  PageMetadata,
  HtmlClassNameProvider,
  ThemeClassNames,
} from '@docusaurus/theme-common';

import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { translate } from '@docusaurus/Translate';

import styles from './styles.module.css';

export default function DesktopWrapper(props) {
  return (
    <>
      <aside className="col col--3">
        <nav
          className={clsx(styles.sidebar, 'thin-scrollbar')}
          aria-label={translate({
            id: 'theme.blog.sidebar.navAriaLabel',
            message: 'Blog recent posts navigation',
            description: 'The ARIA label for recent posts in the blog sidebar',
          })}
        >
          <div className={clsx(styles.sidebarItemTitle, 'margin-bottom--md')}>
            {props.sidebar.title}
          </div>
          <ul className={clsx(styles.sidebarItemList, 'clean-list')}>
            {props.sidebar.items.map((item) => (
              <li key={item.permalink} className={styles.sidebarItem}>
                <Link
                  isNavLink
                  to={item.permalink}
                  className={styles.sidebarItemLink}
                  activeClassName={styles.sidebarItemLinkActive}
                >
                  {item.tags[0].label === 'New' ? (
                    <>
                      {item.title}
                      <br></br>
                      <time
                        dateTime={item.date}
                        itemProp="datePublished"
                        style={{
                          color: 'darkgray',
                          fontSize: '0.8em',
                          fontWeight: '400',
                        }}
                      >
                        New: {item.formattedDate}
                      </time>
                    </>
                  ) : (
                    <>
                    <time style={{
                          color: 'darkgray',
                          fontSize: '0.8em',
                          fontWeight: '400',
                    }}> Fixes: {item.formattedDate}</time>
                    </>
                  )}
                </Link>
              </li>
            ))}

            {console.log(props.sidebar)}
          </ul>
        </nav>
      </aside>
    </>
  );
}
