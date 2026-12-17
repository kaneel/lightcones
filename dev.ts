import { watch } from "node:fs";
import { buildSite } from "./build";

const PORT = 3000;
const DEV_URL = `http://localhost:${PORT}`;
const clients = new Set<ReadableStreamDefaultController>();

await buildSite(DEV_URL).catch((err) => {
  console.error("Build error:", err);
})

watch(`./src/`, async (e, file) => {
  console.log(`File changed: ${file}. Rebuilding...`);
  try {
    await buildSite(DEV_URL).catch((err) => console.error("Build error:", err));
    for (const client of clients) client.enqueue("data: reload\n\n");
  } catch (err) {
    console.error("Build error:", err);
  }
});

const reloadSnippet = `<script>new EventSource("/__reload").onmessage=()=>location.reload()</script>`;

Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);

    if (url.pathname === "/members.json") {
      const file = Bun.file("dist/members.json");
      if (!(await file.exists())) return new Response("Not found", { status: 404 });
      return new Response(file, {
        headers: { "Access-Control-Allow-Origin": "*" },
      });
    }

    if (url.pathname === "/__reload") {
      let ctrl!: ReadableStreamDefaultController;

      return new Response(
        new ReadableStream({
          start(c) {
            clients.delete(ctrl);
            ctrl = c;
            clients.add(c);
            console.log("Client connected for reload");
          },
          cancel() {
            clients.delete(ctrl);
            console.log("Client deleted");
          },
        }),
        { headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" } }
      );
    }

    const filePath = url.pathname === "/" ? "dist/index.html" : `dist${url.pathname}`;
    const file = Bun.file(filePath);
    if (!(await file.exists())) return new Response("Not found", { status: 404 });

    if (filePath.endsWith(".html")) {
      return new Response((await file.text()) + reloadSnippet, {
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    }

    return new Response(file, {
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  },
});

console.log(`Dev server running at ${DEV_URL}`);
