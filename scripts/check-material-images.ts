import path from 'path';
import * as Billets from '../src/data/materials/drops/billets';
import * as Crystals from '../src/data/materials/drops/crystals';
import * as Drops from '../src/data/materials/drops';
import * as LocalSpecialties from '../src/data/materials/local-specialties';
import * as Talents from '../src/data/materials/talents';
import * as WeaponMaterials from '../src/data/materials/weapon-materials';
import CraftableMaterial from '../src/common/models/materials/CraftableMaterial';
import Material from '../src/common/models/materials/Material';
import { getMaterialImageRequest } from '../src/common/functions/material-images';
import { downloadImage, exists, IMAGES_DIRECTORY } from './image-downloads';

const MODULES: Array<Record<string, unknown>> = [
  Billets,
  Crystals,
  Drops,
  LocalSpecialties,
  Talents,
  WeaponMaterials,
];

const args = new Set(process.argv.slice(2));
const showSources = args.has('--sources');
const dryRun = args.has('--dry-run');

type MissingImage = {
  material: string;
  relativePath: string;
  sources: Array<string>;
};

const isIterable = (value: unknown): value is Iterable<unknown> => (
  typeof value === 'object'
  && value !== null
  && Symbol.iterator in value
);

const collectMaterials = (value: unknown): Array<Material> => {
  if (CraftableMaterial.isCraftableMaterial(value)) return value.getCraftingTreeAsMaterials();
  else if (Material.isMaterial(value)) return [value];
  else if (isIterable(value)) return [...value].flatMap(collectMaterials);
  return [];
};

const getAllMaterials = () => {
  const materials = MODULES
    .flatMap(module => Object.values(module))
    .flatMap(collectMaterials);

  return [...new Map(materials.map(material => [material.name, material])).values()];
};

const findMissingImages = async (materials: Array<Material>) => {
  const missing: Array<MissingImage> = [];

  for (const material of materials) {
    const { relativePath, sources } = getMaterialImageRequest(material.name);

    if (!await exists(path.join(IMAGES_DIRECTORY, relativePath))) {
      missing.push({
        material: material.name,
        relativePath,
        sources,
      });
    }
  }

  return missing;
};

const downloadMissingImages = async (missing: Array<MissingImage>) => {
  const failed: Array<MissingImage> = [];

  console.log(`Downloading ${missing.length} missing images`);
  for (const entry of missing) {
    if (!await downloadImage(entry)) {
      console.warn(`  - Failed ${entry.relativePath} (${entry.material})`);
      failed.push(entry);
    }
  }

  console.log(`Stored ${missing.length - failed.length}, failed ${failed.length}`);
  return failed;
};

const main = async () => {
  const materials = getAllMaterials();
  const missing = await findMissingImages(materials);

  console.log(`Checked ${materials.length} materials, including every crafting tree variation`);
  if (!missing.length) {
    console.log('All material images are stored locally');
    return;
  }

  console.log(`Missing ${missing.length} material images`);
  for (const entry of missing) {
    console.log(`  - ${entry.material} (${entry.relativePath})`);
    if (showSources) entry.sources.forEach(source => console.log(`      ${source}`));
  }

  if (dryRun) {
    process.exitCode = 1;
    return;
  }

  const failed = await downloadMissingImages(missing);
  if (failed.length) process.exitCode = 1;
};

main().catch(error => {
  console.error(error);
  process.exit(1);
});
