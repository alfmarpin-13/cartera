/* Manual de identidad de Cartera.
   · Tema claro/oscuro: el mismo que la web (se guarda en «theme», así que el manual y la web van a la par).
   · Índice que marca la sección que estás leyendo.
   · Colores «vivos»: lee el CSS de la web (../index.html) y enseña el valor que tiene HOY cada color con nombre.
     Si alguien cambia un color en la web y no en el manual, la muestra lo avisa. */
(() => {
	"use strict";
	const R = document.documentElement;
	const $ = s => document.querySelector(s);
	const $$ = s => [...document.querySelectorAll(s)];

	/* ---------- tema ---------- */
	const mq = matchMedia("(prefers-color-scheme: dark)");
	const tema = () => {
		let t = null;
		try { t = localStorage.getItem("theme"); } catch {}
		R.dataset.theme = t === "dark" || t === "light" ? t : mq.matches ? "dark" : "light";
		const b = $("#tema");
		if (b) b.querySelector("span").textContent = R.dataset.theme === "dark" ? "Modo claro" : "Modo oscuro";
		pintaEscala();
		pintaContraste();
	};
	mq.addEventListener("change", tema);
	addEventListener("DOMContentLoaded", () => {
		const b = $("#tema");
		if (b) b.addEventListener("click", () => {
			try { localStorage.setItem("theme", R.dataset.theme === "dark" ? "light" : "dark"); } catch {}
			tema();
		});
	});

	/* ---------- los colores con nombre: [variable, nombre, para qué, claro, oscuro] (valores de la v862) ---------- */
	const COLORES = {
		neutros: [
			["--canvas", "Lienzo", "El fondo de toda la web, cálido, nunca blanco puro.", "#F3F1EC", "#0F0F0E"],
			["--panel", "Bloque", "Fondo de los bloques (tarjetas grandes) sobre el lienzo.", "#FBFAF7", "#1E1E1C"],
			["--card", "Tarjeta", "Lo que va encima de un bloque: menús, buscador, campos.", "#FFFFFF", "#262624"],
			["--row", "Fila", "Fila señalada al pasar el ratón y fondo de etiquetas.", "#F5F4F0", "#2B2B28"],
			["--line", "Raya", "Rayas de tablas, bordes finos y separadores.", "#E5E2DB", "#2E2D2A"],
			["--hi", "Resalte", "El halo de un campo cuando escribes en él.", "#E7E1D3", "#2E2B24"],
			["--ink", "Tinta", "Texto principal y cifras.", "#1A1A1A", "#EEECE6"],
			["--ink-soft", "Tinta suave", "Texto casi principal (MSCI en gráficos).", "#3A3A37", "#D6D4CE"],
			["--ink2", "Tinta 2", "Segunda línea de los titulares, rótulos y leyendas.", "#50504B", "#B4B3AD"],
			["--ink3", "Tinta 3", "Lo menos importante: notas, cabeceras de tabla, ejes.", "#656560", "#979690"]
		],
		cabecera: [
			["--h-bg", "Verde noche", "La barra de arriba y el bloque «Tu cartera hoy». En oscuro pasa a gris.", "#18211C", "#2B2B29"],
			["--h-line", "Raya en verde noche", "Separadores dentro de la cabecera.", "#2F3B34", "#41403D"],
			["--h-fg", "Texto en verde noche", "Cifras y títulos sobre la cabecera.", "#F1EFE9", "#F1EFE9"],
			["--h-fg2", "Texto 2 en verde noche", "Rótulos sobre la cabecera.", "#B1BAB4", "#B6B5AF"],
			["--h-pos", "Menta", "Ganancia sobre fondo oscuro, el punto del logotipo y la marca de la sección activa.", "#86D3AA", "#86D3AA"],
			["--h-neg", "Coral", "Pérdida sobre fondo oscuro.", "#F2A097", "#F2A097"]
		],
		significado: [
			["--pos", "Gana", "Cifras en positivo. Solo para ganar, nunca como adorno.", "#346F57", "#71B595"],
			["--pos-bg", "Fondo de gana", "Etiquetas y puntos «en positivo».", "#D4EADF", "#1F3329"],
			["--neg", "Pierde", "Cifras en negativo. Solo para perder o para errores.", "#9C4848", "#D88282"],
			["--neg-bg", "Fondo de pierde", "Etiquetas de pérdida o de error.", "#EFD4D4", "#3A2323"],
			["--warn", "Aviso", "Algo pendiente o que mirar (cuadre, posiciones previstas).", "#A8802E", "#D2AE5E"],
			["--warn-bg", "Fondo de aviso", "Etiquetas de aviso.", "#E0CDA0", "#3A3120"],
			["--warn-tx", "Texto de aviso", "Texto sobre el fondo de aviso.", "#6B4F14", "#D2AE5E"],
			["--accent", "Foco", "El anillo de foco del teclado. No se usa para decorar.", "#3E4A63", "#8394BC"]
		],
		graficos: [
			["--gx-id", "Menta de gráfico", "La serie principal (tu cartera, lo cobrado, lo previsto).", "#86D3AA", "#86D3AA"],
			["--evo-msci", "Referencia", "La línea del MSCI World y lo que se compara.", "#3A3A37", "#D6D4CE"],
			["--gx-cand", "Azul de candidata", "Empresas candidatas en Universo.", "#86AFD3", "#86AFD3"],
			["--gx-out", "Fuera", "Lo que no está en cartera en los gráficos de Universo.", "#D9D2C4", "#6B655B"],
			["--gx-in", "Dentro", "Texto de lo que sí está en cartera.", "#1A231E", "#E8E5DE"]
		],
		movil: [
			["--m-bg", "Lienzo del móvil", "Fondo del iPhone. Casi igual que el lienzo del PC, pero no el mismo.", "#F4F2ED", "#0F0F0E"],
			["--m-card", "Tarjeta del móvil", "Listas y bloques del iPhone.", "#FFFFFF", "#1E1E1C"],
			["--m-line", "Raya del móvil", "Separadores de las listas del iPhone.", "#E7E4DD", "#2E2D2A"],
			["--m-top", "Cabecera del móvil", "La zona de arriba con el valor y la gráfica.", "#18211C", "#2B2B29"],
			["--m-ink", "Tinta del móvil", "Igual que la tinta del PC.", "#1A1A1A", "#EEECE6"],
			["--m-ink2", "Tinta 2 del móvil", "Igual que la tinta 2 del PC.", "#50504B", "#B4B3AD"],
			["--m-ink3", "Tinta 3 del móvil", "Igual que la tinta 3 del PC.", "#656560", "#979690"],
			["--m-pos", "Gana (móvil)", "Igual que «Gana» del PC.", "#346F57", "#71B595"],
			["--m-neg", "Pierde (móvil)", "Igual que «Pierde» del PC.", "#9C4848", "#D88282"]
		]
	};
	/* la escala del mosaico, de más pérdida a más ganancia: fondo y texto de cada escalón */
	const ESCALA = [["ln5", "−5 %"], ["ln4", "−2,5 %"], ["ln3", "−1 %"], ["ln2", "−0,5 %"], ["ln1", "<0,5 %"], ["lv0", "0 %"], ["lp1", "<0,5 %"], ["lp2", "+0,5 %"], ["lp3", "+1 %"], ["lp4", "+2,5 %"], ["lp5", "+5 %"]];
	const ESCALA_DOC = {
		light: { lv0: ["#ECE8E0", "#50504B"], lp1: ["#E4ECE4", "#2E4A36"], lp2: ["#D0E0D2", "#2E4A36"], lp3: ["#B3CDB8", "#22382A"], lp4: ["#87AE91", "#13261A"], lp5: ["#557F62", "#FFFFFF"], ln1: ["#F3E4E2", "#62302A"], ln2: ["#EAD0CC", "#62302A"], ln3: ["#DCADA8", "#4E211C"], ln4: ["#C57E77", "#2C100D"], ln5: ["#A44E46", "#FFFFFF"] },
		dark: { lv0: ["#2B2B28", "#B4B3AD"], lp1: ["#252E28", "#D7E5DA"], lp2: ["#2B3A30", "#D7E5DA"], lp3: ["#34493A", "#E2EEE5"], lp4: ["#42604B", "#FFFFFF"], lp5: ["#557B60", "#FFFFFF"], ln1: ["#362826", "#F1DCD8"], ln2: ["#442F2C", "#F1DCD8"], ln3: ["#563734", "#F6E4E0"], ln4: ["#6F423E", "#FFFFFF"], ln5: ["#90514C", "#FFFFFF"] }
	};
	/* parejas de texto y fondo que deben leerse bien (contraste WCAG: 4,5 para texto normal, 3 para cifras grandes) */
	const PAREJAS = [
		["--ink", "--canvas", "Texto principal sobre el lienzo", 4.5],
		["--ink2", "--panel", "Tinta 2 sobre un bloque", 4.5],
		["--ink3", "--panel", "Tinta 3 sobre un bloque", 4.5],
		["--ink3", "--canvas", "Tinta 3 sobre el lienzo", 4.5],
		["--pos", "--panel", "Gana sobre un bloque", 4.5],
		["--neg", "--panel", "Pierde sobre un bloque", 4.5],
		["--pos", "--pos-bg", "Gana sobre su etiqueta", 4.5],
		["--neg", "--neg-bg", "Pierde sobre su etiqueta", 4.5],
		["--warn-tx", "--warn-bg", "Aviso sobre su etiqueta", 4.5],
		["--h-fg", "--h-bg", "Cifras sobre el verde noche", 4.5],
		["--h-fg2", "--h-bg", "Rótulos sobre el verde noche", 4.5],
		["--h-pos", "--h-bg", "Menta sobre el verde noche", 3],
		["--h-neg", "--h-bg", "Coral sobre el verde noche", 3]
	];

	/* ---------- leer los valores de hoy en el CSS de la web ---------- */
	const VIVO = { light: {}, dark: {}, ok: false };
	const SEL = {
		light: [":root", "html.m-tel"],
		dark: [":root", "html.m-tel", ':root[data-theme="dark"]', 'html.m-tel[data-theme="dark"]']   // de menos a más específico
	};
	async function leeWeb() {
		try {
			const r = await fetch("../index.html", { cache: "no-cache" });
			if (!r.ok) throw 0;
			const html = await r.text();
			const doc = new DOMParser().parseFromString(html, "text/html");
			const css = [...doc.querySelectorAll("style")].map(s => s.textContent).join("\n");
			const hoja = new CSSStyleSheet();
			hoja.replaceSync(css);
			// cada selector por separado y luego, como hace el navegador, el más específico gana (no el último escrito)
			const porSel = {};
			const recorre = reglas => {
				for (const g of reglas) {
					if (g.cssRules && !(g instanceof CSSStyleRule)) { recorre(g.cssRules); continue; }
					if (!(g instanceof CSSStyleRule)) continue;
					for (const s of g.selectorText.split(",").map(s => s.trim()))
						if (SEL.dark.includes(s))
							for (let i = 0; i < g.style.length; i++) {
								const n = g.style[i];
								if (n.startsWith("--")) (porSel[s] = porSel[s] || {})[n] = g.style.getPropertyValue(n).trim();
							}
				}
			};
			recorre(hoja.cssRules);
			const decl = {};
			for (const t of ["light", "dark"]) decl[t] = Object.assign({}, ...SEL[t].map(s => porSel[s] || {}));
			const sonda = document.createElement("i");
			sonda.hidden = true;
			document.body.appendChild(sonda);
			for (const t of ["light", "dark"]) {
				const resuelve = (v, prof = 0) =>
					prof > 12 ? v : v.replace(/var\((--[\w-]+)\s*(?:,\s*([^()]*(?:\([^()]*\))?[^()]*))?\)/g, (m, n, f) => (decl[t][n] !== undefined ? resuelve(decl[t][n], prof + 1) : f !== undefined ? f : m));
				for (const n in decl[t]) {
					const v = resuelve(decl[t][n]);
					sonda.style.color = "";
					sonda.style.color = v;
					VIVO[t][n] = sonda.style.color ? hex(getComputedStyle(sonda).color) : v;
				}
			}
			sonda.remove();
			const ver = (html.match(/const VER\s*=\s*"v(\d+)"/) || [])[1];
			VIVO.ok = true;
			VIVO.ver = ver;
		} catch {
			VIVO.ok = false;
		}
	}
	function hex(c) {
		const m = String(c).match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
		if (!m) return c;
		const h = [m[1], m[2], m[3]].map(x => Math.round(+x).toString(16).padStart(2, "0")).join("").toUpperCase();
		return "#" + h + (m[4] !== undefined && +m[4] < 1 ? " · " + Math.round(m[4] * 100) + " %" : "");
	}
	const valor = (t, n, doc) => (VIVO.ok && VIVO[t][n] ? VIVO[t][n] : doc);
	const igual = (a, b) => String(a).toUpperCase().replace(/\s/g, "") === String(b).toUpperCase().replace(/\s/g, "");

	/* ---------- pintar ---------- */
	function pintaPaletas() {
		for (const el of $$("[data-paleta]")) {
			const lista = COLORES[el.dataset.paleta] || [];
			el.textContent = "";
			for (const [n, nom, rol, c, o] of lista) {
				const vc = valor("light", n, c), vo = valor("dark", n, o);
				const m = document.createElement("div");
				m.className = "muestra";
				const par = document.createElement("div");
				par.className = "par";
				for (const [v, et] of [[vc, "Claro"], [vo, "Oscuro"]]) {
					const i = document.createElement("i");
					i.style.background = v.split(" ")[0];
					i.style.color = luz(v) > 0.45 ? "#1A1A1A" : "#F1EFE9";
					i.textContent = et;
					par.appendChild(i);
				}
				const tx = document.createElement("div");
				tx.className = "txt";
				tx.innerHTML = `<b></b><div class="rol"></div><div class="val"><code></code><span></span></div>`;
				tx.querySelector("b").textContent = nom;
				tx.querySelector(".rol").textContent = rol;
				tx.querySelector("code").textContent = n;
				tx.querySelector(".val span").textContent = vc === vo ? vc : `${vc} · ${vo}`;
				if (VIVO.ok && (!igual(vc, c) || !igual(vo, o))) {
					const a = document.createElement("span");
					a.className = "aviso";
					a.textContent = `Ha cambiado en la web: el manual dice ${c === o ? c : c + " · " + o}.`;
					tx.appendChild(a);
				}
				m.append(par, tx);
				el.appendChild(m);
			}
		}
	}
	function pintaEscala() {
		const el = $("#escala");
		if (!el) return;
		const t = R.dataset.theme === "dark" ? "dark" : "light";
		el.textContent = "";
		for (const [k, et] of ESCALA) {
			const [f, x] = ESCALA_DOC[t][k];
			const i = document.createElement("i");
			const kt = k === "lv0" ? "--ink2" : `--${k}t`;
			i.style.background = valor(t, "--" + k, f).split(" ")[0];
			i.style.color = valor(t, kt, x).split(" ")[0];
			i.textContent = et;
			i.title = `--${k}`;
			el.appendChild(i);
		}
	}
	function pintaContraste() {
		const tb = $("#contraste tbody");
		if (!tb) return;
		const t = R.dataset.theme === "dark" ? "dark" : "light";
		const doc = {};
		for (const g in COLORES) for (const [n, , , c, o] of COLORES[g]) doc[n] = t === "dark" ? o : c;
		tb.textContent = "";
		for (const [a, b, que, min] of PAREJAS) {
			const ca = valor(t, a, doc[a]), cb = valor(t, b, doc[b]);
			if (!ca || !cb) continue;
			const r = contraste(ca, cb);
			const tr = document.createElement("tr");
			tr.innerHTML = `<td></td><td><code></code> sobre <code></code></td><td class="d num"></td><td class="d"></td>`;
			tr.cells[0].textContent = que;
			const cs = tr.querySelectorAll("code");
			cs[0].textContent = a;
			cs[1].textContent = b;
			tr.cells[2].textContent = r.toFixed(1).replace(".", ",") + " : 1";
			const ok = r >= min;
			tr.cells[3].innerHTML = `<span class="chip ${ok ? "ok" : r >= 3 ? "reg" : "mal"}"></span>`;
			tr.cells[3].firstChild.textContent = ok ? (r >= 7 ? "Excelente" : "Cumple") : r >= 3 ? "Solo cifras grandes" : "No cumple";
			tb.appendChild(tr);
		}
	}
	const rgb = c => {
		const m = String(c).match(/#([0-9a-f]{6})/i);
		if (!m) return [0, 0, 0];
		return [0, 2, 4].map(i => parseInt(m[1].slice(i, i + 2), 16) / 255);
	};
	const luz = c => {
		const [r, g, b] = rgb(c).map(v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	};
	const contraste = (a, b) => {
		const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p);
		return (x + 0.05) / (y + 0.05);
	};

	/* ---------- índice que sigue la lectura ---------- */
	function indice() {
		const enl = $$(".indice a");
		const caps = enl.map(a => document.getElementById(a.hash.slice(1))).filter(Boolean);
		const obs = new IntersectionObserver(
			es => {
				for (const e of es)
					if (e.isIntersecting) {
						enl.forEach(a => a.classList.toggle("on", a.hash === "#" + e.target.id));
						const on = $(".indice a.on");
						if (on && matchMedia("(max-width:860px)").matches) on.scrollIntoView({ block: "nearest", inline: "center" });
					}
			},
			{ rootMargin: "-20% 0px -70% 0px" }
		);
		caps.forEach(c => obs.observe(c));
	}

	addEventListener("DOMContentLoaded", async () => {
		tema();
		indice();
		pintaPaletas();
		await leeWeb();
		pintaPaletas();
		pintaEscala();
		pintaContraste();
		const v = $("#vivo");
		if (v) {
			v.classList.toggle("si-vivo", VIVO.ok);
			v.querySelector("span").textContent = VIVO.ok
				? `Colores leídos ahora mismo de la web (versión ${VIVO.ver || "?"})`
				: "Sin conexión con la web: se enseñan los valores apuntados en el manual";
		}
	});
	tema();
})();
