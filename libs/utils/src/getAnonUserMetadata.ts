export const getAnonUserMetadata = async (
  stableIdentifierFromSession?: string
): Promise<
  | {
      country: string;
      device: string;
      browser: string;
      stableIdentifier: string;
      language: string;
    }
  | Record<string, never>
> => {
  // TODO: Enable before merging, I have do not track which prevents me from testing
  const doNotTrackEnabled = false; // navigator.doNotTrack === '1';

  // If tracking is not allowed, return an empty object
  if (doNotTrackEnabled) {
    return {};
  }

  // Initialize metadata object with default values
  const metadata = {
    country: 'Unknown',
    device: 'Unknown',
    browser: 'Unknown',
    language: 'Unknown',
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

  const getCountryFromLanguage = (): string => {
    const lang = navigator.languages[0] || 'Unknown-Unknown';
    const countryCode = lang.split('-')[1];
    return countryCode ? countryCode.toUpperCase() : 'Unknown';
  };

  metadata.language = getCountryFromLanguage();

  try {
    // TODO: Pay for this service before launch and merging
    const response = await fetch('http://ip-api.com/json/');
    const data = (await response.json()) as { country?: string };
    metadata.country = data.country || 'Unknown';
  } catch (error) {
    metadata.country = 'Unknown';
  }

  // Generate or retrieve a persistent stable identifier
  const getStableIdentifier = (): string => {
    let storedIdentifier = localStorage.getItem('stableIdentifier');
    if (!storedIdentifier) {
      // eslint-disable-next-line no-bitwise
      storedIdentifier = (~~(Math.random() * 1e9)).toString(36);
      localStorage.setItem('stableIdentifier', storedIdentifier);
    }
    return storedIdentifier;
  };

  if (stableIdentifierFromSession) {
    metadata.stableIdentifier = `session:${stableIdentifierFromSession}`;
  } else {
    const hash = `incognito:${metadata.device}_${metadata.browser}_${metadata.language}`;
    metadata.stableIdentifier = `${hash}_${getStableIdentifier()}`;
  }

  return metadata;
};
