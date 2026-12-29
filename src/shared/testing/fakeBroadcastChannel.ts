// jsdom doesn't have BroadcastChannel. Like the real one, it doesn't deliver a message to its sender.
class FakeBroadcastChannel {
  static open = new Set<FakeBroadcastChannel>();

  onmessage: ((event: MessageEvent) => void) | null = null;

  constructor(readonly name: string) {
    FakeBroadcastChannel.open.add(this);
  }

  postMessage(data: unknown) {
    for (const channel of FakeBroadcastChannel.open) {
      if (channel === this || channel.name !== this.name) continue;
      channel.onmessage?.(new MessageEvent("message", { data }));
    }
  }

  close() {
    FakeBroadcastChannel.open.delete(this);
  }
}

export function setupFakeBroadcastChannel() {
  const original = globalThis.BroadcastChannel;

  beforeEach(() => {
    globalThis.BroadcastChannel =
      FakeBroadcastChannel as unknown as typeof BroadcastChannel;
  });

  afterEach(() => {
    globalThis.BroadcastChannel = original;
    FakeBroadcastChannel.open.clear();
  });

  return { openChannels: () => FakeBroadcastChannel.open.size };
}
