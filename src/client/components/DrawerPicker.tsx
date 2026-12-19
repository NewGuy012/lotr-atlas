import type { ReactNode } from "react";
import { useDropdownMenu } from "../hooks/useDropdownMenu.ts";
import { ChevronDownIcon } from "./Heraldry.tsx";

interface DrawerPickerOption<T extends string> {
  id: T;
  group?: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
  badge: ReactNode;
  badgeClassName?: string;
}

interface DrawerPickerProps<T extends string> {
  triggerAriaLabel: string;
  menuAriaLabel: string;
  activeIcon: ReactNode;
  activeTitle: string;
  activeTrail?: ReactNode;
  options: readonly DrawerPickerOption<T>[];
  activeId: T;
  defaultOpen?: boolean;
  onSelect: (id: T) => void;
}

export function DrawerPicker<T extends string>({
  triggerAriaLabel,
  menuAriaLabel,
  activeIcon,
  activeTitle,
  activeTrail,
  options,
  activeId,
  defaultOpen = false,
  onSelect,
}: DrawerPickerProps<T>) {
  const {
    open,
    setOpen,
    menuId,
    containerRef,
    triggerRef,
    menuRef,
    handleTriggerKeyDown,
    handleMenuKeyDown,
  } = useDropdownMenu(defaultOpen);

  return (
    <div ref={containerRef} className="drawer-picker">
      <button
        ref={triggerRef}
        type="button"
        className={`drawer-picker-trigger ${open ? "is-open" : ""}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={triggerAriaLabel}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="drawer-picker-trigger-main">
          <span className="drawer-picker-icon">{activeIcon}</span>
          <span className="drawer-picker-title">{activeTitle}</span>
          {activeTrail}
        </span>
        <ChevronDownIcon
          size={12}
          className={`tools-trigger-chevron ${open ? "is-open" : ""}`}
        />
      </button>

      {open && (
        <div
          id={menuId}
          ref={menuRef}
          className="drawer-picker-menu parchment-panel"
          role="menu"
          aria-label={menuAriaLabel}
          onKeyDown={handleMenuKeyDown}
        >
          {options.map((opt, idx) => {
            const active = opt.id === activeId;
            const prevGroup = idx > 0 ? options[idx - 1]?.group : undefined;
            const showGroupHeading = Boolean(
              opt.group && opt.group !== prevGroup,
            );
            return (
              <div key={opt.id} className="drawer-picker-entry" role="none">
                {showGroupHeading && (
                  <div
                    className={`drawer-picker-group-label ${idx > 0 ? "has-divider" : ""}`}
                    role="presentation"
                  >
                    {opt.group}
                  </div>
                )}
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  className={`drawer-picker-option ${active ? "is-active" : ""}`}
                  onClick={() => {
                    setOpen(false);
                    onSelect(opt.id);
                    triggerRef.current?.focus();
                  }}
                >
                  <span className="drawer-picker-option-main">
                    <span className="drawer-picker-icon">{opt.icon}</span>
                    <span className="drawer-picker-option-copy">
                      <span className="drawer-picker-option-title">
                        {opt.title}
                      </span>
                      <span className="drawer-picker-option-sub">
                        {opt.subtitle}
                      </span>
                    </span>
                  </span>
                  <span className={opt.badgeClassName}>{opt.badge}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
