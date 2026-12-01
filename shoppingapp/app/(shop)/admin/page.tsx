import type { Metadata } from 'next';
import { AdminScreen } from '../../../views/screens/AdminScreen';

export const metadata: Metadata = { title: 'Studio admin' };

export default function Page() {
  return <AdminScreen />;
}
