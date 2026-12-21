import { WeeklyBoss } from "@/common/models/mobs/Boss";
import { Berserker, GladiatorsFinale, Instructor, TheExile, WanderersTroupe } from "@/data/artifact-sets";
import { Borderlander } from "@/data/materials/drops/billets";
import { ElementalCrystals } from "@/data/materials/drops/crystals";
import { DreamSolvent } from "@/data/materials/drops/general";
import { EffulgentIllusionsArmor, EffulgentIllusionsCrown, EffulgentIllusionsEssence } from "@/data/materials/drops/snezhnaya";

export const HeavenlyPrinciples = new WeeklyBoss(
  `Heavenly Principles - Wandering Tide of the Loneborn`,
  `The false heavens, revered as eternal for generations beyond count, have at last been torn asunder. And the great artificer who claimed he would endure for all time has once more fallen into a blind slumber.`,
  'Snezhnaya',
  [
    EffulgentIllusionsArmor,
    EffulgentIllusionsCrown,
    EffulgentIllusionsEssence,
    ...ElementalCrystals.Cryo.getCraftingTreeAsMaterials(),
    DreamSolvent,
    GladiatorsFinale, WanderersTroupe, Berserker, Instructor, TheExile,
    ...Borderlander
  ]
);