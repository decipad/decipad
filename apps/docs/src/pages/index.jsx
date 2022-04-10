import React from 'react';
import { Redirect } from 'react-router-dom';

export default function Home() {
  const redirectPath = '/docs/quick-start/get-started-with-decipad';
  return <Redirect to={redirectPath} />;
}
