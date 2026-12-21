import type { FetchImageRequest } from '../types/images';
import { IMAGE_PROVIDERS } from '../constants/image-providers';
import { snakeCaseFromCamelCase } from './strings';

const { paimonMoe } = IMAGE_PROVIDERS;

const withoutQuotes = (value: string) => value.replace(/[':"]/g, '');

/**
 * Resolves where a material's image is stored locally and which providers can supply it.
 * Every variation of a crafting tree (Teachings / Guide / Philosophies, Sliver / Fragment / Chunk / Gemstone) is its own material, and so its own image.
 * Billets and clockwork components are stored in their own folders and have no provider.
 *
 * @example
 * getMaterialImageRequest('Guide to Charity'); // { relativePath: 'materials/guide_to_charity.webp', sources: ['https://paimon.moe/images/items/guide_to_charity.png'] }
 */
export const getMaterialImageRequest = (name: string): FetchImageRequest => {
  const fileName = snakeCaseFromCamelCase(name);

  if (name.includes('Billet')) return {
    relativePath: `materials/billets/${fileName}.webp`,
    sources: [],
  };
  else if (name.includes('Artificed Spare Clockwork Component - ')) return {
    relativePath: `materials/drops/${fileName}.webp`,
    sources: [],
  };
  else if (name === 'Dream Solvent') return {
    relativePath: 'materials/drops/dream_solvent.webp',
    sources: [],
  };

  const itemName = withoutQuotes(fileName).toLowerCase().replace(/-/g, '_');
  return {
    relativePath: `materials/${itemName}.webp`,
    sources: [`${paimonMoe}/items/${itemName}.png`],
  };
};
