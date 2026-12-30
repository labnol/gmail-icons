type ExtensionApi = typeof chrome;

/**
 * Returns the promise-based WebExtension API.
 * Firefox exposes `browser`; Chromium-based browsers expose `chrome`.
 */
export function extensionApi(): ExtensionApi {
  const globals = globalThis as unknown as {
    browser?: ExtensionApi;
    chrome?: ExtensionApi;
  };
  const api = globals.browser ?? globals.chrome;
  if (!api) {
    throw new Error('WebExtension APIs are not available in this context.');
  }
  return api;
}
