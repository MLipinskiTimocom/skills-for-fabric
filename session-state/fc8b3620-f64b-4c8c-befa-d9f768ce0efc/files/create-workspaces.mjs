import { createRequire } from 'node:module';
const require = createRequire('C:/Users/t7n2/Documents/DASH_Sprint_Planning/package.json');
const { InteractiveBrowserCredential } = require('@azure/identity');

const tenantId = '3138c740-5b34-4b02-9cbd-2f48a4d38403';
const capacityId = '4836b0f7-b978-471a-be55-20b28dcae631';
const targets = [
  { displayName: 'WS_DataAnalytics_Feature_Sprint_Planning_DEV', description: 'Sprint Planning Fabric app - DEV stage (local rayfin dev, feature testing, weekly PRO data copy)' },
  { displayName: 'WS_DataAnalytics_Feature_Sprint_Planning_SQA', description: 'Sprint Planning Fabric app - SQA stage (automatic CI deployment of master)' },
];

const cred = new InteractiveBrowserCredential({ tenantId });
const { token } = await cred.getToken('https://api.fabric.microsoft.com/.default');
const api = async (method, path, body) => {
  const res = await fetch(`https://api.fabric.microsoft.com/v1${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${text}`);
  return text ? JSON.parse(text) : {};
};

const existing = (await api('GET', '/workspaces')).value;
for (const t of targets) {
  const found = existing.find((w) => w.displayName === t.displayName);
  const ws = found ?? (await api('POST', '/workspaces', { ...t, capacityId }));
  const detail = await api('GET', `/workspaces/${ws.id}`);
  console.log(`${found ? 'EXISTS ' : 'CREATED'} ${detail.displayName} id=${detail.id} capacity=${detail.capacityId} region=${detail.capacityRegion}`);
}
