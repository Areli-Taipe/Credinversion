// ==========================================================
// === CONFIGURACIÓN GLOBAL Y ESTADO DE LA APLICACIÓN ===
// ==========================================================
const API_URL = 'http://localhost:3000/api';
let catalogos = {}; // Almacenará los datos de los selectores (actividades, periodos, etc.)

// --- CONSTANTES DE CÁLCULO (Se mantienen para lógica interna) ---
const TAZA_DIARIA = {15:0.06, 30:0.10, 45:0.15, 60:0.20, 13:0.05, 26:0.08, 39:0.12, 52:0.16};
const TAZA_SEMANAL = {2:0.06, 4:0.10, 6:0.15, 8:0.20};
const TAZA_QUINCENAL = {1:0.06, 2:0.10, 3:0.15, 4:0.20};
const MONTO_DIARIO = [ { cuota: 4.5, prestamo: 100 },{ cuota: 7.5, prestamo: 200 },{ cuota: 11.0, prestamo: 300 },{ cuota: 14.7, prestamo: 400 },{ cuota: 18.4, prestamo: 500 },{ cuota: 25.7, prestamo: 700 },{ cuota: 29.7, prestamo: 800 },{ cuota: 36.6, prestamo: 1000 },{ cuota: 55.0, prestamo: 1500 },{ cuota: 73.0, prestamo: 2000 },{ cuota: 91.7, prestamo: 2500 },{ cuota: 110.0, prestamo: 3000 } ];
const MONTO_SEMANAL = [ { cuota:27.5, prestamo:100 },{ cuota:55.0, prestamo:200 },{ cuota:82.5, prestamo:300 },{ cuota:110.0, prestamo:400 },{ cuota:137.5, prestamo:500 },{ cuota:192.5, prestamo:700 },{ cuota:220.0, prestamo:800 },{ cuota:275.0, prestamo:1000 },{ cuota:412.5, prestamo:1500 },{ cuota:550.0, prestamo:2000 },{ cuota:687.5, prestamo:2500 },{ cuota:825.0, prestamo:3000 } ];
const MONTO_QUINCENAL = [ { cuota:55.0, prestamo:100 },{ cuota:110.0, prestamo:200 },{ cuota:165.0, prestamo:300 },{ cuota:220.0, prestamo:400 },{ cuota:275.0, prestamo:500 },{ cuota:385.0, prestamo:700 },{ cuota:440.0, prestamo:800 },{ cuota:550.0, prestamo:1000 },{ cuota:825.0, prestamo:1500 },{ cuota:1100.0, prestamo:2000 },{ cuota:1375.0, prestamo:2500 },{ cuota:1650.0, prestamo:3000 } ];
const fmt = (n) => isFinite(n) ? n.toLocaleString('es-PE', {minimumFractionDigits: 2, maximumFractionDigits: 2}) : '–';
const ceil1 = (n) => Math.ceil(n * 10) / 10;

// --- SELECTORES DE ELEMENTOS DEL DOM ---
const nombreEl = document.getElementById('nombre');
const dniEl = document.getElementById('dni');
const direccionEl = document.getElementById('direccion');
const celularEl = document.getElementById('celular');
const sexoEl = document.getElementById('sexo');
const gradoInstruccionEl = document.getElementById('grado_instruccion');
const welcomeMessageEl = document.getElementById('welcome-message');
const logoutButton = document.getElementById('logout-button');
const mainForm = document.getElementById('main-form');
const saveEvaluationButton = document.getElementById('save-evaluation-button');
const historyContainer = document.getElementById('history-container');
const notificationEl = document.getElementById('notification');
const notificationMessageEl = document.getElementById('notification-message');
const periodoSel = document.getElementById('periodo');
const porcentajeEl = document.getElementById('porcentaje');
const periodoDiasEl = document.getElementById('periodoDias');
const montoEl = document.getElementById('monto');
const frecuenciaEl = document.getElementById('frecuencia');
const actividadEl = document.getElementById('actividad');
const cuotaCalculadaEl = document.getElementById('cuotaCalculada');
const excedenteEl = document.getElementById('excedente');
const condicionEl = document.getElementById('condicion');
const montoPropuestoEl = document.getElementById('montoPropuesto');
const tbodyVentaIngresos = document.getElementById('tbodyVentaIngresos');
const addVentaIngresoBtn = document.getElementById('addVentaIngreso');
const totalVentasIngresosDiariosEl = document.getElementById('totalVentasIngresosDiarios');
const tbodyDeudasFinancieras = document.getElementById('tbodyDeudasFinancieras');
const addDeudaFinancieraBtn = document.getElementById('addDeudaFinanciera');
const totalCuotasDeudasFinancierasEl = document.getElementById('totalCuotasDeudasFinancieras');
const tbodyDeudasBancarias = document.getElementById('tbodyDeudasBancarias');
const addDeudaBancariaBtn = document.getElementById('addDeudaBancaria');
const totalCuotasDeudasBancariasEl = document.getElementById('totalCuotasDeudasBancarias');
const gCanasta = document.getElementById('gCanasta');
const gVivienda = document.getElementById('gVivienda');
const gAlquiler = document.getElementById('gAlquiler');
const gAgua = document.getElementById('gAgua');
const gLuz = document.getElementById('gLuz');
const gInternet = document.getElementById('gInternet');
const gSalud = document.getElementById('gSalud');
const gGas = document.getElementById('gGas');
const gAhorro = document.getElementById('gAhorro');
const gImprevistoPct = document.getElementById('gImprevistoPct');
const diasActivosEl = document.getElementById('diasActivos');
const totalGastosDiariosEl = document.getElementById('totalGastosDiarios');

// ==========================================================
// === LÓGICA DE AUTENTICACIÓN Y CARGA INICIAL ===
// ==========================================================
document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById("themeToggle");
    const root = document.documentElement;
    if (localStorage.theme === "dark") root.classList.add("dark");
    themeToggle.addEventListener("click", () => {
        root.classList.toggle("dark");
        localStorage.theme = root.classList.contains("dark") ? "dark" : "light";
    });

    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
    } else {
        const userName = localStorage.getItem('userName');
        welcomeMessageEl.textContent = `Bienvenido, ${userName}`;
        logoutButton.classList.remove('hidden');
        mainForm.classList.remove('hidden');
        loadInitialData();
        loadHistory();
        setupTabs(); // Llama a la nueva función de pestañas
    }
});

logoutButton.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    window.location.href = 'login.html';
});

async function loadInitialData() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/catalogos/all`, {
            headers: { 'x-auth-token': token }
        });
        if (!response.ok) throw new Error('Error al cargar datos del servidor.');

        catalogos = await response.json();
        
        populateSelect('actividad', catalogos.actividades, 'id', 'nombre');
        populateSelect('frecuencia', catalogos.frecuencias, 'id', 'nombre');
        populateSelect('periodo', catalogos.periodos, 'id', 'codigo', (item) => `${item.codigo} (${item.numero_cuotas} / ${(item.interes_decimal*100).toFixed(0)}%)`);
        populateSelect('sexo', catalogos.sexos, 'id', 'nombre');
        populateSelect('grado_instruccion', catalogos.gradosInstruccion, 'id', 'nombre');

        const allInputs = [periodoSel, montoEl, frecuenciaEl, gCanasta, gVivienda, gAlquiler, gAgua, gLuz, gInternet, gSalud, gGas, gAhorro, gImprevistoPct, diasActivosEl];
        allInputs.forEach(el => { if(el) el.addEventListener('input', recalc); });

        addVentaIngresoBtn.addEventListener('click', () => addVentaIngresoRow());
        addDeudaFinancieraBtn.addEventListener('click', () => addDeudaRow(tbodyDeudasFinancieras, catalogos.entidadesFinancieras, 'financiera'));
        addDeudaBancariaBtn.addEventListener('click', () => addDeudaRow(tbodyDeudasBancarias, catalogos.entidadesBancarias, 'bancaria'));
        saveEvaluationButton.addEventListener('click', saveEvaluation);

        recalc(); 
    } catch (error) {
        console.error(error);
        showNotification(error.message, 'error');
    }
}

function populateSelect(selectId, data, valueKey, textKey, textFormatter) {
    const select = document.getElementById(selectId);
    if (!select) return;
    select.innerHTML = '';
    data.forEach(item => {
        const option = document.createElement('option');
        option.value = item[valueKey];
        option.textContent = textFormatter ? textFormatter(item) : item[textKey];
        select.appendChild(option);
    });
}

// ==========================================================
// === LÓGICA DE PESTAÑAS (TABS) ===
// ==========================================================
function setupTabs() {
    const tabs = document.querySelectorAll('[role="tab"]');
    const tabPanels = document.querySelectorAll('[role="tabpanel"]');

    const activeClasses = 'text-indigo-600 border-indigo-600 dark:text-indigo-500 dark:border-indigo-500';
    const inactiveClasses = 'border-transparent hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300';

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Desactivar todas las pestañas y ocultar todos los paneles
            tabs.forEach(t => {
                t.setAttribute('aria-selected', 'false');
                t.className = `inline-block p-4 border-b-2 rounded-t-lg ${inactiveClasses}`;
            });
            tabPanels.forEach(panel => {
                panel.classList.add('hidden');
            });

            // Activar la pestaña clickeada
            tab.setAttribute('aria-selected', 'true');
            tab.className = `inline-block p-4 border-b-2 rounded-t-lg ${activeClasses}`;
            
            // Mostrar el panel correspondiente
            const panelId = tab.getAttribute('aria-controls');
            const panel = document.getElementById(panelId);
            if (panel) {
                panel.classList.remove('hidden');
            }
        });
    });
}


// ==========================================================
// === LÓGICA DE CÁLCULO COMPLETA ===
// ==========================================================

function getPeriodoInfo(value) {
    if (!value) return null;
    // si es un número (id) -> buscar por id
    const asInt = parseInt(value);
    if (!isNaN(asInt)) {
        return catalogos.periodos ? catalogos.periodos.find(p => p.id === asInt) : null;
    }
    // si no es número, buscar por código (ej. 'D30','S4','Q2')
    return catalogos.periodos ? catalogos.periodos.find(p => (p.codigo && p.codigo.toString().toUpperCase() === value.toString().toUpperCase())) : null;
}

function calcCuota(monto, pct, period) {
    if (monto === 0 || !pct || !period) return 0;
    return ceil1((monto + monto * pct) / period);
}

function tasaPorFrecuencia(freq, nCuotas) {
    if (!freq) return null;
    if (freq.toUpperCase() === 'DIARIO') return TAZA_DIARIA[nCuotas] ?? null;
    if (freq.toUpperCase() === 'SEMANAL') return TAZA_SEMANAL[nCuotas] ?? null;
    if (freq.toUpperCase() === 'QUINCENAL') return TAZA_QUINCENAL[nCuotas] ?? null;
    return null;
}

function montoPorTabla(freqId, cuota) {
    const freqNombre = catalogos.frecuencias.find(f => f.id == freqId)?.nombre?.toUpperCase();
    if (!freqNombre) return 0;
    const tablas = { 'DIARIO': MONTO_DIARIO, 'SEMANAL': MONTO_SEMANAL, 'QUINCENAL': MONTO_QUINCENAL };
    const arr = tablas[freqNombre] || [];
    let elegido = 0;
    for (const row of arr) { if (cuota >= row.cuota) elegido = row.prestamo; }
    return elegido;
}

function calcGastosDiarios() {
    const mensual =
        (parseFloat(gCanasta.value)||0) + (parseFloat(gVivienda.value)||0) +
        (parseFloat(gAlquiler.value)||0) + (parseFloat(gAgua.value)||0) + 
        (parseFloat(gLuz.value)||0) + (parseFloat(gInternet.value)||0) + 
        (parseFloat(gSalud.value)||0) + (parseFloat(gGas.value)||0) + 
        (parseFloat(gAhorro.value)||0);
    const imp = (parseFloat(gImprevistoPct.value)||0) * mensual;
    const totalMensual = mensual + imp;
    const diario = totalMensual / (parseInt(diasActivosEl.value) || 26);
    totalGastosDiariosEl.textContent = fmt(diario);
    return diario;
}

function addVentaIngresoRow() {
    const tr = document.createElement('tr');
    tr.className = 'border-b dark:border-gray-700';
    
    if (!catalogos.tiposIngreso || !Array.isArray(catalogos.tiposIngreso)) {
        console.error("Error: 'catalogos.tiposIngreso' no está disponible. Asegúrate de que el backend esté actualizado y enviando este dato desde catalogoController.js.");
        showNotification("Error: No se pueden cargar los tipos de actividad. El backend puede no estar actualizado.", "error");
        return; 
    }

    const tipoIngresoOptions = catalogos.tiposIngreso.map(t => `<option value="${t.id}">${t.nombre}</option>`).join('');
    const freqOptionsHtml = catalogos.frecuencias.map(f => `<option value="${f.id}">${f.nombre}</option>`).join('');

    tr.innerHTML = `
        <td class="p-2"><input data-type="descripcion" type="text" class="w-full border rounded-lg px-2 py-1 bg-white dark:bg-gray-800" placeholder="Ej: Venta del día"></td>
        <td class="p-2"><select data-type="tipo_ingreso" class="w-full border rounded-lg px-2 py-1 bg-white dark:bg-gray-800">${tipoIngresoOptions}</select></td>
        <td class="p-2"><select data-type="frecuencia" class="w-full border rounded-lg px-2 py-1 bg-white dark:bg-gray-800">${freqOptionsHtml}</select></td>
        <td class="p-2"><input data-type="dias" type="number" step="1" class="w-20 border rounded-lg px-2 py-1 text-right bg-white dark:bg-gray-800" value="1"></td>
        <td class="p-2"><input data-type="venta" type="number" step="0.01" class="w-28 border rounded-lg px-2 py-1 text-right bg-white dark:bg-gray-800" value="0"></td>
        <td class="p-2 text-right"><span class="total font-semibold">0.00</span></td>
        <td class="p-2 text-center no-export"><button class="text-green-500 font-bold">X</button></td>
    `;
    tbodyVentaIngresos.appendChild(tr);
    tr.querySelectorAll('select, input').forEach(el => el.addEventListener('input', recalc));
    tr.querySelector('button').addEventListener('click', () => { tr.remove(); recalc(); });
    recalc();
}

function calcVentasIngresosForTable() {
    let totalDiario = 0;
    tbodyVentaIngresos.querySelectorAll('tr').forEach(tr => {
        const freqId = tr.querySelector('[data-type="frecuencia"]').value;
        const freqNombre = catalogos.frecuencias.find(f => f.id == freqId)?.nombre.toUpperCase();
        const dias = parseInt(tr.querySelector('[data-type="dias"]').value) || 1;
        const venta = parseFloat(tr.querySelector('[data-type="venta"]').value) || 0;
        
        let ventaDiaria = 0;
        if(freqNombre === 'DIARIO') {
            ventaDiaria = venta * dias; 
        } else if (freqNombre === 'SEMANAL') {
            ventaDiaria = (venta * dias) / 7;
        } else if (freqNombre === 'QUINCENAL') {
            ventaDiaria = (venta * dias) / 15;
        } else if (freqNombre === 'MENSUAL') {
             ventaDiaria = (venta * dias) / (parseInt(diasActivosEl.value) || 26);
        }

        tr.querySelector('.total').textContent = fmt(ventaDiaria);
        totalDiario += ventaDiaria;
    });
    return totalDiario;
}


function addDeudaRow(tbody, entidades, tipo) {
    const tr = document.createElement('tr');
    tr.className = 'border-b dark:border-gray-700';
    const optionsHtml = entidades.map(e => `<option value="${e.id}">${e.nombre}</option>`).join('');
    const freqOptionsHtml = catalogos.frecuencias.map(f => `<option value="${f.id}">${f.nombre}</option>`).join('');

    tr.innerHTML = `
        <td class="p-2"><select data-type="entidad" class="w-full border rounded-lg px-2 py-1 bg-white dark:bg-gray-800">${optionsHtml}</select></td>
        <td class="p-2"><select data-type="frecuencia" class="w-full border rounded-lg px-2 py-1 bg-white dark:bg-gray-800">${freqOptionsHtml}</select></td>
        <td class="p-2"><input data-type="monto" type="number" step="0.01" class="w-28 border rounded-lg px-2 py-1 text-right bg-white dark:bg-gray-800" value="0"></td>
        <td class="p-2"><input data-type="n" type="number" step="1" class="w-20 border rounded-lg px-2 py-1 text-right bg-white dark:bg-gray-800" value="26"></td>
        <td class="p-2 text-right"><span class="tasa font-medium">–</span></td>
        <td class="p-2 text-right"><span class="cuota font-semibold">0.00</span></td>
        <td class="p-2 text-center no-export"><button class="text-${tipo === 'financiera' ? 'red' : 'orange'}-500 font-bold">X</button></td>
    `;
    tbody.appendChild(tr);
    tr.querySelectorAll('select, input').forEach(el => el.addEventListener('input', recalc));
    tr.querySelector('button').addEventListener('click', () => { tr.remove(); recalc(); });
    recalc();
}

function calcDeudasForTable(tbody) {
    let total = 0;
    tbody.querySelectorAll('tr').forEach(tr => {
        const freqId = tr.querySelector('select[data-type="frecuencia"]').value;
        const freqNombre = catalogos.frecuencias.find(f => f.id == freqId)?.nombre;
        const monto = parseFloat(tr.querySelector('input[data-type="monto"]').value) || 0;
        const n = parseInt(tr.querySelector('input[data-type="n"]').value) || 0;
        const tasa = tasaPorFrecuencia(freqNombre, n);
        const cuota = (tasa != null && n > 0) ? ceil1((monto + (monto * tasa)) / n) : 0;
        tr.querySelector('.tasa').textContent = (tasa != null ? (tasa*100).toFixed(0)+'%' : '–');
        tr.querySelector('.cuota').textContent = fmt(cuota);
        total += cuota;
    });
    return total;
}

// ==========================================================
// === FILTRAR PERIODOS SEGÚN FRECUENCIA DE PAGO ===
// ==========================================================

frecuenciaEl.addEventListener('change', updatePeriodosPorFrecuencia);

function updatePeriodosPorFrecuencia() {
    const frecuenciaSeleccionada = frecuenciaEl.options[frecuenciaEl.selectedIndex]?.text?.toUpperCase();
    if (!periodoSel) return;
    periodoSel.innerHTML = '';

    let opciones = [];
    if (frecuenciaSeleccionada === 'DIARIO') {
        opciones = [
            { codigo: 'D15', periodo: 15, pct: 6 },
            { codigo: 'D30', periodo: 30, pct: 10 },
            { codigo: 'D45', periodo: 45, pct: 15 },
            { codigo: 'D60', periodo: 60, pct: 20 },
            { codigo: 'D75', periodo: 75, pct: 25 },
            { codigo: 'D90', periodo: 90, pct: 30 }
        ];
    } else if (frecuenciaSeleccionada === 'SEMANAL') {
        opciones = [
            { codigo: 'S2', periodo: 2, pct: 6 },
            { codigo: 'S4', periodo: 4, pct: 10 },
            { codigo: 'S6', periodo: 6, pct: 15 },
            { codigo: 'S8', periodo: 8, pct: 20 },
            { codigo: 'S10', periodo: 10, pct: 25 },
            { codigo: 'S12', periodo: 12, pct: 30 }
        ];
    } else if (frecuenciaSeleccionada === 'QUINCENAL') {
        opciones = [
            { codigo: 'Q1', periodo: 1, pct: 6 },
            { codigo: 'Q2', periodo: 2, pct: 10 },
            { codigo: 'Q3', periodo: 3, pct: 15 },
            { codigo: 'Q4', periodo: 4, pct: 20 }
        ];
    }

    opciones.forEach(opt => {
        const option = document.createElement('option');
        option.value = opt.codigo;                 // valor = 'D30' (código)
        option.dataset.pct = String(opt.pct);      // dataset.pct = '10'
        option.dataset.periodo = String(opt.periodo); // dataset.periodo = '30'
        option.textContent = `${opt.codigo} (${opt.periodo} / ${opt.pct}%)`;
        periodoSel.appendChild(option);
    });

    // seleccionar primera opción por defecto
    if (periodoSel.options.length > 0) {
        periodoSel.selectedIndex = 0;
        // disparar manualmente el cambio para setear % y N° cuotas
        const evt = new Event('change', { bubbles: true });
        periodoSel.dispatchEvent(evt);
    }
}

// ==========================================================
// === ACTUALIZAR % INTERÉS Y N° DE CUOTAS AL CAMBIAR PERIODO ===
// ==========================================================
periodoSel.addEventListener('change', () => {
    const selected = periodoSel.options[periodoSel.selectedIndex];
    if (!selected) return;

    const porcentaje = parseFloat(selected.dataset.pct) || 0;
    const cuotas = selected.dataset.periodo || '';

    // Actualizar el input y el texto de cuotas
    const porcentajeInput = document.getElementById('porcentaje');
    const cuotasDiv = document.getElementById('periodoDias');

    if (porcentajeInput) {
        porcentajeInput.value = porcentaje; 
    }
    if (cuotasDiv) {
        cuotasDiv.textContent = cuotas; 
    }

    recalc();
});

// ==========================================================
// === DETECTAR CAMBIO MANUAL EN % INTERÉS ===
// ==========================================================
const porcentajeInput = document.getElementById('porcentaje');
if (porcentajeInput) {
    porcentajeInput.addEventListener('input', () => {
        // Cuando el usuario edita el % interés, recalcula con ese valor
        recalc();
    });
}


function recalc() {
    if (!catalogos.periodos || catalogos.periodos.length === 0) return;

    // 1. Obtener información del período seleccionado
    const p = getPeriodoInfo(periodoSel.value);
    
    // Si el usuario NO está escribiendo manualmente el % interés, se actualiza automáticamente
    if (p && !porcentajeEl.matches(':focus')) {
        // Si el dataset.pct existe (creado dinámicamente), se usa; si no, se usa el interés de BD
        const porcentajeDataset = periodoSel.options[periodoSel.selectedIndex]?.dataset?.pct;
        const porcentajeAuto = porcentajeDataset ? parseFloat(porcentajeDataset) : (p.interes_decimal * 100);
        porcentajeEl.value = porcentajeAuto.toFixed(2);
    }

    // Actualizar el número de cuotas
    const datasetPeriodo = periodoSel.options[periodoSel.selectedIndex]?.dataset?.periodo;
    const cuotasNumero = datasetPeriodo ? datasetPeriodo : (p?.numero_cuotas ?? '–');
    periodoDiasEl.textContent = cuotasNumero;

    // 2. Calcular cuota del préstamo solicitado
    const monto = parseFloat(montoEl.value) || 0;

    // Priorizar el valor ingresado manualmente, si existe
    const interesManual = parseFloat(porcentajeEl.value) / 100 || p?.interes_decimal || 0;
    const cuotas = parseInt(cuotasNumero) || p?.numero_cuotas || 1;

    const cuota = calcCuota(monto, interesManual, cuotas);
    cuotaCalculadaEl.textContent = fmt(cuota);

    // 3. Calcular excedente diario
    const totalIngresos = calcVentasIngresosForTable();
    totalVentasIngresosDiariosEl.textContent = fmt(totalIngresos);
        
    const totalDeudasFinancieras = calcDeudasForTable(tbodyDeudasFinancieras);
    totalCuotasDeudasFinancierasEl.textContent = fmt(totalDeudasFinancieras);

    const totalDeudasBancarias = calcDeudasForTable(tbodyDeudasBancarias);
    totalCuotasDeudasBancariasEl.textContent = fmt(totalDeudasBancarias);

    const totalDeudas = totalDeudasFinancieras + totalDeudasBancarias;
    const gastosDiarios = calcGastosDiarios();
    
    const excedenteDiario = totalIngresos - totalDeudas - gastosDiarios;
    
    // 4. Mostrar excedente diario y mensual
    const diasActivos = parseInt(diasActivosEl.value) || 26;
    const excedenteMensual = excedenteDiario * diasActivos;
    excedenteEl.innerHTML = `S/ ${fmt(excedenteDiario)} <span class="text-sm font-normal text-gray-500 dark:text-gray-400"> (S/ ${fmt(excedenteMensual)} mensual)</span>`;

    // 5. Determinar condición de aprobación comparando en la misma frecuencia
    let capacidadDePagoPeriodo = 0;
    if (p && p.codigo) {
        const freqCode = p.codigo.charAt(0).toUpperCase();
        if (freqCode === 'D') {
            capacidadDePagoPeriodo = excedenteDiario;
        } else if (freqCode === 'S') {
            capacidadDePagoPeriodo = excedenteDiario * 7;
        } else if (freqCode === 'Q') {
            capacidadDePagoPeriodo = excedenteDiario * 15;
        } else {
            capacidadDePagoPeriodo = excedenteDiario;
        }
    }

    const condicion = (capacidadDePagoPeriodo >= cuota && isFinite(capacidadDePagoPeriodo) && isFinite(cuota))
        ? 'CRÉDITO APROBADO'
        : 'CAPACIDAD DE PAGO EXCEDIDA';
    condicionEl.textContent = condicion;

    // 6. Calcular monto propuesto
    const freqId = frecuenciaEl.value;
    const sugerido = montoPorTabla(freqId, excedenteDiario);
    montoPropuestoEl.textContent = sugerido > 0 ? `S/. ${fmt(sugerido)}` : 'No definido';
}

// ==========================================================
// === ACTIVAR EDICIÓN MANUAL DEL % INTERÉS CON ÍCONO ===
// ==========================================================
const editarInteresBtn = document.getElementById('editarInteres');

if (editarInteresBtn && porcentajeInput) {
    editarInteresBtn.addEventListener('click', () => {
        porcentajeInput.removeAttribute('readonly');
        porcentajeInput.focus();
        porcentajeInput.select();
        editarInteresBtn.classList.add('text-green-500'); // color visual cuando está activo
    });

    porcentajeInput.addEventListener('blur', () => {
        porcentajeInput.setAttribute('readonly', true);
        editarInteresBtn.classList.remove('text-green-500');
        recalc(); // recalcula con el nuevo valor
    });
}

// ==========================================================
// === FUNCIÓN PARA BUSCAR DNI Y AUTOCOMPLETAR CAMPOS ===
// ==========================================================
async function buscarDNI() {
    const dni = document.getElementById('dni').value.trim();

    // Validación básica del DNI
    if (!/^\d{8}$/.test(dni)) {
        alert('Ingrese un DNI válido (8 dígitos)');
        return;
    }

    try {
        // Llamada al endpoint
        const response = await fetch(`https://miapi.cloud/v1/dni/${dni}`, {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjozNjUsImV4cCI6MTc2MDQ1MDQyOX0.D_ThNPJsYW5q4_DenQdB2rtfsiC-F_adkE44VzoDRZE'
            }
        });

        const data = await response.json();
        console.log('Respuesta API:', data); // Para depuración

        if (data.success && data.datos) {
            const info = data.datos;

            // Nombres y apellidos
            document.getElementById('nombre').value = info.nombres || 'No disponible';
            document.getElementById('apellidos').value = `${info.ape_paterno || ''} ${info.ape_materno || ''}`.trim() || 'No disponible';

            // Dirección y ubicación
            if (info.domiciliado) {
                const domicilio = info.domiciliado;
                document.getElementById('direccion').value = domicilio.direccion || 'No disponible';
                document.getElementById('departamento').value = domicilio.departamento || 'No disponible';
                document.getElementById('provincia').value = domicilio.provincia || 'No disponible';
                document.getElementById('distrito').value = domicilio.distrito || 'No disponible';
            } else {
                document.getElementById('direccion').value = 'No disponible';
                document.getElementById('departamento').value = 'No disponible';
                document.getElementById('provincia').value = 'No disponible';
                document.getElementById('distrito').value = 'No disponible';
            }
        } else {
            alert('No se encontraron datos para el DNI ingresado.');
            limpiarCampos();
        }

    } catch (error) {
        console.error('Error al consultar la API:', error);
        alert('Ocurrió un error al consultar el DNI. Intente nuevamente.');
        limpiarCampos();
    }
}

// Limpia los campos cuando ocurre un error o no hay datos
function limpiarCampos() {
    document.getElementById('nombre').value = '';
    document.getElementById('apellidos').value = '';
    document.getElementById('direccion').value = '';
    document.getElementById('departamento').value = '';
    document.getElementById('provincia').value = '';
    document.getElementById('distrito').value = '';
}

// ==========================================================
// === GUARDAR EVALUACIÓN Y MANEJO DE HISTORIAL ===
// ==========================================================
async function saveEvaluation() {
    // --- VALIDACIONES ---
    const dniValue = dniEl.value.trim();
    if (!/^\d{8}$/.test(dniValue)) {
        showNotification('El DNI debe tener exactamente 8 dígitos numéricos.', 'error');
        return; // Detiene la ejecución si la validación falla
    }

    const celularValue = celularEl.value.trim();
    if (!/^\d{9}$/.test(celularValue)) {
        showNotification('El celular debe tener exactamente 9 dígitos numéricos.', 'error');
        return; // Detiene la ejecución si la validación falla
    }

    const evaluacionData = collectFormData();
    if (!evaluacionData.solicitante.nombre) {
        showNotification('Por favor, ingrese el nombre del solicitante.', 'error');
        return;
    }
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/evaluaciones`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-auth-token': token },
            body: JSON.stringify(evaluacionData)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.msg || 'Error al guardar.');
        
        showNotification('¡Evaluación guardada con éxito!', 'success');
        await loadHistory();
        clearForm(); // Limpia el formulario después de guardar exitosamente
        
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

function clearForm() {
    // Datos del solicitante
    nombreEl.value = '';
    dniEl.value = '';
    direccionEl.value = '';
    celularEl.value = '';
    sexoEl.selectedIndex = 0;
    gradoInstruccionEl.selectedIndex = 0;

    // Datos del crédito
    actividadEl.selectedIndex = 0;
    frecuenciaEl.selectedIndex = 0;
    periodoSel.selectedIndex = 0;
    montoEl.value = '300'; // Valor por defecto

    // Limpiar tablas dinámicas
    tbodyVentaIngresos.innerHTML = '';
    tbodyDeudasFinancieras.innerHTML = '';
    tbodyDeudasBancarias.innerHTML = '';

    // Gastos familiares (resetear a valores por defecto)
    gCanasta.value = '600';
    gVivienda.value = '150';
    gAlquiler.value = '0';
    gAgua.value = '0';
    gLuz.value = '0';
    gInternet.value = '0';
    gSalud.value = '60';
    gGas.value = '50';
    gAhorro.value = '0';
    gImprevistoPct.value = '0.10';
    diasActivosEl.value = '26';

    // Recalcular todo para refrescar la UI a su estado inicial
    recalc();
    
    // Opcional: notificar al usuario que el formulario está listo para una nueva evaluación
    // showNotification('Formulario listo para una nueva evaluación.', 'info');
}


function collectFormData() {
    const deudas = [];
    document.querySelectorAll('#tbodyDeudasFinancieras tr, #tbodyDeudasBancarias tr').forEach(tr => deudas.push({
        id_entidad: parseInt(tr.querySelector('[data-type="entidad"]').value),
        id_frecuencia: parseInt(tr.querySelector('[data-type="frecuencia"]').value),
        monto: parseFloat(tr.querySelector('[data-type="monto"]').value) || 0,
        n: parseInt(tr.querySelector('[data-type="n"]').value) || 0,
    }));
    
    const ventas_ingresos = [];
    document.querySelectorAll('#tbodyVentaIngresos tr').forEach(tr => ventas_ingresos.push({
        descripcion: tr.querySelector('[data-type="descripcion"]').value,
        id_tipo_ingreso: parseInt(tr.querySelector('[data-type="tipo_ingreso"]').value),
        id_frecuencia: parseInt(tr.querySelector('[data-type="frecuencia"]').value),
        numero_dias: parseInt(tr.querySelector('[data-type="dias"]').value) || 0,
        monto_venta: parseFloat(tr.querySelector('[data-type="venta"]').value) || 0,
    }));

    return {
        solicitante: {
            nombre: nombreEl.value,
            dni: dniEl.value,
            direccion: direccionEl.value,
            celular: celularEl.value,
            monto: parseFloat(montoEl.value) || 0
        },
        ids: {
            actividad: parseInt(actividadEl.value),
            frecuencia: parseInt(frecuenciaEl.value),
            periodo: parseInt(periodoSel.value),
            sexo: parseInt(sexoEl.value),
            grado_instruccion: parseInt(gradoInstruccionEl.value)
        },
        valores: {
            diasActivos: parseInt(diasActivosEl.value) || 26,
            gCanasta: parseFloat(gCanasta.value) || 0, 
            gVivienda: parseFloat(gVivienda.value) || 0,
            gAlquiler: parseFloat(gAlquiler.value) || 0, 
            gAgua: parseFloat(gAgua.value) || 0,
            gLuz: parseFloat(gLuz.value) || 0, 
            gInternet: parseFloat(gInternet.value) || 0,
            gSalud: parseFloat(gSalud.value) || 0, 
            gGas: parseFloat(gGas.value) || 0,
            gAhorro: parseFloat(gAhorro.value) || 0, 
            gImprevistoPct: parseFloat(gImprevistoPct.value) || 0
        },
        deudas,
        ventas_ingresos,
        resultados: {
            cuotaCalculada: parseFloat(cuotaCalculadaEl.textContent.replace(/[^0-9.-]+/g,"")) || 0,
            excedente: parseFloat(excedenteEl.textContent.replace(/[^0-9.-]+/g,"")) || 0,
            condicion: condicionEl.textContent,
            montoPropuesto: parseFloat(montoPropuestoEl.textContent.replace(/[^0-9.-]+/g,"")) || 0
        }
    };
}

async function loadHistory() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/evaluaciones`, { headers: { 'x-auth-token': token }});
        if (!response.ok) throw new Error('Error al cargar historial.');
        const historial = await response.json();
        renderHistory(historial);
    } catch (error) {
        historyContainer.innerHTML = `<p class="text-red-500">${error.message}</p>`;
    }
}

function renderHistory(historial) {
    if (historial.length === 0) {
        historyContainer.innerHTML = ''; return;
    }
    let html = `<h3 class="text-lg font-semibold mb-2 text-center text-gray-700 dark:text-gray-300">Historial de Evaluaciones</h3>
                <div class="bg-white dark:bg-gray-800 p-4 rounded-xl shadow"><ul class="divide-y divide-gray-200 dark:divide-gray-700">`;
    
    historial.forEach(item => {
        // --- Bloque de Lógica para la IA ---
        let iaResultHtml = '';
        if (item.etiqueta_ia) { // Verifica si la evaluación tiene datos de IA
            const iaColor = item.prediccion_ia === 1 
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300' 
                : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
            const confianzaPct = (item.confianza_ia * 100).toFixed(0);
            iaResultHtml = `<span class="px-2 py-1 text-xs rounded-full ${iaColor} font-medium">
                                IA: ${item.etiqueta_ia} (${confianzaPct}%)
                            </span>`;
        } else { // Si es una evaluación antigua sin datos de IA
            iaResultHtml = `<span class="px-2 py-1 text-xs rounded-full bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-400">
                                IA: N/D
                           </span>`;
        }

        // --- Bloque para el resultado del cálculo ---
        const calcText = item.condicion_resultado.includes('APROBADO') ? 'APROBADO' : 'EXCEDIDA';
        const calcColor = calcText === 'APROBADO' 
            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' 
            : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
        const calcResultHtml = `<span class="px-2 py-1 text-xs rounded-full ${calcColor}">
                                    Calc: ${calcText}
                                </span>`;
        
        // --- Construcción del elemento de la lista ---
        html += `<li class="py-3 flex justify-between items-center text-sm gap-2">
                    <div class="flex-shrink-0">
                        <p class="font-semibold text-gray-800 dark:text-gray-200">${item.nombre_solicitante}</p>
                        <p class="text-xs text-gray-500 dark:text-gray-400">${new Date(item.fecha_evaluacion).toLocaleString('es-PE')}</p>
                    </div>
                    <div class="flex items-center flex-wrap justify-end gap-2">
                        ${iaResultHtml}
                        ${calcResultHtml}
                        <button onclick="loadEvaluationData(${item.id_evaluacion})" class="px-3 py-1 text-xs rounded-lg bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600">Cargar</button>
                        <button onclick="deleteEvaluation(${item.id_evaluacion})" class="px-3 py-1 text-xs rounded-lg bg-red-600 hover:bg-red-700 text-white">Eliminar</button>
                    </div>
                </li>`;
    });
    historyContainer.innerHTML = html + `</ul></div>`;
}

async function loadEvaluationData(id) {
    try {
        showNotification('Cargando datos...', 'info');
        const token = localStorage.getItem('token');
        const response = await fetch(`${API_URL}/evaluaciones/${id}`, { headers: { 'x-auth-token': token }});
        if (!response.ok) throw new Error('No se pudo cargar la evaluación.');
        
        const data = await response.json();
        populateForm(data);
        showNotification('Datos cargados en el formulario.', 'success');
    } catch (error) {
        showNotification(error.message, 'error');
    }
}

async function deleteEvaluation(id) {
    // Mostrar una advertencia clara al usuario
    const userConfirmed = window.confirm(
        '¿Está seguro de que desea eliminar este registro?\n\n¡Esta acción es permanente y no se puede deshacer!'
    );

    if (userConfirmed) {
        try {
            showNotification('Eliminando registro...', 'info');
            const token = localStorage.getItem('token');
            const response = await fetch(`${API_URL}/evaluaciones/${id}`, {
                method: 'DELETE',
                headers: { 'x-auth-token': token }
            });

            // Verifica el tipo de contenido antes de intentar procesar la respuesta
            const contentType = response.headers.get("content-type");
            if (contentType && contentType.indexOf("application/json") !== -1) {
                const result = await response.json();
                if (!response.ok) {
                    // Si no es OK, pero es JSON, usa el mensaje de error del JSON.
                    throw new Error(result.msg || 'Ocurrió un error en el servidor.');
                }
            } else if (!response.ok) {
                // Si no es OK y no es JSON, es un error inesperado (como una página HTML).
                throw new Error(`Error del servidor (${response.status}). Es posible que la sesión haya expirado.`);
            }

            showNotification('Evaluación eliminada con éxito.', 'success');
            // Recargar el historial para reflejar el cambio
            await loadHistory();

        } catch (error) {
            showNotification(error.message, 'error');
            console.error('Error al eliminar:', error);
        }
    }
}

function populateForm(data) {
    // Limpiar tablas antes de poblar
    tbodyVentaIngresos.innerHTML = '';
    tbodyDeudasFinancieras.innerHTML = '';
    tbodyDeudasBancarias.innerHTML = '';

    // Poblar datos del solicitante
    nombreEl.value = data.nombre_solicitante || '';
    dniEl.value = data.dni || '';
    direccionEl.value = data.direccion || '';
    celularEl.value = data.celular || '';
    sexoEl.value = data.id_sexo || '';
    gradoInstruccionEl.value = data.id_grado_instruccion || '';
    
    // Poblar datos del crédito
    actividadEl.value = data.id_actividad || '';
    frecuenciaEl.value = data.id_frecuencia || '';
    periodoSel.value = data.id_periodo || '';
    montoEl.value = data.monto_solicitado || 0;
    
    // Poblar gastos y días activos
    gCanasta.value = data.gasto_canasta || 600;
    gVivienda.value = data.gasto_vivienda || 150;
    gAlquiler.value = data.gasto_alquiler || 0;
    gAgua.value = data.gasto_agua || 0;
    gLuz.value = data.gasto_luz || 0;
    gInternet.value = data.gasto_internet || 0;
    gSalud.value = data.gasto_salud || 60;
    gGas.value = data.gasto_gas || 50;
    gAhorro.value = data.gasto_ahorro || 0;
    gImprevistoPct.value = data.porc_imprevistos || 0.10;
    diasActivosEl.value = data.dias_activos || 26;

    // Recrear filas de Ventas/Ingresos
    if(data.ventas_ingresos && data.ventas_ingresos.length > 0) {
        data.ventas_ingresos.forEach(item => {
            addVentaIngresoRow();
            const lastRow = tbodyVentaIngresos.lastElementChild;
            lastRow.querySelector('[data-type="descripcion"]').value = item.descripcion;
            lastRow.querySelector('[data-type="tipo_ingreso"]').value = item.id_tipo_ingreso;
            lastRow.querySelector('[data-type="frecuencia"]').value = item.id_frecuencia;
            lastRow.querySelector('[data-type="dias"]').value = item.numero_dias;
            lastRow.querySelector('[data-type="venta"]').value = item.monto_venta;
        });
    }

    // Recrear filas de Deudas
    if(data.deudas && data.deudas.length > 0) {
        data.deudas.forEach(deuda => {
            const entidadInfo = catalogos.entidadesFinancieras.find(e => e.id === deuda.id_entidad) || catalogos.entidadesBancarias.find(e => e.id === deuda.id_entidad);
            if (entidadInfo) {
                const isFinanciera = catalogos.entidadesFinancieras.some(e => e.id === deuda.id_entidad);
                const tbody = isFinanciera ? tbodyDeudasFinancieras : tbodyDeudasBancarias;
                const entidades = isFinanciera ? catalogos.entidadesFinancieras : catalogos.entidadesBancarias;
                addDeudaRow(tbody, entidades, isFinanciera ? 'financiera' : 'bancaria');
                const lastRow = tbody.lastElementChild;
                lastRow.querySelector('[data-type="entidad"]').value = deuda.id_entidad;
                lastRow.querySelector('[data-type="frecuencia"]').value = deuda.id_frecuencia;
                lastRow.querySelector('[data-type="monto"]').value = deuda.monto_deuda;
                lastRow.querySelector('[data-type="n"]').value = deuda.numero_cuotas;
            }
        });
    }

    // Finalmente, recalcular todo con los nuevos datos
    recalc();
    window.scrollTo(0, 0); // Mover la vista al inicio de la página
}


// ==========================================================
// === UTILIDADES (Notificaciones, Exportaciones) ===
// ==========================================================
function showNotification(message, type = 'success') {
    notificationMessageEl.textContent = message;
    notificationEl.className = `fixed bottom-5 right-5 text-white px-6 py-3 rounded-xl shadow-lg transition-opacity duration-300 ${type === 'success' ? 'bg-green-500' : (type === 'error' ? 'bg-red-500' : 'bg-blue-500')}`;
    setTimeout(() => { notificationEl.classList.add('hidden'); }, 3000);
}

function generateDeudaRows(tbody) {
    let rowsHtml = '';
    const rows = tbody.querySelectorAll('tr');

    if (rows.length === 0) {
        return '<tr><td colspan="6" style="text-align:center;">No se registraron deudas.</td></tr>';
    }

    rows.forEach(tr => {
        const entidadId = parseInt(tr.querySelector('[data-type="entidad"]').value);
        // Busca en ambas listas de entidades
        const entidadInfo = [...(catalogos.entidadesFinancieras || []), ...(catalogos.entidadesBancarias || [])]
                            .find(e => e.id === entidadId);
        const entidad = entidadInfo?.nombre || 'N/A';
        
        const freqId = parseInt(tr.querySelector('[data-type="frecuencia"]').value);
        const frecuencia = catalogos.frecuencias?.find(f => f.id === freqId)?.nombre || 'N/A';
        
        const monto = fmt(parseFloat(tr.querySelector('[data-type="monto"]').value) || 0);
        const nCuotas = tr.querySelector('[data-type="n"]').value || 'N/A';
        const tasa = tr.querySelector('.tasa').textContent || '–';
        const cuotaResultante = tr.querySelector('.cuota').textContent || '0.00';

        rowsHtml += `<tr>
            <td>${entidad}</td>
            <td>${frecuencia}</td>
            <td style="text-align:right;">S/ ${monto}</td>
            <td style="text-align:right;">${nCuotas}</td>
            <td style="text-align:right;">${tasa}</td>
            <td style="text-align:right;">S/ ${cuotaResultante}</td>
        </tr>`;
    });
    return rowsHtml;
}

function getReportData() {
    const data = {};

    // --- Datos del Solicitante ---
    data.nombre = nombreEl.value || 'No especificado';
    data.dni = dniEl.value || 'No especificado';
    data.direccion = direccionEl.value || 'No especificado';
    data.celular = celularEl.value || 'No especificado';
    const sexoId = parseInt(sexoEl.value);
    data.sexoText = catalogos.sexos?.find(s => s.id === sexoId)?.nombre || 'N/A';
    const gradoId = parseInt(gradoInstruccionEl.value);
    data.gradoInstruccionText = catalogos.gradosInstruccion?.find(g => g.id === gradoId)?.nombre || 'N/A';

    // --- Datos del Crédito ---
    const actividadId = parseInt(actividadEl.value);
    data.actividadText = catalogos.actividades?.find(a => a.id === actividadId)?.nombre || 'N/A';
    data.monto = fmt(parseFloat(montoEl.value) || 0);
    const freqId = parseInt(frecuenciaEl.value);
    data.frecuenciaText = catalogos.frecuencias?.find(f => f.id === freqId)?.nombre || 'N/A';
    const periodoInfo = getPeriodoInfo(periodoSel.value);
    data.periodoText = periodoInfo ? `${periodoInfo.codigo} (${periodoInfo.numero_cuotas} cuotas)` : 'N/A';
    data.interes = porcentajeEl.textContent || 'N/A';
    data.nCuotas = periodoDiasEl.textContent || 'N/A';

    // --- Resultados Preliminares ---
    data.cuotaCalculada = cuotaCalculadaEl.textContent || 'N/A';
    data.excedente = excedenteEl.textContent || 'N/A';
    data.condicion = condicionEl.textContent || 'N/A';
    data.montoPropuesto = montoPropuestoEl.textContent || 'N/A';

    // --- Gastos Familiares ---
    data.gCanasta = fmt(parseFloat(gCanasta.value) || 0);
    data.gVivienda = fmt(parseFloat(gVivienda.value) || 0);
    data.gAlquiler = fmt(parseFloat(gAlquiler.value) || 0);
    data.gAgua = fmt(parseFloat(gAgua.value) || 0);
    data.gLuz = fmt(parseFloat(gLuz.value) || 0);
    data.gInternet = fmt(parseFloat(gInternet.value) || 0);
    data.gSalud = fmt(parseFloat(gSalud.value) || 0);
    data.gGas = fmt(parseFloat(gGas.value) || 0);
    data.gAhorro = fmt(parseFloat(gAhorro.value) || 0);
    data.gImprevistoPct = ((parseFloat(gImprevistoPct.value) || 0) * 100).toFixed(0);
    data.totalGastosDiarios = totalGastosDiariosEl.textContent || '0.00';

    // --- Tablas de Ingresos y Deudas ---
    let ventasRowsHtml = '';
    const ventaRows = tbodyVentaIngresos.querySelectorAll('tr');
    if (ventaRows.length === 0) {
        ventasRowsHtml = '<tr><td colspan="6" style="text-align:center;">No se registraron ventas/ingresos.</td></tr>';
    } else {
        ventaRows.forEach(tr => {
            const desc = tr.querySelector('[data-type="descripcion"]').value || 'N/A';
            const tipoId = parseInt(tr.querySelector('[data-type="tipo_ingreso"]').value);
            const actividad = catalogos.tiposIngreso?.find(t => t.id === tipoId)?.nombre || 'N/A';
            const freqId = parseInt(tr.querySelector('[data-type="frecuencia"]').value);
            const frecuencia = catalogos.frecuencias?.find(f => f.id === freqId)?.nombre || 'N/A';
            const dias = tr.querySelector('[data-type="dias"]').value || 'N/A';
            const venta = fmt(parseFloat(tr.querySelector('[data-type="venta"]').value) || 0);
            const totalDiario = tr.querySelector('.total').textContent;
            ventasRowsHtml += `<tr>
                <td>${desc}</td><td>${actividad}</td><td>${frecuencia}</td>
                <td style="text-align:right;">${dias}</td>
                <td style="text-align:right;">S/ ${venta}</td>
                <td style="text-align:right;">S/ ${totalDiario}</td>
            </tr>`;
        });
    }
    data.ventasRows = ventasRowsHtml;
    data.totalVentasIngresosDiarios = totalVentasIngresosDiariosEl.textContent;

    data.deudasFinancierasRows = generateDeudaRows(tbodyDeudasFinancieras);
    data.totalCuotasDeudasFinancieras = totalCuotasDeudasFinancierasEl.textContent;

    data.deudasBancariasRows = generateDeudaRows(tbodyDeudasBancarias);
    data.totalCuotasDeudasBancarias = totalCuotasDeudasBancariasEl.textContent;

    return data;
}

async function exportarPDF() {
    console.log("--- Iniciando Exportación con Formato Enriquecido ---");
    showNotification('Generando reporte detallado...', 'info');

    try {
        // --- Paso 1: Recopilamos todos los datos relevantes del formulario ---
        const nombre = nombreEl.value || 'N/A';
        const dni = dniEl.value || 'N/A';
        const monto = fmt(parseFloat(montoEl.value) || 0);
        const freqId = parseInt(frecuenciaEl.value);
        const frecuenciaText = catalogos.frecuencias?.find(f => f.id === freqId)?.nombre || 'N/A';
        const periodoInfo = getPeriodoInfo(periodoSel.value);
        const periodoText = periodoInfo ? `${periodoInfo.codigo} (${periodoInfo.numero_cuotas} cuotas)` : 'N/A';
        const interes = porcentajeEl.textContent || 'N/A';
        const cuotaCalculada = cuotaCalculadaEl.textContent || 'N/A';
        const excedente = excedenteEl.textContent || 'N/A';
        const condicion = condicionEl.textContent || 'N/A';
        const montoPropuesto = montoPropuestoEl.textContent || 'N/A';
        const totalIngresosDiarios = totalVentasIngresosDiariosEl.textContent || '0.00';
        const totalGastosDiarios = totalGastosDiariosEl.textContent || '0.00';


        // --- Paso 2: Creamos la estructura HTML del reporte con más detalles ---
        const reportHtml = `
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <title>Reporte de Evaluación</title>
            </head>
            <body style="font-family: Arial, sans-serif; font-size: 10px; color: #333;">
                <h1 style="font-size: 18px; text-align: center; color: #1e3a8a; margin-bottom: 20px;">Reporte de Evaluación Financiera</h1>
                
                <h2 style="font-size: 14px; color: #1e40af; border-bottom: 1px solid #93c5fd; padding-bottom: 3px;">Datos del Solicitante</h2>
                <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                    <tr>
                        <td style="padding: 5px; font-weight: bold; background-color: #f8fafc; border: 1px solid #ccc; width: 150px;">Nombre Completo</td>
                        <td style="padding: 5px; border: 1px solid #ccc;">${nombre}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px; font-weight: bold; background-color: #f8fafc; border: 1px solid #ccc;">DNI</td>
                        <td style="padding: 5px; border: 1px solid #ccc;">${dni}</td>
                    </tr>
                </table>

                <h2 style="font-size: 14px; color: #1e40af; border-bottom: 1px solid #93c5fd; padding-bottom: 3px; margin-top: 20px;">Datos del Crédito</h2>
                <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                    <tr>
                        <td style="padding: 5px; font-weight: bold; background-color: #f8fafc; border: 1px solid #ccc; width: 150px;">Monto Solicitado</td>
                        <td style="padding: 5px; border: 1px solid #ccc;">S/ ${monto}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px; font-weight: bold; background-color: #f8fafc; border: 1px solid #ccc;">Frecuencia de Pago</td>
                        <td style="padding: 5px; border: 1px solid #ccc;">${frecuenciaText}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px; font-weight: bold; background-color: #f8fafc; border: 1px solid #ccc;">Periodo</td>
                        <td style="padding: 5px; border: 1px solid #ccc;">${periodoText}</td>
                    </tr>
                     <tr>
                        <td style="padding: 5px; font-weight: bold; background-color: #f8fafc; border: 1px solid #ccc;">Tasa de Interés</td>
                        <td style="padding: 5px; border: 1px solid #ccc;">${interes}</td>
                    </tr>
                </table>

                <h2 style="font-size: 14px; color: #1e40af; border-bottom: 1px solid #93c5fd; padding-bottom: 3px; margin-top: 20px;">Resultados Preliminares</h2>
                <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
                    <tr>
                        <td style="padding: 5px; font-weight: bold; background-color: #f8fafc; border: 1px solid #ccc; width: 150px;">Total Ingresos Diarios</td>
                        <td style="padding: 5px; border: 1px solid #ccc;">S/ ${totalIngresosDiarios}</td>
                    </tr>
                     <tr>
                        <td style="padding: 5px; font-weight: bold; background-color: #f8fafc; border: 1px solid #ccc;">Total Gastos Diarios</td>
                        <td style="padding: 5px; border: 1px solid #ccc;">S/ ${totalGastosDiarios}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px; font-weight: bold; background-color: #f1f5f9; border: 1px solid #ccc;">Excedente Diario</td>
                        <td style="padding: 5px; font-weight: bold; background-color: #f1f5f9; border: 1px solid #ccc;">${excedente.split('(')[0].trim()}</td>
                    </tr>
                    <tr>
                        <td style="padding: 5px; font-weight: bold; background-color: #f8fafc; border: 1px solid #ccc;">Cuota Calculada</td>
                        <td style="padding: 5px; border: 1px solid #ccc;">${cuotaCalculada}</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px; font-weight: bold; background-color: #dbeafe; border: 1px solid #ccc; font-size: 12px;">Condición</td>
                        <td style="padding: 8px; font-weight: bold; background-color: #dbeafe; border: 1px solid #ccc; font-size: 12px;">${condicion}</td>
                    </tr>
                     <tr>
                        <td style="padding: 5px; font-weight: bold; background-color: #f8fafc; border: 1px solid #ccc;">Monto Propuesto</td>
                        <td style="padding: 5px; border: 1px solid #ccc;">${montoPropuesto}</td>
                    </tr>
                </table>
            </body>
            </html>
        `;

        // --- Paso 3: Generamos el PDF con la nueva estructura ---
        const name = document.getElementById('nombre').value.trim().replace(/\s+/g, '_') || 'Reporte';
        const opt = {
            margin:       0.5,
            filename:     `Evaluacion_${name}.pdf`,
            html2canvas:  { scale: 2 },
            jsPDF:        { unit: 'in', format: 'a4', orientation: 'portrait' }
        };

        html2pdf().from(reportHtml).set(opt).save();

    } catch (error) {
        console.error('Error al generar el reporte detallado:', error);
        showNotification('Ocurrió un error al generar el reporte.', 'error');
    }
}

function exportarExcel() {
    // --- 1. Definir Estilos para la Hoja de Excel ---
    // Estilo para los títulos principales de sección (ej. "Datos del Solicitante")
    const titleStyle = {
        font: { name: 'Calibri', sz: 16, bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "4472C4" } }, // Fondo Azul
        alignment: { horizontal: "center", vertical: "center" }
    };

    // Estilo para los encabezados de las tablas (ej. "Descripción", "Actividad")
    const headerStyle = {
        font: { name: 'Calibri', sz: 12, bold: true },
        fill: { fgColor: { rgb: "D6DCE4" } }, // Fondo gris azulado
        alignment: { horizontal: "center", vertical: "center", wrapText: true },
        border: {
            top: { style: "thin", color: { rgb: "000000" } },
            bottom: { style: "thin", color: { rgb: "000000" } },
            left: { style: "thin", color: { rgb: "000000" } },
            right: { style: "thin", color: { rgb: "000000" } }
        }
    };

    // Estilo para la "clave" en un par clave-valor (ej. "Nombre Completo:")
    const keyStyle = {
        font: { bold: true }
    };

    // Estilo para las filas de totales en las tablas
    const totalStyle = {
        font: { bold: true },
        border: { 
            top: { style: "thin", color: { rgb: "000000" } },
            bottom: { style: "thin", color: { rgb: "000000" } },
            left: { style: "thin", color: { rgb: "000000" } },
            right: { style: "thin", color: { rgb: "000000" } }
        }
    };
    
    // Borde para las celdas de datos en las tablas
    const tableDataStyle = {
         border: {
            top: { style: "thin", color: { rgb: "000000" } },
            bottom: { style: "thin", color: { rgb: "000000" } },
            left: { style: "thin", color: { rgb: "000000" } },
            right: { style: "thin", color: { rgb: "000000" } }
        }
    };

    // --- 2. Recopilar Datos y Estructurarlos para la Hoja ---
    const sheetData = [];
    const merges = [];
    let currentRow = 0; // Contador para la fila actual

    // Helper para añadir un título de sección y configurar la unión de celdas
    const addSectionTitle = (title, columnsToMerge = 2) => {
        sheetData.push([title]);
        merges.push({ s: { r: currentRow, c: 0 }, e: { r: currentRow, c: columnsToMerge - 1 } });
        currentRow++;
    };

    // Helper para añadir una fila de tipo clave-valor
    const addRow = (key, value) => {
        sheetData.push([key, value]);
        currentRow++;
    };

    const name = document.getElementById('nombre').value.trim().replace(/\s+/g, '_') || 'Reporte';

    // --- Sección 1: Datos del Solicitante ---
    addSectionTitle("Datos del Solicitante");
    addRow("Nombre Completo:", nombreEl.value);
    addRow("DNI:", dniEl.value);
    addRow("Dirección:", direccionEl.value);
    addRow("Celular:", celularEl.value);
    addRow("Sexo:", sexoEl.options[sexoEl.selectedIndex]?.text || 'N/A');
    addRow("Grado de Instrucción:", gradoInstruccionEl.options[gradoInstruccionEl.selectedIndex]?.text || 'N/A');
    sheetData.push([]); currentRow++; // Fila en blanco para espaciar

    // --- Sección 2: Datos del Crédito ---
    addSectionTitle("Datos del Crédito");
    addRow("Actividad a evaluar:", actividadEl.options[actividadEl.selectedIndex]?.text || 'N/A');
    addRow("Monto Solicitado (S/.):", parseFloat(montoEl.value) || 0);
    addRow("Frecuencia de Pago:", frecuenciaEl.options[frecuenciaEl.selectedIndex]?.text || 'N/A');
    addRow("Periodo en cuotas:", periodoSel.options[periodoSel.selectedIndex]?.text || 'N/A');
    addRow("% interés:", porcentajeEl.textContent);
    addRow("N° de cuotas:", parseInt(periodoDiasEl.textContent) || 0);
    sheetData.push([]); currentRow++;

    // --- Sección 3: Resultados Preliminares ---
    addSectionTitle("Resultados Preliminares");
    addRow("Cuota calculada (S/.):", parseFloat(cuotaCalculadaEl.textContent) || 0);
    addRow("Excedente:", excedenteEl.textContent.split('(')[0].trim());
    addRow("Condición:", condicionEl.textContent);
    addRow("Monto propuesto (S/.):", parseFloat(montoPropuestoEl.textContent) || 0);
    sheetData.push([]); currentRow++;
    
    // --- Sección 4: Ventas / Ingresos ---
    const ventasHeaders = ["Descripción", "Actividad", "Frecuencia", "N° Días", "Venta (S/.)", "Total Diario (S/.)"];
    addSectionTitle("Ventas / Ingresos", ventasHeaders.length);
    sheetData.push(ventasHeaders);
    currentRow++;
    
    tbodyVentaIngresos.querySelectorAll('tr').forEach(tr => {
        const desc = tr.querySelector('[data-type="descripcion"]').value;
        const tipoSelect = tr.querySelector('[data-type="tipo_ingreso"]');
        const actividad = tipoSelect.options[tipoSelect.selectedIndex]?.text || 'N/A';
        const freqSelect = tr.querySelector('[data-type="frecuencia"]');
        const frecuencia = freqSelect.options[freqSelect.selectedIndex]?.text || 'N/A';
        const dias = parseInt(tr.querySelector('[data-type="dias"]').value) || 0;
        const venta = parseFloat(tr.querySelector('[data-type="venta"]').value) || 0;
        const total = parseFloat(tr.querySelector('.total').textContent) || 0;
        sheetData.push([desc, actividad, frecuencia, dias, venta, total]);
        currentRow++;
    });
    sheetData.push(["", "", "", "", "Total:", parseFloat(totalVentasIngresosDiariosEl.textContent) || 0]);
    currentRow++;
    sheetData.push([]); currentRow++;

    // --- Sección 5: Deudas ---
    const addDeudasToSheet = (tbody, sectionTitle, totalEl) => {
        if (tbody.rows.length === 0) return;
        const deudasHeaders = ["Entidad", "Frecuencia", "Monto (S/.)", "N° cuotas", "% seg. tabla", "Cuota resultante (S/.)"];
        addSectionTitle(sectionTitle, deudasHeaders.length);
        sheetData.push(deudasHeaders);
        currentRow++;
        tbody.querySelectorAll('tr').forEach(tr => {
            const entidad = tr.querySelector('[data-type="entidad"]').options[tr.querySelector('[data-type="entidad"]').selectedIndex]?.text || 'N/A';
            const frecuencia = tr.querySelector('[data-type="frecuencia"]').options[tr.querySelector('[data-type="frecuencia"]').selectedIndex]?.text || 'N/A';
            const monto = parseFloat(tr.querySelector('[data-type="monto"]').value) || 0;
            const n = parseInt(tr.querySelector('[data-type="n"]').value) || 0;
            const tasa = tr.querySelector('.tasa').textContent;
            const cuota = parseFloat(tr.querySelector('.cuota').textContent) || 0;
            sheetData.push([entidad, frecuencia, monto, n, tasa, cuota]);
            currentRow++;
        });
        sheetData.push(["", "", "", "", "Total:", parseFloat(totalEl.textContent) || 0]);
        currentRow++;
        sheetData.push([]); currentRow++;
    };
    
    addDeudasToSheet(tbodyDeudasFinancieras, "Deudas vigentes Financieros", totalCuotasDeudasFinancierasEl);
    addDeudasToSheet(tbodyDeudasBancarias, "Deudas vigentes Bancarios", totalCuotasDeudasBancariasEl);

    // --- Sección 6: Gastos Familiares ---
    addSectionTitle("Gastos Familiares (mensuales)");
    addRow("Canasta básica (S/.):", parseFloat(gCanasta.value) || 0);
    addRow("Vivienda (S/.):", parseFloat(gVivienda.value) || 0);
    addRow("Alquiler (S/.):", parseFloat(gAlquiler.value) || 0);
    addRow("Agua (S/.):", parseFloat(gAgua.value) || 0);
    addRow("Luz (S/.):", parseFloat(gLuz.value) || 0);
    addRow("Internet/cable (S/.):", parseFloat(gInternet.value) || 0);
    addRow("Salud (S/.):", parseFloat(gSalud.value) || 0);
    addRow("Gas (S/.):", parseFloat(gGas.value) || 0);
    addRow("Ahorros (S/.):", parseFloat(gAhorro.value) || 0);
    addRow("Imprevistos (%):", parseFloat(gImprevistoPct.value) || 0);
    addRow("Días activos/mes:", parseInt(diasActivosEl.value) || 0);
    addRow("Total Gastos Diarios (S/.):", parseFloat(totalGastosDiariosEl.textContent) || 0);

    // --- 3. Crear la Hoja de Cálculo a partir de los Datos ---
    const ws = XLSX.utils.aoa_to_sheet(sheetData);
    
    // --- 4. Aplicar Uniones de Celdas y Estilos (LÓGICA CORREGIDA) ---
    ws['!merges'] = merges;
    
    let in_table_section = false;
    let current_header_row = [];
    const range = XLSX.utils.decode_range(ws['!ref']);

    for (let R = range.s.r; R <= range.e.r; ++R) {
        const rowData = sheetData[R] || [];
        
        // Determinar el tipo de fila
        const isTitleRow = merges.some(m => m.s.r === R);
        const isHeaderRow = rowData.length > 2 && (rowData[0] === 'Descripción' || rowData[0] === 'Entidad');
        const isBlankRow = rowData.length === 0;
        const isKeyValueRow = rowData.length === 2 && typeof rowData[0] === 'string' && rowData[0].endsWith(':');

        // Manejar el estado de estar "dentro" de una tabla
        if (isTitleRow || isBlankRow) {
            in_table_section = false;
            current_header_row = [];
        }
        if (isHeaderRow) {
            in_table_section = true;
            current_header_row = rowData;
        }

        for (let C = range.s.c; C <= range.e.c; ++C) {
            const cell_address = XLSX.utils.encode_cell({ r: R, c: C });
            if (!ws[cell_address]) continue;

            let appliedStyle = null;

            // Aplicar estilos según el tipo de fila/celda
            if (isTitleRow && C === 0) {
                appliedStyle = titleStyle;
            } else if (isHeaderRow) {
                appliedStyle = headerStyle;
            } else if (isKeyValueRow && C === 0) {
                appliedStyle = keyStyle;
            } else if (in_table_section && !isBlankRow) {
                const isTotalLabel = typeof rowData[C] === 'string' && rowData[C] === 'Total:';
                const isTotalValue = C > 0 && typeof rowData[C - 1] === 'string' && rowData[C - 1] === 'Total:';
                if (isTotalLabel || isTotalValue) {
                    appliedStyle = totalStyle;
                } else {
                    appliedStyle = tableDataStyle; // Celda de datos regular
                }
            }

            if (appliedStyle) {
                ws[cell_address].s = appliedStyle;
            }

            // Aplicar formato de número/moneda
            if (typeof ws[cell_address].v === 'number') {
                const key = C > 0 ? rowData[C - 1] : '';
                const header = current_header_row[C] || '';

                if ((typeof key === 'string' && key.includes('(S/.)')) || (typeof header === 'string' && header.includes('(S/.)'))) {
                    ws[cell_address].t = 'n';
                    ws[cell_address].z = '"S/." #,##0.00'; // Formato Soles
                } else if ((typeof key === 'string' && key.includes('%')) || (typeof header === 'string' && header.includes('%'))) {
                    ws[cell_address].t = 'n';
                    ws[cell_address].z = '0.00%'; // Formato Porcentaje
                }
            }
        }
    }

    // --- 5. Establecer el Ancho de las Columnas ---
    ws['!cols'] = [
        { wch: 30 }, // Columna A
        { wch: 25 }, // Columna B
        { wch: 15 }, // Columna C
        { wch: 15 }, // Columna D
        { wch: 20 }, // Columna E
        { wch: 25 }  // Columna F
    ];

    // --- 6. Crear el Libro y Descargar ---
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Evaluacion");
    XLSX.writeFile(wb, `Evaluacion_${name}.xlsx`);
    
    // Asumo que tienes una función para mostrar notificaciones
    if(typeof showNotification === 'function') {
      showNotification('Reporte de Excel con estilo generado con éxito.', 'success');
    }
}