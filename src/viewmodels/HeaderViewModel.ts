import type { CartService } from '../models/services/CartService';
import { ViewModel } from './core/ViewModel';

interface HeaderState {
  cartCount: number;
  searchQuery: string;
  menuOpen: boolean;
}

export class HeaderViewModel extends ViewModel<HeaderState> {
  constructor(private readonly cart: CartService) {
    super({ cartCount: cart.itemCount, searchQuery: '', menuOpen: false });
  }

  protected onActivate() {
    this.setState({ cartCount: this.cart.itemCount });
    return this.cart.subscribe(() => this.setState({ cartCount: this.cart.itemCount }));
  }

  get cartLabel(): string {
    const n = this.state.cartCount;
    return n === 0 ? 'Shopping bag, empty' : `Shopping bag, ${n} ${n === 1 ? 'item' : 'items'}`;
  }

  setSearchQuery = (searchQuery: string) => this.setState({ searchQuery });

  /** Returns the normalised query to search for, or null when there is nothing to search. */
  submitSearch = (): string | null => {
    const query = this.state.searchQuery.trim();
    if (!query) return null;
    this.setState({ menuOpen: false });
    return query;
  };

  toggleMenu = () => this.setState((s) => ({ menuOpen: !s.menuOpen }));
  closeMenu = () => this.setState({ menuOpen: false });
}
