/* eslint-disable import/no-extraneous-dependencies */
/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
import React from 'react';
import clsx from 'clsx';
import styles from './HomepageFeatures.module.css';

type FeatureItem = {
  title: string;
  image: string;
  description: JSX.Element;
};

const FeatureList: FeatureItem[] = [
  {
    title: 'Examples Gallery',
    image: '/docs/img/undraw_docusaurus_mountain.svg',
    description: (
      <ul>
        <li>Examples gallery content here</li>
        <li>Examples gallery content here</li>
      </ul>
    ),
  },
  {
    title: 'Help Articles',
    image: '/docs/img/undraw_docusaurus_tree.svg',
    description: (
      <ul>
        <li>Help articles content here</li>
        <li>Help articles content here</li>
      </ul>
    ),
  },
  {
    title: 'Technical docs',
    image: '/docs/img/undraw_docusaurus_react.svg',
    description: (
      <ul>
        <li>Technical docs content here</li>
        <li>Technical docs content here</li>
      </ul>
    ),
  },
];

function Feature({ title, image, description }: FeatureItem) {
  return (
    <div className={clsx('col col--4')}>
      <div className="text--center">
        <img className={styles.featureSvg} alt={title} src={image} />
      </div>
      <div className="text--center padding-horiz--md">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
    </div>
  );
}

export default function HomepageFeatures(): JSX.Element {
  return (
    <section className={styles.features}>
      <div className="container">
        <div className="row">
          {FeatureList.map((props, idx) => (
            <Feature key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
