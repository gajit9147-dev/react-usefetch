import { useCallback, useEffect, useState } from 'react';

/**
 * useFetch
 *
 * Fetches JSON from `url` and reports the three states a UI cares about:
 * `data`, `loading` and `error`.
 *
 * @param {string} url - the endpoint to fetch
 * @returns {{ data: any, loading: boolean, error: Error|null, retry: () => void }}
 */
export default function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // Bumping this number re-runs the effect, which is how `retry` works.
  const [reloadKey, setReloadKey] = useState(0);

  const retry = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  // useCallback keeps the fetcher stable for a given url, so the effect below
  // only re-runs when the url (or a retry) actually changes.
  const fetchData = useCallback(
    async (signal) => {
      if (!url) {
        setData(null);
        setError(new Error('No URL was provided to useFetch.'));
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const response = await fetch(url, { signal });

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const payload = await response.json();

        // The component may have unmounted or changed the url while we waited.
        if (!signal.aborted) {
          setData(payload);
        }
      } catch (err) {
        if (err.name === 'AbortError' || signal.aborted) {
          return; // cancelled on purpose: not an error worth showing
        }
        setError(err);
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [url]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchData(controller.signal);

    // Abort the request on unmount or before the next run, so a slow response
    // can never overwrite the state of a newer one.
    return () => controller.abort();
    // reloadKey is intentionally a dependency: it is the retry trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchData, reloadKey]);

  return { data, loading, error, retry };
}
