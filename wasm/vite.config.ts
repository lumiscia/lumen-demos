import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";

/** Whether an MP4 has a sound track: a `hdlr` box whose handler type is `soun`. */
function hasAudio(path: string): boolean {
  const bytes = readFileSync(path);
  for (let at = bytes.indexOf("hdlr"); at !== -1; at = bytes.indexOf("hdlr", at + 4)) {
    if (bytes.toString("latin1", at + 12, at + 16) === "soun") return true;
  }
  return false;
}

/** Serves `@lumen-demos/<id>`'s `output/render.mp4` at `/renders/<id>.mp4`, with ranges. */
function renders(): Plugin {
  return {
    name: "native-renders",
    configureServer(server) {
      server.middlewares.use("/renders", (request, response, next) => {
        const id = request.url?.match(/^\/([a-z0-9-]+(?:\.[0-9]+)*)\.mp4$/)?.[1];
        const path =
          id && resolve(import.meta.dirname, "node_modules/@lumen-demos", id, "output/render.mp4");
        if (!path || !existsSync(path)) return next();
        const size = statSync(path).size;
        const [start = 0, end = size - 1] = (request.headers.range?.match(/\d*/g) ?? [])
          .filter(Boolean)
          .map(Number);
        response.setHeader("Content-Type", "video/mp4");
        response.setHeader("Accept-Ranges", "bytes");
        if (request.method === "HEAD")
          response.setHeader("X-Has-Audio", hasAudio(path) ? "1" : "0");
        if (request.headers.range) {
          response.statusCode = 206;
          response.setHeader("Content-Range", `bytes ${start}-${end}/${size}`);
        }
        response.setHeader("Content-Length", end - start + 1);
        createReadStream(path, { start, end }).pipe(response);
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), renders()],
  publicDir: false,
  build: { target: "esnext" },
  server: {
    port: 5176,
    allowedHosts: [".ts.net"],
    strictPort: true,
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin",
      "Cross-Origin-Embedder-Policy": "require-corp",
    },
  },
});
