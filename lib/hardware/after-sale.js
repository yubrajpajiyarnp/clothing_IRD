/**
 * What the counter hardware does once a sale is SAVED: print the receipt
 * automatically and open the drawer for cash. Runs after checkout returned,
 * never throws, and cannot change or roll back the sale.
 */
import { apiJson } from '@/lib/authed-fetch';
import { printRetailReceipt } from '@/lib/pos-print.js';
import { isOn, saleOpensDrawer } from './config.js';
import { cacheSharedHardware } from './workstation.js';
import { hardwareRoute, sendDrawerPulse } from './print-router.js';

export async function afterSaleHardware(sale, settings = {}, { notify = () => {} } = {}) {
  if (!sale?.id) return;
  const shared = cacheSharedHardware(settings);
  // Automatic printing is silent only through QZ Tray; without it the cashier presses Print.
  if (isOn(shared.hardware_auto_print_receipt) && hardwareRoute('receipt')) {
    try { printRetailReceipt(sale, { size: settings.receipt_paper_size || '80', settings }); }
    catch { notify('The receipt did not print. Use Print to try again.', 'error'); }
  }
  if (isOn(shared.hardware_drawer_enabled) && isOn(shared.hardware_drawer_auto_open) && saleOpensDrawer(sale) && hardwareRoute('receipt')) {
    try {
      const { pulse } = await apiJson('/api/admin/hardware/drawer', { method: 'POST', body: JSON.stringify({ kind: 'sale', sale_id: sale.id }) });
      await sendDrawerPulse(pulse);
    } catch (error) {
      if (error?.code !== 'drawer_already_opened') notify(error?.error || error?.message || 'The cash drawer did not open.', 'error');
    }
  }
}

/** Open the drawer by hand: needs the drawer permission and a reason; audited on the server. */
export async function openDrawerManually(reason) {
  const { pulse } = await apiJson('/api/admin/hardware/drawer', { method: 'POST', body: JSON.stringify({ kind: 'manual', reason }) });
  await sendDrawerPulse(pulse);
}
