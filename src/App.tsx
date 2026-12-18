import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Menu } from 'lucide-react';
import { HelpModal } from './components/HelpModal';
import { HouseDataModal } from './components/HouseDataModal';
import { HouseViewport, TourStatus } from './components/HouseViewport';
import { NavigationDrawer } from './components/NavigationDrawer';
import { RoomSpec, ViewMode } from './data/houseSpec';

const VIEW_LABELS: Record<ViewMode, string> = {
  exterior: 'Exterior',
  'ground-3d': 'Ground floor 3D',
  'first-3d': 'First floor 3D',
  'both-floors': 'Both floors 3D',
  section: 'Section view',
  'walk-ground': 'Walk ground floor',
  'walk-first': 'Walk first floor',
  'walk-whole': 'Walk whole house',
  'guided-tour': 'Guided tour',
};

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [isNight, setIsNight] = useState(true);
  const [roofShown, setRoofShown] = useState(true);
  const [upperFloorShown, setUpperFloorShown] = useState(true);
  const [gateOpen, setGateOpen] = useState(false);
  const [showRoomNames, setShowRoomNames] = useState(true);
  const [qualityHigh, setQualityHigh] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [resetNonce, setResetNonce] = useState(0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [dataModalOpen, setDataModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [locationLabel, setLocationLabel] = useState('Exterior');
  const [tourStatus, setTourStatus] = useState<TourStatus>({
    step: 0,
    totalSteps: 13,
    title: 'Starting at the street',
    locationLabel: 'Street front',
    finished: false,
  });

  const isWalking =
    viewMode === 'walk-ground' ||
    viewMode === 'walk-first' ||
    viewMode === 'walk-whole' ||
    viewMode === 'guided-tour';

  const handleSelectViewMode = useCallback((mode: ViewMode) => {
    setSelectedRoomId(null);
    setViewMode(mode);
    if (mode === 'first-3d' || mode === 'both-floors') {
      setUpperFloorShown(true);
    }
  }, []);

  const handleSelectRoom = useCallback((room: RoomSpec) => {
    setSelectedRoomId(room.id);
    setViewMode(room.floor === 'first' ? 'walk-first' : 'walk-ground');
    if (room.id === 'car-porch') {
      setGateOpen(true);
    }
  }, []);

  const handleEnterRoomWalk = useCallback((room: RoomSpec) => {
    setSelectedRoomId(room.id);
    setViewMode(room.floor === 'first' ? 'walk-first' : 'walk-ground');
    if (room.id === 'car-porch') {
      setGateOpen(true);
    }
  }, []);

  const handleStopTour = useCallback(() => {
    setViewMode('walk-whole');
  }, []);

  const handleExitWalk = useCallback(() => {
    setSelectedRoomId(null);
    setViewMode('exterior');
  }, []);

  const handleResetView = useCallback(() => {
    setSelectedRoomId(null);
    setResetNonce((n) => n + 1);
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // Keyboard shortcut 'H' to collapse/expand bottom control dock
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'h' && !dataModalOpen && !helpModalOpen) {
        setDockCollapsed((c) => !c);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dataModalOpen, helpModalOpen]);

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950">
      {/* Full-Viewport 3D Architectural Canvas */}
      <HouseViewport
        viewMode={viewMode}
        isNight={isNight}
        roofShown={roofShown}
        upperFloorShown={upperFloorShown}
        gateOpen={gateOpen}
        showRoomNames={showRoomNames}
        qualityHigh={qualityHigh}
        selectedRoomId={selectedRoomId}
        resetNonce={resetNonce}
        onLocationChange={setLocationLabel}
        onTourStatusChange={setTourStatus}
        onEnterRoomWalk={handleEnterRoomWalk}
        onGateAutoOpen={() => setGateOpen(true)}
      />

      {/* Top-Left Brand & Active Mode Card */}
      <header className="pointer-events-auto fixed left-4 top-4 z-20 flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-white/95 px-3.5 py-2.5 text-slate-900 shadow-lg">
        <button
          type="button"
          onClick={() => setDrawerOpen((o) => !o)}
          aria-label="Open views and rooms menu"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800 transition-colors hover:bg-slate-100"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="border-r border-slate-200 pr-3.5">
          <h1 className="font-display text-sm font-bold leading-tight text-slate-900 whitespace-nowrap">
            MT Architecture 360
          </h1>
          <p className="text-[11px] leading-tight text-slate-500 whitespace-nowrap">
            Visualize Your Home Before You Build
          </p>
        </div>

        <div className="hidden sm:block">
          <div className="text-xs font-semibold leading-tight text-slate-900 whitespace-nowrap">
            {VIEW_LABELS[viewMode]}
          </div>
          <div className="font-mono-tabular text-[11px] leading-tight text-slate-500 whitespace-nowrap">
            Two floors · 30 × 34 ft
          </div>
        </div>
      </header>

      {/* Top-Right Location & Guided Tour Controls */}
      <div className="pointer-events-auto fixed right-4 top-4 z-20 flex flex-col items-end gap-2">
        <div className="rounded-lg border border-slate-200/80 bg-white/95 px-3.5 py-2 text-xs font-medium text-slate-800 shadow-lg whitespace-nowrap">
          {viewMode === 'guided-tour' ? tourStatus.locationLabel : locationLabel}
        </div>

        {viewMode === 'guided-tour' && (
          <div className="flex items-center gap-3 rounded-lg border border-slate-200/80 bg-white/95 px-3.5 py-2 text-xs text-slate-900 shadow-lg">
            <span className="font-mono-tabular font-medium whitespace-nowrap">
              {tourStatus.finished
                ? tourStatus.title
                : tourStatus.step === 0
                  ? tourStatus.title
                  : `${tourStatus.step} / ${tourStatus.totalSteps} ${tourStatus.title}`}
            </span>
            {!tourStatus.finished && (
              <button
                type="button"
                onClick={handleStopTour}
                className="rounded-md bg-slate-900 px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap"
              >
                Stop tour
              </button>
            )}
          </div>
        )}
      </div>

      {/* Exit Walk / Tour Finished Helper */}
      {isWalking && (
        <div className="pointer-events-auto fixed bottom-24 right-4 z-20 flex flex-col items-end gap-2">
          <div className="hidden md:block rounded-md border border-slate-200/70 bg-white/92 px-3 py-1.5 text-[11px] font-medium text-slate-700 shadow">
            Drag to look · WASD / Arrows to walk
          </div>
          <button
            type="button"
            onClick={handleExitWalk}
            className="rounded-lg border border-slate-200 bg-white/95 px-3.5 py-2 text-xs font-semibold text-slate-900 shadow-lg transition-colors hover:bg-slate-100 whitespace-nowrap"
          >
            Exit walk
          </button>
        </div>
      )}

      {/* Slide-out Views & Rooms Drawer */}
      <NavigationDrawer
        open={drawerOpen}
        viewMode={viewMode}
        selectedRoomId={selectedRoomId}
        onClose={() => setDrawerOpen(false)}
        onSelectViewMode={handleSelectViewMode}
        onSelectRoom={handleSelectRoom}
      />

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div
        className={`pointer-events-auto fixed bottom-3 left-1/2 z-20 flex w-max max-w-[95vw] -translate-x-1/2 flex-col items-center transition-transform duration-200 ${
          dockCollapsed ? 'translate-y-[calc(100%-26px)]' : 'translate-y-0'
        }`}
      >
        <button
          type="button"
          onClick={() => setDockCollapsed((c) => !c)}
          className="mb-1 flex items-center gap-1 rounded-t-md border border-b-0 border-slate-200/80 bg-white/92 px-3 py-0.5 text-[11px] font-medium text-slate-700 shadow-sm hover:bg-white"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3 w-3" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3 w-3" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1 rounded-xl border border-slate-200/90 bg-white/96 p-1.5 shadow-xl">
          <button
            type="button"
            onClick={() => setIsNight((n) => !n)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              isNight
                ? 'bg-amber-100 text-amber-900'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {isNight ? 'Night' : 'Day'}
          </button>

          {!isWalking && (
            <>
              <button
                type="button"
                onClick={() => setRoofShown((r) => !r)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  roofShown
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {roofShown ? 'Roof Shown' : 'Roof Hidden'}
              </button>

              <button
                type="button"
                onClick={() => setUpperFloorShown((u) => !u)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                  upperFloorShown
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {upperFloorShown ? 'Upper floor Shown' : 'Upper floor Hidden'}
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setGateOpen((g) => !g)}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
              gateOpen
                ? 'bg-amber-100 text-amber-900'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
          >
            {gateOpen ? 'Gate Open' : 'Gate'}
          </button>

          {!isWalking && (
            <button
              type="button"
              onClick={() => setShowRoomNames((s) => !s)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors ${
                showRoomNames
                  ? 'bg-amber-100 text-amber-900'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Room names
            </button>
          )}

          <button
            type="button"
            onClick={() => setQualityHigh((q) => !q)}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100"
          >
            {qualityHigh ? 'Quality High' : 'Quality Standard'}
          </button>

          <button
            type="button"
            onClick={handleResetView}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100"
          >
            Reset view
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="hidden sm:inline-flex rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100"
          >
            {isFullscreen ? 'Exit full' : 'Full screen'}
          </button>

          <button
            type="button"
            onClick={() => setDataModalOpen(true)}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100"
          >
            House data
          </button>

          <button
            type="button"
            onClick={() => setHelpModalOpen(true)}
            className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-700 whitespace-nowrap transition-colors hover:bg-slate-100"
          >
            Help
          </button>
        </div>

        <p className="mt-1 text-center text-[10px] font-medium text-slate-300/80 whitespace-nowrap">
          Concept Design — Not for Construction Without Professional Review and Required Approvals.
        </p>
      </div>

      {/* Architectural Data, 2D Floor Plans & Modeling Guide Modal */}
      <HouseDataModal
        open={dataModalOpen}
        onClose={() => setDataModalOpen(false)}
        onSelectRoom={handleSelectRoom}
      />

      {/* Help Modal */}
      <HelpModal open={helpModalOpen} onClose={() => setHelpModalOpen(false)} />
    </div>
  );
}

export default App;
