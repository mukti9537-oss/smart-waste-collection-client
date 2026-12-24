// Disable caching for client-side API data requests so background refetches stay fresh.
const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
const nativeFetch = window.fetch.bind(window);

window.fetch = (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const isApiRequest = url.startsWith(apiBaseUrl) || url.startsWith("/api/");
  if (!isApiRequest || init?.cache) return nativeFetch(input, init);
  return nativeFetch(input, { ...init, cache: "no-store" });
};
