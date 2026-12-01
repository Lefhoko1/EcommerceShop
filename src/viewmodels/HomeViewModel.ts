import type { Category, Product } from '../models/Product';
import type { ProductRepository } from '../models/repositories/ProductRepository';
import { toErrorMessage, ViewModel, type LoadStatus } from './core/ViewModel';

interface HomeState {
  status: LoadStatus;
  featured: Product[];
  newArrivals: Product[];
  categories: Category[];
  error: string | null;
}

export class HomeViewModel extends ViewModel<HomeState> {
  constructor(private readonly products: ProductRepository) {
    super({ status: 'idle', featured: [], newArrivals: [], categories: [], error: null });
  }

  protected onActivate() {
    void this.load();
  }

  load = async (): Promise<void> => {
    this.setState({ status: 'loading', error: null });
    try {
      const [featured, newest, categories] = await Promise.all([
        this.products.list({ sort: 'featured' }),
        this.products.list({ sort: 'newest', inStockOnly: true }),
        this.products.listCategories(),
      ]);
      if (!this.isActive) return;
      this.setState({
        status: 'ready',
        featured: featured.filter((p) => p.featured).slice(0, 4),
        newArrivals: newest.slice(0, 4),
        categories,
      });
    } catch (error) {
      if (this.isActive) this.setState({ status: 'error', error: toErrorMessage(error) });
    }
  };
}
