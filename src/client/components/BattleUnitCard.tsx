import { ARCHETYPE_STATS } from "../data/battleScenarios.ts";
import { getBattleUnitProfile } from "../data/battleUnits.ts";
import type {
  BattleArchetype,
  BattleCompanySpawn,
  BattleFactionTag,
  BattleSide,
  BattleStance,
  BattleUnitProfile,
} from "../data/types.ts";
import { type BattleHudCompanySnapshot, STANCE_MODIFIERS } from "../lib/battleSim.ts";

export interface BattleUnitCardData {
  name: string;
  faction: BattleFactionTag;
  factionLabel: string;
  side: BattleSide;
  archetype: BattleArchetype;
  isHero?: boolean;
  hp: number;
  maxHp: number;
  soldiers: number;
  maxSoldiers: number;
  attackDamage: number;
  speed: number;
  attackRange: number;
  stance?: BattleStance;
  waveLabel?: string;
  profile: BattleUnitProfile;
}

export function buildUnitCardDataFromSpawn(
  spawn: BattleCompanySpawn,
  waveLabel?: string,
): BattleUnitCardData {
  const stats = ARCHETYPE_STATS[spawn.archetype];
  const profile = getBattleUnitProfile(spawn.unitProfileId);
  const maxHp = Math.round(stats.maxHp * (spawn.hpScale ?? 1));
  const maxSoldiers = spawn.soldiers ?? stats.defaultSoldiers;

  return {
    name: spawn.name,
    faction: spawn.faction,
    factionLabel: profile.factionLabel,
    side: spawn.side,
    archetype: spawn.archetype,
    isHero: Boolean(spawn.isHero ?? profile.isHero),
    hp: maxHp,
    maxHp,
    soldiers: maxSoldiers,
    maxSoldiers,
    attackDamage: stats.attackDamage,
    speed: stats.speed,
    attackRange: stats.attackRange,
    waveLabel,
    profile,
  };
}

export function buildUnitCardDataFromHud(company: BattleHudCompanySnapshot): BattleUnitCardData {
  const profile = getBattleUnitProfile(company.unitProfileId);
  return {
    name: company.name,
    faction: company.faction,
    factionLabel: profile.factionLabel,
    side: company.side,
    archetype: company.archetype,
    isHero: company.isHero,
    hp: company.hp,
    maxHp: company.maxHp,
    soldiers: company.soldiers,
    maxSoldiers: company.maxSoldiers,
    attackDamage: company.attackDamage,
    speed: company.speed,
    attackRange: company.attackRange,
    stance: company.side === "free" ? company.stance : undefined,
    profile,
  };
}

interface BattleUnitCardProps {
  data: BattleUnitCardData;
  variant?: "card" | "tooltip";
  compact?: boolean;
  onClose?: () => void;
}

export function BattleUnitCard({
  data,
  variant = "card",
  compact = false,
  onClose,
}: BattleUnitCardProps) {
  const archetypeLabel = ARCHETYPE_STATS[data.archetype].label;

  if (variant === "tooltip") {
    return (
      <aside
        className={`battle-bfme-tooltip is-${data.side} is-${data.faction}`}
        aria-label={`${data.name} battlefield readout`}
      >
        <div className="bfme-tooltip-portrait">
          <img src={data.profile.portraitSrc} alt={data.profile.portraitAlt} />
          {data.isHero && <span className="unit-hero-seal">Hero</span>}
        </div>
        <div className="bfme-tooltip-body">
          <div className="bfme-tooltip-head">
            <strong className="bfme-tooltip-name">{data.name}</strong>
            <span className="bfme-tooltip-role">
              {data.factionLabel} · {archetypeLabel}
            </span>
            {data.stance && (
              <span className={`bfme-stance-tag is-${data.stance}`}>
                {STANCE_MODIFIERS[data.stance].label}
              </span>
            )}
          </div>
          <div className="bfme-tooltip-health">
            <span>
              HP {data.hp}/{data.maxHp}
            </span>
            <progress
              className={`bfme-tooltip-progress is-${data.side}`}
              value={data.hp}
              max={data.maxHp}
              aria-label={`${data.name} health`}
            />
            <span>
              {data.soldiers}/{data.maxSoldiers} troops
            </span>
          </div>
          <p className="bfme-tooltip-meta">
            <span>{data.profile.wargear}</span> · <strong>{data.profile.specialTrait}</strong>
          </p>
        </div>
      </aside>
    );
  }

  return (
    <article
      className={`unit-profile-card is-${data.side} is-${data.faction} ${compact ? "is-compact" : ""}`}
      aria-label={`${data.name} unit profile card`}
    >
      <header className="unit-card-banner">
        <span className="unit-card-faction">
          {data.factionLabel} · {archetypeLabel}
        </span>
        <div className="unit-card-badges">
          {data.waveLabel && <span className="unit-wave-badge">{data.waveLabel}</span>}
          {data.isHero && <span className="unit-hero-seal">Hero</span>}
          {data.stance && (
            <span className={`bfme-stance-tag is-${data.stance}`}>
              {STANCE_MODIFIERS[data.stance].label}
            </span>
          )}
          {onClose && (
            <button
              type="button"
              className="unit-card-close"
              onClick={onClose}
              aria-label="Close unit profile card"
            >
              ×
            </button>
          )}
        </div>
      </header>

      <div className="unit-card-arch">
        <img
          src={data.profile.portraitSrc}
          alt={data.profile.portraitAlt}
          className="unit-card-portrait"
          loading="lazy"
        />
      </div>

      <div className="unit-card-title-row">
        <h4 className="unit-card-name">{data.name}</h4>
      </div>

      <dl className="unit-card-stats" aria-label="Unit combat statistics">
        <div>
          <dt>HP</dt>
          <dd>{data.maxHp}</dd>
        </div>
        <div>
          <dt>ATK</dt>
          <dd>{data.attackDamage}</dd>
        </div>
        <div>
          <dt>SPD</dt>
          <dd>{data.speed}</dd>
        </div>
        <div>
          <dt>RNG</dt>
          <dd>{data.attackRange}</dd>
        </div>
        <div>
          <dt>SIZE</dt>
          <dd>{data.maxSoldiers}</dd>
        </div>
      </dl>

      <div className="unit-card-traits">
        <p>
          <strong>Wargear:</strong> {data.profile.wargear}
        </p>
        <p>
          <strong>Role:</strong> {data.profile.specialTrait}
        </p>
      </div>
    </article>
  );
}
