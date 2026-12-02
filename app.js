const stages = [
  { node: 'local', title: 'Your browser creates a request', text: 'You enter a domain name, but networks deliver to IP addresses. The first task is finding where the site lives.', layer: 'Application', unit: 'Message', example: 'GET /index.html', command: 'curl https://example.net', log: 'Browser prepares an HTTP request.' },
  { node: 'dns', title: 'DNS translates the name', text: 'The Domain Name System looks up example.net and returns 93.184.216.34. Names are friendly; IP addresses are routable.', layer: 'Application', unit: 'Message', example: 'A record query', command: 'dig example.net  →  93.184.216.34', log: 'DNS response: example.net = 93.184.216.34' },
  { node: 'gateway', title: 'TCP wraps it for delivery', text: 'TCP starts a reliable conversation, and IP addresses the packet. Because the server is outside the local subnet, the frame is sent to the default gateway.', layer: 'Transport → Network', unit: 'Segment → Packet', example: 'SYN, SYN-ACK, ACK', command: 'route: 0.0.0.0/0 via 192.168.1.1', log: 'Gateway forwards packet toward the server.' },
  { node: 'web', title: 'The server replies', text: 'The web server receives the request, returns a response, and the same layers unwrap it in reverse on your device.', layer: 'Application', unit: 'HTTP response', example: '200 OK', command: 'HTTP/1.1 200 OK', log: 'Response received — page can render.' }
];

const nodes = [...document.querySelectorAll('.scene-node')];
const token = document.getElementById('packetToken');
const sendButton = document.getElementById('sendButton');
const resetButton = document.getElementById('resetButton');
const speedSelect = document.getElementById('speedSelect');
let running = false;
let currentStage = 0;

function positionToken(nodeName) {
  const target = document.querySelector(`[data-node="${nodeName}"]`);
  const scene = document.getElementById('networkScene');
  const rect = target.getBoundingClientRect();
  const sceneRect = scene.getBoundingClientRect();
  token.style.left = `${rect.left - sceneRect.left + rect.width / 2 - 12}px`;
  token.style.top = `${rect.top - sceneRect.top - 25}px`;
}

function showStage(index, moving = false) {
  currentStage = index;
  const stage = stages[index];
  nodes.forEach((node, i) => {
    node.classList.toggle('active', i === index);
    node.classList.toggle('complete', i < index);
  });
  document.getElementById('stageNumber').textContent = `STAGE 0${index + 1}`;
  document.getElementById('stageTitle').textContent = stage.title;
  document.getElementById('stageDescription').textContent = stage.text;
  document.getElementById('stageFacts').innerHTML = `<div><dt>Layer</dt><dd>${stage.layer}</dd></div><div><dt>Data unit</dt><dd>${stage.unit}</dd></div><div><dt>Example</dt><dd>${stage.example}</dd></div>`;
  document.getElementById('terminalOutput').textContent = ` ${stage.command}`;
  document.getElementById('eventLog').innerHTML = `<span class="log-time">00:0${index + 1}</span><span>${stage.log}</span>`;
  if (moving) positionToken(stage.node);
}

async function runSimulation() {
  if (running) return;
  running = true;
  sendButton.disabled = true;
  sendButton.textContent = 'Request in transit…';
  document.getElementById('connectionDot').className = 'status-dot running';
  document.getElementById('connectionLabel').textContent = 'Packet travelling';
  token.style.display = 'block';
  const delay = Number(speedSelect.value);
  for (let index = 0; index < stages.length; index += 1) {
    showStage(index, true);
    await new Promise(resolve => setTimeout(resolve, delay));
  }
  document.getElementById('connectionDot').className = 'status-dot done';
  document.getElementById('connectionLabel').textContent = 'Response received';
  sendButton.textContent = 'Send another request ↻';
  sendButton.disabled = false;
  running = false;
}

function resetLab() {
  if (running) return;
  token.style.display = 'none';
  showStage(0);
  document.getElementById('connectionDot').className = 'status-dot';
  document.getElementById('connectionLabel').textContent = 'Ready to send';
  sendButton.textContent = 'Send request →';
}

nodes.forEach((node, index) => node.addEventListener('click', () => { if (!running) showStage(index); }));
sendButton.addEventListener('click', runSimulation);
resetButton.addEventListener('click', resetLab);

const layers = {
  application: ['7', 'Application', 'The protocols closest to a user’s program live here. A web browser uses HTTP, while email clients use SMTP or IMAP.', 'HTTP · DNS · SMTP', 'Data', 'Services for apps'],
  presentation: ['6', 'Presentation', 'This layer makes data understandable at both ends. It handles translation, compression, and encryption such as TLS.', 'TLS · JPEG · UTF-8', 'Data', 'Format the message'],
  session: ['5', 'Session', 'The session layer starts, manages, and ends conversations between applications. Modern protocols often blend this role into other layers.', 'RPC · NetBIOS', 'Data', 'Keep the conversation'],
  transport: ['4', 'Transport', 'Transport divides application data, uses port numbers, and can provide reliable delivery. TCP values order and reliability; UDP values speed.', 'TCP · UDP', 'Segment / Datagram', 'Deliver to the right process'],
  network: ['3', 'Network', 'IP gives packets logical addresses and routers choose their next hop. This is where packets can cross from one network to another.', 'IPv4 · IPv6 · ICMP', 'Packet', 'Choose the path'],
  'data-link': ['2', 'Data link', 'This layer delivers frames across one local link. Ethernet and Wi-Fi use MAC addresses to identify the next device on that link.', 'Ethernet · Wi‑Fi · ARP', 'Frame', 'Reach the next hop'],
  physical: ['1', 'Physical', 'Bits become electrical signals, light pulses, or radio waves. Cables, fiber, antennas, and connectors are here.', 'Ethernet PHY · 802.11 radio', 'Bits', 'Move signals']
};

document.querySelectorAll('.layer').forEach(button => button.addEventListener('click', () => {
  const [number, name, text, protocols, pdu, memory] = layers[button.dataset.layer];
  document.querySelectorAll('.layer').forEach(item => { item.classList.remove('selected'); item.setAttribute('aria-selected', 'false'); });
  button.classList.add('selected'); button.setAttribute('aria-selected', 'true');
  document.getElementById('layerTag').textContent = `LAYER ${number}`;
  document.getElementById('layerName').textContent = name;
  document.getElementById('layerText').textContent = text;
  document.getElementById('layerProtocols').textContent = protocols;
  document.getElementById('layerPdu').textContent = pdu;
  document.getElementById('layerMemory').textContent = memory;
}));

function ipToInt(parts) { return parts.reduce((value, part) => (value << 8) + part, 0) >>> 0; }
function intToIp(value) { return [24, 16, 8, 0].map(shift => (value >>> shift) & 255).join('.'); }

function calculateSubnet(event) {
  event?.preventDefault();
  const error = document.getElementById('subnetError');
  const parts = document.getElementById('ipInput').value.trim().split('.').map(Number);
  const prefix = Number(document.getElementById('prefixInput').value);
  if (parts.length !== 4 || parts.some(part => !Number.isInteger(part) || part < 0 || part > 255) || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    error.textContent = 'Enter four numbers from 0–255 and a prefix length from 0–32.'; return;
  }
  error.textContent = '';
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const input = ipToInt(parts);
  const network = (input & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const hosts = prefix === 32 ? 1 : prefix === 31 ? 2 : Math.max(0, (2 ** (32 - prefix)) - 2);
  document.getElementById('maskResult').textContent = intToIp(mask);
  document.getElementById('networkResult').textContent = intToIp(network);
  document.getElementById('broadcastResult').textContent = intToIp(broadcast);
  document.getElementById('hostResult').textContent = hosts.toLocaleString();
  document.getElementById('rangeResult').textContent = prefix >= 31 ? 'No conventional host range' : `${intToIp(network + 1)} — ${intToIp(broadcast - 1)}`;
  [...document.querySelectorAll('#binaryBar i')].forEach((bit, index) => bit.classList.toggle('network-bit', index < prefix));
  document.getElementById('binaryBar').setAttribute('aria-label', `${prefix} network bits and ${32 - prefix} host bits`);
}
document.getElementById('subnetForm').addEventListener('submit', calculateSubnet);

document.getElementById('quizActions').addEventListener('click', event => {
  const answer = event.target.dataset.answer;
  if (!answer) return;
  const feedback = document.getElementById('quizFeedback');
  feedback.textContent = answer === 'no' ? 'Correct — 8.8.8.8 is outside 192.168.1.0/24, so the device sends its frame to the gateway.' : 'Not quite — only devices in your local subnet can be reached directly.';
});

calculateSubnet();
