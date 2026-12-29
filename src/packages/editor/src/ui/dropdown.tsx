// A dropdown menu: the menu bar's menus, submenus (▸), the toolbar's "감싸기 ▾" and
// the narrow screen's ☰. Items that do not apply are dimmed but still run, so the registry can
// tell why in the status bar (03-editor 3: "막지 않고 알린다").

import type { KeyboardEvent, MouseEvent, ReactElement } from 'react';
import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

import type { CommandView } from './command-view';
import { blockKindOfCommand } from './engine-api';
import { BlockIcon } from './icons';
import { displayKey, menuKey } from './keys';
import { moveKeyOf } from './list-keys';
import { useChrome } from './use-engine';

export type DropdownItem =
  | {
      readonly kind: 'command';
      readonly group: number;
      readonly command: CommandView;
    }
  | {
      readonly kind: 'submenu';
      readonly group: number;
      readonly title: string;
      readonly items: ReadonlyArray<DropdownItem>;
    };

type DropdownProps = {
  readonly items: ReadonlyArray<DropdownItem>;
  readonly label: string;
  /** Closes this dropdown by a key (and, for a submenu, only the submenu). */
  readonly onClose: () => void;
  /** Called after a command ran: closes the whole tree. */
  readonly onDone: () => void;
  /**
   * Move focus into the first item when it opens (opened by keyboard). Otherwise the list itself
   * takes the keys with no item chosen (opened by mouse); a submenu leaves them on its item.
   */
  readonly isFocusedOnOpen?: boolean;
  /** A submenu beside its item: it turns to the left or moves up to stay in the window. */
  readonly isSubmenu?: boolean;
};

/** How far a submenu stays from the window's edge, in px. */
const windowMargin = 4;

function menuItems(list: HTMLElement): HTMLElement[] {
  return [
    ...list.querySelectorAll<HTMLElement>(
      ':scope > li > [role="menuitem"], :scope > li > [role="menuitemcheckbox"]',
    ),
  ];
}

/**
 * The pointer moves the focus, so the keys go on from there and one item is lit at a time, as in
 * the context menu. On a move, not on entering: a menu may open under a pointer that rests.
 */
function focusUnderPointer(event: MouseEvent<HTMLElement>): void {
  if (event.currentTarget.ownerDocument.activeElement !== event.currentTarget)
    event.currentTarget.focus({ preventScroll: true });
}

/** A list of commands and submenus that opens under (or beside) its button. */
export function Dropdown({
  items,
  label,
  onClose,
  onDone,
  isFocusedOnOpen = false,
  isSubmenu = false,
}: DropdownProps): ReactElement {
  const { run } = useChrome();
  const tipId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const [openSubmenu, setOpenSubmenu] = useState<number | null>(null);
  const [isSubmenuFocused, setIsSubmenuFocused] = useState(false);
  /** The pointer, not a key, moved the focus last: a dimmed item under it is not lit (M74 D3). */
  const [isByPointer, setIsByPointer] = useState(false);

  const [place, setPlace] = useState<{ flip: boolean; shift: number; lift: number }>({
    flip: false,
    shift: 0,
    lift: 0,
  });

  useEffect(() => {
    const list = listRef.current;
    if (isFocusedOnOpen && list) menuItems(list)[0]?.focus();
    // Without a scroll: in a low window the page would move, and the first item come under the pointer.
    else if (!isSubmenu) list?.focus({ preventScroll: true });
  }, [isFocusedOnOpen, isSubmenu]);

  // A submenu that would stick out of the window opens to the left of its item when there is
  // room there, otherwise moves left over its menu; one that would stick out below moves up.
  useLayoutEffect(() => {
    const list = listRef.current;
    const view = list?.ownerDocument.defaultView;
    const item = list?.parentElement;
    if (!isSubmenu || !list || !view || !item) return;
    const box = list.getBoundingClientRect();
    const right = view.innerWidth - windowMargin;
    const flip = box.right > right && item.getBoundingClientRect().left - box.width >= windowMargin;
    const shift = box.right > right && !flip ? box.right - right : 0;
    const below = box.bottom - (view.innerHeight - windowMargin);
    const lift = below > 0 ? Math.min(below, box.top - windowMargin) : 0;
    setPlace({ flip, shift, lift });
  }, [isSubmenu]);

  function onKeyDown(event: KeyboardEvent<HTMLUListElement>): void {
    setIsByPointer(false);
    const list = listRef.current;
    if (!list) return;
    const buttons = menuItems(list);
    const focused = list.ownerDocument.activeElement;
    const current = buttons.indexOf(focused as HTMLElement);
    // The key belongs to a submenu below, unless the list itself has the focus (no item chosen).
    if (current === -1 && focused !== list) return;
    const key = moveKeyOf(event) ?? event.key;
    switch (key) {
      case 'ArrowDown':
      case 'ArrowUp': {
        const step = key === 'ArrowDown' ? 1 : -1;
        const from = current === -1 && step === -1 ? 0 : current;
        setOpenSubmenu(null); // one the pointer opened belongs to the item left
        buttons[(from + step + buttons.length) % buttons.length]?.focus();
        break;
      }
      case 'ArrowLeft':
        if (openSubmenu === null) onClose();
        else setOpenSubmenu(null);
        break;
      case 'ArrowRight':
        break; // an item with a submenu has opened it
      case 'Escape':
        onClose();
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <ul
      className={`ans-dropdown${place.flip ? ' ans-flipped' : ''}${isByPointer ? ' ans-by-pointer' : ''}`}
      role="menu"
      tabIndex={-1}
      aria-label={label}
      ref={listRef}
      style={
        place.shift > 0 || place.lift > 0
          ? {
              ...(place.shift > 0 ? { marginLeft: 2 - place.shift } : {}),
              ...(place.lift > 0 ? { marginTop: -place.lift } : {}),
            }
          : undefined
      }
      onKeyDown={onKeyDown}
      onMouseMove={() => {
        setIsByPointer(true);
      }}
    >
      {items.map((item, index) => {
        const previous = items[index - 1];
        const separator =
          previous && previous.group !== item.group ? (
            <li role="separator" className="ans-separator">
              <hr />
            </li>
          ) : null;
        if (item.kind === 'command') {
          const { command } = item;
          const kind = blockKindOfCommand(command.id);
          const key = menuKey(command.keys);
          // A dimmed item tells why in an editor tooltip that shows at once (M74 D3), not in the
          // browser's slow `title`; aria-describedby gives the same words to a screen reader.
          const tip =
            !command.isEnabled && command.reason !== null ? `${tipId}-${command.id}` : null;
          return (
            <Fragment key={command.id}>
              {separator}
              <li>
                <button
                  type="button"
                  className="ans-item"
                  role={command.checked === null ? 'menuitem' : 'menuitemcheckbox'}
                  aria-checked={command.checked ?? undefined}
                  aria-disabled={!command.isEnabled}
                  aria-describedby={tip ?? undefined}
                  onMouseEnter={() => {
                    setOpenSubmenu(null);
                  }}
                  onMouseMove={focusUnderPointer}
                  onClick={() => {
                    run(command.id);
                    onDone();
                  }}
                >
                  {kind !== null ? (
                    <BlockIcon kind={kind} />
                  ) : (
                    <span className="ans-check" aria-hidden="true">
                      {command.checked === true ? '✓' : ''}
                    </span>
                  )}
                  <span className="ans-title">{command.title}</span>
                  {key !== null && <kbd>{displayKey(key)}</kbd>}
                </button>
                {tip !== null && (
                  <span className="ans-tip" id={tip} role="tooltip">
                    {command.reason}
                  </span>
                )}
              </li>
            </Fragment>
          );
        }
        const isOpen = openSubmenu === index;
        return (
          <Fragment key={`submenu-${item.title}`}>
            {separator}
            <li>
              <button
                type="button"
                className="ans-item"
                role="menuitem"
                aria-haspopup="menu"
                aria-expanded={isOpen}
                onMouseEnter={() => {
                  setOpenSubmenu(index);
                  setIsSubmenuFocused(false);
                }}
                onMouseMove={focusUnderPointer}
                onClick={() => {
                  setOpenSubmenu(isOpen ? null : index);
                  setIsSubmenuFocused(false);
                }}
                onKeyDown={(event) => {
                  const isOpenKey =
                    moveKeyOf(event) === 'ArrowRight' || event.key === 'Enter' || event.key === ' ';
                  if (isOpenKey) {
                    event.preventDefault();
                    event.stopPropagation();
                    setOpenSubmenu(index);
                    setIsSubmenuFocused(true);
                  }
                }}
              >
                <span className="ans-check" aria-hidden="true" />
                <span className="ans-title">{item.title}</span>
                <span className="ans-more" aria-hidden="true">
                  ▸
                </span>
              </button>
              {isOpen && (
                <Dropdown
                  items={item.items}
                  label={item.title}
                  isFocusedOnOpen={isSubmenuFocused}
                  isSubmenu
                  onClose={() => {
                    setOpenSubmenu(null);
                    if (listRef.current) menuItems(listRef.current)[index]?.focus();
                  }}
                  onDone={onDone}
                />
              )}
            </li>
          </Fragment>
        );
      })}
    </ul>
  );
}
