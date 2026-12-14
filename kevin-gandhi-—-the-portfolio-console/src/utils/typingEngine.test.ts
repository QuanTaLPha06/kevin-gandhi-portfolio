import test from 'node:test';
import assert from 'node:assert/strict';
import { TerminalTypingEngine, TerminalDisplayState } from './typingEngine';

class FakeClock {
  private now = 0;
  private nextId = 1;
  private queue: Array<{ id: number; at: number; fn: () => void }> = [];

  public readonly adapter = {
    setTimeout: (fn: () => void, ms: number) => {
      const id = this.nextId++;
      this.queue.push({ id, at: this.now + ms, fn });
      return id as unknown as ReturnType<typeof setTimeout>;
    },
    clearTimeout: (id: ReturnType<typeof setTimeout>) => {
      const numId = id as unknown as number;
      this.queue = this.queue.filter((item) => item.id !== numId);
    },
  };

  public advance(ms: number): void {
    const target = this.now + ms;
    while (true) {
      this.queue.sort((a, b) => a.at - b.at || a.id - b.id);
      const next = this.queue[0];
      if (!next || next.at > target) break;
      this.queue.shift();
      this.now = next.at;
      next.fn();
    }
    this.now = target;
  }
}

test('initial reveal pauses 350ms then types char-by-char at 110ms and finishes READY', () => {
  const clock = new FakeClock();
  let latest: TerminalDisplayState | null = null;
  const engine = new TerminalTypingEngine("Kevin's portfolio", 'Apps. AI. Quant. One console.', {
    timers: clock.adapter,
    onChange: (state) => {
      latest = state;
    },
  });

  engine.startInitialReveal("Kevin's portfolio", 'Apps. AI. Quant. One console.');
  assert.equal(latest!.visibleTitle, '');
  assert.equal(latest!.status, 'TYPING');

  clock.advance(349);
  assert.equal(latest!.visibleTitle, '');

  clock.advance(1); // 350ms -> first char typed
  assert.equal(latest!.visibleTitle, 'K');

  clock.advance(110);
  assert.equal(latest!.visibleTitle, 'Ke');

  clock.advance(3000);
  assert.equal(latest!.visibleTitle, "Kevin's portfolio");
  assert.equal(latest!.status, 'READY');
  engine.destroy();
});

test('rapid key switching cancels active timers with zero interleaved text', () => {
  const clock = new FakeClock();
  const snapshots: string[] = [];
  const engine = new TerminalTypingEngine("Kevin's portfolio", 'Welcome', {
    timers: clock.adapter,
    onChange: (state) => {
      snapshots.push(state.visibleTitle);
    },
  });

  engine.requestTarget('Selected projects', 'Projects');
  clock.advance(220); // partial "Sel"
  assert.equal(engine.getState().visibleTitle, 'Sel');

  // Switch rapidly to Astral_Quant
  engine.requestTarget('Astral_Quant', 'Quant');
  clock.advance(2000);

  const finalState = engine.getState();
  assert.equal(finalState.visibleTitle, 'Astral_Quant');
  assert.equal(finalState.status, 'READY');
  // Ensure no snapshot after the switch contained text from the old title
  const idxOfSwitch = snapshots.lastIndexOf('');
  for (const text of snapshots.slice(idxOfSwitch)) {
    assert.ok('Astral_Quant'.startsWith(text), `Unexpected interleaved text: ${text}`);
  }
  engine.destroy();
});

test('duplicate trigger for active title is ignored without resetting progress', () => {
  const clock = new FakeClock();
  let changeCount = 0;
  const engine = new TerminalTypingEngine("Kevin's portfolio", 'Welcome', {
    timers: clock.adapter,
    onChange: () => {
      changeCount++;
    },
  });

  engine.requestTarget('My toolkit', 'Skills');
  clock.advance(2000);
  const countAfterDone = changeCount;

  engine.requestTarget('My toolkit', 'Skills');
  assert.equal(changeCount, countAfterDone);
  assert.equal(engine.getState().visibleTitle, 'My toolkit');
  engine.destroy();
});

test('leaving keys restores welcome message after 350ms unless blocked by focus or dialog', () => {
  const clock = new FakeClock();
  const engine = new TerminalTypingEngine("Kevin's portfolio", 'Welcome', {
    timers: clock.adapter,
    onChange: () => {},
  });

  engine.requestTarget('About Kevin', 'Bio');
  clock.advance(2000);

  // Blocked (e.g., dialog open)
  engine.scheduleRestore("Kevin's portfolio", 'Welcome', () => false);
  clock.advance(500);
  assert.equal(engine.getState().targetTitle, 'About Kevin');

  // Allowed
  engine.scheduleRestore("Kevin's portfolio", 'Welcome', () => true);
  clock.advance(349);
  assert.equal(engine.getState().targetTitle, 'About Kevin');
  clock.advance(1);
  assert.equal(engine.getState().targetTitle, "Kevin's portfolio");
  engine.destroy();
});

test('reduced-motion renders text immediately with READY status', () => {
  const clock = new FakeClock();
  const engine = new TerminalTypingEngine("Kevin's portfolio", 'Welcome', {
    reducedMotion: true,
    timers: clock.adapter,
    onChange: () => {},
  });

  engine.startInitialReveal("Kevin's portfolio", 'Welcome');
  assert.equal(engine.getState().visibleTitle, "Kevin's portfolio");
  assert.equal(engine.getState().status, 'READY');

  engine.requestTarget('Astral_Quant', 'Quant');
  assert.equal(engine.getState().visibleTitle, 'Astral_Quant');
  assert.equal(engine.getState().status, 'READY');
  engine.destroy();
});
