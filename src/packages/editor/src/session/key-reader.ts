// The key reader of the diagram area (03-editor 4): key sequences, the key hint, the range
// selection keys and Esc (one level out, UX ES1).
import type { EditorMessage, NoticeMessage } from '../i18n/messages';
import { message } from '../i18n/messages';
import type { KeyBinding } from '../input/keys';
import type { KeyHintRow } from '../input/keys';
import { keyHintRows, readKey } from '../input/keys';
import type { EditorState } from '../state/editor-state';
import type { Selection } from '../state/selection';

/** A timer the key hint uses; tests pass a fake one. */
export type Timers = {
  set(callback: () => void, milliseconds: number): unknown;
  clear(handle: unknown): void;
};

/** The key hint shows this long after the first key of a sequence (UX K1). */
export const keyHintDelay = 400;

/**
 * The move keys in the key hint (the hint's second keys never use them). The hint is one column, so
 * the keys to the side move nothing and keep the hint (UX MI2).
 */
const hintMoves: Readonly<Record<string, 1 | -1 | 0 | undefined>> = {
  j: 1,
  ArrowDown: 1,
  k: -1,
  ArrowUp: -1,
  h: 0,
  ArrowLeft: 0,
  l: 0,
  ArrowRight: 0,
};

/** The move of a key, also while Shift is still down from the `A` before it. */
function hintMoveOf(stroke: string): 1 | -1 | 0 | undefined {
  return hintMoves[/^[HJKL]$/.test(stroke) ? stroke.toLowerCase() : stroke.replace(/^Shift\+/, '')];
}

/** What the key reader reads from and calls on the session. */
export type KeyReaderHost = {
  readonly state: EditorState;
  /** Read at the time of the key: the editor sets it after the registry is made. */
  readonly runCommand: (id: string, args?: unknown) => void;
  select(selection: Selection | null): void;
  /** The selection one level out, or `null` at the top (UX ES1). */
  parentSelection(): Selection | null;
  /** The focus end of a range, as it is drawn. */
  drawnFocus(selection: Selection): Selection;
  setMode(mode: 'normal' | 'visual'): void;
  notify(value: NoticeMessage): void;
  clearNotice(): void;
};

/** What the key reader needs from outside (part of the session's options). */
export type KeyReaderOptions = {
  readonly timers: Timers;
  readonly isKeyHintEnabled: () => boolean;
  readonly keyBindings: ReadonlyArray<KeyBinding>;
};

/** The key part of the session. The session owns the state; this writes it back. */
export class KeyReader {
  private isEscArmed = false;
  private isAfterEditEsc = false;
  private hintTimer: unknown = null;
  private isHintShownValue = false;
  private hintIndexValue: number | null = null;

  constructor(
    private readonly session: KeyReaderHost,
    private readonly setState: (state: EditorState) => void,
    private readonly options: KeyReaderOptions,
  ) {}

  private get current(): EditorState {
    return this.session.state;
  }

  /** Whether the key hint of the waiting first key is shown (after `keyHintDelay`). */
  get isHintShown(): boolean {
    return this.isHintShownValue;
  }

  /** The row of the key hint that Enter or a click runs, or `null` when none is chosen. */
  get hintIndex(): number | null {
    return this.hintIndexValue;
  }

  /** The rows of the waiting first key's hint in the current mode and selection (none: empty). */
  hintRows(): ReadonlyArray<KeyHintRow> {
    const pending = this.current.pendingKeys;
    if (pending === null) {
      return [];
    }
    return keyHintRows(this.options.keyBindings, pending, this.keyContext());
  }

  private keyContext(): { mode: 'normal' | 'visual'; selection: Selection['kind'] | null } {
    const selection = this.current.selection;
    return {
      mode: this.current.mode === 'visual' ? 'visual' : 'normal',
      selection: selection === null ? null : selection.kind,
    };
  }

  /** Calls the listeners again without a change (the hint appeared). */
  private touch(): void {
    this.setState(this.current);
  }

  /**
   * Reads one key of the diagram area (not of the inline editor or an input box). Returns
   * whether the key was used, so the caller can stop the browser's own action.
   */
  handleKey(stroke: string): boolean {
    if (this.current.editing !== null) {
      return false;
    }
    if (stroke === 'Escape') {
      this.escape();
      return true;
    }
    this.isEscArmed = false;
    this.isAfterEditEsc = false;
    if (this.current.pendingKeys !== null) {
      const direction = hintMoveOf(stroke);
      if (direction !== undefined) {
        this.moveHint(direction);
        return true;
      }
      if (stroke === 'Enter') {
        const row = this.hintIndexValue === null ? undefined : this.hintRows()[this.hintIndexValue];
        if (row !== undefined) {
          return this.readStroke(row.step);
        }
      }
    }
    return this.readStroke(stroke);
  }

  private readStroke(stroke: string): boolean {
    if (this.current.mode === 'visual') {
      const used = this.visualKey(stroke);
      if (used !== null) {
        return used;
      }
    }
    const selection = this.current.selection;
    const outcome = readKey(this.options.keyBindings, this.current.pendingKeys, stroke, {
      mode: 'normal',
      selection: selection === null ? null : selection.kind,
    });
    return this.follow(outcome);
  }

  /**
   * `j` / `k` / `↓` / `↑` while a first key waits: shows the hint at once and moves the chosen
   * row, from none to the first (down) or the last (up) row, around at the ends. `0` (a key to the
   * side) only shows the hint.
   */
  private moveHint(direction: 1 | -1 | 0): void {
    const count = this.hintRows().length;
    if (count === 0) {
      return;
    }
    this.clearHintTimer();
    this.isHintShownValue = true;
    const from = this.hintIndexValue;
    if (direction !== 0) {
      this.hintIndexValue =
        from === null ? (direction === 1 ? 0 : count - 1) : (from + direction + count) % count;
    }
    this.touch();
  }

  /** The pointer is over a row of the key hint (`null`: left it, keeps the chosen row). */
  hoverHint(index: number | null): void {
    if (index === null || this.current.pendingKeys === null || this.hintIndexValue === index) {
      return;
    }
    if (index >= 0 && index < this.hintRows().length) {
      this.hintIndexValue = index;
      this.touch();
    }
  }

  /** A click on a row of the key hint: runs it like Enter on that row. */
  runHint(index: number): void {
    const row = this.current.pendingKeys === null ? undefined : this.hintRows()[index];
    if (row !== undefined) {
      this.readStroke(row.step);
    }
  }

  private follow(outcome: ReturnType<typeof readKey>): boolean {
    switch (outcome.kind) {
      case 'pending':
        this.setPending(outcome.first);
        return true;
      case 'command':
        this.clearPending();
        this.session.clearNotice();
        this.session.runCommand(outcome.binding.command, outcome.binding.args);
        return true;
      case 'cancelled':
        this.clearPending();
        this.session.notify(
          outcome.isEscape
            ? 'notice.keyCancelled'
            : message('notice.unknownKey', { keys: outcome.keys }),
        );
        return true;
      case 'unbound': {
        // A lone character is a Vim key the table lacks: say so. Other keys go to the browser.
        const isCharacter = outcome.keys.length === 1;
        if (isCharacter) {
          this.session.notify(message('notice.unknownKey', { keys: outcome.keys }));
        }
        return isCharacter;
      }
    }
  }

  /** A key while selecting a range. `null`: not a range key, read it as a normal key. */
  private visualKey(stroke: string): boolean | null {
    if (this.current.pendingKeys === null && (stroke === 'v' || stroke === 'V')) {
      this.leaveVisual();
      return true;
    }
    const selection = this.current.selection;
    const outcome = readKey(this.options.keyBindings, this.current.pendingKeys, stroke, {
      mode: 'visual',
      selection: selection === null ? null : selection.kind,
    });
    if (outcome.kind === 'unbound') {
      this.session.setMode('normal');
      return null;
    }
    if (outcome.kind === 'command' && !outcome.binding.command.startsWith('select.extend')) {
      this.session.setMode('normal');
    }
    return this.follow(outcome);
  }

  private leaveVisual(): void {
    const selection = this.current.selection;
    this.setState({
      ...this.current,
      mode: 'normal',
      // A range ends at its focus; inside a folded region that is the whole region (UX T2).
      selection: selection === null ? null : this.session.drawnFocus(selection),
    });
  }

  private escape(): void {
    if (this.current.pendingKeys !== null) {
      this.clearPending();
      this.session.notify('notice.keyCancelled');
      return;
    }
    if (this.current.mode === 'visual') {
      this.leaveVisual();
      return;
    }
    if (this.current.selection === null) {
      return;
    }
    // Esc selects the block holding the selection, one level out per press (UX ES1). Where
    // nothing holds it, Esc twice in a row clears the selection; once only tells how
    // (interaction rules 2). The Esc right after an Esc that ended text editing only tells, so
    // a Vim hand pressing Esc twice does not move the selection.
    if (this.isEscArmed) {
      this.isEscArmed = false;
      this.session.select(null);
      this.session.notify('notice.selectionCleared');
      return;
    }
    const parent = this.session.parentSelection();
    if (parent === null) {
      this.isAfterEditEsc = false;
      this.isEscArmed = true;
      this.session.notify('notice.escAgain');
    } else if (this.isAfterEditEsc) {
      this.isAfterEditEsc = false;
      this.session.notify('notice.escParentAgain');
    } else {
      this.session.clearNotice();
      this.session.select(parent);
    }
  }

  /** Text editing ended with Esc: the next Esc does not move the selection (UX ES1). */
  noteEditEndedByEsc(): void {
    this.isEscArmed = false;
    this.isAfterEditEsc = true;
  }

  private setPending(first: string): void {
    this.clearHintTimer();
    this.isHintShownValue = false;
    this.hintIndexValue = null;
    this.setState({ ...this.current, pendingKeys: first });
    if (this.options.isKeyHintEnabled()) {
      this.hintTimer = this.options.timers.set(() => {
        this.hintTimer = null;
        if (this.current.pendingKeys === first) {
          this.isHintShownValue = true;
          this.touch();
        }
      }, keyHintDelay);
    }
  }

  /** Drops a waiting first key. */
  clearPending(): void {
    this.clearHintTimer();
    this.isHintShownValue = false;
    this.hintIndexValue = null;
    if (this.current.pendingKeys !== null) {
      this.setState({ ...this.current, pendingKeys: null });
    }
  }

  /** Stops the hint timer. */
  clearHintTimer(): void {
    if (this.hintTimer !== null) {
      this.options.timers.clear(this.hintTimer);
      this.hintTimer = null;
    }
  }
}

/** The title of a key hint group: the first key of a sequence (08-keymap). */
export function keyHintTitle(first: string): EditorMessage | null {
  switch (first) {
    case 'a':
      return 'keyHint.a';
    case 'A':
      return 'keyHint.A';
    case 's':
      return 'keyHint.s';
    case 'c':
      return 'keyHint.c';
    case 'd':
      return 'keyHint.d';
    case 'y':
      return 'keyHint.y';
    case 'g':
      return 'keyHint.g';
    case '[':
      return 'keyHint.[';
    case ']':
      return 'keyHint.]';
    case 'z':
      return 'keyHint.z';
    default:
      return null;
  }
}
