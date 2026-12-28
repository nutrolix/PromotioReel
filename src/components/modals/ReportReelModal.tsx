import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flag, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { ReelReport } from '../../types';

const REASONS: ReelReport['reason'][] = [
  'Copyright/Audio',
  'Misleading/Fake',
  'Missing #ad Disclosure',
  'Inappropriate Content',
  'Spam',
];

export const ReportReelModal: React.FC = () => {
  const { reportModalReel, closeReportModal, submitReelReport } = useApp();
  const [reason, setReason] = useState<ReelReport['reason']>('Missing #ad Disclosure');
  const [details, setDetails] = useState('');

  if (!reportModalReel) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReelReport(reportModalReel.id, reason, details || `Flagged for: ${reason}`);
    setDetails('');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeReportModal}
          className="absolute inset-0 bg-slate-950/65 backdrop-blur-xs"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="relative w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden"
        >
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flag className="w-4 h-4 text-rose-600" />
              <h3 className="text-base font-bold text-slate-900">Report Reel</h3>
            </div>
            <button
              onClick={closeReportModal}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <p className="text-xs text-slate-500">
              Reporting <span className="font-semibold text-slate-800">{reportModalReel.title}</span>. Sent directly to the Admin Moderation Queue.
            </p>
            <div className="space-y-2">
              {REASONS.map((r) => (
                <label
                  key={r}
                  className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm cursor-pointer transition-colors ${
                    reason === r
                      ? 'border-rose-400 bg-rose-50 text-rose-900 font-medium'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="reportReason"
                    checked={reason === r}
                    onChange={() => setReason(r)}
                    className="text-rose-600"
                  />
                  {r}
                </label>
              ))}
            </div>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={2}
              placeholder="Optional context or timestamp..."
              className="w-full p-3 text-sm rounded-xl border border-slate-200 outline-none focus:border-rose-500"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={closeReportModal}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg"
              >
                Submit Report
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
