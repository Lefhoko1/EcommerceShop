import type { Metadata } from 'next';
import { CartScreen } from '../../../views/screens/CartScreen';

export const metadata: Metadata = { title: 'Your bag' };

export default function Page() {
  return <CartScreen />;
}
