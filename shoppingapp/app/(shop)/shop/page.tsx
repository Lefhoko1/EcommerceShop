import type { Metadata } from 'next';
import { CatalogueScreen } from '../../../views/screens/CatalogueScreen';

export const metadata: Metadata = { title: 'Shop' };

export default function Page() {
  return <CatalogueScreen />;
}
