import { copyFile, mkdir } from "node:fs/promises";

const directory = new URL("../docs/", import.meta.url);
await mkdir(directory, { recursive: true });
await copyFile(new URL("../dist/volunteer-card.html", import.meta.url), new URL("index.html", directory));
