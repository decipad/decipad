import React from 'react';
import Link from '@docusaurus/Link';
import { NavbarSecondaryMenuFiller } from '@docusaurus/theme-common';
import type { Props } from '@theme/BlogSidebar/Mobile';

function BlogSidebarMobileSecondaryMenu({ sidebar }: Props): JSX.Element {
  return (
    <ul className="menu__list">
      {sidebar.items.map((item) => (
        <li
          key={item.permalink}
          className="menu__list-item"
          style={{
            flexDirection: 'column',
            alignItems: 'flex-start',
          }}
        >
          <Link
            isNavLink
            to={item.permalink}
            className="menu__link"
            activeClassName="menu__link--active"
          >
            {item.tags[0].label === 'New' ? (
              <>
                {item.title}
                <time
                  dateTime={item.date}
                  itemProp="datePublished"
                  style={{
                    color: 'darkgray',
                    fontSize: '0.8em',
                    fontWeight: '400',
                  }}
                >
                  {item.formattedDate}
                </time>
              </>
            ) : (
              <>Fixes and Improvements
                              <time
                  dateTime={item.date}
                  itemProp="datePublished"
                  style={{
                    color: 'darkgray',
                    fontSize: '0.8em',
                    fontWeight: '400',
                  }}
                >{item.formattedDate}</time>
              </>
            )}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function MobileWrapper(props) {
  return (
    <NavbarSecondaryMenuFiller
      component={BlogSidebarMobileSecondaryMenu}
      props={props}
    />
  );
}
