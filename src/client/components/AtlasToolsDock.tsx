import { type KeyboardEvent as ReactKeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import type { MapLens, RiddlePuzzleId } from "../data/types.ts";
import {
  AtlasToolsIcon,
  BeaconFlameIcon,
  ChevronDownIcon,
  DurinRuneIcon,
  MoonCrescentIcon,
  OneRingIcon,
  PalantirOrbIcon,
  QuestScrollIcon,
} from "./Heraldry.tsx";

interface AtlasToolsDockProps {
  lens: MapLens;
  beaconsLighting: boolean;
  showPalantiri?: boolean;
  solvedRiddles: ReadonlySet<RiddlePuzzleId>;
  defaultOpen?: boolean;
  onToggleLens: (target: "moon" | "ring") => void;
  onTriggerBeacons: () => void;
  onTogglePalantiri?: () => void;
  onOpenRiddle: (id: RiddlePuzzleId) => void;
}

interface ToggleToolItem {
  id: string;
  group: "lenses" | "wonders";
  shortLabel: string;
  label: string;
  title: string;
  shortcut: string;
  active: boolean;
  activeClass: string;
  activeStatus: string;
  icon: ReactNode;
  onSelect: () => void;
}

interface RiddleMenuItem {
  id: RiddlePuzzleId;
  label: string;
  subtitle: string;
  solved: boolean;
  statusLabel: string;
  icon: ReactNode;
}

export function AtlasToolsDock({
  lens,
  beaconsLighting,
  showPalantiri = false,
  solvedRiddles,
  defaultOpen = false,
  onToggleLens,
  onTriggerBeacons,
  onTogglePalantiri,
  onOpenRiddle,
}: AtlasToolsDockProps) {
  const [open, setOpen] = useState(defaultOpen);
  const menuId = useId();
  const dockRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const focusFirstOnOpenRef = useRef(false);

  const toggleItems: ToggleToolItem[] = [
    {
      id: "moon",
      group: "lenses",
      shortLabel: "Moon",
      label: "Moon-Letters",
      title: "Moon-Letters Night Mode (M) — reveal hidden passes & silver runes",
      shortcut: "M",
      active: lens === "moon",
      activeClass: "is-moon",
      activeStatus: "On",
      icon: <MoonCrescentIcon size={15} />,
      onSelect: () => onToggleLens("moon"),
    },
    {
      id: "ring",
      group: "lenses",
      shortLabel: "Ring",
      label: "One Ring",
      title: "Put On the One Ring (R) — enter the Wraith-World & awaken the Eye",
      shortcut: "R",
      active: lens === "ring",
      activeClass: "is-ring",
      activeStatus: "On",
      icon: <OneRingIcon size={15} />,
      onSelect: () => onToggleLens("ring"),
    },
    {
      id: "beacons",
      group: "wonders",
      shortLabel: "Beacons",
      label: "Beacons of Gondor",
      title: beaconsLighting
        ? "Extinguish the Beacons of Gondor (B)"
        : "Light the Beacons of Gondor (B)",
      shortcut: "B",
      active: beaconsLighting,
      activeClass: "is-beacons",
      activeStatus: "Lit",
      icon: <BeaconFlameIcon size={15} />,
      onSelect: onTriggerBeacons,
    },
    {
      id: "palantir",
      group: "wonders",
      shortLabel: "Palantír",
      label: "Palantíri Network",
      title: "Palantíri Seeing-Stones Network (P) — connect & gaze across all 7 stones",
      shortcut: "P",
      active: showPalantiri,
      activeClass: "is-palantir",
      activeStatus: "Shown",
      icon: <PalantirOrbIcon size={15} />,
      onSelect: () => onTogglePalantiri?.(),
    },
  ];

  const riddles: RiddleMenuItem[] = [
    {
      id: "doors-of-durin",
      label: "Doors of Durin",
      subtitle: "Moria",
      solved: solvedRiddles.has("doors-of-durin"),
      statusLabel: solvedRiddles.has("doors-of-durin") ? "Opened" : "Locked",
      icon: <DurinRuneIcon size={15} />,
    },
    {
      id: "riddles-in-the-dark",
      label: "Riddles in the Dark",
      subtitle: "Gollum",
      solved: solvedRiddles.has("riddles-in-the-dark"),
      statusLabel: solvedRiddles.has("riddles-in-the-dark") ? "Won" : "5 Riddles",
      icon: <QuestScrollIcon size={15} />,
    },
  ];

  const activeItems = toggleItems.filter((item) => item.active);
  const primaryActive = activeItems[0];
  const extraActiveCount = activeItems.length - 1;
  const solvedCount = solvedRiddles.size;

  useEffect(() => {
    if (!open || typeof document === "undefined") return;

    if (focusFirstOnOpenRef.current) {
      focusFirstOnOpenRef.current = false;
      menuRef.current?.querySelector<HTMLButtonElement>('[role^="menuitem"]')?.focus();
    }

    const onPointerDown = (e: PointerEvent) => {
      if (!dockRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  const handleTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" && !open) {
      e.preventDefault();
      focusFirstOnOpenRef.current = true;
      setOpen(true);
    }
  };

  const handleMenuKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>('[role^="menuitem"]') ?? [],
    );
    if (items.length === 0) return;
    const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);

    if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
      items[nextIndex]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prevIndex = currentIndex < 0 ? items.length - 1 : (currentIndex - 1 + items.length) % items.length;
      items[prevIndex]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      items[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const renderToggleGroup = (group: "lenses" | "wonders") =>
    toggleItems
      .filter((item) => item.group === group)
      .map((item) => (
        <button
          key={item.id}
          type="button"
          role="menuitemcheckbox"
          aria-checked={item.active}
          className={`tools-menu-item ${item.active ? `is-active ${item.activeClass}` : ""}`}
          title={item.title}
          onClick={() => {
            setOpen(false);
            item.onSelect();
          }}
        >
          <span className="tools-menu-item-main">
            <span className="tools-menu-icon">{item.icon}</span>
            <span className="tools-menu-label">{item.label}</span>
          </span>
          <span className="tools-menu-meta">
            {item.active && <span className="tools-menu-status">{item.activeStatus}</span>}
            <kbd className="tools-menu-kbd">{item.shortcut}</kbd>
          </span>
        </button>
      ));

  const triggerAriaLabel =
    activeItems.length > 0
      ? `Lenses & Secrets (${activeItems.map((item) => item.shortLabel).join(", ")} active)`
      : "Lenses & Secrets";

  return (
    <div
      ref={dockRef}
      className="atlas-tools-dock"
      role="region"
      aria-label="Cartographic lenses and secrets"
    >
      <button
        ref={triggerRef}
        type="button"
        className={`tools-dock-trigger ${
          primaryActive ? `is-active ${primaryActive.activeClass}` : ""
        } ${open ? "is-open" : ""}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={triggerAriaLabel}
        title="Open lenses, beacons, Palantíri & riddles menu"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
      >
        <span className="tools-trigger-icon">
          {primaryActive ? primaryActive.icon : <AtlasToolsIcon size={14} />}
        </span>
        <span className="tools-trigger-label">
          {primaryActive ? primaryActive.shortLabel : "Lenses & Secrets"}
        </span>
        {extraActiveCount > 0 && <span className="dock-badge">+{extraActiveCount}</span>}
        <ChevronDownIcon
          size={12}
          className={`tools-trigger-chevron ${open ? "is-open" : ""}`}
        />
      </button>

      {open && (
        <div
          id={menuId}
          ref={menuRef}
          className="tools-dropdown-menu"
          role="menu"
          aria-label="Cartographic lenses and secrets"
          onKeyDown={handleMenuKeyDown}
        >
          <div className="tools-menu-section">
            <p className="tools-menu-heading">Map Lenses</p>
            {renderToggleGroup("lenses")}
          </div>

          <div className="tools-menu-divider" role="separator" />

          <div className="tools-menu-section">
            <p className="tools-menu-heading">Map Wonders</p>
            {renderToggleGroup("wonders")}
          </div>

          <div className="tools-menu-divider" role="separator" />

          <div className="tools-menu-section">
            <div className="tools-menu-heading-row">
              <p className="tools-menu-heading">Riddles &amp; Hidden Doors</p>
              <span className="dock-badge">{solvedCount}/2</span>
            </div>
            {riddles.map((riddle) => (
              <button
                key={riddle.id}
                type="button"
                role="menuitem"
                className={`tools-menu-item ${riddle.solved ? "is-solved" : ""}`}
                onClick={() => {
                  setOpen(false);
                  onOpenRiddle(riddle.id);
                }}
              >
                <span className="tools-menu-item-main">
                  <span className="tools-menu-icon">{riddle.icon}</span>
                  <span className="tools-menu-label">
                    {riddle.label}
                    <span className="tools-menu-sublabel">{riddle.subtitle}</span>
                  </span>
                </span>
                <span className={`tools-menu-status ${riddle.solved ? "is-solved" : ""}`}>
                  {riddle.statusLabel}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
