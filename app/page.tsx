import StudioPortfolio from '@/components/StudioPortfolio';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';

export default function Home() {
  const files = readdirSync(join(process.cwd(), 'public/about'));
  const photos = files.filter(file => /^(award|education(?:-\d+)?|development)\.(jpe?g|webp|png)$/i.test(file)).sort();
  return <StudioPortfolio photos={photos} />;
}
