import type { Metadata } from 'next';
import { LandingScreen } from '../../views/screens/LandingScreen';

export const metadata: Metadata = {
  title: { absolute: 'Lumen & Clay — Home goods' },
};

export default function HomePage() {
  return <LandingScreen />;
}
