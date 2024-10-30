export const getAnonUserMetadata = async (): Promise<
  | { city: string; device: string; browser: string; stableIdentifier: string }
  | {}
> => {
  const doNotTrackEnabled = navigator.doNotTrack === '1';

  // If tracking is not allowed, return an empty object
  if (doNotTrackEnabled) {
    return {};
  }

  // Initialize metadata object with default values
  const metadata = {
    city: 'Unknown',
    device: 'Unknown',
    browser: 'Unknown',
    stableIdentifier: 'Unknown',
  };

  if (typeof window === 'undefined') {
    return metadata;
  }

  const { userAgent } = navigator;

  // Helper function to determine the browser name
  const getBrowserName = (ua: string): string => {
    if (ua.includes('Firefox')) return 'Mozilla Firefox';
    if (ua.includes('SamsungBrowser')) return 'Samsung Internet';
    if (ua.includes('Opera') || ua.includes('OPR')) return 'Opera';
    if (ua.includes('Edge')) return 'Microsoft Edge (Legacy)';
    if (ua.includes('Edg')) return 'Microsoft Edge';
    if (ua.includes('Chrome')) return 'Google Chrome';
    if (ua.includes('Safari')) return 'Apple Safari';
    return 'Unknown';
  };

  metadata.browser = getBrowserName(userAgent);

  // Determine device type based on user agent
  metadata.device = /Mobi|Android/i.test(userAgent)
    ? 'Mobile'
    : /Tablet|iPad/i.test(userAgent)
    ? 'Tablet'
    : 'Desktop';

  // Attempt to retrieve location via browser geolocation permissions, falling back to IP if denied
  const getLocation = async (): Promise<void> => {
    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // If geolocation succeeds, set city and resolve without fallback
          metadata.city = `${position.coords.latitude.toFixed(
            2
          )}, ${position.coords.longitude.toFixed(2)}`;
          resolve();
        },
        async () => {
          // Only if geolocation fails, fall back to IP-based location
          try {
            const response = await fetch('https://ip-api.com/json/');
            const data = await response.json();
            metadata.city = data.city || 'Unknown';
          } catch (error) {
            metadata.city = 'Unknown';
          }
          resolve();
        }
      );
    });
  };

  await getLocation();

  // Generate or retrieve a persistent stable identifier
  const getStableIdentifier = (): string => {
    let storedIdentifier = localStorage.getItem('stableIdentifier');
    if (!storedIdentifier) {
      storedIdentifier = crypto.randomUUID();
      localStorage.setItem('stableIdentifier', storedIdentifier);
    }
    return storedIdentifier;
  };

  const hash = btoa(`${metadata.device}_${metadata.browser}`);
  metadata.stableIdentifier = `${hash}_${getStableIdentifier()}`;

  console.log(metadata);
  return metadata;
};
