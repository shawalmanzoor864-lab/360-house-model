import React from 'react';
import { X } from 'lucide-react';
import { ROOMS, RoomSpec, ViewMode } from '../data/houseSpec';

interface NavigationDrawerProps {
  open: boolean;
  viewMode: ViewMode;
  selectedRoomId: string | null;
  onClose: () => void;
  onSelectViewMode: (mode: ViewMode) => void;
  onSelectRoom: (room: RoomSpec) => void;
}

const VIEW_MODES: { id: ViewMode; label: string; hint: string }[] = [
  { id: 'exterior', label: 'Exterior', hint: 'Full double storey' },
  { id: 'ground-3d', label: 'Ground floor 3D', hint: 'Furnished, cut open' },
  { id: 'first-3d', label: 'First floor 3D', hint: 'Furnished, cut open' },
  { id: 'both-floors', label: 'Both floors 3D', hint: 'Floors separated' },
  { id: 'section', label: 'Section view', hint: 'Cut through house' },
  { id: 'walk-ground', label: 'Walk ground floor', hint: 'From main entrance' },
  { id: 'walk-first', label: 'Walk first floor', hint: 'Starts in lounge' },
  { id: 'walk-whole', label: 'Walk whole house', hint: 'Street to upstairs' },
  { id: 'guided-tour', label: 'Guided tour', hint: 'Automatic walk' },
];

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  open,
  viewMode,
  selectedRoomId,
  onClose,
  onSelectViewMode,
  onSelectRoom,
}) => {
  if (!open) return null;

  const groundRooms = ROOMS.filter((r) => r.floor === 'ground');
  const firstRooms = ROOMS.filter((r) => r.floor === 'first');

  return (
    <aside
      aria-label="House views and rooms"
      className="fixed left-4 top-[78px] bottom-24 z-30 flex w-[290px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white/98 text-slate-900 shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <span className="font-display text-sm font-semibold text-slate-900">
          Views &amp; Rooms
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="arch-scroll flex-1 overflow-y-auto px-2.5 py-2.5">
        {/* View Modes */}
        <div className="space-y-0.5">
          {VIEW_MODES.map((m) => {
            const active = viewMode === m.id && !selectedRoomId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onSelectViewMode(m.id);
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors ${
                  active
                    ? 'bg-amber-600/12 text-amber-800 font-semibold'
                    : 'text-slate-800 hover:bg-slate-100'
                }`}
              >
                <span className="text-[13px] font-medium whitespace-nowrap">{m.label}</span>
                <span className="ml-2 text-[11px] text-slate-500 whitespace-nowrap">
                  {m.hint}
                </span>
              </button>
            );
          })}
        </div>

        {/* Ground Floor Rooms */}
        <div className="mt-4 border-t border-slate-200 pt-3">
          <div className="px-3 pb-1.5 text-xs font-semibold text-slate-500">
            Ground floor
          </div>
          <div className="space-y-0.5">
            {groundRooms.map((room) => {
              const active = selectedRoomId === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    onSelectRoom(room);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left transition-colors ${
                    active
                      ? 'bg-amber-600/12 text-amber-800 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate text-[13px]">{room.name}</span>
                  <span className="ml-2 shrink-0 font-mono-tabular text-[11px] text-slate-500">
                    {room.areaSqFt} sq ft
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* First Floor Rooms */}
        <div className="mt-4 border-t border-slate-200 pt-3">
          <div className="px-3 pb-1.5 text-xs font-semibold text-slate-500">
            First floor
          </div>
          <div className="space-y-0.5">
            {firstRooms.map((room) => {
              const active = selectedRoomId === room.id;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => {
                    onSelectRoom(room);
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left transition-colors ${
                    active
                      ? 'bg-amber-600/12 text-amber-800 font-semibold'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <span className="truncate text-[13px]">{room.name}</span>
                  <span className="ml-2 shrink-0 font-mono-tabular text-[11px] text-slate-500">
                    {room.areaSqFt} sq ft
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </aside>
  );
};
