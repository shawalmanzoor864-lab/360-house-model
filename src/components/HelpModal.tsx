import React from 'react';
import { X } from 'lucide-react';

interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="font-display text-base font-bold text-slate-900">
            Navigation &amp; Controls
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6 text-xs text-slate-700">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Exterior &amp; Cutaway Orbit Modes
            </h3>
            <ul className="mt-1.5 space-y-1 text-slate-600">
              <li>Left-drag to orbit 360° around the 30 × 34 ft house.</li>
              <li>Scroll wheel or pinch to zoom into porches, balconies, and interiors.</li>
              <li>Right-drag to pan across the floorplan.</li>
              <li>Enable Room names to click any room label and walk directly inside.</li>
            </ul>
          </div>

          <div className="border-t border-slate-200 pt-3">
            <h3 className="font-display text-sm font-semibold text-slate-900">
              First-Person Walk &amp; Guided Tour
            </h3>
            <ul className="mt-1.5 space-y-1 text-slate-600">
              <li>Press W / A / S / D or Arrow keys to walk smoothly at eye level.</li>
              <li>Click and drag anywhere in the viewport to look around rooms.</li>
              <li>In Walk whole house mode, climb the marble staircase to reach the first floor.</li>
              <li>Use Guided tour for an automated 13-stop architectural walkthrough.</li>
            </ul>
          </div>

          <div className="border-t border-slate-200 pt-3 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              Got it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
