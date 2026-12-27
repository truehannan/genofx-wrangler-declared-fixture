// Declared in wrangler.toml: a D1 database (created and migrated by GenofX), a KV namespace, and a secret.
export default {
  async fetch(request: Request, env: any): Promise<Response> {
    const url = new URL(request.url);
    // behind a Pages site the same routes answer under /api (the site proxies /api/* to this function)
    if (url.pathname.startsWith("/api/")) url.pathname = url.pathname.slice(4);
    if (url.pathname === "/notes") {
      const r = await env.DB.prepare("SELECT id, body FROM notes ORDER BY id").all();
      return Response.json({ notes: r.results });
    }
    if (url.pathname === "/kv") {
      await env.CACHE.put("hello", "kv works");
      return Response.json({ value: await env.CACHE.get("hello") });
    }
    if (url.pathname === "/secret") {
      const token = await env.API_TOKEN.get();
      return Response.json({ secret_set: token !== null });
    }
    if (url.pathname === "/files") {
      await env.FILES.put("hello.txt", "bucket works");
      const o = await env.FILES.get("hello.txt");
      return Response.json({ value: o ? await o.text() : null });
    }
    return Response.json({ name: "wr-fixture" });
  },
};
