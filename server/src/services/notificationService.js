// Live notifications use Server-Sent Events (SSE): the server keeps one HTTP response open per
// signed-in browser and writes a small text message into it whenever something changes.
// Each open connection is stored under a key, so a message only goes to the right people.

export const ADMIN_KEY = 'admin';

export function customerKey(customerId) {
  return `customer:${customerId}`;
}

const connectionsByKey = new Map();

function writeEvent(response, eventName, data) {
  response.write(`event: ${eventName}\n`);
  response.write(`data: ${JSON.stringify(data)}\n\n`);
}

function publish(key, eventName, data) {
  const connections = connectionsByKey.get(key);
  if (!connections) return;
  for (const response of connections) writeEvent(response, eventName, data);
}

export function publishToCustomer(customerId, eventName, data) {
  publish(customerKey(customerId), eventName, data);
}

export function publishToAdmins(eventName, data) {
  publish(ADMIN_KEY, eventName, data);
}

// Keeps the request open, registers it under `key`, and removes it when the browser leaves.
export function openEventStream(request, response, key) {
  response.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  response.write(': connected\n\n');

  if (!connectionsByKey.has(key)) connectionsByKey.set(key, new Set());
  connectionsByKey.get(key).add(response);

  // Proxies and browsers can drop idle connections, so send a comment line every 25 seconds.
  const heartbeat = setInterval(() => response.write(': ping\n\n'), 25000);

  request.on('close', () => {
    clearInterval(heartbeat);
    const connections = connectionsByKey.get(key);
    connections?.delete(response);
    if (connections?.size === 0) connectionsByKey.delete(key);
  });
}
