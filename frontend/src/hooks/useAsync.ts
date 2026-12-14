import { useCallback, useEffect, useRef, useState } from "react";

type Res<T> = { key: string; data?: T; error?: boolean };

/** Gọi hàm bất đồng bộ; `key` đổi thì tải lại. Trả về trạng thái loading, error và retry. */
export function useAsync<T>(fn: () => Promise<T>, key: string) {
  const [res, setRes] = useState<Res<T>>({ key: "" });
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  useEffect(() => {
    fnRef.current = fn;
  });
  const full = `${key}#${tick}`;
  useEffect(() => {
    let alive = true;
    fnRef
      .current()
      .then((data) => alive && setRes({ key: full, data }))
      .catch(() => alive && setRes({ key: full, error: true }));
    return () => {
      alive = false;
    };
  }, [full]);
  const retry = useCallback(() => setTick((t) => t + 1), []);
  const loading = res.key !== full;
  return { data: loading ? undefined : res.data, loading, error: !loading && !!res.error, retry };
}
