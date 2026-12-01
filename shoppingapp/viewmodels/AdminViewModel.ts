/**
 * VIEWMODEL — Studio admin: products, orders and shop settings.
 */
import { formatMoney, parseMoney, toDecimalString } from '../models/money';
import { productSlug } from '../models/product';
import type { OrderRepository } from '../models/repositories/OrderRepository';
import { ART_KINDS, TONES, type ArtKind, type Order, type OrderStatus, type Product, type ShopSettings, type Tone } from '../models/types';
import { errorMessage } from './core/ViewModel';
import { ShopViewModel, type ShopBaseState, type ShopDeps } from './core/ShopViewModel';

export type AdminTab = 'products' | 'orders' | 'settings';

export interface ProductForm {
  name: string;
  price: string;
  stock: string;
  category: string;
  badge: string;
  blurb: string;
  description: string;
  art: ArtKind;
  tone: Tone;
}

export interface SettingsForm {
  name: string;
  kicker: string;
  topline: string;
  eyebrow: string;
  headline: string;
  lede: string;
  currency: string;
  shipping: string;
  freeover: string;
  contact: string;
  blurb: string;
}

interface AdminState extends ShopBaseState {
  tab: AdminTab;
  editingId: string | null;
  productForm: ProductForm;
  settingsForm: SettingsForm | null;
  settingsDirty: boolean;
  orders: Order[];
  ordersStatus: 'idle' | 'loading' | 'ready' | 'error';
  confirmDeleteId: string | null;
  message: string | null;
}

export const EMPTY_PRODUCT_FORM: ProductForm = {
  name: '', price: '', stock: '', category: '', badge: '', blurb: '', description: '', art: 'box', tone: 'teal',
};

export const ADMIN_ART_KINDS = ART_KINDS;
export const ADMIN_TONES = TONES;

const toSettingsForm = (s: ShopSettings): SettingsForm => ({
  name: s.name,
  kicker: s.kicker,
  topline: s.topline,
  eyebrow: s.eyebrow,
  headline: s.headline,
  lede: s.lede,
  currency: s.currency,
  shipping: toDecimalString(s.shippingMinor),
  freeover: toDecimalString(s.freeOverMinor),
  contact: s.contact,
  blurb: s.blurb,
});

export interface AdminOptions {
  readonly now?: () => Date;
  readonly random?: () => number;
}

export class AdminViewModel extends ShopViewModel<AdminState> {
  private readonly now: () => Date;
  private readonly random: () => number;

  constructor(
    deps: ShopDeps,
    private readonly orders: OrderRepository,
    options: AdminOptions = {},
  ) {
    super(deps, {
      tab: 'products',
      editingId: null,
      productForm: { ...EMPTY_PRODUCT_FORM },
      settingsForm: null,
      settingsDirty: false,
      orders: [],
      ordersStatus: 'idle',
      confirmDeleteId: null,
      message: null,
    });
    this.now = options.now ?? (() => new Date());
    this.random = options.random ?? Math.random;
  }

  protected onShopData() {
    if (!this.state.settingsDirty) this.setState({ settingsForm: toSettingsForm(this.state.settings) });
  }

  // ----- computed -----

  get isEditing(): boolean {
    return this.state.editingId !== null;
  }

  get productFormTitle(): string {
    return this.isEditing ? `Edit ${this.state.productForm.name}` : 'Add a product';
  }

  stockLabel = (p: Product): string => (p.stock === null ? '—' : String(p.stock));

  orderMoney = (o: Order): string => formatMoney(o.totalMinor, o.currency || this.state.settings.currency);

  // ----- navigation -----

  setTab = (tab: AdminTab) => {
    this.setState({ tab, message: null, confirmDeleteId: null });
    if (tab === 'orders') void this.loadOrders();
  };

  // ----- products -----

  editProduct = (id: string) => {
    const p = this.productById(id);
    if (!p) return;
    this.setState({
      editingId: id,
      message: null,
      productForm: {
        name: p.name,
        price: p.priceMinor ? toDecimalString(p.priceMinor) : '',
        stock: p.stock === null ? '' : String(p.stock),
        category: p.category,
        badge: p.badge,
        blurb: p.blurb,
        description: p.description,
        art: p.art,
        tone: p.tone,
      },
    });
  };

  cancelEdit = () => this.setState({ editingId: null, productForm: { ...EMPTY_PRODUCT_FORM } });

  updateProductField = <K extends keyof ProductForm>(field: K, value: ProductForm[K]) =>
    this.setState((s) => ({ productForm: { ...s.productForm, [field]: value } }));

  saveProduct = async (): Promise<void> => {
    const f = this.state.productForm;
    const name = f.name.trim();
    if (!name) {
      this.setState({ message: 'A product needs a name.' });
      return;
    }
    const editing = this.state.editingId ? this.productById(this.state.editingId) : undefined;
    const stockRaw = f.stock.trim();
    const stock = stockRaw === '' ? null : Math.max(0, Math.round(Number(stockRaw) || 0));
    const id = this.state.editingId ?? productSlug(name, this.random().toString(36).slice(2, 6));
    try {
      await this.deps.catalog.save(id, {
        name,
        priceMinor: parseMoney(f.price),
        stock,
        category: f.category.trim(),
        badge: f.badge.trim(),
        blurb: f.blurb.trim(),
        description: f.description.trim(),
        art: f.art,
        tone: f.tone,
        active: true,
        rank: editing?.rank ?? this.state.products.length + 1,
      });
      this.setState({ editingId: null, productForm: { ...EMPTY_PRODUCT_FORM }, message: `Saved “${name}”.` });
    } catch (error) {
      this.setState({ message: `Could not save: ${errorMessage(error, 'unknown')}.` });
    }
  };

  /** Two-step delete: the first call asks for confirmation, the second deletes. */
  deleteProduct = async (id: string): Promise<void> => {
    if (this.state.confirmDeleteId !== id) {
      this.setState({ confirmDeleteId: id });
      return;
    }
    const p = this.productById(id);
    try {
      await this.deps.catalog.remove(id);
      this.setState({
        confirmDeleteId: null,
        message: `Deleted “${p?.name ?? ''}”.`,
        ...(this.state.editingId === id ? { editingId: null, productForm: { ...EMPTY_PRODUCT_FORM } } : {}),
      });
    } catch (error) {
      this.setState({ confirmDeleteId: null, message: `Could not delete: ${errorMessage(error, 'unknown')}.` });
    }
  };

  // ----- orders -----

  setOrderStatus = async (ref: string, status: OrderStatus): Promise<void> => {
    try {
      await this.orders.setStatus(ref, status, this.now().toISOString());
      this.setState((s) => ({
        orders: s.orders.map((o) => (o.ref === ref ? { ...o, status } : o)),
        message: `Order ${ref} marked ${status}.`,
      }));
    } catch (error) {
      this.setState({ message: `Could not update that order: ${errorMessage(error, 'unknown')}.` });
    }
  };

  private async loadOrders(): Promise<void> {
    this.setState({ ordersStatus: 'loading' });
    try {
      const orders = await this.orders.listAll();
      if (this.isActive) this.setState({ orders, ordersStatus: 'ready' });
    } catch {
      if (this.isActive) this.setState({ ordersStatus: 'error' });
    }
  }

  // ----- settings -----

  updateSettingsField = (field: keyof SettingsForm, value: string) =>
    this.setState((s) => ({
      settingsForm: { ...(s.settingsForm ?? toSettingsForm(s.settings)), [field]: value },
      settingsDirty: true,
    }));

  saveSettings = async (): Promise<void> => {
    const f = this.state.settingsForm ?? toSettingsForm(this.state.settings);
    const next: ShopSettings = {
      name: f.name.trim(),
      kicker: f.kicker.trim(),
      topline: f.topline.trim(),
      eyebrow: f.eyebrow.trim(),
      headline: f.headline.trim(),
      lede: f.lede.trim(),
      currency: f.currency.trim().slice(0, 4) || '$',
      shippingMinor: parseMoney(f.shipping),
      freeOverMinor: parseMoney(f.freeover),
      contact: f.contact.trim(),
      blurb: f.blurb.trim(),
    };
    try {
      await this.deps.settings.save(next);
      this.setState({ settingsDirty: false, message: 'Shop settings saved.' });
    } catch (error) {
      this.setState({ message: `Could not save settings: ${errorMessage(error, 'unknown')}.` });
    }
  };
}
