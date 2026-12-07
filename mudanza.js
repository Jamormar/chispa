/* Cuaderna se ha mudado de jamormar.github.io/chispa a cuaderna.astillerosoftware.es.
   Esta página solo hace la mudanza: lleva a la nueva dirección, conservando la ruta de los enlaces antiguos,
   y a quien usaba Cuaderna sin cuenta aquí le deja descargar sus notas para importarlas en la nueva. */
(() => {
  const NUEVA = "https://cuaderna.astillerosoftware.es/";
  const PLAY = "https://play.google.com/store/apps/details?id=es.astillerosoftware.cuaderna";
  const destino = NUEVA + location.pathname.replace(/^\/chispa\/?/, "").replace(/^(index|404)\.html$/, "") + location.search + location.hash;
  const ls = k => { try { return localStorage.getItem(k); } catch(e){ return null; } };
  const enApp = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  const soloAqui = !ls("chispa.token") && !!ls("chispa.local");
  if (!enApp && !soloAqui){ location.replace(destino); return; }

  const esc = s => String(s || "").replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
  const fechaEnex = d => { const t = new Date(d || Date.now()); return isNaN(t) ? "" : t.toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z"); };
  const cuerpo = n => String(n.texto || "").split("\n").map(l => {
    const m = /^\s*\[( |x|X)\]\s?(.*)$/.exec(l);
    return m ? `<div><en-todo checked="${m[1] !== " "}"/>${esc(m[2])}</div>` : `<div>${esc(l) || "<br/>"}</div>`;
  }).join("");
  const leerNotas = () => new Promise((ok, ko) => {
    const r = indexedDB.open("chispa3");
    r.onerror = () => ko(r.error);
    r.onsuccess = () => { const d = r.result; if (!d.objectStoreNames.contains("notas")) return ok([]);
      const q = d.transaction("notas", "readonly").objectStore("notas").getAll(); q.onsuccess = () => ok(q.result || []); q.onerror = () => ko(q.error); };
  });
  async function descargar(b){
    b.textContent = "Preparando…";
    try {
      const notas = (await leerNotas()).filter(n => !n._borrar && !n.borrada);
      if (!notas.length){ b.textContent = "No hay notas guardadas aquí"; return; }
      const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE en-export SYSTEM "http://xml.evernote.com/pub/evernote-export3.dtd">\n<en-export application="Cuaderna">\n'
        + notas.map(n => `<note><title>${esc(n.titulo || String(n.texto || "").split("\n")[0].slice(0, 80) || "Nota")}</title><content><![CDATA[<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE en-note SYSTEM "http://xml.evernote.com/pub/enml2.dtd"><en-note>${cuerpo(n)}</en-note>]]></content><created>${fechaEnex(n.creada)}</created><updated>${fechaEnex(n.actualizada || n.creada)}</updated></note>`).join("\n")
        + "\n</en-export>\n";
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([xml], {type: "application/xml"})); a.download = "mis-notas-cuaderna.enex";
      document.body.appendChild(a); a.click(); a.remove();
      b.textContent = `Descargadas ${notas.length} notas ✓`;
    } catch(e){ b.textContent = "No se pudieron leer las notas de este navegador"; }
  }
  const boton = (id, txt, prin) => `<a id="${id}" href="#" class="b${prin ? " p" : ""}">${txt}</a>`;
  document.getElementById("caja").innerHTML = `<img src="/chispa/icon-192.png" alt="" class="ic"><h1>Cuaderna se ha mudado</h1><p>Ahora vive en <b>cuaderna.astillerosoftware.es</b>.</p>` + (enApp
    ? `<p>Instala la nueva app desde Google Play. Tus notas siguen en tu nube y aparecerán al entrar con tu cuenta. Después puedes desinstalar esta.</p>${boton("play", "Instalar desde Google Play", true)}`
    : `<p>Usabas Cuaderna <b>sin cuenta</b> en esta dirección, así que tus notas están guardadas solo en este navegador. Para llevártelas:</p><ol><li>Descárgalas con el botón de abajo.</li><li>Abre la nueva Cuaderna y ve a <b>Más › Ajustes › Importar de Evernote</b>.</li><li>Elige el archivo descargado, <i>mis-notas-cuaderna.enex</i>.</li></ol>${boton("bajar", "Descargar mis notas", true)}${boton("ir", "Ir a la nueva Cuaderna", false)}`);
  const on = (id, fn) => { const e = document.getElementById(id); if (e) e.onclick = ev => { ev.preventDefault(); fn(e); }; };
  on("play", () => { Promise.resolve().then(() => Capacitor.Plugins.ChispaNativo.abrirUrl({url: PLAY})).catch(() => { location.href = PLAY; }); });
  on("bajar", descargar);
  on("ir", () => location.href = NUEVA);
})();
