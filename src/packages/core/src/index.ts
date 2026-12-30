// The public API of @ariadne-nsd/core. Export only what other packages need.

export type {
  Arm,
  Block,
  BlockKind,
  Branch,
  Call,
  CallTarget,
  Case,
  Catch,
  Comment,
  Content,
  Diagram,
  Doc,
  DoWhile,
  Endless,
  Exit,
  FoldMark,
  Head,
  Id,
  If,
  Parallel,
  Path,
  Process,
  Seq,
  Settings,
  SiteFold,
  TextKind,
  ThemeId,
  Try,
  View,
  While,
} from './model/types';
export type {
  BlockGroup,
  BlockKindDescriptor,
  BlockTextRole,
  BodyBlock,
  BodyKind,
  BranchArrangement,
  BranchRule,
  BranchingBlock,
  BranchingKind,
  ChildChange,
  ChildSeq,
  ColumnBranchingBlock,
  ColumnBranchingKind,
  ControlBlock,
  ControlKind,
  LastBranchBlock,
  LastBranchKind,
  LastBranchRule,
  ListBranchingBlock,
  ListBranchingKind,
  LoopKind,
  NoTextBlockKind,
  StackBranchingBlock,
  StackBranchingKind,
  TextBlock,
  UnlabeledBranchingBlock,
  UnlabeledBranchingKind,
} from './model/block-kinds';
export {
  blockDescriptors,
  branchRuleOf,
  canHaveLastBranch,
  childSeqs,
  groupOf,
  groupOfKind,
  hasBody,
  hasBranchColumns,
  hasBranchStack,
  hasText,
  hasUnlabeledBranches,
  isBranching,
  isControlBlock,
  isControlKind,
  isEmptyBlock,
  newBlockKinds,
  ownBody,
  withChildSeqs,
  wrapKinds,
} from './model/block-kinds';
export type { IdGenerator, IdKind } from './model/id';
export { contentIds, createIdGenerator, parseId } from './model/id';
export { headName, headParams, writtenName } from './model/head';
export type { NameClash } from './model/head-names';
export { nameClashes } from './model/head-names';

// Text, layout and rendering (02-layout).
export type {
  CatalogEntry,
  CatalogImports,
  DrawingMessageKey,
  LazyCatalog,
  Locale,
} from './i18n/messages';
export { fillPlaceholders } from './i18n/fill-placeholders';
export {
  catalogEntriesOf,
  catalogProblems,
  drawingCatalogEntries,
  drawingMessage,
  isLocale,
  isLocaleLoaded,
  lazyCatalog,
  loadAllLocales,
  loadLocale,
  localeFromLanguageTag,
  locales,
  screenLocale,
} from './i18n/messages';
export type { TextSize } from './text/measure-text';
export { fontSizes, lineHeight, measureLine, measureText, splitLines } from './text/measure-text';
export type { Token, TokenKind } from './text/syntax';
export { isTextKind, lineCommentMark, textKinds, tokenize, tokenLines } from './text/syntax';
export {
  foldedAfterInline,
  forgetRetargeted,
  hasOwnSite,
  isFoldedAt,
  settleSiteFolds,
  sitePrefix,
} from './model/site-folded';
export { geometry } from './layout/geometry';
export {
  defaultFoldName,
  foldLabel,
  headLabel,
  layout,
  resolveDiagramOverlaps,
  smallestDiagramWidth,
} from './layout/layout';
export type { ShownAt, ShownFold, ShownItem, ShownView, SiteRange } from './layout/shown';
export {
  countBlocks,
  insideCall,
  pathSeparator,
  placeSiteFolds,
  prefixInside,
  screenId,
  shownItems,
  shownView,
  splitScreenId,
  topLevel,
} from './layout/shown';
export type { CallParts, CallTextContext } from './layout/call-text';
export { callParts, callText } from './layout/call-text';
export type { TextPlace } from './layout/text-place';
export { blockTextPlace, branchLabelBox, centeredTextInset } from './layout/text-place';
export { drawnBranchLabel, ifBranchWord } from './layout/branch-label';
export type {
  Box,
  BranchLabel,
  CallWords,
  CaseColumn,
  DiagramLayout,
  HitRegion,
  LayoutNode,
  LayoutResult,
  ParallelColumn,
  PlacedComment,
  PlacedText,
  TryBand,
} from './layout/types';
export type { PathSegment, Point, Scene, SceneElement, TextRun } from './render/scene';
export { buildScene, drawingFontFamily } from './render/build-scene';
export type { ColorToken, PaletteToken, Theme, ThemeKind } from './render/theme';
export {
  defaultTheme,
  isKnownTheme,
  primitiveColors,
  themeFor,
  themeIds,
  themes,
} from './render/theme';
export type { RenderedSvg } from './render/to-svg';
export { toSvg } from './render/to-svg';
export { usedCodePoints } from './render/used-code-points';
export type { PhaseTimer, Rendering, SavedDrawing } from './render/render-doc';
export { renderDoc, savedDrawing, untimed } from './render/render-doc';

// Invariants and editing commands (01-model 3, 4).
export type { Violation } from './model/invariants';
export { assertInvariants, checkInvariants } from './model/invariants';
export { contentSize, maxDrawnSize } from './layout/drawn-size';
export type {
  Clip,
  Command,
  FailResult,
  NewBlockKind,
  Note,
  OkResult,
  Place,
  Reason,
  ReasonCode,
  Result,
  Side,
  Target,
  WithIds,
  WrapKind,
} from './commands/types';
export { andThen } from './commands/common';
export type { InsertBlockArgs } from './commands/insert';
export { insertBlock } from './commands/insert';
export type { DeleteBlocksArgs } from './commands/delete';
export { deleteBlocks } from './commands/delete';
export type { EditTextArgs } from './commands/edit-text';
export { editText } from './commands/edit-text';
export type { EditCommentArgs } from './commands/edit-comment';
export { editComment } from './commands/edit-comment';
export type { MoveBranchArgs } from './commands/move';
export { moveBranch } from './commands/move';
export type { MoveToArgs } from './commands/move-to';
export { moveTo } from './commands/move-to';
export type { UnwrapArgs, WrapArgs } from './commands/wrap';
export { unwrap, wrap } from './commands/wrap';
export type {
  CopyArgs,
  CopyResult,
  CutResult,
  PasteArgs,
  PasteDiagramArgs,
} from './commands/clipboard';
export { copy, cut, paste, pasteDiagram } from './commands/clipboard';
export type {
  AddDefaultBranchArgs,
  AddFinallyArgs,
  ConvertArgs,
  DeleteBranchArgs,
  InsertBranchArgs,
} from './commands/branch';
export {
  addDefaultBranch,
  addFinally,
  convertCaseToIf,
  convertIfToCase,
  deleteBranch,
  insertBranch,
} from './commands/branch';
export type {
  DeleteDiagramArgs,
  EditHeadArgs,
  HeadKind,
  MoveDiagramArgs,
  NewDiagramArgs,
  SetDiagramPositionsArgs,
  SetDiagramWidthArgs,
  SetHeadArgs,
  SetSettingsArgs,
} from './commands/diagram';
export {
  defaultHeadName,
  deleteDiagram,
  editHead,
  moveDiagram,
  newDiagram,
  setDiagramPositions,
  setDiagramWidth,
  clearDiagramPositions,
  setHead,
  setSettings,
} from './commands/diagram';
export type {
  EditCallArgs,
  InsertCallArgs,
  InsertNamedCallArgs,
  MakeMethodArgs,
  NameCallTargetArgs,
  NewMethodAndCallArgs,
  SetCallTargetArgs,
} from './commands/call';
export {
  editCall,
  insertCall,
  insertNamedCall,
  makeMethod,
  nameCallTarget,
  newMethodAndCall,
  setCallTarget,
} from './commands/call';
export type {
  InlineCallArgs,
  InlineMethodArgs,
  InlineMethodResult,
  InlineResult,
  InlinedSite,
} from './commands/inline';
export { inlineCall, inlineMethod } from './commands/inline';
export type {
  MakeFoldArgs,
  MakeSiteFoldArgs,
  RemoveFoldArgs,
  RenameFoldArgs,
} from './commands/fold';
export { makeFold, makeSiteFold, removeFold, renameFold, siteFoldOf } from './commands/fold';
export { foldRange } from './commands/seq-edit';
export type { ExtractMethodArgs, ExtractResult } from './commands/extract';
export { extractMethod } from './commands/extract';
export { createContent, createDoc, defaultSettings } from './commands/new-document';

// File format (docs/05-spec/01-file-format.md).
export type { KeptSettings, LoadedDoc } from './format/model-json';
export { currentFormatVersion, serializeModelJson } from './format/model-json';
export { forToWhile } from './format/migrations';
export type {
  ContentCheck,
  OpenFailureReason,
  OpenResult,
  ReadOptions,
} from './format/parse-model';
export { invariantCheck, parseModel, parseModelJson } from './format/parse-model';
export {
  blockKinds,
  callTargetKinds,
  headKinds,
  headStyles,
  ifLabelSets,
  resultSymbols,
} from './format/model-values';
export type { Drawing, EmbeddedFont, SvgFileParts } from './format/svg-file';
export { assembleImageSvg, assembleSvgFile, openSvgFile } from './format/svg-file';

// Export: pure SVG, print and PDF (R-EXP-02, R-EXP-03), text as outlines (R-FMT-10).
export type { SvgOptions } from './render/to-svg';
export type { PlacedGlyph, TextElement } from './render/outline-text';
export { glyphPathData, placeGlyphs, syntheticBoldWidth } from './render/outline-text';
export type { Pagination, Paper, PrintPage } from './export/paginate';
export { pageMargin, paginate, paperForLanguage, papers, pointsPerPixel } from './export/paginate';
export { checkDrawing } from './format/svg-file';

// Structorizer `.nsd` files (R-EXP-05) are in their own entry, `@ariadne-nsd/core/nsd`.

// The version of core · editor · fonts, which the shells show next to their own (ADR-0063).
export { coreVersion } from './version';
