const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { spawn } = require("node:child_process");
const base = "http://127.0.0.1:5188";
const output = path.resolve("artifacts/mejoras-entrevistas");
const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "--host",
    "127.0.0.1",
    "--port",
    "5188",
    "--strictPort",
  ],
  { cwd: process.cwd(), windowsHide: true },
);
let browser, currentPage;
(async () => {
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Vite timeout")), 20000);
    server.stdout.on("data", (data) => {
      if (data.toString().includes("Local:")) {
        clearTimeout(timer);
        resolve();
      }
    });
    server.on("error", reject);
    server.on("exit", (code) => {
      if (code) reject(new Error("Vite exit " + code));
    });
  });
  await fs.mkdir(output, { recursive: true });
  browser = await chromium.launch({
    headless: true,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    locale: "es-PE",
    timezoneId: "America/Lima",
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  currentPage = page;
  page.setDefaultTimeout(12000);
  const errors = [],
    remote = [],
    captures = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (!request.url().startsWith(base) && /^https?:/.test(request.url()))
      remote.push(request.url());
  });
  async function go(route) {
    await page.goto(base + "/#" + route, { waitUntil: "networkidle" });
    await page.locator("h1:visible").first().waitFor();
  }
  async function button(name) {
    await page.getByRole("button", { name, exact: true }).click();
  }
  async function capture(file, title) {
    if (
      await page
        .getByRole("button", { name: "Cerrar aviso", exact: true })
        .isVisible()
    ) {
      if (await page.locator("dialog[open]").count())
        await page
          .getByRole("button", { name: "Cerrar aviso", exact: true })
          .waitFor({ state: "hidden", timeout: 6000 });
      else await button("Cerrar aviso");
    }
    await page.evaluate(async () => {
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    await page.screenshot({
      path: path.join(output, file + ".png"),
      fullPage: !(await page.locator("dialog[open]").count()),
      animations: "disabled",
    });
    captures.push({ file: file + ".png", title });
  }

  await go("/app/cv");
  await button("Crear mi CV");
  await page
    .getByLabel("Perfil profesional", { exact: true })
    .fill(
      "Estudiante de Informática. En un proyecto académico desarrollé una aplicación con Python y aprendí a validar resultados con mi equipo.",
    );
  await page
    .getByLabel("Fotografía opcional")
    .setInputFiles("public/assets/87784.png");
  await page.getByAltText("Fotografía del CV").waitFor();
  await button("Continuar");
  await button("Continuar");
  await page.reload();
  await page.getByText("PASO 3 DE 3", { exact: true }).waitFor();
  const otherTab = await context.newPage();
  await otherTab.goto(base + "/#/app/cv");
  await otherTab
    .getByLabel("Habilidades", { exact: true })
    .fill("Python, SQL, Comunicación, Git");
  await page.waitForFunction(() =>
    [...document.querySelectorAll("textarea")].some(
      (input) => input.value === "Python, SQL, Comunicación, Git",
    ),
  );
  await otherTab.close();
  await button("Agregar experiencia o proyecto");
  await page
    .getByLabel("Cargo o nombre del proyecto")
    .fill("Proyecto dentro del CV");
  await page.getByLabel("Organización", { exact: true }).fill("UPCH");
  await page.getByLabel("Inicio", { exact: true }).fill("2026-03");
  await page
    .getByLabel("Describe tu aporte y tus logros")
    .fill(
      "Diseñé una base de datos y documenté sus consultas. El resultado fue un registro consistente.",
    );
  await button("Guardar experiencia");
  const row = page
    .locator(".cv-experience-row")
    .filter({ hasText: "Proyecto dentro del CV" });
  assert.equal(await row.getByRole("checkbox").isChecked(), true);
  await row
    .getByRole("button", { name: "Editar Proyecto dentro del CV" })
    .click();
  await page
    .getByLabel("Cargo o nombre del proyecto")
    .fill("Proyecto editado en el CV");
  await button("Guardar experiencia");
  await page.getByText("Proyecto editado en el CV", { exact: true }).waitFor();
  await page
    .getByRole("link", { name: "Administrar mis experiencias →", exact: true })
    .click();
  await page.getByRole("link", { name: "Volver a mi CV y continuar" }).click();
  await page.getByText("PASO 3 DE 3", { exact: true }).waitFor();
  await page.getByLabel("Plantilla del CV").selectOption("modern");
  await capture(
    "01-cv-continuar-y-editar",
    "CV: borrador persistente y experiencias dentro del formulario",
  );
  await button("Generar vista previa");
  assert.equal(
    await page.locator(".cv-preview.template-modern .cv-photo").count(),
    1,
  );
  const downloadPromise = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Descargar PDF", exact: true })
    .first()
    .click();
  const download = await downloadPromise;
  const pdfPath = path.join(output, "cv-prueba.pdf");
  await download.saveAs(pdfPath);
  assert.equal((await fs.readFile(pdfPath)).subarray(0, 4).toString(), "%PDF");
  await capture(
    "02-cv-plantilla-fotografia",
    "CV: plantilla contemporánea y fotografía opcional",
  );
  await button("Editar mi CV");
  await button("Continuar");
  await button("Continuar");
  await page
    .getByRole("button", {
      name: "Eliminar Proyecto editado en el CV",
      exact: true,
    })
    .click();
  await button("Confirmar eliminación");
  assert.equal(
    await page.getByText("Proyecto editado en el CV", { exact: true }).count(),
    0,
  );
  console.log(
    "PASS CV: resume after reload and external management, inline CRUD, photo, template, PDF",
  );

  await button("Abrir Ghost, asistente");
  await button("Mejora mi CV");
  await page.getByText(/Para tu CV de/).waitFor();
  await capture(
    "03-ghost-global",
    "Ghost: orientación local disponible desde el CV",
  );
  await button("Cerrar ventana");
  await go("/app/calendario");
  await button("Abrir Ghost, asistente");
  await page.getByText(/Para tu CV de/).waitFor();
  await button("Cerrar ventana");
  await page
    .getByRole("button", { name: "Pedir orientación a Ghost", exact: true })
    .click();
  await page
    .getByRole("log")
    .getByText("Ayúdame a organizar mi preparación para una entrevista", {
      exact: true,
    })
    .waitFor();
  assert.equal(
    await page
      .getByRole("log")
      .getByText("Ayúdame a organizar mi preparación para una entrevista", {
        exact: true,
      })
      .count(),
    1,
  );
  await button("Cerrar ventana");
  console.log(
    "PASS Ghost: global access and persistent conversation without remote requests",
  );

  await go("/app/simulador");
  await page
    .getByLabel("Selecciona una oferta para practicar")
    .selectOption("5");
  await page.getByLabel("Duración de la práctica").selectOption("8");
  await page
    .getByLabel("Incluir una pregunta de selección con explicación")
    .check();
  await button("Comenzar simulación");
  const response =
    "Durante un proyecto académico de bienestar, organicé las tareas del equipo y desarrollé un taller. Mi responsabilidad fue mejorar la comunicación de los materiales. Aprendí a escuchar observaciones y entregamos una versión más clara para la actividad.";
  await page.getByLabel("Tu respuesta", { exact: true }).fill(response);
  await page.reload();
  assert.equal(
    await page.getByLabel("Tu respuesta", { exact: true }).inputValue(),
    response,
  );
  await page.getByText("Pregunta 1 de 8", { exact: true }).waitFor();
  await button("Siguiente pregunta");
  await page.getByText("Pregunta 2 de 8", { exact: true }).waitFor();
  assert.match(
    await page.locator(".interview-card h2").innerText(),
    /confidencialidad|taller|profesional|necesidades/,
  );
  await page.locator(".practice-media summary").click();
  assert.match(
    await page.locator(".practice-media").innerText(),
    /no graba ni inicia una videollamada/,
  );
  await capture(
    "04-simulador-area-y-medios",
    "Simulador: preguntas por área y ensayo opcional con voz o cámara",
  );
  for (let i = 1; i < 8; i++) {
    if (i === 7)
      await page
        .getByRole("radio", {
          name: "Aclarar el objetivo, revisar recursos y pedir orientación.",
          exact: true,
        })
        .check();
    else await page.getByLabel("Tu respuesta", { exact: true }).fill(response);
    await button(i === 7 ? "Ver resumen" : "Siguiente pregunta");
  }
  await page
    .getByRole("heading", { name: "¡Completaste tu práctica!", exact: true })
    .waitFor();
  await page.locator(".results-card summary").first().click();
  await capture(
    "05-resultados-detallados",
    "Simulador: fortalezas, mejoras y recomendaciones por respuesta",
  );
  await page.reload();
  await page
    .getByRole("heading", { name: "¡Completaste tu práctica!", exact: true })
    .waitFor();
  await page
    .getByRole("link", { name: "Volver a la oferta", exact: true })
    .click();
  await page.getByRole("dialog").waitFor();
  assert.match(page.url(), /oferta=5/);
  await button("Consultar dudas de la oferta");
  await page
    .getByLabel("Preguntas para el empleador")
    .fill("¿Cómo se coordina el horario con las clases?");
  await capture(
    "06-oferta-condiciones-y-consulta",
    "Oferta: horario, días presenciales, funciones y borrador de consulta",
  );
  await page.reload();
  await button("Consultar dudas de la oferta");
  assert.match(
    await page.getByLabel("Preguntas para el empleador").inputValue(),
    /horario/,
  );
  await button("Cerrar ventana");
  await page.getByLabel("Carrera", { exact: true }).selectOption("Psicología");
  assert.equal(await page.locator(".job-card").count(), 1);
  await page.getByLabel("Área", { exact: true }).selectOption("Tecnología");
  assert.equal(await page.locator(".job-card").count(), 0);
  await button("Ver todas");
  assert.equal(await page.locator(".job-card").count(), 8);
  await page.getByLabel("Habilidad requerida").selectOption("Python");
  assert.equal(await page.locator(".job-card").count(), 2);
  await capture(
    "07-ofertas-filtros",
    "Ofertas: filtros por carrera, área, habilidad y coincidencia",
  );
  console.log(
    "PASS simulator and offers: area adaptation, choice, persistence, detailed feedback, return to offer, filter intersection and question draft",
  );

  await go("/app/configuracion/privacidad");
  const backupPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: /Exportar mis datos/ }).click();
  const backup = await backupPromise;
  const backupPath = path.join(output, "respaldo-prueba.json");
  await backup.saveAs(backupPath);
  const data = JSON.parse(await fs.readFile(backupPath, "utf8"));
  for (const key of [
    "cv",
    "cv-step",
    "interview-draft",
    "ghost-messages",
    "offer-questions",
  ])
    assert.ok(key in data.data, "Missing backup key " + key);
  console.log(
    "PASS full backup includes CV, interview, Ghost and offer question drafts",
  );

  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "/app",
    "/app/cv",
    "/app/ofertas",
    "/app/foro",
    "/app/simulador",
    "/app/asistente",
    "/acceso",
  ]) {
    await go(route);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > innerWidth + 1,
    );
    assert.equal(overflow, false, "Mobile overflow at " + route);
  }
  await go("/app/ofertas");
  await capture(
    "08-movil-ofertas",
    "Móvil: filtros de ofertas y acceso a Ghost",
  );
  await button("Abrir menú");
  await page
    .getByRole("dialog")
    .getByRole("link", { name: "Ghost, asistente", exact: true })
    .click();
  await page
    .getByRole("heading", { name: "Ghost, tu asistente", exact: true })
    .waitFor();
  await capture("09-movil-ghost", "Móvil: conversación de Ghost");
  assert.deepEqual(remote, []);
  assert.deepEqual(errors, []);
  console.log(
    "PASS mobile layout and menu; local mode performs no external requests",
  );

  const mediaContext = await browser.newContext();
  await mediaContext.addInitScript(() => {
    window.__cameraStops = 0;
    window.__recognitionStops = 0;
    const FakeRecognition = class {
      start() {
        window.__recognition = this;
      }
      stop() {
        window.__recognitionStops++;
        this.onend?.();
      }
      abort() {
        window.__recognitionStops++;
        this.onend?.();
      }
    };
    Object.defineProperty(window, "SpeechRecognition", {
      value: FakeRecognition,
      configurable: true,
      writable: true,
    });
    Object.defineProperty(window, "webkitSpeechRecognition", {
      value: FakeRecognition,
      configurable: true,
      writable: true,
    });
    navigator.mediaDevices.getUserMedia = async () => {
      const canvas = document.createElement("canvas");
      canvas.width = 32;
      canvas.height = 32;
      const stream = canvas.captureStream();
      for (const track of stream.getTracks()) {
        const stop = track.stop.bind(track);
        track.stop = () => {
          window.__cameraStops++;
          stop();
        };
      }
      return stream;
    };
  });
  const mediaPage = await mediaContext.newPage();
  currentPage = mediaPage;
  mediaPage.on("pageerror", (error) => errors.push(error.message));
  await mediaPage.goto(base + "/#/app/simulador");
  await mediaPage
    .getByRole("button", { name: "Comenzar simulación", exact: true })
    .click();
  await mediaPage.locator(".practice-media summary").click();
  await mediaPage
    .getByRole("button", { name: "Dictar respuesta", exact: true })
    .click();
  await mediaPage.evaluate(() =>
    window.__recognition.onresult({
      resultIndex: 0,
      results: [
        {
          isFinal: true,
          0: { transcript: "En un proyecto desarrollé una aplicación." },
        },
      ],
    }),
  );
  assert.equal(
    await mediaPage.getByLabel("Tu respuesta", { exact: true }).inputValue(),
    "En un proyecto desarrollé una aplicación.",
  );
  await mediaPage
    .getByRole("button", { name: "Ensayar con cámara", exact: true })
    .click();
  await mediaPage.locator("video.practice-video").waitFor();
  await mediaPage.locator(".practice-media summary").click();
  await mediaPage.waitForFunction(
    () => window.__cameraStops >= 1 && window.__recognitionStops >= 1,
  );
  await mediaPage.locator(".practice-media summary").click();
  await mediaPage
    .getByRole("button", { name: "Ensayar con cámara", exact: true })
    .click();
  await mediaPage.locator("video.practice-video").waitFor();
  await mediaPage
    .getByRole("button", { name: "Siguiente pregunta", exact: true })
    .click();
  await mediaPage.waitForFunction(() => window.__cameraStops >= 2);
  await mediaContext.close();
  currentPage = page;
  console.log(
    "PASS optional media: transcription edits the answer and camera/dictation stop when closing or changing question (synthetic media only)",
  );

  const blocked = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  await blocked.addInitScript(() => {
    Storage.prototype.setItem = function () {
      throw new DOMException("Full storage", "QuotaExceededError");
    };
  });
  const blockedPage = await blocked.newPage();
  await blockedPage.goto(base + "/#/app/perfil");
  await blockedPage
    .getByRole("button", { name: "Editar perfil", exact: true })
    .click();
  await blockedPage
    .getByLabel("Nombre completo", { exact: true })
    .fill("Perfil en memoria");
  await blockedPage
    .getByRole("button", { name: "Guardar cambios", exact: true })
    .click();
  await blockedPage
    .getByRole("alert")
    .filter({ hasText: "no pudieron guardarse" })
    .waitFor();
  await blockedPage
    .getByRole("heading", { name: "Perfil en memoria", exact: true })
    .waitFor();
  await blocked.close();
  console.log(
    "PASS blocked storage warns the user while keeping the edited profile in memory",
  );

  const gallery = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mejoras de Impulsa UPCH</title><style>body{font:16px/1.6 system-ui;margin:30px;background:#f8f6ff;color:#282136}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:24px}article{background:white;padding:16px;border:1px solid #ded7ec;border-radius:14px}img{width:100%;height:300px;object-fit:contain}h2{font-size:16px}</style><h1>Mejoras de Impulsa UPCH</h1><p>Capturas de la demostración local actualizada. Haz clic en cada imagen para verla completa.</p><main>${captures.map((item) => `<article><a href="${item.file}"><img src="${item.file}" alt="${item.title}"><h2>${item.title}</h2></a></article>`).join("")}</main></html>`;
  await fs.writeFile(path.join(output, "index.html"), gallery);
  await fs.writeFile(
    path.join(output, "verificacion.json"),
    JSON.stringify(
      {
        passed: true,
        browserErrors: errors,
        externalRequestsInLocalMode: remote,
        captures,
        checkedAt: new Date().toISOString(),
      },
      null,
      2,
    ),
  );
  console.log("ALL IMPROVEMENTS PASSED");
})()
  .catch(async (error) => {
    console.error(error);
    if (currentPage) {
      console.error(
        (await currentPage.locator("body").innerText()).slice(0, 7000),
      );
      await currentPage.screenshot({
        path: path.join(output, "error.png"),
        fullPage: true,
      });
    }
    process.exitCode = 1;
  })
  .finally(async () => {
    await browser?.close();
    server.kill();
  });
