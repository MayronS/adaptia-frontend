import { useState, useEffect, useCallback, useRef } from "react";

/**
 * Hook para buscar dados automaticamente.
 * Uso: const { data, loading, error, refetch } = useFetch(getDashboardAluno);
 * Com deps: const { data } = useFetch(() => getQuizzesTopico(id), [id]);
 */
export function useFetch(fetchFn, deps = [], skip = false) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(!skip);
  const [error,   setError]   = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const execute = useCallback(async () => {
    if (skip) return;
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      if (mountedRef.current) setData(result);
    } catch (err) {
      if (mountedRef.current) setError(err.message ?? "Erro ao carregar dados");
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skip, ...deps]);

  useEffect(() => { execute(); }, [execute]);

  return { data, loading, error, refetch: execute };
}

/**
 * Hook para ações manuais (POST, PATCH).
 * Uso: const { execute, loading, error } = useMutation(submeterTentativa);
 */
export function useMutation(mutationFn) {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);
  const [data,    setData]    = useState(null);

  const execute = useCallback(async (...args) => {
    setLoading(true);
    setError(null);
    try {
      const result = await mutationFn(...args);
      setData(result);
      return result;
    } catch (err) {
      const msg = err.message ?? "Erro na operação";
      setError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [mutationFn]);

  return { execute, loading, error, data };
}
