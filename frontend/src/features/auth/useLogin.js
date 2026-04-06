import { useState } from "react";
import { useAuth } from "../../contexts/AuthContext";

export function useLogin() {
  const { login } = useAuth();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (credentials) => {
    setLoading(true);
    setError("");

    try {
      return await login(credentials);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error ? caughtError.message : "לא ניתן להתחבר.",
      );
      throw caughtError;
    } finally {
      setLoading(false);
    }
  };

  return { submit, loading, error };
}
