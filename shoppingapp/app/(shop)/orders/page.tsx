import type { Metadata } from 'next';
import { OrdersScreen } from '../../../views/screens/OrdersScreen';

export const metadata: Metadata = { title: 'Your orders' };

export default function Page() {
  return <OrdersScreen />;
}
