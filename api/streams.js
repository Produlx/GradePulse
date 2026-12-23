import { latest, parseStreams } from "../report.js";
import { extractText } from "unpdf";
let cached;
async function read(url, limit = 5 * 1024 * 1024) {
  const res = await fetch(url, {
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(9000),
  });
  if (!res.ok) throw Error("Report server " + res.status);
  let bytes = 0;
  return new Response(
    res.body.pipeThrough(
      new TransformStream({
        transform(chunk, controller) {
          bytes += chunk.byteLength;
          if (bytes > limit) throw Error("Report size limit exceeded");
          controller.enqueue(chunk);
        },
      }),
    ),
  );
}
export async function check() {
  const index = await (
    await read(
      "https://www.doenets.lk/cms/api/resources?isEnabled=1&rowCount=0&type=STAT",
    )
  ).json();
  const report = latest(index.resources);
  const key = JSON.stringify(report);
  if (cached?.key !== key) {
    const pdf = await read(report.url, 32 * 1024 * 1024);
    const { text } = await extractText(new Uint8Array(await pdf.arrayBuffer()));
    cached = { key, data: { ...report, names: parseStreams(text) } };
  }
  return cached.data;
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).end();
  }
  try {
    res.status(200).json(await check());
  } catch (e) {
    console.warn("Stream check:", e.message);
    res.status(503).json({ error: "Stream report unavailable" });
  }
}
