// The editing session: the state, undo and notices, without the DOM. The inline
// editor's text flow (`text-editing.ts`) and the key reader (`key-reader.ts`) are its parts.
// The DOM view and the commands drive it; tests drive it in Node.
import type {
  Block,
  Content,
  Doc,
  Id,
  IdGenerator,
  KeptSettings,
  LayoutResult,
  NameClash,
  Note,
  OkResult,
  PhaseTimer,
  Reason,
  Rendering,
  Result,
  View,
} from '@ariadne-nsd/core';
import {
  checkInvariants,
  createIdGenerator,
  defaultFoldName,
  drawnBranchLabel,
  forgetRetargeted,
  hasBranchStack,
  hasUnlabeledBranches,
  headName,
  nameClashes,
  pathSeparator,
  renderDoc,
  setDiagramPositions,
  setDiagramWidth,
  settleSiteFolds,
  siteFoldOf,
  smallestDiagramWidth,
  untimed,
} from '@ariadne-nsd/core';

import type { ClipboardData } from '../clipboard/clip-format';
import type { ChromeState, Notice, WarningTopic } from '../contracts';
import type {
  EditorMessage,
  Message,
  NoticeKind,
  NoticeMessage,
  RefusalMessage,
} from '../i18n/messages';
import { noticeKindOf, noticeLevel } from '../i18n/messages';
import { message } from '../i18n/messages';
import type { KeyBinding } from '../input/keys';
import type { DocIndex } from '../model/doc-index';
import { indexDoc, isEmptyBlock } from '../model/doc-index';
import type { ContainerTree } from '../model/container-tree';
import { containerTreeOf } from '../model/container-tree';
import type { ShownIndex } from '../model/shown-index';
import { shownIndexOf } from '../model/shown-index';
import type {
  CallPart,
  Caret,
  EditField,
  Editing,
  EditorState,
  Extracted,
} from '../state/editor-state';
import {
  clampZoom,
  isSameView,
  pushUndo,
  stepHistory,
  withContent,
  withSelection,
} from '../state/editor-state';
import type { Selection } from '../state/selection';
import { peekBlocks, selectedBlocks, validSelection } from '../state/selection';
import type { After, Opening } from './after';
import { drawnFocus, parentSelection, selectionOnScreen } from '../navigation/shown-selection';
import { touchedSelection } from './after';
import { callName, callParts } from './call-names';
import { blockField, createdBodyCell, createdField, fieldText, writeField } from './fields';
import type { Timers } from './key-reader';
import { KeyReader, keyHintTitle } from './key-reader';
import { TextEditing } from './text-editing';
import type { Place } from './diagram-places';
import { drawnBoxes, placesAfterMove } from './diagram-places';

export type { Timers } from './key-reader';
export { keyHintDelay, keyHintTitle } from './key-reader';

/** The system clipboard, or the editor's own when the browser blocks it (03-editor 3.3). */
export type ClipboardPort = {
  /** Writes both forms. Returns where they went. */
  write(data: ClipboardData): Promise<'system' | 'memory'>;
  read(): Promise<ClipboardData>;
};

/** What the session needs from outside. */
export type SessionOptions = {
  readonly clipboard: ClipboardPort;
  readonly timers: Timers;
  /** Whether the key hint is shown after 0.4 s (setting `editor.keyHint`). */
  readonly isKeyHintEnabled: () => boolean;
  /** Unexpected errors and invariant violations (coding guide 5), for the problem report. */
  readonly log: (text: string, detail?: unknown) => void;
  readonly keyBindings: ReadonlyArray<KeyBinding>;
  /**
   * Times the parts of an edit for the check mode (QA-07's segments, 06-web 9). Default: untimed.
   */
  readonly time?: PhaseTimer;
};

/** How a document is put into the session. */
export type LoadOptions = {
  readonly kept: KeptSettings;
  readonly selection: Selection | null;
  readonly isDirty: boolean;
  readonly readOnly: boolean;
};

export type { After } from './after';
export { created, keep } from './after';

/** An `After` with its rules worked out for one result. */
type Resolved = {
  readonly selection: Selection | null;
  /** Selected instead when `selection` does not survive the change. */
  readonly orElse?: Selection | null;
  readonly view?: View;
  readonly edit?: Opening;
  readonly extracted?: Extracted;
};

/**
 * The document with every drawn call site holding its own folding and fold regions (ADR-0046,
 * ADR-0047). Copying the Method's regions changes the content.
 */
function settled(doc: Doc): Doc {
  return settleSiteFolds(doc);
}

/** The editing session. One per open document view. */
export class EditorSession {
  private current: EditorState;
  private rendered: Rendering;
  /**
   * The rendering of the text being typed (`previewEditing`), not of the document, or `null`. It
   * is drawn until the inline editor closes; then the document is drawn again.
   */
  private previewed: Rendering | null = null;
  /**
   * Whether what is drawn is a diagram width being dragged (`previewDiagramWidth`), not the
   * document. It stays until the drag ends (`commitDiagramWidth`, `cancelDiagramWidth`).
   */
  private isWidthPreviewed = false;
  /** Like `isWidthPreviewed`, for diagrams being moved (`previewDiagramPositions`). */
  private isPositionPreviewed = false;
  private indexed: DocIndex;
  private treeCache: ContainerTree | null = null;
  private shownCache: ShownIndex | null = null;
  private saved: Doc | null;
  /** The documents that running saves are writing to this document's place. */
  private saving: ReadonlyArray<{ readonly doc: Doc }> = [];
  private keptSettings: KeptSettings;
  private readonly listeners = new Set<(state: EditorState) => void>();
  private noticeValue: Notice | null = null;
  /** Newest first. */
  private openWarnings: ReadonlyArray<{
    readonly notice: Notice;
    readonly topic: WarningTopic | undefined;
  }> = [];
  /** The If whose branches were swapped, while its condition may be wrong (`checkCondition`). */
  private swapped: {
    readonly before: Content;
    readonly node: Id;
    readonly condition: string | undefined;
  } | null = null;
  /** The names more than one header has; none while the document cannot be edited. */
  private clashes: ReadonlyArray<NameClash> = [];
  /** What `clashes` was worked out from. */
  private clashesOf: { readonly content: Content; readonly readOnly: boolean } | null = null;
  private nextId = 1;
  private readonly text: TextEditing;
  private readonly keys: KeyReader;
  /** Runs a command by id (the registry). Set by the editor after the registry is made. */
  runCommand: (id: string, args?: unknown) => void = () => undefined;
  /** Times the parts of an edit (the check mode); the view times its drawing with it too. */
  readonly time: PhaseTimer;

  constructor(
    opened: Doc,
    private readonly options: SessionOptions,
    load: LoadOptions,
  ) {
    const doc = settled(opened);
    this.time = options.time ?? untimed;
    const write = (state: EditorState): void => {
      this.setState(state);
    };
    this.text = new TextEditing(this, write);
    this.keys = new KeyReader(this, write, options);
    this.rendered = this.render(doc);
    this.indexed = indexDoc(doc.content);
    this.saved = load.isDirty ? null : doc;
    this.keptSettings = load.kept;
    this.current = {
      doc,
      undo: [],
      redo: [],
      selection: validSelection(this.indexed, load.selection, this.shownOf(doc)),
      lastSelected: null,
      editing: null,
      dirty: load.isDirty,
      readOnly: load.readOnly,
      zoom: 1,
      layout: this.rendered.layout,
      revision: 0,
      mode: 'normal',
      pendingKeys: null,
    };
    this.checkNames();
  }

  /** The current state. */
  get state(): EditorState {
    return this.current;
  }

  /** The last rendering of the document (layout, scene, SVG, code points). */
  get rendering(): Rendering {
    return this.rendered;
  }

  /** Settings from the opened file that the model cannot hold (01-file-format 3.3). */
  get kept(): KeptSettings {
    return this.keptSettings;
  }

  /** The lookup tables of the current content. */
  index(): DocIndex {
    if (this.indexed.content !== this.current.doc.content) {
      this.indexed = indexDoc(this.current.doc.content);
    }
    return this.indexed;
  }

  /** The container tree of the document now (ADR-0054, 03-editor 2.2). */
  tree(): ContainerTree {
    return this.treeOf(this.current.doc);
  }

  private treeOf(doc: Doc): ContainerTree {
    if (this.treeCache?.doc !== doc) {
      this.treeCache = containerTreeOf(doc);
    }
    return this.treeCache;
  }

  /**
   * What the diagram shows now, as a tree of screen ids: folded things count as one, opened call
   * blocks hold their Method's blocks (03-editor 2.2).
   */
  shown(): ShownIndex {
    return this.shownOf(this.current.doc);
  }

  private shownOf(doc: Doc): ShownIndex {
    if (this.shownCache?.doc !== doc) {
      this.shownCache = shownIndexOf(this.treeOf(doc));
    }
    return this.shownCache;
  }

  /** Calls `listener` after every state change. Returns the function that stops it. */
  subscribe(listener: (state: EditorState) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private setState(next: EditorState): void {
    let state = next;
    if (this.previewed !== null && state.editing === null) {
      // The inline editor closed: what is drawn is the document again, not the typed text.
      if (this.rendered === this.previewed) {
        this.rendered = this.render(state.doc);
        state = { ...state, layout: this.rendered.layout };
      }
      this.previewed = null;
    }
    this.current = state;
    this.checkNames();
    this.time('notify', () => {
      for (const listener of [...this.listeners]) {
        listener(state);
      }
    });
  }

  /**
   * Looks for headers of the same name (BUG-20): the editor makes none, but a file can hold them
   * and another language of the block text can turn overloads into them (ADR-0068). A name that
   * was not doubled before is told as a warning, which goes away with the last of them.
   */
  private checkNames(): void {
    const { readOnly, doc } = this.current;
    const { content } = doc;
    const seen = this.clashesOf;
    if (seen !== null && seen.content === content && seen.readOnly === readOnly) {
      return;
    }
    this.clashesOf = { content, readOnly };
    const before = this.clashes;
    this.clashes = readOnly ? [] : nameClashes(content);
    const [first] = this.clashes;
    if (first === undefined) {
      if (before.length > 0) {
        this.dropWarnings(['sameName']);
      }
      return;
    }
    const isTold = (clash: NameClash): boolean => before.some((one) => one.name === clash.name);
    const isOpen = this.openWarnings.some((one) => one.topic === 'sameName');
    if (!this.clashes.every(isTold) || (isOpen && this.clashes.length < before.length)) {
      const warning =
        this.clashes.length === 1
          ? message('warning.sameHeadName', { name: first.name })
          : message('warning.sameHeadNames', { name: first.name, count: this.clashes.length - 1 });
      this.post(warning, 'warning', 'sameName');
    }
  }

  /** The diagrams whose header is marked: it has the name of another header (BUG-20). */
  get clashingHeads(): ReadonlyArray<Id> {
    return this.clashes.flatMap((clash) => clash.diagrams);
  }

  /** Lays out and draws a document (timed in the check mode). */
  private render(doc: Doc): Rendering {
    return renderDoc(doc, this.time);
  }

  /** Calls the listeners again without a change (the notice changed). */
  private touch(): void {
    this.setState(this.current);
  }

  /** Puts another document in. Undo, redo and the selection start empty (03-editor 6). */
  load(opened: Doc, load: LoadOptions): void {
    const doc = settled(opened);
    this.noticeValue = null;
    this.openWarnings = [];
    this.swapped = null;
    this.keptSettings = load.kept;
    this.saved = load.isDirty ? null : doc;
    this.saving = [];
    this.rendered = this.render(doc);
    this.indexed = indexDoc(doc.content);
    this.clearPending();
    this.setState({
      ...this.current,
      doc,
      undo: [],
      redo: [],
      selection: validSelection(this.indexed, load.selection, this.shownOf(doc)),
      lastSelected: null,
      editing: null,
      dirty: load.isDirty,
      readOnly: load.readOnly,
      layout: this.rendered.layout,
      revision: this.current.revision + 1,
      mode: 'normal',
    });
  }

  /** The document was saved as it is now. */
  markSaved(doc: Doc): void {
    this.saved = doc;
    this.setState({ ...this.current, dirty: !this.isSaved(this.current.doc) });
  }

  /**
   * A save of `doc` to this document's own place began. Until the returned function ends it,
   * anything else counts as unsaved, even what was saved last (undone meanwhile): the place is
   * about to hold `doc` (BUG-46).
   */
  startSaving(doc: Doc): () => void {
    const save = { doc };
    this.saving = [...this.saving, save];
    return () => {
      if (!this.saving.includes(save)) {
        return;
      }
      this.saving = this.saving.filter((one) => one !== save);
      const dirty = this.isDirty(this.current.doc);
      if (!this.current.readOnly && dirty !== this.current.dirty) {
        this.setState({ ...this.current, dirty });
      }
    };
  }

  /** The document is nowhere but on the screen: unsaved until the next save, whatever is undone. */
  markUnsaved(): void {
    this.saved = null;
    this.setState({ ...this.current, dirty: true });
  }

  private isSaved(doc: Doc): boolean {
    const isSame = (other: Doc): boolean =>
      other.content === doc.content && other.view === doc.view;
    return (
      this.saved !== null && isSame(this.saved) && this.saving.every((save) => isSame(save.doc))
    );
  }

  private readonly isDirty = (doc: Doc): boolean => !this.isSaved(doc);

  /** Draws the document again, for example after a user setting of the screen changed. */
  rerender(): void {
    this.rendered = this.render(this.current.doc);
    this.setState({ ...this.current, layout: this.rendered.layout });
  }

  // Notices (the status bar and the toasts, UX NT2).

  /** Shows a message of the editor's catalog; its key says which kind it is. */
  notify(value: NoticeMessage, topic?: WarningTopic): void {
    this.notifyMessage(value, noticeKindOf(value), topic);
  }

  /** Shows any message, also one from a shell's or the UI's catalog. */
  notifyMessage(value: Message, kind: NoticeKind, topic?: WarningTopic): void {
    this.post(value, kind, topic);
    this.touch();
  }

  /** Takes a message in without telling the listeners. */
  private post(value: Message, kind: NoticeKind, topic?: WarningTopic): void {
    const notice = { id: this.nextId++, message: value, kind, level: noticeLevel(kind) };
    this.noticeValue = notice;
    if (kind === 'warning') {
      const said = JSON.stringify(value);
      const others = this.openWarnings.filter(
        (one) =>
          JSON.stringify(one.notice.message) !== said &&
          (topic === undefined || one.topic !== topic),
      );
      this.openWarnings = [{ notice, topic }, ...others];
    }
  }

  /** The user closed the toast of a warning. The status bar keeps it until the next notice. */
  closeWarning(id: number): void {
    const kept = this.openWarnings.filter((one) => one.notice.id !== id);
    if (kept.length !== this.openWarnings.length) {
      this.openWarnings = kept;
      this.touch();
    }
  }

  /** What these warnings are about is over: they go away, from the status bar too. */
  endWarnings(...topics: ReadonlyArray<WarningTopic>): void {
    if (this.dropWarnings(topics)) {
      this.touch();
    }
  }

  /** Takes the warnings about these out without telling the listeners; whether there were any. */
  private dropWarnings(topics: ReadonlyArray<WarningTopic>): boolean {
    const isOver = (one: { readonly topic: WarningTopic | undefined }): boolean =>
      one.topic !== undefined && topics.includes(one.topic);
    const over = this.openWarnings.filter(isOver);
    if (over.some((one) => one.notice === this.noticeValue)) {
      this.noticeValue = null;
    }
    this.openWarnings = this.openWarnings.filter((one) => !isOver(one));
    return over.length > 0;
  }

  /** Removes the latest notice, if any. The toasts of warnings stay. */
  clearNotice(): void {
    if (this.noticeValue !== null) {
      this.noticeValue = null;
      this.touch();
    }
  }

  /** What the status bar and the toasts show. Dialogs and pickers are the editor's (`createEditor`). */
  chrome(): Omit<ChromeState, 'dialog' | 'picker'> {
    const { editing, mode, pendingKeys, zoom } = this.current;
    return {
      selection: this.describeSelection(),
      notice: this.noticeValue,
      warnings: this.openWarnings.map((one) => one.notice),
      pendingKeys,
      mode: editing !== null ? 'editing' : mode,
      isKeyHintShown: this.keys.isHintShown,
      keyHintRows: this.keys.isHintShown ? this.keys.hintRows() : [],
      keyHintIndex: this.keys.hintIndex,
      keyHintTitle: pendingKeys === null ? null : keyHintTitle(pendingKeys),
      zoom,
    };
  }

  private describeSelection(): EditorMessage | null {
    const index = this.index();
    const selection = this.current.selection;
    if (selection === null) {
      return null;
    }
    switch (selection.kind) {
      case 'blocks': {
        const ids = selectedBlocks(index, selection);
        const [only] = ids;
        if (ids.length !== 1 || only === undefined) {
          return message('selection.blocks', { count: ids.length });
        }
        const block = index.blocks.get(only)?.block;
        if (block === undefined) {
          return null;
        }
        return isEmptyBlock(block) ? 'selection.empty' : `selection.${block.kind}`;
      }
      case 'branchLabel': {
        const place = index.branches.get(selection.branch);
        if (place !== undefined && hasUnlabeledBranches(place.block)) {
          return message(`selection.unlabeledBranch.${place.block.kind}`, {
            number: place.column + 1,
          });
        }
        const label = this.labelText(selection.branch);
        if (place !== undefined && hasBranchStack(place.block)) {
          // A stacked branch is named in the words of its kind (a Try's catch and finally).
          const kind = place.block.kind;
          return message(
            place.isDefault ? `selection.lastBranch.${kind}` : `selection.branchLabel.${kind}`,
            { label },
          );
        }
        return message('selection.branchLabel', { label });
      }
      case 'missingDefault':
        return 'selection.missingDefault';
      case 'head': {
        const head = index.diagrams.get(selection.diagram)?.head ?? null;
        if (head === null) {
          return null;
        }
        const key = head.kind === 'event' ? 'selection.eventHead' : 'selection.methodHead';
        return message(key, { name: headName(head) });
      }
      case 'fold':
        return message('selection.fold', { name: this.foldName(selection.fold) });
      case 'peek':
        return message('selection.peek', { count: peekBlocks(index, selection).length });
    }
  }

  /** A fold region's name as drawn: its own name, or the default name (R-EDIT-23). */
  foldName(fold: Id): string {
    const index = this.index();
    const content = this.current.doc.content;
    const words = {
      locale: content.settings.locale,
      resultSymbol: this.current.doc.view.resultSymbol,
      diagrams: index.diagrams,
    };
    const owner = index.folds.get(fold);
    if (owner !== undefined) {
      const seq = index.seqs.get(owner)?.seq;
      const mark = seq?.folds.find((item) => item.id === fold);
      if (seq === undefined || mark === undefined) {
        return '';
      }
      if (mark.name !== undefined && mark.name !== '') {
        return mark.name;
      }
      const first = seq.blocks.findIndex((block) => block.id === mark.first);
      const last = seq.blocks.findIndex((block) => block.id === mark.last);
      return defaultFoldName(words, seq.blocks.slice(first, last + 1));
    }
    const site = siteFoldOf(content, fold);
    if (site === null) {
      return '';
    }
    if (site.fold.name !== undefined && site.fold.name !== '') {
      return site.fold.name;
    }
    const first = index.blocks.get(site.fold.first) ?? index.blocks.get(site.fold.last);
    if (first === undefined) {
      return '';
    }
    const seq = index.seqs.get(first.owner)?.seq;
    const lastPlace = index.blocks.get(site.fold.last);
    const hi = lastPlace?.owner === first.owner ? lastPlace.index : first.index;
    return defaultFoldName(
      words,
      seq?.blocks.slice(Math.min(first.index, hi), Math.max(first.index, hi) + 1) ?? [],
    );
  }

  /** A branch label as drawn: the user's label, or the fixed word of its kind. */
  labelText(branch: string): string {
    const place = this.index().branches.get(branch);
    // The fixed words are the drawing's, in the document's drawing language (ADR-0041).
    return place === undefined
      ? ''
      : drawnBranchLabel(place.block, branch, this.current.doc.content.settings.locale);
  }

  // Selection and view.

  /** Changes the selection. */
  select(selection: Selection | null): void {
    this.setState(
      withSelection(this.current, validSelection(this.index(), selection, this.shown())),
    );
  }

  /**
   * Changes the view state: what is folded, opened and banded, and the result symbol (01-model 2).
   * A change of any of them is one undo step (ADR-0048, M87 F5, UX UN2).
   * Either way the document is changed (unsaved). While it is view only (03-editor 6.4) nothing
   * is a step and the document stays as saved. The selection becomes `selection` (when given),
   * dropped if it is no longer shown.
   */
  setView(view: View, selection?: Selection | null): void {
    const doc = settled({ content: this.current.doc.content, view });
    this.rendered = this.render(doc);
    const next = selection === undefined ? this.current.selection : selection;
    const isCopied = doc.content !== this.current.doc.content;
    const state = withSelection(
      this.current,
      validSelection(isCopied ? indexDoc(doc.content) : this.index(), next, this.shownOf(doc)),
    );
    // Folding, unfolding, opening and closing is one undo step (ADR-0048). Opening a call block
    // for the first time copies the Method's fold regions there: the same step (ADR-0047).
    // The result symbol is undone like the header shape and the theme (M87 F5), and so are the
    // name bands (UX UN2).
    const isStep =
      !this.current.readOnly && (isCopied || !isSameView(this.current.doc.view, doc.view));
    this.setState({
      ...state,
      doc,
      undo: isStep ? pushUndo(this.current) : state.undo,
      redo: isStep ? [] : state.redo,
      dirty: this.current.readOnly ? this.current.dirty : this.isDirty(doc),
      layout: this.rendered.layout,
      revision: this.current.revision + 1,
    });
  }

  /** Starts or ends selecting a range with `v`. */
  setMode(mode: 'normal' | 'visual'): void {
    this.setState({ ...this.current, mode });
  }

  /** Sets the zoom, rounded to a 10% step inside 40% ~ 300% (03-editor 1.1). */
  setZoom(zoom: number): void {
    const next = clampZoom(zoom);
    if (next !== this.current.zoom) {
      this.setState({ ...this.current, zoom: next });
    }
  }

  /** Turns view-only on or off (03-editor 6.4). */
  setReadOnly(readOnly: boolean): void {
    if (readOnly !== this.current.readOnly) {
      this.setState({ ...this.current, readOnly, editing: readOnly ? null : this.current.editing });
    }
  }

  // Content changes.

  /**
   * A new id generator. Ids still named by the view state are avoided, so a folded id is never
   * given to a new node (01-model 1.7).
   */
  ids(): IdGenerator {
    const { content, view } = this.current.doc;
    const named = view.folded.flatMap((entry) => entry.split(pathSeparator));
    return createIdGenerator(content, [...named, ...view.opened.flat()]);
  }

  /**
   * Applies a command's result: a refusal goes to the status bar; a success replaces the content
   * in one undo step and sets what comes next (`After`: left out, what the command touched is
   * selected). `isAmend` joins the last undo step instead. Returns whether the content was taken.
   */
  commit(result: Result, after: After | ((ok: OkResult) => After) = {}, isAmend = false): boolean {
    if (!result.ok) {
      this.refuse(result.reason);
      return false;
    }
    const next = typeof after === 'function' ? after(result) : after;
    const before = this.current.doc.content;
    const isApplied = this.apply(result.content, this.resolve(next, result), isAmend);
    if (isApplied && result.note !== undefined) {
      this.handleNote(result.note, before);
    }
    this.endSwapWarning();
    return isApplied;
  }

  /** Works out what an `After` leaves to the rules of C3, for the result of a command. */
  private resolve(after: After, ok: OkResult): Resolved {
    const index = indexDoc(ok.content);
    const touched = touchedSelection(index, ok.touched);
    const current = this.current.selection;
    const given: Pick<Resolved, 'selection' | 'orElse'> =
      after.selection === undefined
        ? { selection: touched === undefined ? current : touched }
        : after.selection === 'keep'
          ? current === null || touched === undefined
            ? { selection: current }
            : { selection: current, orElse: touched }
          : { selection: after.selection };
    // A new block without a text whose body is empty: its empty block is selected, nothing opens.
    const bodyCell = after.edit === 'created' ? createdBodyCell(index, given.selection) : null;
    const picked = bodyCell === null ? given : { selection: bodyCell };
    const edit =
      after.edit === 'created'
        ? bodyCell === null
          ? (createdField(index, picked.selection) ?? undefined)
          : undefined
        : after.edit;
    return {
      ...picked,
      ...(after.view === undefined ? {} : { view: after.view }),
      ...(edit === undefined ? {} : { edit }),
      ...(after.extracted === undefined ? {} : { extracted: after.extracted }),
    };
  }

  /**
   * Replaces the content (one undo step), unless it breaks an invariant: that is a bug, so the
   * document is left as it was and the problem is logged (coding guide 5).
   */
  private apply(changed: Content, after: Resolved, isAmend = false): boolean {
    // A call site the change shows for the first time takes the Method's regions in the same step.
    const { content, view } = settleSiteFolds({
      content: changed,
      view: forgetRetargeted(
        this.current.doc.content,
        changed,
        after.view ?? this.current.doc.view,
        false,
      ),
    });
    if (content !== this.current.doc.content) {
      const violations = this.time('check', () => checkInvariants(content));
      if (violations.length > 0) {
        this.options.log('A command broke the model invariants', violations);
        this.notify('warning.internalError');
        return false;
      }
    }
    const isChanged = content !== this.current.doc.content;
    const doc: Doc =
      content === this.current.doc.content && view === this.current.doc.view
        ? this.current.doc
        : { content, view };
    if (doc !== this.current.doc) {
      this.rendered = this.render(doc);
    }
    const index = indexDoc(content);
    const shown = this.shownOf(doc);
    const selection =
      validSelection(index, after.selection, shown) ??
      (after.orElse === undefined ? null : validSelection(index, after.orElse, shown));
    this.setState(
      withContent(
        this.current,
        content,
        selection,
        this.rendered.layout,
        this.isDirty,
        isAmend,
        view,
      ),
    );
    if (after.edit !== undefined) {
      // What is typed there joins the step this change made (C4); without a step, nothing to join.
      const joins = isChanged ? this.current.undo.at(-1) : undefined;
      this.startEditing(after.edit.field, after.edit.caret, {
        ...(after.extracted === undefined ? {} : { extracted: after.extracted }),
        ...(joins === undefined ? {} : { joins }),
      });
    }
    return true;
  }

  /** Tells why a command did not run. */
  refuse(reason: Reason): void {
    this.notify(`reason.${reason.code}`);
  }

  /** A note of a command: the only one now is `checkCondition`. */
  private handleNote(note: Note, before: Content): void {
    this.swapped = { before, node: note.node, condition: this.conditionOf(note.node) };
    this.notify(`warning.${note.kind}`, 'condition');
  }

  private conditionOf(node: Id): string | undefined {
    const block = this.index().blocks.get(node)?.block;
    return block?.kind === 'if' ? block.text : undefined;
  }

  /** The swap was undone, or the user has edited the condition: the warning is over. */
  private endSwapWarning(): void {
    if (
      this.swapped !== null &&
      (this.current.doc.content === this.swapped.before ||
        this.conditionOf(this.swapped.node) !== this.swapped.condition)
    ) {
      this.swapped = null;
      this.endWarnings('condition');
    }
  }

  /**
   * Undo or redo one step. The selection stays if what it names is still there (UX Q19); what is
   * folded away by the step is selected as what is drawn in its place.
   */
  history(direction: 'undo' | 'redo'): boolean {
    const before = this.current.doc.content;
    const stepped = stepHistory(
      this.current,
      direction,
      (doc) => {
        this.rendered = this.render(doc);
        return this.rendered.layout;
      },
      this.isDirty,
    );
    if (stepped === null) {
      this.notify(direction === 'undo' ? 'reason.nothingToUndo' : 'reason.nothingToRedo');
      return false;
    }
    const state = this.withStepView(stepped.state, before);
    const index = indexDoc(state.doc.content);
    const shown = this.shownOf(state.doc);
    const valid = validSelection(index, state.selection, shown);
    // The step may have folded something over what is selected (BUG-54).
    const selection =
      valid === null ? null : selectionOnScreen(shown, index, this.treeOf(state.doc), valid);
    this.setState({ ...state, selection });
    this.endSwapWarning();
    return true;
  }

  /**
   * The view after an undo or redo: call sites that now call something else start over. Regions
   * they take from their Method join the step undone or redone (ADR-0047).
   */
  private withStepView(state: EditorState, before: Content): EditorState {
    const { content, view } = state.doc;
    const doc = settleSiteFolds({
      content,
      view: forgetRetargeted(before, content, view, true),
    });
    if (doc.content === content && doc.view === view) {
      return state;
    }
    this.rendered = this.render(doc);
    return { ...state, doc, dirty: this.isDirty(doc), layout: this.rendered.layout };
  }

  // The inline editor (03-editor 3.4), in `text-editing.ts`.

  /**
   * The fields of a call block, in `Tab` order (interaction rules "호출 블록"): the arguments,
   * then the result. A call to a Method that receives nothing has the result only; a call by a
   * written name has its name last (R-BLK-08, UX CB6).
   */
  callParts(block: Block): ReadonlyArray<CallPart> {
    return callParts(this.index(), block);
  }

  /** The name a call block shows now, without the "no name" word (empty then). */
  callName(block: Block): string {
    return callName(this.index(), block);
  }

  /**
   * The field the text edit commands open on a block: its text, or for a call block its first
   * field (the arguments, or the result when the Method receives nothing).
   */
  blockField(id: Id): EditField {
    return blockField(this.index(), id);
  }

  /** The text a field opens with, or why it cannot be edited. */
  fieldText(field: EditField): { readonly text: string } | { readonly reason: RefusalMessage } {
    return fieldText(this, field);
  }

  /** Opens the inline editor on a field. Returns `true`, or why it did not open. */
  startEditing(
    field: EditField,
    caret: Caret | 'clear',
    opened: { readonly extracted?: Extracted; readonly joins?: Doc } = {},
  ): true | RefusalMessage {
    return this.text.startEditing(field, caret, opened);
  }

  /**
   * `Tab`: keeps what was typed and moves on to the next field of the same thing, a call block's
   * fields and the comment. Returns `false` when there is no other field.
   */
  switchField(text: string): boolean {
    return this.text.switchField(text);
  }

  /**
   * Closes the inline editor and runs one text edit (01-model 4.4, UX MD2). The same text as
   * when it opened runs nothing, so it leaves no undo step.
   */
  commitEditing(text: string): void {
    this.text.commitEditing(text);
  }

  /** Closes the inline editor without running anything. */
  cancelEditing(): void {
    this.text.cancelEditing();
  }

  /**
   * While typing, lays out and draws the document as if the inline editor's text were taken, so
   * the block and the diagram grow with it (UX LT2). Nothing is committed: no undo step, no dirty
   * mark. A text the field would refuse (a clashing header name) leaves the last drawing.
   */
  previewEditing(text: string): void {
    const editing = this.current.editing;
    // The empty default cell makes a branch with new ids when it closes; it is not drawn ahead.
    if (editing === null || this.current.readOnly || editing.field.kind === 'missingDefault') {
      return;
    }
    const layout = this.drawTyped(editing, text);
    if (layout !== null) {
      this.setState({ ...this.current, layout });
    }
  }

  /**
   * Draws the document as if the inline editor `editing` closed with `text`: the layout, or `null`
   * when the text would be refused. The state is the caller's to set.
   */
  drawTyped(editing: Editing, text: string): LayoutResult | null {
    // An empty comment keeps its line while it is typed: a character without a width holds it.
    const isBlank = editing.field.kind === 'comment' && text.trim() === '';
    const drawnText = isBlank ? `${text}\u200b` : text;
    const result = writeField(this.current.doc.content, editing, drawnText, () => this.ids());
    if (result !== null && !result.ok) {
      return null;
    }
    const doc =
      result === null ? this.current.doc : { ...this.current.doc, content: result.content };
    this.previewed = this.render(doc);
    this.rendered = this.previewed;
    return this.rendered.layout;
  }

  // The width of a diagram (UX LT3, ADR-0065).

  /**
   * The narrowest a diagram can be drawn (every text cell holds six characters), or `null` when
   * there is no such diagram. Dragging its edge stops here.
   */
  smallestDiagramWidth(diagram: Id): number | null {
    return smallestDiagramWidth(this.current.doc, diagram);
  }

  /**
   * While the edge of a diagram is dragged, lays out and draws the document as if the diagram
   * were `width` wide (`null`: the automatic width). Nothing is committed: no undo step, no dirty
   * mark (like `previewEditing`, UX LT2).
   */
  previewDiagramWidth(diagram: Id, width: number | null): void {
    if (this.current.readOnly) {
      return;
    }
    const result = setDiagramWidth(this.current.doc.content, { diagram, width });
    if (!result.ok) {
      return;
    }
    this.rendered = this.render({ ...this.current.doc, content: result.content });
    this.isWidthPreviewed = true;
    this.setState({ ...this.current, layout: this.rendered.layout });
  }

  /**
   * Sets a diagram's width in one undo step (`null`: the automatic width), ending a drag's
   * preview. The width it already has leaves no step. Returns whether the content changed.
   */
  commitDiagramWidth(diagram: Id, width: number | null): boolean {
    const wasPreviewed = this.isWidthPreviewed;
    this.isWidthPreviewed = false;
    const result = setDiagramWidth(this.current.doc.content, { diagram, width });
    if (result.ok && result.content === this.current.doc.content) {
      if (wasPreviewed) {
        this.rerender();
      }
      return false;
    }
    const isApplied = this.commit(result, { selection: 'keep' });
    if (!isApplied && wasPreviewed) {
      this.rerender();
    }
    return isApplied;
  }

  /** Ends a drag's preview without changing anything: the document is drawn again. */
  cancelDiagramWidth(): void {
    if (this.isWidthPreviewed) {
      this.isWidthPreviewed = false;
      this.rerender();
    }
  }

  // The place of a diagram (UX DG1, ADR-0066).

  /**
   * While a diagram is dragged, lays out and draws the document with these places. Nothing is
   * committed: no undo step, no dirty mark (like `previewDiagramWidth`).
   */
  previewDiagramPositions(positions: ReadonlyMap<Id, Place>): void {
    if (this.current.readOnly) {
      return;
    }
    const result = setDiagramPositions(this.current.doc.content, { positions });
    if (!result.ok) {
      return;
    }
    this.rendered = this.render({ ...this.current.doc, content: result.content });
    this.isPositionPreviewed = true;
    this.setState({ ...this.current, layout: this.rendered.layout });
  }

  /**
   * Sets the places of diagrams in one undo step, ending a drag's preview. The places it already
   * has leave no step. Returns whether the content changed.
   */
  commitDiagramPositions(positions: ReadonlyMap<Id, Place>): boolean {
    const wasPreviewed = this.isPositionPreviewed;
    this.isPositionPreviewed = false;
    const result = setDiagramPositions(this.current.doc.content, { positions });
    if (result.ok && result.content === this.current.doc.content) {
      if (wasPreviewed) {
        this.rerender();
      }
      return false;
    }
    const isApplied = this.commit(result, { selection: 'keep' });
    if (!isApplied && wasPreviewed) {
      this.rerender();
    }
    return isApplied;
  }

  /** Ends a drag's preview without changing anything: the document is drawn again. */
  cancelDiagramPositions(): void {
    if (this.isPositionPreviewed) {
      this.isPositionPreviewed = false;
      this.rerender();
    }
  }

  /**
   * Gives every diagram the place where it is drawn now, in one undo step: the document is
   * arranged by hand from here on (UX UM2). Returns whether the content changed.
   */
  arrangeByHand(): boolean {
    const boxes = drawnBoxes(this.current.layout);
    return this.commitDiagramPositions(
      new Map([...boxes].map(([id, { x, y }]) => [id, { x: Math.round(x), y: Math.round(y) }])),
    );
  }

  /**
   * Moves a diagram by `dx`, `dy` drawing px from where it is drawn now, in one undo step: the
   * others stay where they are drawn and are pushed apart if it runs into them (the keyboard's
   * way, UX DG1). Returns whether the content changed.
   */
  moveDiagramBy(diagram: Id, dx: number, dy: number): boolean {
    const boxes = drawnBoxes(this.current.layout);
    const box = boxes.get(diagram);
    if (box === undefined) {
      return false;
    }
    return this.commitDiagramPositions(
      placesAfterMove(boxes, diagram, { x: box.x + dx, y: box.y + dy }),
    );
  }

  // Keys (03-editor 4), in `key-reader.ts`.

  /**
   * Reads one key of the diagram area (not of the inline editor or an input box). Returns
   * whether the key was used, so the caller can stop the browser's own action.
   */
  handleKey(stroke: string): boolean {
    return this.keys.handleKey(stroke);
  }

  /** Drops a waiting first key. */
  clearPending(): void {
    this.keys.clearPending();
  }

  /** The pointer is over a row of the key hint. */
  hoverKeyHint(index: number | null): void {
    this.keys.hoverHint(index);
  }

  /** A click on a row of the key hint. */
  runKeyHint(index: number): void {
    this.keys.runHint(index);
  }

  /** The selection one level out (`Esc`, UX ES1), or `null` when nothing holds it. */
  parentSelection(): Selection | null {
    return parentSelection(this.shown(), this.index(), this.current.selection);
  }

  /** The focus end of a range as it is drawn: inside a folded region, the region (UX T2). */
  drawnFocus(selection: Selection): Selection {
    return drawnFocus(this.shown(), this.index(), selection);
  }

  /** The inline editor closed on Esc: the next Esc only tells (UX ES1). */
  noteEditEndedByEsc(): void {
    if (this.current.editing === null) {
      this.keys.noteEditEndedByEsc();
    }
  }

  /** Stops the timers. */
  dispose(): void {
    this.keys.clearHintTimer();
    this.listeners.clear();
  }
}
