import React from 'react';
import BlogPostPage from '@theme-original/BlogPostPage';

import './styles.module.css';

export default function BlogPostPageWrapper(props) {
  return (
    <>
      <BlogPostPage {...props} />
    </>
  );
}
