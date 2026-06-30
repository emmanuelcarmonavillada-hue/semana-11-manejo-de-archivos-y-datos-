/*
  AgroData Exam - Semana 11
  Tema: Manejo de archivos y datos simples; integridad y organizacion de informacion.

  INSTRUCCION PARA EL ESTUDIANTE:
  Este archivo contiene la logica del examen. Debes diagnosticar, corregir,
  probar y documentar los cambios.
*/

let registros = [];
let inventario = [];

const STORAGE_KEY = "agrodata_exam_registros";

const form = document.getElementById("formRegistro");
const mensaje = document.getElementById("mensaje");
const tablaRegistros = document.getElementById("tablaRegistros");
const diagnosticoArchivos = document.getElementById("diagnosticoArchivos");
const inventarioLista = document.getElementById("inventarioLista");

const kpiRegistros = document.getElementById("kpiRegistros");
const kpiValidos = document.getElementById("kpiValidos");
const kpiTotal = document.getElementById("kpiTotal");
const kpiPromedio = document.getElementById("kpiPromedio");
const kpiAlertas = document.getElementById("kpiAlertas");
const kpiProductos = document.getElementById("kpiProductos");

document.addEventListener("DOMContentLoaded", () => {
  cargarDesdeLocalStorage();
  renderizarTodo();
});

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const registro = normalizarRegistro(obtenerDatosFormulario());
  const validacion = validarRegistro(registro);

  if (!validacion.ok) {
    mostrarMensaje(validacion.mensaje, "error");
    return;
  }

  registros.push(registro);
  guardarEnLocalStorage();
  limpiarFormulario();
  renderizarTodo();
  mostrarMensaje(
    validacion.tipo === "warning" ? validacion.mensaje : "Registro guardado correctamente.",
    validacion.tipo === "warning" ? "warning" : "ok"
  );
});

document.getElementById("btnCargarCSV").addEventListener("click", cargarCSV);
document.getElementById("btnCargarJSON").addEventListener("click", cargarJSON);
document.getElementById("btnExportar").addEventListener("click", exportarReporte);
document.getElementById("btnLimpiar").addEventListener("click", limpiarDatos);

function obtenerDatosFormulario() {
  return {
    fecha: document.getElementById("fecha").value,
    producto: document.getElementById("producto").value.trim(),
    cantidad: document.getElementById("cantidad").value.trim(),
    unidad: document.getElementById("unidad").value,
    responsable: document.getElementById("responsable").value.trim()
  };
}

function normalizarTexto(valor) {
  return String(valor ?? "").trim();
}

function parseCantidad(valor) {
  const texto = normalizarTexto(valor).replace(",", ".");
  if (texto === "") {
    return NaN;
  }

  const numero = Number(texto);
  return Number.isFinite(numero) ? numero : NaN;
}

function normalizarRegistro(registro) {
  const cantidadTexto = normalizarTexto(registro.cantidad);
  const cantidadNumero = parseCantidad(cantidadTexto);

  return {
    fecha: normalizarTexto(registro.fecha),
    producto: normalizarTexto(registro.producto),
    cantidad: cantidadTexto,
    cantidadNumero,
    unidad: normalizarTexto(registro.unidad),
    responsable: normalizarTexto(registro.responsable)
  };
}

function esDuplicado(registro, indiceActual = -1, lista = registros) {
  const fecha = normalizarTexto(registro.fecha);
  const producto = normalizarTexto(registro.producto).toLowerCase();

  return lista.some((item, indice) => {
    if (indiceActual >= 0 && indice >= indiceActual) {
      return false;
    }

    return normalizarTexto(item.fecha) === fecha
      && normalizarTexto(item.producto).toLowerCase() === producto;
  });
}

function evaluarRegistro(registro, indiceActual = -1, lista = registros) {
  if (
    !normalizarTexto(registro.fecha)
    || !normalizarTexto(registro.producto)
    || !normalizarTexto(registro.cantidad)
    || !normalizarTexto(registro.unidad)
    || !normalizarTexto(registro.responsable)
  ) {
    return { estado: "error", mensaje: "Todos los campos son obligatorios." };
  }

  const cantidad = Number.isFinite(registro.cantidadNumero)
    ? registro.cantidadNumero
    : parseCantidad(registro.cantidad);

  if (!Number.isFinite(cantidad)) {
    return { estado: "error", mensaje: "La cantidad debe ser numerica." };
  }

  if (cantidad < 0) {
    return { estado: "error", mensaje: "La cantidad no puede ser negativa." };
  }

  if (esDuplicado(registro, indiceActual, lista)) {
    return { estado: "error", mensaje: "Ya existe un registro con la misma fecha y producto." };
  }

  if (cantidad === 0 || cantidad > 1000) {
    return { estado: "warning", mensaje: "El registro es valido, pero la cantidad requiere revision." };
  }

  return { estado: "ok", mensaje: "Registro coherente." };
}

function validarRegistro(registro) {
  const evaluacion = evaluarRegistro(registro);
  if (evaluacion.estado === "error") {
    return { ok: false, tipo: "error", mensaje: evaluacion.mensaje };
  }

  return { ok: true, tipo: evaluacion.estado, mensaje: evaluacion.mensaje };
}

function clasificarRegistro(registro, indiceActual = -1, lista = registros) {
  return evaluarRegistro(registro, indiceActual, lista).estado;
}

function renderizarTodo() {
  renderizarTabla();
  renderizarKPIs();
  renderizarInventario();
}

function renderizarTabla() {
  tablaRegistros.innerHTML = "";

  if (registros.length === 0) {
    tablaRegistros.innerHTML = `<tr><td colspan="6">No hay registros cargados.</td></tr>`;
    return;
  }

  registros.forEach((registro, indice) => {
    const estado = clasificarRegistro(registro, indice, registros);
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>${registro.fecha}</td>
      <td>${registro.producto}</td>
      <td>${registro.cantidad}</td>
      <td>${registro.unidad}</td>
      <td>${registro.responsable}</td>
      <td><span class="badge ${estado}">${estado}</span></td>
    `;

    tablaRegistros.appendChild(fila);
  });
}

function obtenerResumenRegistros() {
  const clasificados = registros.map((registro, indice) => ({
    registro,
    indice,
    estado: clasificarRegistro(registro, indice, registros)
  }));

  const registrosValidos = clasificados.filter((item) => item.estado !== "error");
  const registrosConAlerta = clasificados.filter((item) => item.estado !== "ok");
  const totalProduccion = registrosValidos.reduce((acumulado, item) => {
    const cantidad = Number.isFinite(item.registro.cantidadNumero)
      ? item.registro.cantidadNumero
      : parseCantidad(item.registro.cantidad);
    return Number.isFinite(cantidad) ? acumulado + cantidad : acumulado;
  }, 0);
  const promedioProduccion = registrosValidos.length > 0
    ? totalProduccion / registrosValidos.length
    : 0;
  const productosDiferentes = new Set(
    registrosValidos
      .map((item) => normalizarTexto(item.registro.producto).toLowerCase())
      .filter((producto) => producto !== "")
  ).size;

  return {
    clasificados,
    registrosValidos: registrosValidos.length,
    registrosConAlerta: registrosConAlerta.length,
    totalProduccion,
    promedioProduccion,
    productosDiferentes
  };
}

function renderizarKPIs() {
  const resumen = obtenerResumenRegistros();
  kpiRegistros.textContent = registros.length;
  kpiValidos.textContent = resumen.registrosValidos;
  kpiTotal.textContent = resumen.totalProduccion.toFixed(2);
  kpiPromedio.textContent = resumen.promedioProduccion.toFixed(2);
  kpiAlertas.textContent = resumen.registrosConAlerta;
  kpiProductos.textContent = resumen.productosDiferentes;
}

async function cargarCSV() {
  try {
    const respuesta = await fetch("data/produccion_base.csv");
    if (!respuesta.ok) {
      throw new Error(`No fue posible leer el CSV (${respuesta.status}).`);
    }

    const texto = await respuesta.text();
    const nuevosRegistros = convertirCSV(texto).map(normalizarRegistro);
    registros = registros.concat(nuevosRegistros);

    guardarEnLocalStorage();
    renderizarTodo();
    const resumen = obtenerResumenRegistros();
    diagnosticoArchivos.textContent = `CSV cargado. Registros totales: ${resumen.clasificados.length}. Alertas detectadas: ${resumen.registrosConAlerta}.`;
    diagnosticoArchivos.className = "message warning";
  } catch (error) {
    diagnosticoArchivos.textContent = "No fue posible cargar el CSV. Revisa la ruta del archivo o usa Live Server.";
    diagnosticoArchivos.className = "message error";
    console.error(error);
  }
}

function convertirCSV(texto) {
  const lineas = texto
    .split(/\r?\n/)
    .map((linea) => linea.trim())
    .filter((linea) => linea !== "");
  const filas = lineas.slice(1);

  return filas.map((linea) => {
    const columnas = linea.split(",").map((columna) => columna.trim());
    return {
      fecha: columnas[0] ?? "",
      producto: columnas[1] ?? "",
      cantidad: columnas[2] ?? "",
      unidad: columnas[3] ?? "",
      responsable: columnas[4] ?? ""
    };
  });
}

async function cargarJSON() {
  try {
    const respuesta = await fetch("data/inventario_base.json");
    if (!respuesta.ok) {
      throw new Error(`No fue posible leer el JSON (${respuesta.status}).`);
    }

    const datos = await respuesta.json();
    const lista = Array.isArray(datos) ? datos : Array.isArray(datos.inventario) ? datos.inventario : [];
    inventario = lista.map(normalizarInventarioItem);
    renderizarInventario();
    diagnosticoArchivos.textContent = "JSON de inventario cargado. Revisa integridad de stock y unidades.";
    diagnosticoArchivos.className = "message warning";
  } catch (error) {
    diagnosticoArchivos.textContent = "No fue posible cargar el JSON. Revisa la ruta o ejecuta con Live Server.";
    diagnosticoArchivos.className = "message error";
    console.error(error);
  }
}

function normalizarInventarioItem(item) {
  const stockNumero = parseCantidad(item.stock);

  return {
    codigo: normalizarTexto(item.codigo),
    nombre: normalizarTexto(item.nombre),
    stock: normalizarTexto(item.stock),
    stockNumero,
    unidad: normalizarTexto(item.unidad)
  };
}

function evaluarInventarioItem(item) {
  if (!normalizarTexto(item.codigo) || !normalizarTexto(item.nombre) || !normalizarTexto(item.unidad)) {
    return { estado: "error", mensaje: "El inventario tiene campos obligatorios incompletos." };
  }

  const stock = Number.isFinite(item.stockNumero) ? item.stockNumero : parseCantidad(item.stock);

  if (!Number.isFinite(stock)) {
    return { estado: "error", mensaje: "El stock debe ser numerico." };
  }

  if (stock < 0) {
    return { estado: "error", mensaje: "El stock no puede ser negativo." };
  }

  if (stock === 0) {
    return { estado: "warning", mensaje: "Stock en cero: revisar reposicion." };
  }

  return { estado: "ok", mensaje: "Inventario correcto." };
}

function renderizarInventario() {
  if (inventario.length === 0) {
    inventarioLista.className = "inventory-empty";
    inventarioLista.textContent = "No hay inventario cargado.";
    return;
  }

  inventarioLista.className = "inventory-grid";
  inventarioLista.innerHTML = "";

  inventario.forEach((item) => {
    const estado = evaluarInventarioItem(item).estado;

    const card = document.createElement("div");
    card.className = "inventory-item";
    card.innerHTML = `
      <strong>${item.nombre}</strong>
      <span>Codigo: ${item.codigo}</span><br />
      <span>Stock: ${item.stock} ${item.unidad}</span><br />
      <span class="badge ${estado}">${estado}</span>
    `;
    inventarioLista.appendChild(card);
  });
}

function guardarEnLocalStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(registros));
}

function cargarDesdeLocalStorage() {
  try {
    const datos = localStorage.getItem(STORAGE_KEY);
    if (datos) {
      const guardados = JSON.parse(datos);
      registros = Array.isArray(guardados) ? guardados.map(normalizarRegistro) : [];
    }
  } catch (error) {
    registros = [];
    localStorage.removeItem(STORAGE_KEY);
    console.warn("Se detectaron datos locales corruptos y se reiniciaron.", error);
  }
}

function limpiarDatos() {
  if (!confirm("Deseas borrar todos los registros locales?")) return;

  registros = [];
  inventario = [];
  localStorage.removeItem(STORAGE_KEY);
  renderizarTodo();
  mostrarMensaje("Datos limpiados correctamente.", "warning");
  diagnosticoArchivos.textContent = "Datos locales eliminados.";
  diagnosticoArchivos.className = "message warning";
}

function exportarReporte() {
  const resumen = obtenerResumenRegistros();
  const alertas = resumen.clasificados
    .filter((item) => item.estado !== "ok")
    .map((item) => ({
      fecha: item.registro.fecha,
      producto: item.registro.producto,
      estado: item.estado,
      detalle: evaluarRegistro(item.registro, item.indice, registros).mensaje
    }));

  const reporte = {
    fechaGeneracion: new Date().toISOString(),
    registros: registros,
    resumen: {
      totalRegistros: resumen.clasificados.length,
      registrosValidos: resumen.registrosValidos,
      registrosConAlerta: resumen.registrosConAlerta,
      totalProduccion: Number(resumen.totalProduccion.toFixed(2)),
      promedioProduccion: Number(resumen.promedioProduccion.toFixed(2)),
      productosDiferentes: resumen.productosDiferentes
    },
    alertas
  };

  const blob = new Blob([JSON.stringify(reporte, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = "reporte_agrodata.json";
  enlace.click();

  URL.revokeObjectURL(url);
}

function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = `message ${tipo}`;
}

function limpiarFormulario() {
  form.reset();
}
