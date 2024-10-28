import { useEffect, useRef } from 'react';

export const useFixDomFromPlugins = () => {
  const alerted = useRef(false);

  useEffect(() => {
    const timeout = setInterval(() => {
      const allRootDivs = document.querySelectorAll('body > div');
      for (const rootDiv of allRootDivs) {
        if (rootDiv.attributes.getNamedItem('id')?.value !== 'root') {
          rootDiv.parentNode?.removeChild(rootDiv);
          if (!alerted.current) {
            // eslint-disable-next-line no-alert
            alert(
              "It looks like you're running a plugin that changes this app...\nWe're going to try to fix this, but some plugins can break the Decipad app..."
            );
            alerted.current = true;
          }
        }
      }
    }, 2000);

    return () => clearInterval(timeout);
  }, []);
};
