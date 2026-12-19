import {
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useId,
  useRef,
  useState,
} from "react";
import { RIDDLE_PUZZLE_LIST } from "../data/riddles.ts";
import type { MapLens, RiddlePuzzleId } from "../data/types.ts";
import {
  handleRovingMenuKeyDown,
  useDropdownEffects,
} from "../hooks/useDropdownMenu.ts";
import {
  AtlasToolsIcon,
  BeaconFlameIcon,
  BrassDividersIcon,
  ChevronDownIcon,
  DurinRuneIcon,
  DwarfDelvingIcon,
  EagleWingIcon,
  MoonCrescentIcon,
  OathbreakersIcon,
  OneRingIcon,
  PalantirOrbIcon,
  PhialStarIcon,
  RiddlePuzzleIcon,
  RingWardsIcon,
  SeatOfSeeingIcon,
  WarHornIcon,
} from "./Heraldry.tsx";

type DockGroupId = "lenses" | "wonders" | "riddles";

interface AtlasToolsDockProps {
  lens: MapLens;
  beaconsLighting: boolean;
  showPalantiri?: boolean;
  showSeatOfSeeing?: boolean;
  oathbreakersActive?: boolean;
  showHorns?: boolean;
  showDelvings?: boolean;
  showEagles?: boolean;
  dividersActive?: boolean;
  solvedRiddles: ReadonlySet<RiddlePuzzleId>;
  defaultOpenGroup?: DockGroupId | null;
  onToggleLens: (target: Exclude<MapLens, "parchment">) => void;
  onTriggerBeacons: () => void;
  onTogglePalantiri?: () => void;
  onToggleSeatOfSeeing?: () => void;
  onTriggerOathbreakers?: () => void;
  onToggleHorns?: () => void;
  onToggleDelvings?: () => void;
  onToggleEagles?: () => void;
  onToggleDividers?: () => void;
  onClearWonders?: () => void;
  onOpenRiddle: (id: RiddlePuzzleId) => void;
}

interface LensItem {
  id: Exclude<MapLens, "parchment">;
  shortLabel: string;
  label: string;
  title: string;
  shortcut: string;
  activeClass: string;
  icon: ReactNode;
}

interface WonderItem {
  id: string;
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
  showSeatOfSeeing = false,
  oathbreakersActive = false,
  showHorns = false,
  showDelvings = false,
  showEagles = false,
  dividersActive = false,
  solvedRiddles,
  defaultOpenGroup = null,
  onToggleLens,
  onTriggerBeacons,
  onTogglePalantiri,
  onToggleSeatOfSeeing,
  onTriggerOathbreakers,
  onToggleHorns,
  onToggleDelvings,
  onToggleEagles,
  onToggleDividers,
  onClearWonders,
  onOpenRiddle,
}: AtlasToolsDockProps) {
  const [openGroup, setOpenGroup] = useState<DockGroupId | null>(
    defaultOpenGroup,
  );
  const baseId = useId();
  const dockRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<DockGroupId, HTMLButtonElement | null>>({
    lenses: null,
    wonders: null,
    riddles: null,
  });
  const focusFirstOnOpenRef = useRef(false);

  useDropdownEffects(
    openGroup !== null,
    dockRef,
    menuRef,
    focusFirstOnOpenRef,
    () => setOpenGroup(null),
    () => {
      const group = openGroup;
      setOpenGroup(null);
      if (group) triggerRefs.current[group]?.focus();
    },
    openGroup,
  );

  const lensItems: LensItem[] = [
    {
      id: "moon",
      shortLabel: "Moon",
      label: "Moon-Letters",
      title:
        "Moon-Letters Night Mode (M) — reveal hidden passes & silver runes",
      shortcut: "M",
      activeClass: "is-moon",
      icon: <MoonCrescentIcon size={15} />,
    },
    {
      id: "ring",
      shortLabel: "Ring",
      label: "One Ring",
      title:
        "Put On the One Ring (R) — enter the Wraith-World & awaken the Eye",
      shortcut: "R",
      activeClass: "is-ring",
      icon: <OneRingIcon size={15} />,
    },
    {
      id: "phial",
      shortLabel: "Phial",
      label: "Phial of Galadriel",
      title:
        "Phial of Galadriel (L) — sweep Eärendil's starlight to scatter dark creatures",
      shortcut: "L",
      activeClass: "is-phial",
      icon: <PhialStarIcon size={15} />,
    },
    {
      id: "wards",
      shortLabel: "Wards",
      label: "Rings & Wards",
      title:
        "Rings of Power & Realm-Wards (W) — view Elven sanctuaries, Shadow domains & Eregion links",
      shortcut: "W",
      activeClass: "is-wards",
      icon: <RingWardsIcon size={15} />,
    },
  ];

  const wonderItems: WonderItem[] = [
    {
      id: "beacons",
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
      label: "Palantíri Network",
      title:
        "Palantíri Seeing-Stones Network (P) — connect & gaze across all 7 stones",
      shortcut: "P",
      active: showPalantiri,
      activeClass: "is-palantir",
      activeStatus: "Shown",
      icon: <PalantirOrbIcon size={15} />,
      onSelect: () => onTogglePalantiri?.(),
    },
    {
      id: "seat-of-seeing",
      label: "Seat of Seeing",
      title:
        "Seat of Seeing at Amon Hen (S) — sweep 360° horizon vision across Middle-earth",
      shortcut: "S",
      active: showSeatOfSeeing,
      activeClass: "is-wonder",
      activeStatus: "On",
      icon: <SeatOfSeeingIcon size={15} />,
      onSelect: () => onToggleSeatOfSeeing?.(),
    },
    {
      id: "oathbreakers",
      label: "Oathbreakers' Summons",
      title:
        "Oathbreakers' Summons (O) — march the Dead from Dunharrow to Harlond",
      shortcut: "O",
      active: oathbreakersActive,
      activeClass: "is-wonder",
      activeStatus: "Marching",
      icon: <OathbreakersIcon size={15} />,
      onSelect: () => onTriggerOathbreakers?.(),
    },
    {
      id: "horns",
      label: "Great Horns",
      title:
        "Great Horns of Middle-earth (H) — sound ripples of Gondor, Helm's Deep & Buckland",
      shortcut: "H",
      active: showHorns,
      activeClass: "is-wonder",
      activeStatus: "Shown",
      icon: <WarHornIcon size={15} />,
      onSelect: () => onToggleHorns?.(),
    },
    {
      id: "delvings",
      label: "Dwarven Delvings",
      title:
        "Dwarven Great Delvings & Mithril Roads (D) — explore subterranean halls",
      shortcut: "D",
      active: showDelvings,
      activeClass: "is-wonder",
      activeStatus: "Shown",
      icon: <DwarfDelvingIcon size={15} />,
      onSelect: () => onToggleDelvings?.(),
    },
    {
      id: "eagles",
      label: "Great Eagles",
      title:
        "Great Eagles' Flight Relay (E) — historic rescues & custom A → B Windlord dispatch",
      shortcut: "E",
      active: showEagles,
      activeClass: "is-wonder",
      activeStatus: "On",
      icon: <EagleWingIcon size={15} />,
      onSelect: () => onToggleEagles?.(),
    },
  ];

  const riddles: RiddleMenuItem[] = RIDDLE_PUZZLE_LIST.map((spec) => {
    const solved = solvedRiddles.has(spec.id);
    return {
      id: spec.id,
      label: spec.title,
      subtitle: spec.dockSubtitle,
      solved,
      statusLabel: solved ? spec.solvedLabel : spec.lockedLabel,
      icon: <RiddlePuzzleIcon puzzleId={spec.id} />,
    };
  });

  const activeLens = lensItems.find((item) => item.id === lens) ?? null;
  const activeWonders = wonderItems.filter((item) => item.active);
  const solvedCount = solvedRiddles.size;

  const toggleGroup = (group: DockGroupId) => {
    setOpenGroup((prev) => (prev === group ? null : group));
  };

  const handleTriggerKeyDown =
    (group: DockGroupId) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
      if (e.key === "ArrowDown" && openGroup !== group) {
        e.preventDefault();
        focusFirstOnOpenRef.current = true;
        setOpenGroup(group);
      }
    };

  const handleMenuKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    handleRovingMenuKeyDown(e, menuRef.current);
  };

  const renderToolMenuItem = (item: {
    key: string;
    role: "menuitemradio" | "menuitemcheckbox";
    active: boolean;
    activeClass: string;
    title: string;
    icon: ReactNode;
    label: string;
    statusText?: string;
    shortcut: string;
    onClick: () => void;
  }) => (
    <button
      key={item.key}
      type="button"
      role={item.role}
      aria-checked={item.active}
      className={`tools-menu-item ${item.active ? `is-active ${item.activeClass}` : ""}`}
      title={item.title}
      onClick={item.onClick}
    >
      <span className="tools-menu-item-main">
        <span className="tools-menu-icon">{item.icon}</span>
        <span className="tools-menu-label">{item.label}</span>
      </span>
      <span className="tools-menu-meta">
        {item.statusText && (
          <span className="tools-menu-status">{item.statusText}</span>
        )}
        <kbd className="tools-menu-kbd">{item.shortcut}</kbd>
      </span>
    </button>
  );

  const lensesMenuId = `${baseId}-lenses-menu`;
  const wondersMenuId = `${baseId}-wonders-menu`;
  const riddlesMenuId = `${baseId}-riddles-menu`;

  return (
    <div
      ref={dockRef}
      className="atlas-tools-dock"
      role="region"
      aria-label="Cartographic lenses, wonders, tools, and riddles"
    >
      <div className="tools-group is-align-left">
        <button
          ref={(el) => {
            triggerRefs.current.lenses = el;
          }}
          type="button"
          className={`tools-dock-trigger ${activeLens ? `is-active ${activeLens.activeClass}` : ""} ${openGroup === "lenses" ? "is-open" : ""}`}
          aria-haspopup="menu"
          aria-expanded={openGroup === "lenses"}
          aria-controls={openGroup === "lenses" ? lensesMenuId : undefined}
          aria-label={
            activeLens
              ? `Map Lenses (${activeLens.shortLabel} active)`
              : "Map Lenses"
          }
          title={
            openGroup === "lenses"
              ? undefined
              : "Choose a cartographic Map Lens (M, R, L, W)"
          }
          onClick={() => toggleGroup("lenses")}
          onKeyDown={handleTriggerKeyDown("lenses")}
        >
          <span className="tools-trigger-icon">
            {activeLens ? activeLens.icon : <AtlasToolsIcon size={14} />}
          </span>
          <span className="tools-trigger-label">
            {activeLens ? activeLens.shortLabel : "Lenses"}
          </span>
          <ChevronDownIcon
            size={12}
            className={`tools-trigger-chevron ${openGroup === "lenses" ? "is-open" : ""}`}
          />
        </button>

        {openGroup === "lenses" && (
          <div
            id={lensesMenuId}
            ref={menuRef}
            className="tools-dropdown-menu"
            role="menu"
            aria-label="Map Lenses"
            onKeyDown={handleMenuKeyDown}
          >
            <p className="tools-menu-heading">Map Lenses</p>
            {lensItems.map((item) => {
              const active = lens === item.id;
              return renderToolMenuItem({
                key: item.id,
                role: "menuitemradio",
                active,
                activeClass: item.activeClass,
                title: item.title,
                icon: item.icon,
                label: item.label,
                statusText: active ? "On" : undefined,
                shortcut: item.shortcut,
                onClick: () => {
                  setOpenGroup(null);
                  onToggleLens(item.id);
                  triggerRefs.current.lenses?.focus();
                },
              });
            })}
          </div>
        )}
      </div>

      <div className="tools-group">
        <button
          ref={(el) => {
            triggerRefs.current.wonders = el;
          }}
          type="button"
          className={`tools-dock-trigger is-wonders ${activeWonders.length > 0 ? "is-active" : ""} ${openGroup === "wonders" ? "is-open" : ""}`}
          aria-haspopup="menu"
          aria-expanded={openGroup === "wonders"}
          aria-controls={openGroup === "wonders" ? wondersMenuId : undefined}
          aria-label={
            activeWonders.length > 0
              ? `Map Wonders (${activeWonders.length} active)`
              : "Map Wonders"
          }
          title={
            openGroup === "wonders"
              ? undefined
              : "Toggle Middle-earth Wonders & Overlays"
          }
          onClick={() => toggleGroup("wonders")}
          onKeyDown={handleTriggerKeyDown("wonders")}
        >
          <span className="tools-trigger-icon">
            {activeWonders[0] ? (
              activeWonders[0].icon
            ) : (
              <BeaconFlameIcon size={14} />
            )}
          </span>
          <span className="tools-trigger-label">Wonders</span>
          {activeWonders.length > 0 && (
            <span className="dock-badge">{activeWonders.length}</span>
          )}
          <ChevronDownIcon
            size={12}
            className={`tools-trigger-chevron ${openGroup === "wonders" ? "is-open" : ""}`}
          />
        </button>

        {openGroup === "wonders" && (
          <div
            id={wondersMenuId}
            ref={menuRef}
            className="tools-dropdown-menu"
            role="menu"
            aria-label="Map Wonders"
            onKeyDown={handleMenuKeyDown}
          >
            <div className="tools-menu-heading-row">
              <p className="tools-menu-heading">Map Wonders</p>
              {activeWonders.length > 0 && (
                <span className="dock-badge">{activeWonders.length} on</span>
              )}
            </div>
            {wonderItems.map((item) =>
              renderToolMenuItem({
                key: item.id,
                role: "menuitemcheckbox",
                active: item.active,
                activeClass: item.activeClass,
                title: item.title,
                icon: item.icon,
                label: item.label,
                statusText: item.active ? item.activeStatus : undefined,
                shortcut: item.shortcut,
                onClick: () => {
                  setOpenGroup(null);
                  item.onSelect();
                  triggerRefs.current.wonders?.focus();
                },
              }),
            )}
            {activeWonders.length >= 2 && onClearWonders && (
              <button
                type="button"
                role="menuitem"
                className="tools-menu-clear-btn"
                onClick={() => {
                  setOpenGroup(null);
                  onClearWonders();
                  triggerRefs.current.wonders?.focus();
                }}
              >
                Clear All Active Wonders
              </button>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        className={`tools-dock-trigger is-dividers ${dividersActive ? "is-active" : ""}`}
        aria-pressed={dividersActive}
        aria-label="Cartographer's Brass Dividers"
        title="Cartographer's Brass Dividers (V) — click waypoints on map to measure miles & travel times"
        onClick={() => {
          setOpenGroup(null);
          onToggleDividers?.();
        }}
      >
        <span className="tools-trigger-icon">
          <BrassDividersIcon size={14} />
        </span>
        <span className="tools-trigger-label">Dividers</span>
      </button>

      <div className="tools-group is-align-right">
        <button
          ref={(el) => {
            triggerRefs.current.riddles = el;
          }}
          type="button"
          className={`tools-dock-trigger is-riddles ${solvedCount === RIDDLE_PUZZLE_LIST.length ? "is-solved" : ""} ${openGroup === "riddles" ? "is-open" : ""}`}
          aria-haspopup="menu"
          aria-expanded={openGroup === "riddles"}
          aria-controls={openGroup === "riddles" ? riddlesMenuId : undefined}
          aria-label={`Riddles & Hidden Doors (${solvedCount} of ${RIDDLE_PUZZLE_LIST.length} solved)`}
          title={
            openGroup === "riddles"
              ? undefined
              : "Open map-anchored riddles and hidden doors"
          }
          onClick={() => toggleGroup("riddles")}
          onKeyDown={handleTriggerKeyDown("riddles")}
        >
          <span className="tools-trigger-icon">
            <DurinRuneIcon size={14} />
          </span>
          <span className="tools-trigger-label">Riddles</span>
          <span className="dock-badge">
            {solvedCount}/{RIDDLE_PUZZLE_LIST.length}
          </span>
          <ChevronDownIcon
            size={12}
            className={`tools-trigger-chevron ${openGroup === "riddles" ? "is-open" : ""}`}
          />
        </button>

        {openGroup === "riddles" && (
          <div
            id={riddlesMenuId}
            ref={menuRef}
            className="tools-dropdown-menu"
            role="menu"
            aria-label="Riddles and Hidden Doors"
            onKeyDown={handleMenuKeyDown}
          >
            <div className="tools-menu-heading-row">
              <p className="tools-menu-heading">Riddles &amp; Hidden Doors</p>
              <span className="dock-badge">
                {solvedCount}/{RIDDLE_PUZZLE_LIST.length}
              </span>
            </div>
            {riddles.map((riddle) => (
              <button
                key={riddle.id}
                type="button"
                role="menuitem"
                className={`tools-menu-item ${riddle.solved ? "is-solved" : ""}`}
                onClick={() => {
                  setOpenGroup(null);
                  triggerRefs.current.riddles?.focus();
                  onOpenRiddle(riddle.id);
                }}
              >
                <span className="tools-menu-item-main">
                  <span className="tools-menu-icon">{riddle.icon}</span>
                  <span className="tools-menu-label">
                    <span className="tools-menu-title">{riddle.label}</span>
                    <span className="tools-menu-sublabel">
                      {riddle.subtitle}
                    </span>
                  </span>
                </span>
                <span
                  className={`tools-menu-status ${riddle.solved ? "is-solved" : ""}`}
                >
                  {riddle.statusLabel}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
