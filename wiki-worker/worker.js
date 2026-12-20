import redirects from "./redirects.json";
import removed from "./removed.json";

async function notFound(url, assets, fallback = new Response("Not Found", { status: 404 })) {
  const lang = url.pathname.match(/^\/([a-z]{2})\//)?.[1];
  for (const page of lang ? [`/${lang}/404`, "/404"] : ["/404"]) {
    const response = await assets.fetch(new URL(page, url));
    if (response.ok) return new Response(response.body, { status: 404, headers: response.headers });
  }
  return fallback;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/" || url.pathname === "/index.html") {
      const lang = url.searchParams.get("lang");
      const localized = lang === "zh" || lang === "ja" || lang === "ko";
      if (localized || lang === "en" || url.pathname === "/index.html") {
        url.pathname = localized ? `/${lang}/` : "/";
        if (localized || lang === "en") url.searchParams.delete("lang");
        return Response.redirect(url.toString(), 301);
      }
    }
    const key = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
    if (removed.includes(key)) return notFound(url, env.ASSETS);
    const target = Object.hasOwn(redirects, key) ? redirects[key] : null;
    if (target) {
      const location = new URL(target, url);
      location.search = url.search;
      return Response.redirect(location.toString(), 301);
    }
    const response = await env.ASSETS.fetch(request);
    if (response.status === 307 || response.status === 308) {
      return new Response(null, { status: 301, headers: { Location: response.headers.get("Location") } });
    }
    if (response.status !== 404) return response;
    return notFound(url, env.ASSETS, response);
  },
};
