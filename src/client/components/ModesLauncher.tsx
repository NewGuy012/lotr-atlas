import type { ReactNode } from "react";
import { BATTLES } from "../data/lore.ts";
import { ALL_QUEST_ENDINGS, QUEST_CAMPAIGN_LIST } from "../data/quest.ts";
import type { Faction } from "../data/types.ts";
import { useDropdownMenu } from "../hooks/useDropdownMenu.ts";
import {
  BattleSwordsIcon,
  ChevronDownIcon,
  CloseIcon,
  ModesIcon,
  QuestScrollIcon,
  RedBookSealIcon,
  StorybookIcon,
  TimelineClockIcon,
} from "./Heraldry.tsx";

interface ModesLauncherProps {
  timelineOpen: boolean;
  questOpen: boolean;
  battleOpen?: boolean;
  storybookOpen?: boolean;
  storybookReadCount?: number;
  storybookTotalCount?: number;
  journalOpen?: boolean;
  journalEarnedCount?: number;
  journalTotalCount?: number;
  defaultOpen?: boolean;
  onToggleTimeline: () => void;
  onToggleQuest: () => void;
  onToggleBattle: () => void;
  onToggleStorybook?: () => void;
  onToggleJournal?: () => void;
}

export function ModesLauncher({
  timelineOpen,
  questOpen,
  battleOpen = false,
  storybookOpen = false,
  storybookReadCount = 0,
  storybookTotalCount = 6,
  journalOpen = false,
  journalEarnedCount = 0,
  journalTotalCount = 12,
  defaultOpen = false,
  onToggleTimeline,
  onToggleQuest,
  onToggleBattle,
  onToggleStorybook,
  onToggleJournal,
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

  const modeItems: Array<{
    id: string;
    label: string;
    subtitle: string;
    title: string;
    faction: Faction;
    active: boolean;
    badgeLabel?: string;
    icon: ReactNode;
    onSelect: () => void;
  }> = [
    {
      id: "timeline",
      label: "Timeline",
      subtitle: "Second to Fourth Age",
      title:
        "Explore synchronized timelines for the Last Alliance, War of the Ring, and King's Peace",
      faction: "free-peoples",
      active: timelineOpen,
      icon: <TimelineClockIcon size={17} />,
      onSelect: onToggleTimeline,
    },
    {
      id: "quest",
      label: "Quest",
      subtitle: "Choose Your Path",
      title: `Play Choose Your Path across ${QUEST_CAMPAIGN_LIST.length} Second & Third Age campaigns with ${ALL_QUEST_ENDINGS.length} canon & alternate endings`,
      faction: "gondor",
      active: questOpen,
      icon: <QuestScrollIcon size={17} />,
      onSelect: onToggleQuest,
    },
    {
      id: "battle",
      label: "Battle",
      subtitle: "Tactical war table",
      title: `Command all ${BATTLES.length} Second & Third Age battles as Free Peoples or The Shadow`,
      faction: "shadow",
      active: battleOpen,
      icon: <BattleSwordsIcon size={17} />,
      onSelect: onToggleBattle,
    },
    {
      id: "storybook",
      label: "Storybook",
      subtitle: "Elder Days Tales (K)",
      title:
        "Browse watercolored tales of Valinor, Beren & Lúthien, Húrin, Gondolin, Eärendil & Númenor (K)",
      faction: "elves",
      active: storybookOpen,
      badgeLabel: storybookOpen
        ? "Active"
        : storybookReadCount > 0
          ? `${storybookReadCount}/${storybookTotalCount}`
          : `${storybookTotalCount} Tales`,
      icon: <StorybookIcon size={17} />,
      onSelect: () => onToggleStorybook?.(),
    },
    {
      id: "red-book",
      label: "Red Book",
      subtitle: "Stamp Journal (J)",
      title: "Open the Red Book of Westmarch Collector's Stamp Journal (J)",
      faction: "shire",
      active: journalOpen,
      badgeLabel: journalOpen
        ? "Active"
        : `${journalEarnedCount}/${journalTotalCount}`,
      icon: <RedBookSealIcon size={17} />,
      onSelect: () => onToggleJournal?.(),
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
        aria-label="Atlas modes — Timeline, Quest, Battle, Storybook & Red Book"
        title={
          open
            ? undefined
            : "Explore Timeline, Quest, Battle, Storybook & Red Book modes"
        }
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
      >
        <ModesIcon size={14} />
        <span>Modes</span>
        <ChevronDownIcon
          size={11}
          className={`tools-trigger-chevron ${open ? "is-open" : ""}`}
        />
      </button>

      {open && (
        <div
          ref={menuRef}
          className="modes-menu parchment-panel"
          role="region"
          aria-label="Atlas Modes"
          onKeyDown={handleMenuKeyDown}
        >
          <div className="drawer-header codex-drawer-header modes-menu-header">
            <div className="codex-header-top">
              <div>
                <p className="drawer-eyebrow">Chronicle &amp; Command</p>
                <h2 className="drawer-title">Atlas Modes</h2>
              </div>
              <button
                type="button"
                className="close-btn"
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                aria-label="Close modes menu"
              >
                <CloseIcon size={12} />
              </button>
            </div>
          </div>

          <div
            id={menuId}
            className="codex-list modes-menu-list"
            role="menu"
            aria-label="Atlas modes"
          >
            {modeItems.map((item) => (
              <button
                key={item.id}
                type="button"
                role="menuitemradio"
                aria-checked={item.active}
                className={`codex-card ${item.active ? "is-selected" : ""}`}
                title={item.title}
                onClick={() => {
                  setOpen(false);
                  triggerRef.current?.focus();
                  item.onSelect();
                }}
              >
                <span className="codex-crest" data-faction={item.faction}>
                  {item.icon}
                </span>
                <span className="codex-card-body">
                  <span className="codex-card-title">{item.label}</span>
                  <span className="codex-card-meta">{item.subtitle}</span>
                </span>
                <span
                  className={`codex-badge ${item.active || item.badgeLabel ? "badge-gold" : ""}`}
                >
                  {item.badgeLabel ?? (item.active ? "Active" : "Open")}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
