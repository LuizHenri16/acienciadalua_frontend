export interface RemoteImagePattern {
  protocol: "http" | "https";
  hostname: string;
  port?: string;
  pathname: string;
}

export function buildUploadRemotePatterns(
  publicApiUrl: string | undefined,
  nodeEnv: string | undefined,
): RemoteImagePattern[] {
  const patterns: RemoteImagePattern[] = [
    {
      protocol: "https",
      hostname: "api.acienciadalua.com.br",
      pathname: "/uploads/**",
    },
  ];

  if (publicApiUrl) {
    try {
      const parsed = new URL(publicApiUrl);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        const protocol = parsed.protocol === "https:" ? "https" : "http";
        const candidate: RemoteImagePattern = {
          protocol,
          hostname: parsed.hostname,
          ...(parsed.port ? { port: parsed.port } : {}),
          pathname: "/uploads/**",
        };

        const alreadyExists = patterns.some(
          (item) =>
            item.protocol === candidate.protocol &&
            item.hostname === candidate.hostname &&
            (item.port ?? "") === (candidate.port ?? "") &&
            item.pathname === candidate.pathname,
        );

        if (!alreadyExists) {
          patterns.push(candidate);
        }
      }
    } catch {
      // Ignore malformed NEXT_PUBLIC_API_URL values during config loading.
    }
  }

  if (nodeEnv !== "production") {
    for (const hostname of ["localhost", "127.0.0.1"]) {
      const alreadyExists = patterns.some(
        (item) => item.protocol === "http" && item.hostname === hostname && !item.port,
      );
      if (!alreadyExists) {
        patterns.push({
          protocol: "http",
          hostname,
          pathname: "/uploads/**",
        });
      }
    }
  }

  return patterns;
}
