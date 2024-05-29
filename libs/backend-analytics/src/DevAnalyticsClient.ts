/* eslint-disable no-console */
import type { CoreAnalytics } from '@segment/analytics-core';
import EventEmitter from 'events';

// Analytics client for development environment
export class DevAnalyticsClient extends EventEmitter implements CoreAnalytics {
  track(...args: unknown[]) {
    console.debug('DevAnalyticsClient: tracking', args);
  }
  page(...args: unknown[]) {
    console.debug('DevAnalyticsClient: page', args);
  }
  identify(...args: unknown[]) {
    console.debug('DevAnalyticsClient: identify', args);
  }
  group(...args: unknown[]) {
    console.debug('DevAnalyticsClient: group', args);
  }
  alias(...args: unknown[]) {
    console.debug('DevAnalyticsClient: alias', args);
  }
  screen(...args: unknown[]) {
    console.debug('DevAnalyticsClient: screen', args);
  }
  register(...plugins: unknown[]) {
    console.debug('DevAnalyticsClient: register', plugins);
    return Promise.resolve();
  }
  deregister(...plugins: unknown[]) {
    console.debug('DevAnalyticsClient: deregister', plugins);
    return Promise.resolve();
  }
  closeAndFlush() {
    return Promise.resolve();
  }
  flush() {
    return Promise.resolve();
  }
  VERSION = '1.0.0';
}
