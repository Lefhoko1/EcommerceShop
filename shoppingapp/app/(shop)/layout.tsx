import { ShopChrome } from '../../views/components/ShopChrome';

export default function ShopLayout({ children }: LayoutProps<'/'>) {
  return <ShopChrome>{children}</ShopChrome>;
}
