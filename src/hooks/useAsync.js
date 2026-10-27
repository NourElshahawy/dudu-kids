import { useCallback, useEffect, useState } from "react";

/**
 * Runs an async function and tracks its state.
 * const { data, loading, error, reload } = useAsync(() => getProducts({ category }), [category]);
 * Results of an outdated call (deps changed meanwhile) are ignored.
 */
export default function useAsync(asyncFunction, deps = []) {
  const [state, setState] = useState({ data: undefined, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    setState((previous) => ({ ...previous, loading: true, error: null }));

    asyncFunction().then(
      (data) => current && setState({ data, loading: false, error: null }),
      (error) => current && setState({ data: undefined, loading: false, error })
    );

    return () => {
      current = false;
    };
    // the caller controls when to re-run through `deps`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const reload = useCallback(() => setAttempt((count) => count + 1), []);

  return { ...state, reload };
}
