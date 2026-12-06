import { useDropdownMenu } from "../hooks/useDropdownMenu.ts";
import {
  BattleSwordsIcon,
  ChevronDownIcon,
  ModesIcon,
  QuestScrollIcon,
  TimelineClockIcon,
} from "./Heraldry.tsx";

interface ModesLauncherProps {
  timelineOpen: boolean;
  questOpen: boolean;
  battleOpen?: boolean;
  defaultOpen?: boolean;
  onToggleTimeline: () => void;
  onToggleQuest: () => void;
  onToggleBattle: () => void;
}

export function ModesLauncher({
  timelineOpen,
  questOpen,
  battleOpen = false,
  defaultOpen = false,
  onToggleTimeline,
  onToggleQuest,
  onToggleBattle,
}: ModesLauncherProps) {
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

  const modeItems = [
    {
      id: "timeline",
      label: "Timeline",
      subtitle: "War of the Ring tracker",
      title: "Watch all Fellowship parties move simultaneously across the War of the Ring",
      active: timelineOpen,
      icon: <TimelineClockIcon size={15} />,
      onSelect: onToggleTimeline,
    },
    {
      id: "quest",
      label: "Quest",
      subtitle: "Choose Your Path",
      title: "Play Choose Your Path across two Third Age campaigns with 12 canon & alternate endings",
      active: questOpen,
      icon: <QuestScrollIcon size={15} />,
      onSelect: onToggleQuest,
    },
    {
      id: "battle",
      label: "Battle",
      subtitle: "Tactical war table",
      title: "Command all 9 Third Age battles in tactical War-Table real-time mode",
      active: battleOpen,
      icon: <BattleSwordsIcon size={15} />,
      onSelect: onToggleBattle,
    },
  ];

  const hasActiveMode = modeItems.some((item) => item.active);

  return (
    <div ref={containerRef} className="modes-launcher">
      <button
        ref={triggerRef}
        type="button"
        className={`codex-launcher modes-launcher-trigger ${open ? "is-open" : ""} ${
          hasActiveMode ? "is-active" : ""
        }`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label="Atlas modes — Timeline, Quest & Battle"
        title={open ? undefined : "Explore Timeline, Quest & Battle modes"}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
      >
        <ModesIcon size={14} />
        <span>Modes</span>
        <ChevronDownIcon size={11} className={`tools-trigger-chevron ${open ? "is-open" : ""}`} />
      </button>

      {open && (
        <div
          id={menuId}
          ref={menuRef}
          className="tools-dropdown-menu modes-menu"
          role="menu"
          aria-label="Atlas modes"
          onKeyDown={handleMenuKeyDown}
        >
          <div className="tools-menu-heading-row">
            <p className="tools-menu-heading">Atlas Modes</p>
          </div>
          {modeItems.map((item) => (
            <button
              key={item.id}
              type="button"
              role="menuitemradio"
              aria-checked={item.active}
              className={`tools-menu-item layer-menu-item ${item.active ? "is-active" : ""}`}
              title={item.title}
              onClick={() => {
                setOpen(false);
                item.onSelect();
              }}
            >
              <span className="tools-menu-item-main">
                <span className="tools-menu-icon">{item.icon}</span>
                <span className="tools-menu-label">
                  {item.label}
                  <span className="tools-menu-sublabel">{item.subtitle}</span>
                </span>
              </span>
              <span className="tools-menu-meta">
                <span className={`layer-status-pill ${item.active ? "is-on" : ""}`}>
                  {item.active ? "Active" : "Open"}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
