import React, { forwardRef } from "react";

export type UrlObject = {
  pathname?: string;
  query?: Record<string, string | number | boolean | readonly (string | number | boolean)[] | undefined>;
  hash?: string;
};

export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string | UrlObject;
  as?: string | UrlObject;
  replace?: boolean;
  scroll?: boolean;
  shallow?: boolean;
  prefetch?: boolean;
  legacyBehavior?: boolean;
  passHref?: boolean;
}

function formatUrl(url: string | UrlObject): string {
  if (typeof url === "string") return url;
  let str = url.pathname ?? "";
  if (url.query) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(url.query)) {
      if (value !== undefined) {
        if (Array.isArray(value)) {
          for (const v of value) params.append(key, String(v));
        } else {
          params.append(key, String(value));
        }
      }
    }
    const queryString = params.toString();
    if (queryString) {
      str += (str.includes("?") ? "&" : "?") + queryString;
    }
  }
  if (url.hash) {
    str += url.hash.startsWith("#") ? url.hash : `#${url.hash}`;
  }
  return str;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  {
    href,
    as,
    replace,
    scroll,
    shallow,
    prefetch,
    legacyBehavior,
    passHref,
    children,
    onClick,
    ...rest
  },
  ref
) {
  const hrefString = formatUrl(href);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) {
      onClick(e);
    }
    if (
      !e.defaultPrevented &&
      e.button === 0 &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.shiftKey &&
      !e.altKey &&
      (!rest.target || rest.target === "_self")
    ) {
      if (replace) {
        e.preventDefault();
        window.location.replace(hrefString);
      }
    }
  };

  return (
    <a ref={ref} href={hrefString} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
});

export default Link;
