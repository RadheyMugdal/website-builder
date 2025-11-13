"use client";

import { createTRPCContext } from "@trpc/tanstack-react-query";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import type { ReactNode } from "react";
import type { AppRouter } from "@/server/routers/_app";
import { makeTRPCClient } from "./client";

const {
  TRPCProvider: BaseTRPCProvider,
  useTRPC,
  useTRPCClient,
} = createTRPCContext<AppRouter>();

export { useTRPC, useTRPCClient };

function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;
let browserTRPCClient: ReturnType<typeof makeTRPCClient> | undefined;

function getQueryClient() {
  if (typeof window === "undefined") {
    return makeQueryClient();
  }

  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }

  return browserQueryClient;
}

function getTRPCClient() {
  if (typeof window === "undefined") {
    return makeTRPCClient();
  }

  if (!browserTRPCClient) {
    browserTRPCClient = makeTRPCClient();
  }

  return browserTRPCClient;
}

export function TRPCProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(() => getQueryClient());
  const [trpcClient] = useState(() => getTRPCClient());

  return (
    <QueryClientProvider client={queryClient}>
      <BaseTRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        {children}
      </BaseTRPCProvider>
    </QueryClientProvider>
  );
}
