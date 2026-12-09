"use client";

import { forwardRef, type AnchorHTMLAttributes } from "react";
import { useDemoRouter } from "./navigation";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string | { pathname?: string };
  prefetch?: boolean;
};

/** Stand-in for next/link: keeps clicks inside the demo instead of leaving the page. */
const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, prefetch: _p, onClick, ...rest }, ref) {
  const { navigate } = useDemoRouter();
  const url = typeof href === "string" ? href : href.pathname || "/";
  const external = /^https?:|^mailto:/.test(url);
  return (
    <a
      ref={ref}
      href={url}
      {...rest}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || external) return;
        e.preventDefault();
        navigate(url);
      }}
    />
  );
});

export default Link;
