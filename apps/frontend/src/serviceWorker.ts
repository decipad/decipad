export const serviceWorker = () => {
  if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
    window.addEventListener('load', async () => {
      // eslint-disable-next-line no-console
      console.log('registering service worker...');
      try {
        await navigator.serviceWorker.register('/service-worker.js');
      } catch (err) {
        console.error('error registering service worker:', err);
      }
    });
  }
};
