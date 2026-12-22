const video = document.getElementById("video");
const estado = document.getElementById("estado");
const relojEl = document.getElementById("reloj-cctv");
const camaraEl = document.getElementById("camara-cctv");
const ALTURA_SLOT = 44;
const diasSemana = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
let usar12h = !0;
let modoManualHasta = 0;

// Estilos base para separación y animación lateral de los grupos de caracteres (días y AM/PM)
const asegurarEstilosGrupos = () => {
  if (document.getElementById("estilos-grupos-cctv")) return;
  const style = document.createElement("style");
  style.id = "estilos-grupos-cctv";
  style.textContent = `
    .grupo-cctv {
      display: inline-flex;
      align-items: center;
      vertical-align: top;
    }
    .grupo-cctv-dia {
      margin-left: 10px;
      margin-right: 10px;
    }
    .grupo-cctv-ampm {
      max-width: 0;
      margin-left: 0;
      opacity: 0;
      overflow: hidden;
      transition:
        max-width 0.4s cubic-bezier(0.16, 1, 0.3, 1),
        margin-left 0.4s cubic-bezier(0.16, 1, 0.3, 1),
        opacity 0.25s ease;
    }
    .grupo-cctv-ampm.visible {
      max-width: 3ch;
      margin-left: 0.8ch;
      opacity: 1;
    }
    .slot-odometro-letra-dia,
    .slot-odometro-letra-ampm {
      width: auto;
      min-width: 0.65em;
    }
  `;
  document.head.appendChild(style);
};
asegurarEstilosGrupos();

const crearSlot = (valores, claseExtra = "") => {
  const slot = document.createElement("span");
  slot.className = ("slot-odometro " + claseExtra).trim();
  const riel = document.createElement("span");
  riel.className = "riel-odometro";
  const tira = [...valores, ...valores];
  tira.forEach((val) => {
    const item = document.createElement("span");
    item.className = "caracter-cctv";
    item.textContent = val;
    riel.appendChild(item);
  });
  slot.appendChild(riel);
  return {
    slot,
    riel,
    valores,
    longitud: valores.length,
    pasos: 0,
    valorActual: null,
  };
};

const moverRiel = (s, val) => {
  const strVal = String(val);
  if (s.valorActual === strVal) return;
  const targetIdx = s.valores.indexOf(strVal);
  if (targetIdx === -1) return;
  if (s.valorActual === null) {
    s.pasos = targetIdx;
    s.valorActual = strVal;
    s.riel.style.transition = "none";
    s.riel.style.transform = `translateY(-${s.pasos * ALTURA_SLOT}px)`;
    s.riel.getBoundingClientRect();
    s.riel.style.transition = "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)";
    return;
  }
  if (s.pasos >= s.longitud) {
    const baseIdx = s.pasos % s.longitud;
    s.riel.style.transition = "none";
    s.pasos = baseIdx;
    s.riel.style.transform = `translateY(-${s.pasos * ALTURA_SLOT}px)`;
    s.riel.getBoundingClientRect();
    s.riel.style.transition = "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)";
  }
  const actualMod = s.pasos % s.longitud;
  let delta = (targetIdx - actualMod + s.longitud) % s.longitud;
  if (delta === 0) delta = s.longitud;
  s.pasos += delta;
  s.valorActual = strVal;
  s.riel.style.transform = `translateY(-${s.pasos * ALTURA_SLOT}px)`;
};

// Cada carácter tiene su propio slot animado (riel), agrupados visualmente como una palabra/sigla
const crearGrupoCaracteres = (
  listaValoresPorPosicion,
  claseContenedor = "",
  claseSlot = "",
) => {
  const contenedor = document.createElement("span");
  contenedor.className = ("grupo-cctv " + claseContenedor).trim();

  const subSlots = listaValoresPorPosicion.map((vals) => {
    const s = crearSlot(vals, claseSlot);
    contenedor.appendChild(s.slot);
    return s;
  });

  return {
    contenedor,
    subSlots,
    actualizarGrupo(texto) {
      const chars = Array.from(texto);
      subSlots.forEach((s, i) => {
        const ch = chars[i] ?? "";
        s.slot.style.display = ch ? "" : "none";
        if (ch) moverRiel(s, ch);
      });
    },
  };
};

const crearSep = (t) => {
  const s = document.createElement("span");
  s.className = "caracter-cctv";
  s.textContent = t;
  return s;
};

const d09 = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

const letrasDiaPos0 = Array.from(new Set(diasSemana.map((d) => d[0])));
const letrasDiaPos1 = Array.from(new Set(diasSemana.map((d) => d[1])));
const letrasDiaPos2 = Array.from(new Set(diasSemana.map((d) => d[2])));

const slots = {
  d1: crearSlot(["0", "1", "2", "3"]),
  d2: crearSlot(d09),
  m1: crearSlot(["0", "1"]),
  m2: crearSlot(d09),
  a1: crearSlot(d09),
  a2: crearSlot(d09),
  a3: crearSlot(d09),
  a4: crearSlot(d09),
  dia: crearGrupoCaracteres(
    [letrasDiaPos0, letrasDiaPos1, letrasDiaPos2],
    "grupo-cctv-dia",
    "slot-odometro-letra-dia",
  ),
  h1: crearSlot(["0", "1", "2"]),
  h2: crearSlot(d09),
  min1: crearSlot(["0", "1", "2", "3", "4", "5"]),
  min2: crearSlot(d09),
  s1: crearSlot(["0", "1", "2", "3", "4", "5"]),
  s2: crearSlot(d09),
  ampm: crearGrupoCaracteres(
    [["A", "P"], ["M"]],
    "grupo-cctv-ampm",
    "slot-odometro-letra-ampm",
  ),
};

const slotsAnioInferior = {
  a1: crearSlot(d09),
  a2: crearSlot(d09),
  a3: crearSlot(d09),
  a4: crearSlot(d09),
};

relojEl.append(
  slots.d1.slot,
  slots.d2.slot,
  crearSep("-"),
  slots.m1.slot,
  slots.m2.slot,
  crearSep("-"),
  slots.a1.slot,
  slots.a2.slot,
  slots.a3.slot,
  slots.a4.slot,
  slots.dia.contenedor,
  slots.h1.slot,
  slots.h2.slot,
  crearSep(":"),
  slots.min1.slot,
  slots.min2.slot,
  crearSep(":"),
  slots.s1.slot,
  slots.s2.slot,
  slots.ampm.contenedor,
);

camaraEl.append(
  slotsAnioInferior.a1.slot,
  slotsAnioInferior.a2.slot,
  slotsAnioInferior.a3.slot,
  slotsAnioInferior.a4.slot,
);

const aplicarModoHora = () => {
  slots.ampm.contenedor.classList.toggle("visible", usar12h);
};

const actualizarReloj = () => {
  const a = new Date();
  const horas24 = a.getHours();
  if (Date.now() > modoManualHasta) {
    const debeSer12h = horas24 < 12;
    if (usar12h !== debeSer12h) {
      usar12h = debeSer12h;
      aplicarModoHora();
    }
  }
  const d = String(a.getDate()).padStart(2, "0");
  const m = String(a.getMonth() + 1).padStart(2, "0");
  const y = String(a.getFullYear());
  const horaMostrada = usar12h ? horas24 % 12 || 12 : horas24;
  const h = String(horaMostrada).padStart(2, "0");
  const min = String(a.getMinutes()).padStart(2, "0");
  const seg = String(a.getSeconds()).padStart(2, "0");
  moverRiel(slots.d1, d[0]);
  moverRiel(slots.d2, d[1]);
  moverRiel(slots.m1, m[0]);
  moverRiel(slots.m2, m[1]);
  moverRiel(slots.a1, y[0]);
  moverRiel(slots.a2, y[1]);
  moverRiel(slots.a3, y[2]);
  moverRiel(slots.a4, y[3]);
  moverRiel(slotsAnioInferior.a1, y[0]);
  moverRiel(slotsAnioInferior.a2, y[1]);
  moverRiel(slotsAnioInferior.a3, y[2]);
  moverRiel(slotsAnioInferior.a4, y[3]);
  slots.dia.actualizarGrupo(diasSemana[a.getDay()]);
  moverRiel(slots.h1, h[0]);
  moverRiel(slots.h2, h[1]);
  moverRiel(slots.min1, min[0]);
  moverRiel(slots.min2, min[1]);
  moverRiel(slots.s1, seg[0]);
  moverRiel(slots.s2, seg[1]);
  slots.ampm.actualizarGrupo(horas24 < 12 ? "AM" : "PM");
};

relojEl.addEventListener("click", () => {
  modoManualHasta = Date.now() + 10000;
  usar12h = !usar12h;
  aplicarModoHora();
  actualizarReloj();
});

aplicarModoHora();
actualizarReloj();
setInterval(actualizarReloj, 1000);

let hayErrorGrave = !1;
let errorVideo = !1;
const mostrarError = (msg) => {
  hayErrorGrave = !0;
  estado.style.display = "block";
  estado.style.background = "#ffdddd";
  estado.style.color = "#900";
  estado.textContent = msg;
};

if (location.protocol === "file:") {
  mostrarError("ERROR: Abriste el archivo directo (file://). Usa Live Server.");
} else if (estado) {
  estado.style.display = "none";
}

if (video) {
  video.addEventListener("error", () => {
    errorVideo = !0;
    video.style.display = "none";
    if (!hayErrorGrave && estado) estado.style.display = "none";
  });
  const intentarPlay = () => {
    if (errorVideo) return;
    video
      .play()
      .then(() => {
        if (!hayErrorGrave && estado) estado.style.display = "none";
      })
      .catch(() => {
        if (hayErrorGrave || errorVideo || !estado) return;
        estado.style.display = "block";
        estado.textContent = "Haz clic o toca la página para iniciar el video.";
        const arrancar = () => {
          video.play().catch(() => {});
          if (!hayErrorGrave && estado) estado.style.display = "none";
        };
        addEventListener("click", arrancar, { once: !0 });
        addEventListener("touchstart", arrancar, { once: !0 });
      });
  };
  if (video.readyState >= 2) intentarPlay();
  else video.addEventListener("canplay", intentarPlay, { once: !0 });
}

const k = 0.25;
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d", { willReadFrequently: !0 });
const esTransparente = (color) =>
  !color || color === "transparent" || color === "rgba(0, 0, 0, 0)";

const dibujarMedioConCover = (mediaEl, natW, natH, cs, x, y, w, h) => {
  if (cs.objectFit === "cover" && natW > 0 && natH > 0 && w > 0 && h > 0) {
    const mediaRatio = natW / natH;
    const boxRatio = w / h;
    let sx = 0;
    let sy = 0;
    let sw = natW;
    let sh = natH;
    if (mediaRatio > boxRatio) {
      sw = natH * boxRatio;
      sx = (natW - sw) / 2;
    } else {
      sh = natW / boxRatio;
      sy = (natH - sh) / 2;
    }
    ctx.drawImage(mediaEl, sx, sy, sw, sh, x, y, w, h);
  } else {
    ctx.drawImage(mediaEl, x, y, w, h);
  }
};

const dibujarEscenaDetras = (cw, ch) => {
  const htmlBg = getComputedStyle(document.documentElement).backgroundColor;
  const bodyBg = getComputedStyle(document.body).backgroundColor;
  ctx.clearRect(0, 0, cw, ch);
  ctx.fillStyle = !esTransparente(bodyBg)
    ? bodyBg
    : !esTransparente(htmlBg)
      ? htmlBg
      : "#000000";
  ctx.fillRect(0, 0, cw, ch);

  const relojRect = relojEl.getBoundingClientRect();
  const camaraRect = camaraEl.getBoundingClientRect();
  const candidatos = Array.from(document.querySelectorAll("body *")).filter(
    (el) => {
      if (
        el === estado ||
        el.id === "estado" ||
        el.classList.contains("caracter-cctv") ||
        el.classList.contains("slot-odometro") ||
        el.classList.contains("riel-odometro") ||
        el.classList.contains("grupo-cctv")
      ) {
        return !1;
      }
      const cs = getComputedStyle(el);
      if (
        cs.display === "none" ||
        cs.visibility === "hidden" ||
        parseFloat(cs.opacity) === 0
      ) {
        return !1;
      }
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return !1;
      const tocaReloj =
        r.right >= relojRect.left &&
        r.left <= relojRect.right &&
        r.bottom >= relojRect.top &&
        r.top <= relojRect.bottom;
      const tocaCamara =
        r.right >= camaraRect.left &&
        r.left <= camaraRect.right &&
        r.bottom >= camaraRect.top &&
        r.top <= camaraRect.bottom;
      return tocaReloj || tocaCamara;
    },
  );

  candidatos.sort((a, b) => {
    const za = parseInt(getComputedStyle(a).zIndex, 10) || 0;
    const zb = parseInt(getComputedStyle(b).zIndex, 10) || 0;
    if (za !== zb) return za - zb;
    return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
      ? -1
      : 1;
  });

  candidatos.forEach((el) => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const op = parseFloat(cs.opacity);
    ctx.save();
    if (!Number.isNaN(op)) ctx.globalAlpha = Math.max(0, Math.min(1, op));
    const x = r.left * k;
    const y = r.top * k;
    const w = r.width * k;
    const h = r.height * k;
    if (!esTransparente(cs.backgroundColor)) {
      ctx.fillStyle = cs.backgroundColor;
      ctx.fillRect(x, y, w, h);
    }
    if (cs.backgroundImage && cs.backgroundImage.includes("linear-gradient")) {
      const match = cs.backgroundImage.match(/linear-gradient\(([^)]+)\)/i);
      if (match) {
        const partes = match[1].split(/,(?![^(]*\))/).map((s) => s.trim());
        const grad = ctx.createLinearGradient(x, y, x, y + h);
        const colores = partes.filter(
          (p) => !p.includes("deg") && !p.startsWith("to "),
        );
        if (colores.length >= 2) {
          colores.forEach((col, i) => {
            const limp = col.replace(/\s+\d+%$/, "").trim();
            try {
              grad.addColorStop(i / (colores.length - 1), limp);
            } catch (_) {}
          });
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, w, h);
        }
      }
    }
    if (
      el.tagName === "VIDEO" &&
      !errorVideo &&
      el.readyState >= 2 &&
      el.videoWidth > 0
    ) {
      try {
        dibujarMedioConCover(el, el.videoWidth, el.videoHeight, cs, x, y, w, h);
      } catch (_) {}
    } else if (el.tagName === "IMG" && el.complete && el.naturalWidth > 0) {
      try {
        dibujarMedioConCover(
          el,
          el.naturalWidth,
          el.naturalHeight,
          cs,
          x,
          y,
          w,
          h,
        );
      } catch (_) {}
    }
    ctx.restore();
  });
};

// Un solo parpadeo calmado por carácter (600 ms a 1000 ms)
const ejecutarParpadeoRandom = (letra) => {
  if (!letra || letra.dataset.parpadeando === "1") return;
  letra.dataset.parpadeando = "1";

  letra.style.color = Math.random() < 0.5 ? "#ffffff" : "#000000";
  const duracion = 600 + Math.random() * 400;

  setTimeout(() => {
    delete letra.dataset.parpadeando;
    if (letra.dataset.colorBase) {
      letra.style.color = letra.dataset.colorBase;
    }
  }, duracion);
};

const obtenerCaracteresVisibles = () => {
  return Array.from(document.querySelectorAll(".caracter-cctv")).filter(
    (el) => {
      const r = el.getBoundingClientRect();
      if (
        r.width <= 0 ||
        r.height <= 0 ||
        r.bottom <= 0 ||
        r.top >= innerHeight
      ) {
        return !1;
      }
      const grupo = el.closest(".grupo-cctv");
      if (grupo) {
        const csGrupo = getComputedStyle(grupo);
        if (
          csGrupo.display === "none" ||
          csGrupo.visibility === "hidden" ||
          parseFloat(csGrupo.opacity) === 0
        ) {
          return !1;
        }
      }
      const slot = el.closest(".slot-odometro");
      if (slot) {
        const csSlot = getComputedStyle(slot);
        if (
          csSlot.display === "none" ||
          csSlot.visibility === "hidden" ||
          parseFloat(csSlot.opacity) === 0
        ) {
          return !1;
        }
        const rSlot = slot.getBoundingClientRect();
        if (r.bottom <= rSlot.top + 2 || r.top >= rSlot.bottom - 2) {
          return !1;
        }
      }
      return !0;
    },
  );
};

const lanzarDisparoAleatorio = () => {
  const esperaSiguiente = 1800 + Math.random() * 2700;
  setTimeout(() => {
    const candidatos = obtenerCaracteresVisibles().filter(
      (el) => el.dataset.parpadeando !== "1",
    );

    if (candidatos.length > 0) {
      const barajados = [...candidatos].sort(() => Math.random() - 0.5);
      const r = Math.random();
      let cantidad = 1;

      if (r < 0.12) {
        cantidad = Math.min(3, barajados.length);
      } else if (r < 0.35) {
        cantidad = Math.min(2, barajados.length);
      }

      for (let i = 0; i < cantidad; i++) {
        ejecutarParpadeoRandom(barajados[i]);
      }
    }

    lanzarDisparoAleatorio();
  }, esperaSiguiente);
};

lanzarDisparoAleatorio();

const actualizar = () => {
  const todosLosCaracteres = document.querySelectorAll(".caracter-cctv");
  const W = innerWidth;
  const H = innerHeight;
  const cw = Math.max(1, Math.round(W * k));
  const ch = Math.max(1, Math.round(H * k));
  if (canvas.width !== cw || canvas.height !== ch) {
    canvas.width = cw;
    canvas.height = ch;
  }
  dibujarEscenaDetras(cw, ch);

  todosLosCaracteres.forEach((letra) => {
    const r = letra.getBoundingClientRect();
    if (r.width === 0 || r.bottom < 0 || r.top > H) return;
    const x1 = Math.max(0, Math.floor(r.left * k));
    const y1 = Math.max(0, Math.floor(r.top * k));
    const x2 = Math.min(cw, Math.ceil(r.right * k));
    const y2 = Math.min(ch, Math.ceil(r.bottom * k));
    if (x2 <= x1 || y2 <= y1) return;
    let datos;
    try {
      datos = ctx.getImageData(x1, y1, x2 - x1, y2 - y1).data;
    } catch (e) {
      if (!hayErrorGrave) {
        mostrarError("ERROR: Canvas bloqueado por CORS. Usa http://localhost");
      }
      return;
    }
    let suma = 0;
    for (let i = 0; i < datos.length; i += 4) {
      suma += (datos[i] * 299 + datos[i + 1] * 587 + datos[i + 2] * 114) / 1000;
    }
    const colorBase = suma / (datos.length / 4) > 128 ? "#000000" : "#ffffff";
    letra.dataset.colorBase = colorBase;
    if (letra.dataset.parpadeando !== "1") {
      letra.style.color = colorBase;
    }
  });

  requestAnimationFrame(actualizar);
};

actualizar();
