export const requestAnimationFramePromise = (fn: () => void): Promise<void> => {
  return new Promise((resolve, reject) => {
    window.requestAnimationFrame(() => {
      try {
        fn();
        resolve();
      } catch (err) {
        reject(err);
      }
    });
  });
};
