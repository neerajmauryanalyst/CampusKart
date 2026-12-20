import { createContext, useContext, useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { refresh, reason } from "../services/api";
const Context = createContext();
export const useMarket = () => useContext(Context);
export function Market({ children }) {
  const [user, set] = useState(),
    [auth, ask] = useState(false),
    [notice, notify] = useState("");
  const cache = useQueryClient();
  useEffect(() => {
    const update = (e) => {
      set(e.detail);
      cache.clear();
    };
    window.addEventListener("session", update);
    refresh();
    return () => window.removeEventListener("session", update);
  }, []);
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => notify(""), 3600);
      return () => clearTimeout(id);
    }
  }, [notice]);
  async function act(fn, after) {
    if (!user) return ask(true);
    try {
      await fn();
      cache.invalidateQueries();
      after?.();
    } catch (e) {
      notify(reason(e));
    }
  }
  return (
    <Context.Provider value={{ user, auth, ask, act, notify }}>
      {children}
      {notice && (
        <div role="status" className="toast">
          {notice}
        </div>
      )}
    </Context.Provider>
  );
}
