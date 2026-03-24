/**
 * FlutterLink Dashboard Logic
 */

const state = {
    devices: [],
    logs: [],
    autoScroll: true,
    serverUrl: window.location.origin,
    ws: null
};

// UI Elements
const logContainer = document.getElementById('logContainer');
const deviceList = document.getElementById('deviceList');
const logSearch = document.getElementById('logSearch');
const btnClearLogs = document.getElementById('btnClearLogs');
const btnAutoScroll = document.getElementById('btnAutoScroll');
const btnReload = document.getElementById('btnReload');
const btnRestart = document.getElementById('btnRestart');
const projectNameEl = document.getElementById('projectName');

// Initialize
function init() {
    fetchDevices();
    setupWebSocket();
    setupEventListeners();
    
    // Periodically refresh devices
    setInterval(fetchDevices, 3000);
}

async function fetchDevices() {
    try {
        const response = await fetch(`${state.serverUrl}/devices`);
        const data = await response.json();
        state.devices = data.devices || [];
        renderDevices();
    } catch (err) {
        console.error('Failed to fetch devices', err);
    }
}

function renderDevices() {
    if (state.devices.length === 0) {
        deviceList.innerHTML = '<div class="empty-state">No devices connected</div>';
        return;
    }

    deviceList.innerHTML = state.devices.map(device => `
        <div class="device-item">
            <span class="device-icon">${device.platform === 'ios' ? '🍎' : '🤖'}</span>
            <div class="device-name">${device.deviceId}</div>
            <span class="device-platform">${device.platform} ${device.runtimeVersion || ''}</span>
        </div>
    `).join('');
}

function setupWebSocket() {
    const wsUrl = state.serverUrl.replace('http', 'ws') + '/dashboard';
    state.ws = new WebSocket(wsUrl);

    state.ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'log') {
            appendLog(data.payload);
        } else if (data.type === 'project_info') {
            projectNameEl.textContent = data.payload.name;
            if (data.payload.connectionUrl) {
                renderQrCode(data.payload.connectionUrl);
            }
        }
    };

    state.ws.onclose = () => {
        console.log('WS closed. Reconnecting...');
        setTimeout(setupWebSocket, 2000);
    };
}

function renderQrCode(url) {
    const container = document.getElementById('qrCodePlaceholder');
    container.innerHTML = '';
    new QRCode(container, {
        text: url,
        width: 150,
        height: 150,
        colorDark: "#000000",
        colorLight: "#ffffff",
        correctLevel: QRCode.CorrectLevel.H
    });
}

function appendLog(log) {
    state.logs.push(log);
    
    // Filter check
    const filter = logSearch.value.toLowerCase();
    if (filter && !log.message.toLowerCase().includes(filter)) return;

    const entry = document.createElement('div');
    entry.className = 'log-entry';
    
    const time = new Date().toLocaleTimeString('en-GB', { hour12: false });
    const levelClass = `level-${log.level.toLowerCase()}`;
    
    entry.innerHTML = `
        <span class="log-time">[${time}]</span>
        <span class="log-level ${levelClass}">${log.level}</span>
        <span class="log-message">${escapeHtml(log.message)}</span>
    `;
    
    logContainer.appendChild(entry);
    
    if (state.autoScroll) {
        logContainer.scrollTop = logContainer.scrollHeight;
    }

    // Limit log entries to keep performance
    if (logContainer.children.length > 500) {
        logContainer.removeChild(logContainer.firstChild);
    }
}

function setupEventListeners() {
    logSearch.addEventListener('input', () => {
        // Re-render logs with filter
        logContainer.innerHTML = '';
        const filter = logSearch.value.toLowerCase();
        state.logs.filter(l => l.message.toLowerCase().includes(filter))
                  .slice(-500)
                  .forEach(l => appendLog(l));
    });

    btnClearLogs.addEventListener('click', () => {
        state.logs = [];
        logContainer.innerHTML = '';
    });

    btnAutoScroll.addEventListener('click', () => {
        state.autoScroll = !state.autoScroll;
        btnAutoScroll.classList.toggle('active', state.autoScroll);
    });

    btnReload.addEventListener('click', () => triggerReload('hotReload'));
    btnRestart.addEventListener('click', () => triggerReload('hotRestart'));
}

async function triggerReload(action) {
    try {
        await fetch(`${state.serverUrl}/vm/${action}`, { method: 'POST' });
        appendLog({ level: 'success', message: `Triggered ${action} from dashboard` });
    } catch (err) {
        appendLog({ level: 'error', message: `Failed to trigger ${action}` });
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', init);
