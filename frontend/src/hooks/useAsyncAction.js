import { useState } from "react";

export function useAsyncAction(action) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(null);

  const execute = async (...args) => {
    setLoading(true);
    setError("");
    try {
      const result = await action(...args);
      setData(result);
      return result;
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unexpected error";
      setError(message);
      throw caughtError;
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setError("");
    setData(null);
  };

  const setErrorMessage = (message) => {
    setError(message);
  };

  return { execute, loading, error, data, reset, setErrorMessage };
}
