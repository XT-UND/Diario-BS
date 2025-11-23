// --- Configuración Inicial y Estado ---

const GROUPS = ['A', 'B', 'C', 'D', 'E', 'F', 'Finals'];

const DEFAULT_SETTINGS = {
    tableBg: '#141414',
    thBg: '#6600cc',
    thText: '#ffffff',
    tdBg: '#000000',
    tdText: '#00ffcc',
    tableRadius: 10,
    cellRadius: 4,
    cellSkew: -20
};

// Estado de la aplicación
let state = {
    activeTab: 'A',
    groupsData: JSON.parse(localStorage.getItem('diario_bs_data')) || initializeGroups(),
    settings: JSON.parse(localStorage.getItem('diario_bs_settings')) || DEFAULT_SETTINGS
};

// --- Funciones de Utilidad ---

function initializeGroups() {
    const data = {};
    GROUPS.forEach(g => data[g] = []);
    return data;
}

function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

function saveState() {
    localStorage.setItem('diario_bs_data', JSON.stringify(state.groupsData));
    localStorage.setItem('diario_bs_settings', JSON.stringify(state.settings));
}

function calculatePoints(position, kills) {
    let placementPoints = 0;
    const pos = parseInt(position);
    const k = parseInt(kills);

    if (pos === 1) placementPoints = 12;
    else if (pos === 2) placementPoints = 9;
    else if (pos === 3) placementPoints = 8;
    else if (pos === 4) placementPoints = 7;
    else if (pos === 5) placementPoints = 6;
    else if (pos === 6) placementPoints = 5;
    else if (pos === 7) placementPoints = 4;
    else if (pos === 8) placementPoints = 3;
    else if (pos === 9) placementPoints = 2;
    else if (pos === 10) placementPoints = 1;

    return placementPoints + k;
}

function aggregateTeams(entries, minRows) {
    const map = {};

    entries.forEach(entry => {
        const normalizedName = entry.name.trim();
        if (!normalizedName) return;

        if (!map[normalizedName]) {
            map[normalizedName] = {
                name: normalizedName,
                booyah: 0,
                kills: 0,
                points: 0
            };
        }

        map[normalizedName].kills += parseInt(entry.kills);
        map[normalizedName].points += calculatePoints(entry.position, entry.kills);
        if (parseInt(entry.position) === 1) {
            map[normalizedName].booyah += 1;
        }
    });

    const sorted = Object.values(map).sort((a, b) => b.points - a.points);

    // Rellenar filas vacías
    while (sorted.length < minRows) {
        sorted.push({ name: '---', booyah: '-', kills: '-', points: '-' });
    }

    return sorted;
}

// --- Renderizado ---

function renderApp() {
    renderNav();
    const contentDiv = document.getElementById('app-content');
    contentDiv.innerHTML = ''; // Limpiar contenido

    if (state.activeTab === 'SETTINGS') {
        renderSettings(contentDiv);
    } else {
        renderGroupManager(contentDiv, state.activeTab);
    }

    document.getElementById('year').textContent = new Date().getFullYear();
}

function renderNav() {
    const navContainer = document.getElementById('nav-container');
    navContainer.innerHTML = '';

    // Botones de Grupos
    GROUPS.forEach(g => {
        const btn = document.createElement('button');
        const isActive = state.activeTab === g;
        btn.className = `px-4 py-2 rounded-md text-sm font-bold transition-all duration-200 uppercase tracking-wider ${
            isActive 
            ? 'bg-teal-500 text-black shadow-[0_0_10px_#00ffcc] transform scale-105' 
            : 'bg-neutral-800 text-gray-400 hover:bg-neutral-700 hover:text-white'
        }`;
        btn.textContent = g === 'Finals' ? '🏆 Final' : `Gr ${g}`;
        btn.onclick = () => {
            state.activeTab = g;
            renderApp();
        };
        navContainer.appendChild(btn);
    });

    // Separador
    const divider = document.createElement('div');
    divider.className = 'w-px h-8 bg-neutral-700 mx-2 hidden md:block';
    navContainer.appendChild(divider);

    // Botón Editor
    const settingsBtn = document.createElement('button');
    const isSettingsActive = state.activeTab === 'SETTINGS';
    settingsBtn.className = `px-4 py-2 rounded-md text-sm font-bold transition-all duration-200 uppercase tracking-wider flex items-center gap-2 ${
        isSettingsActive
        ? 'bg-purple-600 text-white shadow-[0_0_10px_#9333ea] transform scale-105'
        : 'bg-neutral-800 text-gray-400 hover:bg-neutral-700 hover:text-white'
    }`;
    settingsBtn.innerHTML = '<span>⚙️</span> Editor';
    settingsBtn.onclick = () => {
        state.activeTab = 'SETTINGS';
        renderApp();
    };
    navContainer.appendChild(settingsBtn);
}

function renderGroupManager(container, groupId) {
    const wrapper = document.createElement('div');
    wrapper.className = 'w-full space-y-8 animate-fade-in';

    // 1. Formulario y Lista
    const formSection = document.createElement('div');
    formSection.className = 'bg-neutral-900/80 border border-teal-500/30 p-6 rounded-xl shadow-[0_0_15px_rgba(0,255,170,0.1)] max-w-4xl mx-auto';
    
    const title = groupId === 'Finals' ? 'Gran Final' : `Grupo ${groupId}`;
    
    formSection.innerHTML = `
        <h3 class="text-teal-400 text-lg font-bold uppercase mb-4 flex items-center gap-2">
            <span>📝</span> Registrar Datos - ${title}
        </h3>
        <form id="add-team-form" class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <input type="text" id="input-name" placeholder="Nombre del Equipo" class="bg-black border border-teal-700 text-teal-100 rounded px-4 py-2 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400 placeholder-teal-800/50" required>
            <input type="number" id="input-pos" placeholder="Posición #" class="bg-black border border-teal-700 text-teal-100 rounded px-4 py-2 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400 placeholder-teal-800/50" required>
            <input type="number" id="input-kills" placeholder="Kills" class="bg-black border border-teal-700 text-teal-100 rounded px-4 py-2 focus:outline-none focus:border-teal-400 focus:ring-1 focus:ring-teal-400 placeholder-teal-800/50" required>
            <button type="submit" class="bg-teal-600 hover:bg-teal-500 text-black font-bold uppercase rounded px-6 py-2 transition-all transform hover:scale-105">Agregar</button>
        </form>
        
        <div class="overflow-x-auto max-h-60 overflow-y-auto">
            <table class="w-full text-sm text-left text-gray-400">
                <thead class="text-xs text-teal-500 uppercase bg-neutral-900 border-b border-teal-900 sticky top-0">
                    <tr>
                        <th class="px-4 py-2">Equipo</th>
                        <th class="px-4 py-2">Pos</th>
                        <th class="px-4 py-2">Kills</th>
                        <th class="px-4 py-2 text-right">Acción</th>
                    </tr>
                </thead>
                <tbody id="raw-list-body">
                    <!-- Filas generadas por JS -->
                </tbody>
            </table>
        </div>
    `;

    // 2. Tabla de Resultados (Scoreboard)
    const scoreboardSection = document.createElement('div');
    scoreboardSection.className = 'flex flex-col items-center mt-8';
    scoreboardSection.innerHTML = `
        <div class="overflow-x-auto w-full flex justify-center p-4">
            <div id="scoreboard-capture-area" class="p-6 inline-block mx-auto">
                <!-- La tabla estilizada va aquí -->
            </div>
        </div>
        <button id="btn-download" class="mt-4 bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-8 rounded-full shadow-lg shadow-red-900/50 transition-all transform hover:scale-105 flex items-center gap-2">
            📸 Descargar Imagen
        </button>
    `;

    wrapper.appendChild(formSection);
    wrapper.appendChild(scoreboardSection);
    container.appendChild(wrapper);

    // Event Listeners y Lógica Interna
    const form = document.getElementById('add-team-form');
    form.onsubmit = (e) => {
        e.preventDefault();
        const name = document.getElementById('input-name').value;
        const pos = document.getElementById('input-pos').value;
        const kills = document.getElementById('input-kills').value;

        state.groupsData[groupId].push({
            id: generateId(),
            name,
            position: parseInt(pos),
            kills: parseInt(kills)
        });
        saveState();
        renderApp(); // Re-renderizar para actualizar todo
    };

    // Renderizar lista cruda
    const tbody = document.getElementById('raw-list-body');
    state.groupsData[groupId].forEach(entry => {
        const tr = document.createElement('tr');
        tr.className = 'bg-neutral-900/50 border-b border-neutral-800 hover:bg-neutral-800';
        tr.innerHTML = `
            <td class="px-4 py-2 font-medium text-white">${entry.name}</td>
            <td class="px-4 py-2">${entry.position}</td>
            <td class="px-4 py-2">${entry.kills}</td>
            <td class="px-4 py-2 text-right">
                <button class="text-red-500 hover:text-red-400 transition-colors btn-delete" data-id="${entry.id}">❌</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    // Listener para borrar
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.onclick = () => {
            const id = btn.getAttribute('data-id');
            state.groupsData[groupId] = state.groupsData[groupId].filter(e => e.id !== id);
            saveState();
            renderApp();
        };
    });

    // Renderizar Scoreboard Visual
    renderScoreboard(document.getElementById('scoreboard-capture-area'), groupId);

    // Listener Descarga
    document.getElementById('btn-download').onclick = () => {
        const element = document.getElementById('scoreboard-capture-area');
        html2canvas(element, { backgroundColor: null, scale: 2 }).then(canvas => {
            const link = document.createElement('a');
            link.href = canvas.toDataURL('image/png');
            link.download = `tabla_${groupId}.png`;
            link.click();
        });
    };
}

function renderScoreboard(container, groupId) {
    const s = state.settings;
    const isFinals = groupId === 'Finals';
    const teams = aggregateTeams(state.groupsData[groupId], isFinals ? 16 : 12);
    const titleText = isFinals ? 'RESULTADOS FINALES' : `RESULTADOS GRUPO ${groupId}`;

    // Estilos dinámicos inyectados
    const tableStyle = `background-color: ${s.tableBg}; border-radius: ${s.tableRadius}px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); border: 1px solid rgba(255,255,255,0.1);`;
    const commonCellStyle = `border-radius: ${s.cellRadius}px; transform: skew(${s.cellSkew}deg);`;
    const thStyle = `${commonCellStyle} background-color: ${s.thBg}; color: ${s.thText};`;
    const tdStyle = `${commonCellStyle} background-color: ${s.tdBg}; color: ${s.tdText};`;
    const textFix = `display: inline-block; transform: skew(${-s.cellSkew}deg);`;

    let rowsHtml = '';
    teams.forEach((t, idx) => {
        rowsHtml += `
            <tr>
                <td class="py-2 px-4 text-center font-medium" style="${tdStyle}"><span style="${textFix}">${idx + 1}</span></td>
                <td class="py-2 px-4 text-center font-medium" style="${tdStyle}"><span style="${textFix}">${t.name}</span></td>
                <td class="py-2 px-4 text-center font-medium" style="${tdStyle}"><span style="${textFix}">${t.booyah}</span></td>
                <td class="py-2 px-4 text-center font-medium" style="${tdStyle}"><span style="${textFix}">${t.kills}</span></td>
                <td class="py-2 px-4 text-center font-bold text-lg" style="${tdStyle}"><span style="${textFix}">${t.points}</span></td>
            </tr>
        `;
    });

    container.innerHTML = `
        <div style="${tableStyle}" class="p-8 max-w-4xl mx-auto overflow-hidden">
            <h2 class="text-2xl font-bold text-center mb-6 uppercase tracking-[0.2em]" style="color: ${s.tdText}; text-shadow: 0 0 10px currentColor;">
                ${titleText}
            </h2>
            <table class="w-full border-separate border-spacing-y-2 border-spacing-x-4">
                <thead>
                    <tr>
                        <th class="py-3 px-4 font-bold tracking-wider uppercase" style="${thStyle}"><span style="${textFix}">Top</span></th>
                        <th class="py-3 px-4 font-bold tracking-wider uppercase" style="${thStyle}"><span style="${textFix}">Team</span></th>
                        <th class="py-3 px-4 font-bold tracking-wider uppercase" style="${thStyle}"><span style="${textFix}">Booyah</span></th>
                        <th class="py-3 px-4 font-bold tracking-wider uppercase" style="${thStyle}"><span style="${textFix}">Kills</span></th>
                        <th class="py-3 px-4 font-bold tracking-wider uppercase" style="${thStyle}"><span style="${textFix}">Pts</span></th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                </tbody>
            </table>
            <div class="text-center mt-6 text-xs opacity-50 tracking-[0.3em] uppercase text-white">
                Diario BS Official
            </div>
        </div>
    `;
}

function renderSettings(container) {
    const s = state.settings;
    
    container.innerHTML = `
        <div class="animate-fade-in-up w-full max-w-4xl mx-auto">
            <div class="text-center mb-8">
                <h2 class="text-3xl font-bold text-white mb-2">Personalización Visual</h2>
                <p class="text-gray-400">Edita los estilos de tu tabla en tiempo real.</p>
            </div>

            <div class="bg-gray-100 text-gray-900 p-6 rounded-lg shadow-lg mb-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <!-- Colores -->
                <div class="space-y-4">
                    <h4 class="font-bold text-sm uppercase text-gray-500 border-b pb-2">Colores</h4>
                    ${createColorInput('Fondo Tabla', 'tableBg', s.tableBg)}
                    ${createColorInput('Fondo Encabezado (TH)', 'thBg', s.thBg)}
                    ${createColorInput('Texto Encabezado', 'thText', s.thText)}
                    ${createColorInput('Fondo Celdas (TD)', 'tdBg', s.tdBg)}
                    ${createColorInput('Texto Celdas', 'tdText', s.tdText)}
                </div>

                <!-- Geometría -->
                <div class="space-y-4">
                    <h4 class="font-bold text-sm uppercase text-gray-500 border-b pb-2">Geometría</h4>
                    ${createRangeInput('Radio Borde Tabla', 'tableRadius', s.tableRadius, 0, 50, 'px')}
                    ${createRangeInput('Radio Celdas', 'cellRadius', s.cellRadius, 0, 20, 'px')}
                    ${createRangeInput('Inclinación (Skew)', 'cellSkew', s.cellSkew, -45, 45, 'deg')}
                    
                    <button id="reset-settings" class="mt-8 w-full bg-gray-800 text-white py-2 rounded hover:bg-gray-700 transition">Restaurar Valores por Defecto</button>
                </div>
            </div>

            <!-- Previsualización -->
            <h3 class="text-center text-teal-400 font-bold mb-4">VISTA PREVIA</h3>
            <div id="preview-area" class="opacity-90 transform scale-90 md:scale-100 origin-top flex justify-center">
                <!-- Se inyecta la tabla aquí -->
            </div>
        </div>
    `;

    // Renderizar preview con datos dummy
    renderScoreboard(document.getElementById('preview-area'), 'A');

    // Listeners Inputs
    document.querySelectorAll('.setting-input').forEach(input => {
        input.addEventListener('input', (e) => {
            const key = e.target.dataset.key;
            state.settings[key] = e.target.type === 'range' ? parseInt(e.target.value) : e.target.value;
            
            // Actualizar textos de rango
            if(e.target.type === 'range') {
                document.getElementById(`val-${key}`).textContent = e.target.value + (key.includes('Skew') ? 'deg' : 'px');
            }
            
            saveState();
            // Re-renderizar solo el preview para mejor rendimiento
            renderScoreboard(document.getElementById('preview-area'), 'A');
        });
    });

    document.getElementById('reset-settings').onclick = () => {
        state.settings = { ...DEFAULT_SETTINGS };
        saveState();
        renderApp();
    };
}

function createColorInput(label, key, value) {
    return `
        <label class="flex justify-between items-center bg-white p-2 rounded shadow-sm">
            <span class="font-medium">${label}</span>
            <div class="flex items-center gap-2">
                <span class="text-xs font-mono text-gray-500 uppercase">${value}</span>
                <input type="color" class="setting-input" data-key="${key}" value="${value}">
            </div>
        </label>
    `;
}

function createRangeInput(label, key, value, min, max, unit) {
    return `
        <label class="block bg-white p-3 rounded shadow-sm">
            <div class="flex justify-between mb-1">
                <span class="font-medium">${label}</span>
                <span id="val-${key}" class="font-mono text-xs text-blue-600 font-bold">${value}${unit}</span>
            </div>
            <input type="range" class="setting-input w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" 
                   data-key="${key}" value="${value}" min="${min}" max="${max}">
        </label>
    `;
}

// --- Inicialización ---
document.addEventListener('DOMContentLoaded', () => {
    renderApp();
});