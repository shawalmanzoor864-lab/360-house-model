import React, { useState } from 'react';
import { X } from 'lucide-react';
import { MODELING_GUIDE_STEPS, ROOMS, RoomSpec } from '../data/houseSpec';

interface HouseDataModalProps {
  open: boolean;
  onClose: () => void;
  onSelectRoom: (room: RoomSpec) => void;
}

export const HouseDataModal: React.FC<HouseDataModalProps> = ({
  open,
  onClose,
  onSelectRoom,
}) => {
  const [activeTab, setActiveTab] = useState<'specs' | 'guide'>('specs');
  const [planFloor, setPlanFloor] = useState<'ground' | 'first'>('ground');

  if (!open) return null;

  const floorRooms = ROOMS.filter((r) => r.floor === planFloor);
  const groundTotal = ROOMS.filter((r) => r.floor === 'ground').reduce((a, b) => a + b.areaSqFt, 0);
  const firstTotal = ROOMS.filter((r) => r.floor === 'first').reduce((a, b) => a + b.areaSqFt, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              001 Residence — Architectural Data
            </h2>
            <p className="text-xs text-slate-500">
              30 × 34 ft Plot · 1,020 sq ft Footprint · Double Storey ({groundTotal + firstTotal} sq ft Covered)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close house data"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Sub-navigation tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 bg-slate-50 px-6 py-2.5">
          <button
            type="button"
            onClick={() => setActiveTab('specs')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'specs'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
            }`}
          >
            2D Floor Plans &amp; Room Schedule
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('guide')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              activeTab === 'guide'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
            }`}
          >
            How to Build This 3D House Model
          </button>
        </div>

        {/* Body */}
        <div className="arch-scroll flex-1 overflow-y-auto p-6">
          {activeTab === 'specs' ? (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Interactive 2D Floor Plan Blueprint */}
              <div className="lg:col-span-5 flex flex-col">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Interactive 2D Blueprint (30 × 34 ft)
                  </span>
                  <div className="flex rounded-md bg-slate-100 p-0.5">
                    <button
                      type="button"
                      onClick={() => setPlanFloor('ground')}
                      className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        planFloor === 'ground'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      Ground
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlanFloor('first')}
                      className={`rounded px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                        planFloor === 'first'
                          ? 'bg-white text-slate-900 shadow-sm'
                          : 'text-slate-500 hover:text-slate-900'
                      }`}
                    >
                      First
                    </button>
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <svg viewBox="0 0 300 340" className="w-full h-auto">
                    <rect
                      x="0"
                      y="0"
                      width="300"
                      height="340"
                      fill="#f8fafc"
                      stroke="#1e293b"
                      strokeWidth="3"
                    />
                    {floorRooms.map((r) => {
                      const [rx, rz, rw, rd] = r.planRectFt;
                      return (
                        <g
                          key={r.id}
                          onClick={() => {
                            onSelectRoom(r);
                            onClose();
                          }}
                          className="cursor-pointer group"
                        >
                          <rect
                            x={rx * 10}
                            y={rz * 10}
                            width={rw * 10}
                            height={rd * 10}
                            fill="#ffffff"
                            stroke="#475569"
                            strokeWidth="1.5"
                            className="transition-colors group-hover:fill-amber-50"
                          />
                          <text
                            x={rx * 10 + (rw * 10) / 2}
                            y={rz * 10 + (rd * 10) / 2 - 4}
                            textAnchor="middle"
                            className="fill-slate-900 text-[9px] font-semibold"
                          >
                            {r.shortName}
                          </text>
                          <text
                            x={rx * 10 + (rw * 10) / 2}
                            y={rz * 10 + (rd * 10) / 2 + 8}
                            textAnchor="middle"
                            className="fill-slate-500 text-[8px]"
                          >
                            {r.areaSqFt} sq ft
                          </text>
                        </g>
                      );
                    })}
                    {/* Street label */}
                    <text
                      x="150"
                      y="334"
                      textAnchor="middle"
                      className="fill-slate-500 text-[8px] font-medium"
                    >
                      STREET FRONT (30 FT)
                    </text>
                  </svg>
                  <p className="mt-2 text-[11px] text-slate-500">
                    Click any room on the 2D plan to jump straight into its 3D interior walkthrough.
                  </p>
                </div>
              </div>

              {/* Tabular Room Schedule */}
              <div className="lg:col-span-7">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Complete Room Schedule
                  </span>
                  <span className="font-mono-tabular text-xs text-slate-500">
                    Ground: {groundTotal} sq ft · First: {firstTotal} sq ft
                  </span>
                </div>
                <div className="overflow-hidden rounded-lg border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <tr>
                        <th className="px-3 py-2 font-semibold">Room</th>
                        <th className="px-3 py-2 font-semibold">Floor</th>
                        <th className="px-3 py-2 font-semibold">Size</th>
                        <th className="px-3 py-2 font-semibold text-right">Area</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {ROOMS.map((room) => (
                        <tr
                          key={room.id}
                          onClick={() => {
                            onSelectRoom(room);
                            onClose();
                          }}
                          className="cursor-pointer transition-colors hover:bg-amber-50/70"
                        >
                          <td className="px-3 py-2 font-medium text-slate-900">
                            {room.name}
                          </td>
                          <td className="px-3 py-2 text-slate-500">{room.floorLabel}</td>
                          <td className="px-3 py-2 font-mono-tabular text-slate-600">
                            {room.dimensionsFt}
                          </td>
                          <td className="px-3 py-2 text-right font-mono-tabular font-semibold text-slate-900">
                            {room.areaSqFt} sq ft
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  Architectural 3D Modeling Workflow (From Floorplan to Interactive WebGL)
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  This 30 × 34 ft double-storey house viewer uses a modular procedural architecture
                  pipeline: a parametric structural grid, segmented walls with real doorway/window
                  openings, multi-part furniture prefabs, and layered floor groups for instant
                  cutaway, section-slice, and eye-level walkthrough navigation.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {MODELING_GUIDE_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-lg border border-slate-200 bg-white p-4"
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="font-mono-tabular text-xs font-semibold text-amber-700">
                        {item.step}.
                      </span>
                      <h4 className="font-display text-sm font-semibold text-slate-900">
                        {item.title}
                      </h4>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {item.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
