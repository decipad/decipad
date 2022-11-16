import { createTPluginFactory } from '@decipad/editor-types';
import { EventInterceptor } from '@decipad/editor-types';
import { noop } from '@decipad/utils';

interface EventInterceptorPluginProps {
  name: string
  interceptor: EventInterceptor
}

/**
 * Create a plugin capable of intercepting some events, such as paste or pressing backspace.
 * 
 * The `interceptor` function can stop propagation, or the default behavior, or both.
 */
export const createEventInterceptorPluginFactory = ({
  name,
  interceptor
}: EventInterceptorPluginProps) => {
  return createTPluginFactory({
    key: name,
    withOverrides: editor => {
      const prevInterceptor = editor.interceptEvent ?? noop

      editor.interceptEvent = (...args) => {
        const ret = interceptor(...args)

        if (ret === false) {
          return false
        }

        return prevInterceptor(...args)
      }

      return editor
    },
  });
};
