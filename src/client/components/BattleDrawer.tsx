import { BATTLE_SCENARIO_BY_ID } from "../data/battleScenarios.ts";
import { getEntityIllustration } from "../data/illustrations.ts";
import { BATTLE_BY_ID, BATTLES } from "../data/lore.ts";
import type { BattleSide } from "../data/types.ts";
import { BattleSwordsIcon, FactionCrest } from "./Heraldry.tsx";

interface BattleDrawerProps {
  open: boolean;
  selectedBattleId: string;
  freeWonBattleIds?: ReadonlySet<string>;
  shadowWonBattleIds?: ReadonlySet<string>;
  onSelectBattle: (battleId: string) => void;
  onLaunchBattle: (battleId: string, side?: BattleSide) => void;
  onInspectBattleFolio: (battleId: string) => void;
  onClose: () => void;
}

export function BattleDrawer({
  open,
  selectedBattleId,
  freeWonBattleIds,
  shadowWonBattleIds,
  onSelectBattle,
  onLaunchBattle,
  onInspectBattleFolio,
  onClose,
}: BattleDrawerProps) {
  if (!open) return null;

  const battle = BATTLE_BY_ID.get(selectedBattleId) ?? BATTLES[0]!;
  const scenario = BATTLE_SCENARIO_BY_ID.get(battle.id);
  const illustration = getEntityIllustration("battle", battle.id);

  return (
    <aside className="battle-drawer parchment-panel" aria-label="War Table Battles">
      <div className="drawer-header detail-header">
        <div className="detail-title-row">
          <span className="detail-crest" data-faction="shadow">
            <BattleSwordsIcon size={16} />
          </span>
          <div className="detail-title-text">
            <p className="drawer-eyebrow">Second &amp; Third Age War Table</p>
            <h2 className="drawer-title">Battles &amp; Skirmishes</h2>
            <p className="detail-subtitle">Choose a field to inspect or command</p>
          </div>
        </div>
        <button
          type="button"
          className="close-btn"
          onClick={onClose}
          aria-label="Close battles panel"
        >
          ×
        </button>
      </div>

      <div className="detail-body battle-drawer-body">
        <section className="battle-drawer-spotlight" aria-label={battle.name}>
          {illustration && (
            <figure className="folio-plate is-landscape battle-drawer-plate">
              <img
                src={illustration.src}
                alt={illustration.alt}
                className="folio-plate-img"
                loading="lazy"
                decoding="async"
              />
            </figure>
          )}

          <div className="battle-drawer-spotlight-head">
            <p className="drawer-eyebrow">
              {battle.date} · {battle.theater}
            </p>
            <h3 className="battle-drawer-spotlight-title">{battle.name}</h3>
            <p className="battle-drawer-summary">{battle.summary}</p>
          </div>

          <dl className="meta-grid">
            <div className="meta-item">
              <dt>Free Peoples</dt>
              <dd>{battle.belligerents.freePeoples}</dd>
            </div>
            <div className="meta-item">
              <dt>Shadow Forces</dt>
              <dd>{battle.belligerents.shadow}</dd>
            </div>
            {scenario && (
              <div className="meta-item">
                <dt>War-Table Objective</dt>
                <dd>{scenario.objective.label}</dd>
              </div>
            )}
          </dl>

          <div className="detail-actions">
            <button
              type="button"
              className="btn-primary btn-command-battle"
              onClick={() => onLaunchBattle(battle.id, "free")}
            >
              <BattleSwordsIcon size={14} />
              <span>Command Battle</span>
            </button>
            <button
              type="button"
              className="btn-secondary btn-command-shadow"
              onClick={() => onLaunchBattle(battle.id, "shadow")}
            >
              <FactionCrest faction="shadow" size={14} />
              <span>Command Shadow</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onInspectBattleFolio(battle.id)}
            >
              Lore Folio
            </button>
          </div>
        </section>

        <section className="folio-section" aria-label="All playable battles">
          <h3>Select Battlefield ({BATTLES.length})</h3>
          <div className="battle-drawer-list">
            {BATTLES.map((item) => {
              const selected = item.id === battle.id;
              const wonFree = freeWonBattleIds?.has(item.id) ?? false;
              const wonShadow = shadowWonBattleIds?.has(item.id) ?? false;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`codex-card ${selected ? "is-selected" : ""}`}
                  onClick={() => onSelectBattle(item.id)}
                >
                  <span className="codex-crest" data-faction="shadow">
                    <BattleSwordsIcon size={17} />
                  </span>
                  <span className="codex-card-body">
                    <span className="codex-card-title">{item.name}</span>
                    <span className="codex-card-meta">
                      {item.date} · {item.theater}
                    </span>
                  </span>
                  {(wonFree || wonShadow) && (
                    <span className="battle-won-badges">
                      {wonFree && <span className="codex-badge badge-gold">Free ✓</span>}
                      {wonShadow && <span className="codex-badge badge-shadow">Shadow ✓</span>}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
}
