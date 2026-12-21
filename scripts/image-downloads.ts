import { promises as fs } from 'fs';
import path from 'path';
import sharp from 'sharp';
import { TRUSTED_IMAGE_HOSTS } from '../src/common/constants/image-providers';
import type { FetchImageRequest } from '../src/common/types/images';

export const IMAGES_DIRECTORY = path.resolve(__dirname, '..', 'src', 'assets', 'images');

const BROWSER_USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

export const exists = (filePath: string) => fs.access(filePath).then(() => true, () => false);

const sniffMimeType = (data: Buffer) => {
  if (data.subarray(0, 4).equals(PNG_SIGNATURE)) return 'png';
  else if (data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  return null;
};

const downloadFromSource = async (source: string) => {
  const url = new URL(source);
  if (url.protocol !== 'https:' || !TRUSTED_IMAGE_HOSTS.includes(url.host)) {
    console.warn(`    Skipped untrusted source ${source}`);
    return null;
  }

  try {
    const response = await fetch(source, {
      headers: {
        'User-Agent': BROWSER_USER_AGENT,
        'Accept': 'image/png,image/webp',
        'Referer': `${url.origin}/`,
      },
    });
    if (!response.ok) {
      console.warn(`    ${source} responded ${response.status}`);
      return null;
    }

    const data = Buffer.from(await response.arrayBuffer());
    const format = sniffMimeType(data);
    if (!format) {
      console.warn(`    ${source} returned a non-image`);
      return null;
    }

    return format === 'webp' ? data : sharp(data).webp({ quality: 90, alphaQuality: 100 }).toBuffer();
  } catch (error) {
    console.warn(`    ${source} failed: ${error instanceof Error ? error.message : error}`);
    return null;
  }
};

/**
 * Tries each trusted source of the request in order and stores the first image it gets below the images root, converted to webp.
 *
 * @returns Whether an image was stored
 */
export const downloadImage = async ({ relativePath, sources }: FetchImageRequest) => {
  for (const source of sources) {
    const data = await downloadFromSource(source);
    if (!data) continue;

    const filePath = path.join(IMAGES_DIRECTORY, relativePath);
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, data);
    console.log(`  + ${relativePath} <- ${source}`);
    return true;
  }

  return false;
};
