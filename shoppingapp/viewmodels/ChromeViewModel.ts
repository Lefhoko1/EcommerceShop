/**
 * VIEWMODEL — Shop header, announcement bar and footer.
 */
import { ShopViewModel, type ShopBaseState, type ShopDeps } from './core/ShopViewModel';

interface ChromeState extends ShopBaseState {
  /** Set on the client only: reading the clock during prerendering is not allowed. */
  year: number | null;
}

export class ChromeViewModel extends ShopViewModel<ChromeState> {
  constructor(deps: ShopDeps, private readonly now: () => Date = () => new Date()) {
    super(deps, { year: null });
  }

  protected onShopActivate() {
    this.setState({ year: this.now().getFullYear() });
  }

  get cartCount(): number {
    return this.totals.count;
  }

  get copyright(): string {
    const { year, settings } = this.state;
    return year ? `© ${year} ${settings.name}` : settings.name;
  }

  /** Contact shown in the footer: an email gets a mailto link, anything else is plain text. */
  get contact(): { text: string; isEmail: boolean } | null {
    const c = this.state.settings.contact.trim();
    if (!c) return null;
    return { text: c, isEmail: /^[^\s@]+@[^\s@]+$/.test(c) };
  }
}
