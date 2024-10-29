import { useEffect, useRef } from 'react';

const sanctionedAttributes = ['data-radix-popper-content-wrapper'];

export const useFixDomFromPlugins = () => {
  const alerted = useRef(false);

  useEffect(() => {
    const timeout = setInterval(() => {
      const allRootDivs = document.querySelectorAll('body > div');
      for (const rootDiv of allRootDivs) {
        if (rootDiv.attributes.getNamedItem('id')?.value !== 'root') {
          if (sanctionedAttributes.some((attr) => rootDiv.hasAttribute(attr))) {
            continue;
          }
          // eslint-disable-next-line no-console
          console.warn(
            'useFixDomFromPlugins: removing root div',
            rootDiv.outerHTML
          );
          if (!alerted.current) {
            // eslint-disable-next-line no-alert
            alert(
              "It looks like you're running a plugin that changes this app...\nWe're going to try to fix this, but some plugins can break Decipad..."
            );
            alerted.current = true;
          }
          rootDiv.parentNode?.removeChild(rootDiv);
        }
      }
    }, 2000);

    return () => clearInterval(timeout);
  }, []);
};
