# System Design tradeoffs

## Networking
**Why WebSocket over HTTP polling?**
Instantaneous feedback is critical for a smooth developer experience. WebSockets allow bi-directional streaming for hot reload events, compilation error broadcasts, and granular log streaming without the latency overhead of HTTP headers and repeated TLS handshakes.

**Why proxy the VM Service instead of a direct connection?**
Directly connecting the runtime app to the `vmServiceUri` exposes the local VM to random network connections and complicates multi-device debugging. By routing VM messages through the Dev Server:
1. We can broadcast isolated VM events (like hot reload) to *many* devices simultaneously.
2. We enforce a layer of security, only communicating with valid sessions provided by QR codes.
3. We avoid cross-origin and IP resolution issues that frequently plague mobile network stacks.

## State Management
**Memory-only Session Store**
Device sessions, active connections, and recent log history are kept purely in Node.js memory. Since FlutterLink is an ephemeral development tool, preserving data across restarts is unnecessary and simplifies the architecture by negating database requirements.
