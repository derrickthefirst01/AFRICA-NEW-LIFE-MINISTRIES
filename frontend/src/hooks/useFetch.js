import { useCallback, useEffect, useRef, useState } from 'react';
import api, { apiError } from '../services/api';

/**
 * Small data-fetching hook for public and admin pages.
 * `url` may be null to disable the request.
 */
export default function useFetch(url, { initialData = null, enabled = true } = {}) {
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(Boolean(url && enabled));
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const latestRequest = useRef(0);

  const load = useCallback(async () => {
    if (!url || !enabled) {
      setLoading(false);
      return;
    }

    const requestId = latestRequest.current + 1;
    latestRequest.current = requestId;

    setLoading(true);
    setError('');

    try {
      const response = await api.get(url);
      if (latestRequest.current === requestId) setData(response.data);
    } catch (err) {
      if (latestRequest.current === requestId) setError(apiError(err));
    } finally {
      if (latestRequest.current === requestId) setLoading(false);
    }
  }, [url, enabled]);

  useEffect(() => {
    load();
  }, [load, reloadKey]);

  const refetch = useCallback(() => setReloadKey((key) => key + 1), []);

  return { data, loading, error, refetch, setData };
}
