import { renderCloudflareHeadersFile } from "../src/security.ts";

await Bun.write("dist/client/_headers", renderCloudflareHeadersFile());
