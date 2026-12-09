"use client";

/*
 * Stand-in for next/navigation inside the Tachy demo. The real app routes
 * between pages; here "navigation" just swaps which demo page is showing.
 */
import { createContext, useContext, useMemo } from "react";

export const DEMO_PAGES = ["/dashboard", "/invoices", "/clients"] as const;

type DemoRouterValue = { path: string; navigate: (href: string) => void };

export const DemoRouterContext = createContext<DemoRouterValue>({ path: "/dashboard", navigate: () => {} });

export function useDemoRouter() {
  return useContext(DemoRouterContext);
}

export function usePathname() {
  return useDemoRouter().path.split("?")[0];
}

export function useSearchParams() {
  const { path } = useDemoRouter();
  return useMemo(() => new URLSearchParams(path.split("?")[1] || ""), [path]);
}

export function useRouter() {
  const { navigate } = useDemoRouter();
  return {
    push: navigate,
    replace: navigate,
    prefetch: (_href?: string) => {},
    refresh: () => {},
    back: () => {},
    forward: () => {},
  };
}

export function notFound(): never {
  throw new Error("notFound");
}
