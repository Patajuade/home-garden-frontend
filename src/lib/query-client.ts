import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { paths } from "@/lib/paths";
import { RequestError } from "@/lib/send";

const MAX_RETRIES = 3;

function shouldRetry(failures: number, error: Error) {
  const isRefused = error instanceof RequestError && error.status < 500;
  return !isRefused && failures < MAX_RETRIES;
}

function leaveWhenSessionEnds(error: Error) {
  if (error instanceof RequestError && error.status === 401) {
    window.location.replace(paths.login);
  }
}

function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({ onError: leaveWhenSessionEnds }),
    mutationCache: new MutationCache({ onError: leaveWhenSessionEnds }),
    defaultOptions: {
      queries: {
        retry: shouldRetry,
        networkMode: "always",
        refetchOnReconnect: true,
      },
      mutations: { networkMode: "always" },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (typeof window === "undefined") return createQueryClient();
  browserQueryClient ??= createQueryClient();
  return browserQueryClient;
}
