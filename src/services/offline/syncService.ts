import { offlineService } from "./offlineService";
import { networkService } from "./networkService";
import { saleService } from "../saleService";
import { productService } from "../productService";
import { supplierService } from "../supplierService";
import { queryClient } from "../../queries/queryClient";

type SyncListener = (syncing: boolean, pending: number) => void;

const MAX_RETRY_DELAY = 60_000;

class SyncService {
  private listeners: SyncListener[] = [];
  private _isSyncing = false;
  private _pendingCount = 0;
  private unsubscribeNetwork: (() => void) | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;

  get isSyncing() {
    return this._isSyncing;
  }
  get pendingCount() {
    return this._pendingCount;
  }

  start() {
    this.unsubscribeNetwork = networkService.onStatusChange((online) => {
      if (online) {
        this.syncAll();
      }
    });
    this.updatePendingCount();
    if (networkService.isOnline) {
      this.syncAll();
    }
  }

  stop() {
    this.unsubscribeNetwork?.();
    this.unsubscribeNetwork = null;
    if (this.retryTimer) {
      clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
  }

  onSyncChange(fn: SyncListener): () => void {
    this.listeners.push(fn);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== fn);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this._isSyncing, this._pendingCount));
  }

  private async updatePendingCount() {
    const pending = await offlineService.sync.getPending();
    this._pendingCount = pending.length;
    this.notify();
  }

  /**
   * Reintenta con backoff exponencial. Un error en una entrada ya no detiene
   * la cola: las demás se procesan y la fallida se reintenta más tarde.
   */
  private scheduleRetry(attempts: number) {
    if (!networkService.isOnline) return;
    if (this.retryTimer) clearTimeout(this.retryTimer);

    const delay = Math.min(
      MAX_RETRY_DELAY,
      2_000 * 2 ** Math.min(Math.max(attempts - 1, 0), 5)
    );

    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      this.syncAll();
    }, delay);
  }

  async syncAll() {
    if (this._isSyncing || !networkService.isOnline) return;

    this._isSyncing = true;
    this.notify();

    let failed = 0;
    let maxAttempts = 0;

    try {
      const pending = await offlineService.sync.getPending();

      for (const entry of pending) {
        try {
          await this.processEntry(entry);
          await offlineService.sync.markSynced(entry.id);
        } catch (err) {
          failed += 1;
          maxAttempts = Math.max(maxAttempts, (entry.attempts ?? 0) + 1);
          await offlineService.sync.markFailed(entry.id, err);
          console.error(`Sync failed for entry ${entry.id}:`, err);
          // No se hace `break`: una entrada inválida no debe bloquear el
          // resto de la cola para siempre.
        }
      }

      await offlineService.sync.clearSynced();

      // Solo se refresca la copia local si TODO se sincronizó. Si hubo
      // errores, refrescar borraría los cambios locales aún pendientes.
      if (failed === 0) {
        await this.refreshFromServer();
        await queryClient.invalidateQueries({ queryKey: ["products"] });
        await queryClient.invalidateQueries({ queryKey: ["sales"] });
        await queryClient.invalidateQueries({ queryKey: ["history"] });
        await queryClient.invalidateQueries({ queryKey: ["suppliers"] });
        await queryClient.invalidateQueries({ queryKey: ["supplierProducts"] });
        await queryClient.invalidateQueries({ queryKey: ["productSupplierPairs"] });
        await queryClient.invalidateQueries({ queryKey: ["investments"] });
      }
    } catch (err) {
      failed += 1;
      console.error("Sync error:", err);
    } finally {
      try {
        this._pendingCount = (await offlineService.sync.getPending()).length;
      } catch (err) {
        console.error("No se pudo leer la cola de sincronización:", err);
      }
      this._isSyncing = false;
      this.notify();

      if (failed > 0) {
        this.scheduleRetry(maxAttempts);
      }
    }
  }

  private async processEntry(entry: {
    table: string;
    operation: string;
    recordId: number | null;
    data: unknown;
  }) {
    const { table, operation, recordId, data } = entry;

    switch (table) {
      case "products":
        if (operation === "create") {
          await productService.createProduct(
            data as Parameters<typeof productService.createProduct>[0]
          );
        } else if (operation === "update" && recordId) {
          await productService.updateProduct(
            recordId,
            data as Parameters<typeof productService.updateProduct>[1]
          );
        } else if (operation === "delete" && recordId) {
          await productService.deleteProduct(recordId);
        }
        break;

      case "sales":
        if (operation === "create") {
          await saleService.createSale(
            data as Parameters<typeof saleService.createSale>[0]
          );
        }
        break;

      case "suppliers":
        if (operation === "create") {
          await supplierService.createSupplier(
            data as Parameters<typeof supplierService.createSupplier>[0]
          );
        } else if (operation === "update" && recordId) {
          await supplierService.updateSupplier(
            recordId,
            data as Parameters<typeof supplierService.updateSupplier>[1]
          );
        } else if (operation === "delete" && recordId) {
          await supplierService.deleteSupplier(recordId);
        }
        break;

      default:
        throw new Error(`Entrada de sincronización no soportada: ${table}`);
    }
  }

  private async refreshFromServer() {
    try {
      const [products, sales, suppliers] = await Promise.all([
        productService.getProducts(),
        saleService.getSales(),
        supplierService.getSuppliers(),
      ]);

      await Promise.all([
        offlineService.products.save(products),
        offlineService.sales.save(sales),
        offlineService.suppliers.save(suppliers),
      ]);
    } catch (err) {
      console.error("Failed to refresh from server:", err);
    }
  }
}

export const syncService = new SyncService();
