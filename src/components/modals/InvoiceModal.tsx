import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Printer, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDateShort, formatINR, getDealTypeLabel } from '../../utils';
import { BrandLogo } from '../ui/Primitives';

export const InvoiceModal: React.FC = () => {
  const { invoiceOrder, closeInvoiceModal } = useApp();

  return (
    <AnimatePresence>
      {invoiceOrder && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeInvoiceModal}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative w-full max-w-xl bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between print:hidden">
              <h3 className="text-base font-bold text-slate-900">
                Tax Invoice & Escrow Statement
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-800"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print / Save PDF
                </button>
                <button
                  onClick={closeInvoiceModal}
                  className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 md:p-8 space-y-6 max-h-[75vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-5">
                <div>
                  <BrandLogo />
                  <p className="text-xs text-slate-500 mt-2">
                    PromotionReel Technologies Pvt. Ltd. (Placeholder)
                    <br />
                    Vashi, Navi Mumbai 400703 · GSTIN: 27AABCP0000A1Z5
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-slate-400">TAX INVOICE</p>
                  <p className="font-mono text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                    INV-{invoiceOrder.id}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    {formatDateShort(invoiceOrder.createdAt)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 text-xs">
                <div>
                  <p className="font-semibold text-slate-400 mb-1">BILLED TO (BRAND)</p>
                  <p className="font-bold text-slate-900 text-sm">{invoiceOrder.brandName}</p>
                  <p className="text-slate-500 mt-0.5">{invoiceOrder.city}, India</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-400 mb-1">CREATOR DELIVERABLE</p>
                  <p className="font-bold text-slate-900 text-sm">
                    {invoiceOrder.creatorDisplayName}
                  </p>
                  <p className="text-slate-500 mt-0.5">
                    {getDealTypeLabel(invoiceOrder.dealType)} · {invoiceOrder.niche}
                  </p>
                </div>
              </div>

              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-200">
                    <tr>
                      <th className="text-left px-4 py-2.5 font-semibold">Line Item</th>
                      <th className="text-right px-4 py-2.5 font-semibold">Amount (INR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr>
                      <td className="px-4 py-3 text-slate-800">
                        {invoiceOrder.campaignTitle} (Gross Campaign Fee)
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {formatINR(invoiceOrder.grossAmount)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-slate-600">
                        Platform Escrow & Service Fee ({invoiceOrder.commissionPct}%)
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {formatINR(invoiceOrder.commissionAmount)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-slate-600">
                        GST (18% est. on Platform Commission)
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {formatINR(invoiceOrder.gstOnCommission)}
                      </td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 text-slate-600">
                        TDS Withholding Estimate ({invoiceOrder.tdsRatePct}%, excl. GST)
                      </td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums text-amber-700">
                        -{formatINR(invoiceOrder.tdsAmount)}
                      </td>
                    </tr>
                    <tr className="bg-slate-50 font-bold text-slate-900">
                      <td className="px-4 py-3">Total Brand Funded</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {formatINR(invoiceOrder.brandTotalPayable)}
                      </td>
                    </tr>
                    <tr className="bg-emerald-50/70 font-bold text-emerald-900">
                      <td className="px-4 py-3">Net Creator Settlement</td>
                      <td className="px-4 py-3 text-right font-mono tabular-nums">
                        {formatINR(invoiceOrder.creatorNetPayout)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="text-[11px] text-slate-500 leading-relaxed flex flex-wrap justify-between gap-2">
                <span>PA Split Ref: {invoiceOrder.paSplitRef || 'Simulated'}</span>
                <span>Verify GST/TDS rates with a Chartered Accountant in production.</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
