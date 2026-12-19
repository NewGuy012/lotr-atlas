import indexHtml from "./client/index.html";

const rawPort = Number(process.env.PORT);
const port =
  Number.isInteger(rawPort) && rawPort >= 1 && rawPort <= 65535
    ? rawPort
    : 3000;

const server = Bun.serve({
  hostname: "127.0.0.1",
  port,
  routes: {
    "/*": indexHtml,
  },
  development: {
    hmr: true,
    console: true,
  },
});

console.log(`Middle-earth Atlas dev server listening at ${server.url}`);
