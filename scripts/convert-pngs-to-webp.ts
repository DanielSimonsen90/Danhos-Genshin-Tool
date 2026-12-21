import sharp from 'sharp';
import { promises as fs } from 'fs';
import path from 'path';

const ASSETS_DIRECTORY = path.resolve(__dirname, '..', 'src', 'assets');
const WEBP_QUALITY = 80;

const args = new Set(process.argv.slice(2));
const FORCE = args.has('--force');
const DRY_RUN = args.has('--dry-run');

const findPngs = async (directory: string): Promise<string[]> => {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async entry => {
    const fullPath = path.join(directory, entry.name);

    if (entry.isDirectory()) return findPngs(fullPath);
    return path.extname(entry.name).toLowerCase() === '.png' ? [fullPath] : [];
  }));

  return nested.flat();
};

const exists = (filePath: string) => fs
  .access(filePath)
  .then(() => true)
  .catch(() => false);

const convert = async (pngPath: string): Promise<'converted' | 'skipped'> => {
  const webpPath = pngPath.replace(/\.png$/i, '.webp');
  const relative = path.relative(ASSETS_DIRECTORY, pngPath);

  if (!FORCE && await exists(webpPath)) {
    console.warn(`Skipped ${relative} - webp already exists (use --force to overwrite)`);
    return 'skipped';
  }

  if (DRY_RUN) {
    console.log(`Would convert ${relative}`);
    return 'converted';
  }

  await sharp(pngPath)
    .webp({ quality: WEBP_QUALITY })
    .toFile(webpPath);
  await fs.unlink(pngPath);

  console.log(`Converted ${relative}`);
  return 'converted';
};

const main = async () => {
  const pngs = await findPngs(ASSETS_DIRECTORY);

  if (pngs.length === 0) {
    console.log('No png files found.');
    return;
  }

  const results: Array<'converted' | 'skipped'> = [];
  for (const png of pngs) results.push(await convert(png));

  const converted = results.filter(result => result === 'converted').length;
  console.log(`${DRY_RUN ? 'Would convert' : 'Converted'} ${converted}/${pngs.length} png file(s).`);
};

main().catch(error => {
  console.error(error);
  process.exit(1);
});
