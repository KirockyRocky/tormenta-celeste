export class GameRoom {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.clients = new Map();
  }

  async fetch(request) {
    if (request.headers.get("Upgrade") !== "websocket") {
      return new Response("WebSocket requerido", { status: 426 });
    }

    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    const id = crypto.randomUUID();

    if (this.clients.size >= 6) {
      server.accept();
      server.send(JSON.stringify({ type: "error", message: "La sala ya tiene 6 jugadores." }));
      server.close(1008, "Sala llena");
      return new Response(null, { status: 101, webSocket: client });
    }

    this.clients.set(server, { id, presence: {} });
    server.accept();

    server.addEventListener("message", event => {
      let message;
      try { message = JSON.parse(event.data); } catch { return; }

      if (message.type === "presence" && message.data && typeof message.data === "object") {
        const entry = this.clients.get(server);
        if (!entry) return;
        // Only accept the fields used by the game and cap message size.
        entry.presence = { ...entry.presence, ...message.data };
        this.broadcast();
      } else if (message.type === "leave") {
        try { server.close(1000, " left"); } catch {}
      }
    });

    const remove = () => {
      this.clients.delete(server);
      this.broadcast();
    };
    server.addEventListener("close", remove);
    server.addEventListener("error", remove);

    server.send(JSON.stringify({ type: "welcome", peer: id }));
    this.broadcast();

    return new Response(null, { status: 101, webSocket: client });
  }

  broadcast() {
    const peers = Array.from(this.clients.values(), item => ({
      peer: item.id,
      presence: item.presence
    }));
    const payload = JSON.stringify({ type: "peers", peers });
    for (const ws of this.clients.keys()) {
      try { ws.send(payload); } catch {}
    }
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/room/")) {
      const roomName = decodeURIComponent(url.pathname.slice("/room/".length));
      if (!roomName || roomName.length > 80 || !/^[a-zA-Z0-9-]+$/.test(roomName)) {
        return new Response("Nombre de sala no válido", { status: 400 });
      }
      const id = env.ROOM.idFromName(roomName);
      return env.ROOM.get(id).fetch(request);
    }
    return env.ASSETS.fetch(request);
  }
};
