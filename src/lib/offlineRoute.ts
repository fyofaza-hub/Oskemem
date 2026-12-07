import { currentLanguage, tr } from "@/i18n/runtime";

export interface OfflineStop {
  name: string;
  address?: string;
  addressNote?: string;
  time?: string;
  note?: string;
}

function escapeHtml(value: string): string {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export function downloadOfflineRoute(title: string, stops: OfflineStop[], summary?: string) {
  const safeTitle = escapeHtml(title);
  const stopsHtml = stops.map(({ name, address, addressNote, time, note }) => `
    <li>
      ${time ? `<small>${escapeHtml(time)}</small>` : ""}
      <h2>${escapeHtml(name)}</h2>
      ${address ? `<address>${escapeHtml(address)}</address>` : ""}
      ${addressNote ? `<p>${escapeHtml(addressNote)}</p>` : ""}
      ${note ? `<p>${escapeHtml(note)}</p>` : ""}
    </li>`).join("");

  const html = `<!doctype html>
<html lang="${currentLanguage()}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'">
  <title>${safeTitle}</title>
  <style>
    :root { color-scheme: light dark; --bg:#f8f5ec; --panel:#fffdf7; --ink:#192f2b; --accent:#126456; }
    @media (prefers-color-scheme:dark) {
      :root { --bg:#112725; --panel:#18312e; --ink:#f8f3e2; --accent:#a8edd2; }
    }
    body { margin:0; font:1rem/1.5 system-ui,sans-serif; background:var(--bg); color:var(--ink); }
    main { max-width:42rem; margin:auto; padding:2rem 1rem; overflow-wrap:anywhere; }
    h1,h2,p { margin:0; }
    h1 { margin-bottom:.5rem; line-height:1.15; }
    h2 { font-size:1.15rem; }
    ol { padding-inline-start:1.7rem; }
    li { margin:.7rem 0; padding:.75rem 1rem; background:var(--panel); border-radius:.75rem; }
    p { margin-top:.35rem; white-space:pre-wrap; }
    small,li::marker { color:var(--accent); font-weight:700; }
    address { font-style:normal; }
    @media print { li { break-inside:avoid; } }
  </style>
</head>
<body><main>
  <small>Oskemen Culture · ${escapeHtml(tr("Маршрут без сети"))}</small>
  <h1>${safeTitle}</h1>
  ${summary ? `<p>${escapeHtml(summary)}</p>` : ""}
  <ol>${stopsHtml}</ol>
</main></body>
</html>`;

  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const link = document.createElement("a");
  const name = title.replace(/[^\p{L}\p{N} -]+/gu, " ").trim().slice(0, 64);
  link.href = url;
  link.download = `${name || "oskemen-route"}.html`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
