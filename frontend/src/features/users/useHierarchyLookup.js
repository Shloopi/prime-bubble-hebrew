import { useEffect, useState } from "react";
import { fetchHierarchyOptions } from "./usersService";

export function useHierarchyLookup() {
  const [search, setSearch] = useState("");
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadOptions = async () => {
      setLoading(true);
      setError("");
      try {
        const result = await fetchHierarchyOptions(search);
        if (!active) {
          return;
        }
        setOptions(result.hierarchies ?? []);
      } catch (caughtError) {
        if (!active) {
          return;
        }
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Unable to load hierarchy options.",
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadOptions();

    return () => {
      active = false;
    };
  }, [search]);

  return {
    search,
    setSearch,
    options,
    loading,
    error,
  };
}
