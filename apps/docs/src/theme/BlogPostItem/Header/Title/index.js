import React from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import { useBlogPost } from '@docusaurus/theme-common/internal';

import styles from './styles.module.css';

export default function TitleWrapper(className) {
  const { metadata, isBlogPostPage } = useBlogPost();
  const { permalink, title, tags, formattedDate } = metadata;
  const TitleHeading = isBlogPostPage ? 'h1' : 'h2';

  return (
    <TitleHeading className={clsx(styles.title, className)} itemProp="headline">
      {isBlogPostPage ? (
        <>
          {tags[0].label === 'New' ? <>{title}</> : <>Polish: {formattedDate}</>}
        </>
      ) : (
        <Link itemProp="url" to={permalink}>
          {tags[0].label === 'New' ? <>{title}</> : <>Polish: {formattedDate}</>}
        </Link>
      )}
    </TitleHeading>
  );
}
