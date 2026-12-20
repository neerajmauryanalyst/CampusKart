import { useQuery } from "@tanstack/react-query";
import { api } from "../services/api";
import { useMarket } from "../context/Market";
export function useData(path, privateData = false) {
  const { user } = useMarket();
  return useQuery({
    queryKey: [path, user?.id],
    queryFn: async () => (await api.get(path)).data,
    enabled: !privateData || !!user,
    refetchInterval: path === "/messages" ? 6000 : false,
  });
}
