import { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  MapPin,
  Minus,
  Pickaxe,
  Plus,
  ShoppingBag,
  Skull,
  Sprout,
  ScrollText,
} from 'lucide-react';
import type { GamePack, MapMarkerType } from '../types/game';
import { GameArtwork } from './GameArtwork';

interface InteractiveMapPanelProps {
  game: GamePack;
  initialMarkerId?: string;
}

const MARKER_META: Record<
  MapMarkerType,
  { label: string; colorClass: string; Icon: typeof MapPin }
> = {
  boss: { label: 'Boss', colorClass: 'bg-red-600 text-white border-white', Icon: Skull },
  resource: { label: 'Sumber Daya', colorClass: 'bg-amber-600 text-white border-white', Icon: Pickaxe },
  shrine: { label: 'Fast Travel', colorClass: 'bg-teal-700 text-white border-white', Icon: Compass },
  merchant: { label: 'Pedagang', colorClass: 'bg-sky-700 text-white border-white', Icon: ShoppingBag },
  quest: { label: 'Misi', colorClass: 'bg-slate-800 text-white border-white', Icon: ScrollText },
  farm: { label: 'Kebun / Markas', colorClass: 'bg-emerald-700 text-white border-white', Icon: Sprout },
};

export function InteractiveMapPanel({ game, initialMarkerId }: InteractiveMapPanelProps) {
  const [activeType, setActiveType] = useState<'all' | MapMarkerType>('all');
  const [selectedId, setSelectedId] = useState<string>(
    initialMarkerId || game.mapMarkers[0]?.id || '',
  );
  const [zoom, setZoom] = useState<number>(1);

  useEffect(() => {
    if (initialMarkerId && game.mapMarkers.some((m) => m.id === initialMarkerId)) {
      setSelectedId(initialMarkerId);
    } else if (!game.mapMarkers.some((m) => m.id === selectedId)) {
      setSelectedId(game.mapMarkers[0]?.id || '');
    }
  }, [initialMarkerId, game.mapMarkers, selectedId]);

  const availableTypes = useMemo(() => {
    const types = new Set<MapMarkerType>();
    game.mapMarkers.forEach((m) => types.add(m.type));
    return Array.from(types);
  }, [game.mapMarkers]);

  const visibleMarkers = useMemo(
    () =>
      activeType === 'all'
        ? game.mapMarkers
        : game.mapMarkers.filter((m) => m.type === activeType),
    [game.mapMarkers, activeType],
  );

  const selectedMarker = useMemo(
    () => visibleMarkers.find((m) => m.id === selectedId) || visibleMarkers[0] || null,
    [visibleMarkers, selectedId],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">
            Peta Interaktif Open World
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Klik penanda lokasi di peta untuk melihat koordinat, loot penting, jadwal respawn, dan tips jalur.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
            aria-label="Perkecil peta"
            disabled={zoom <= 1}
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="font-mono text-xs w-12 text-center text-slate-700 dark:text-slate-300 tabular-nums">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2, Number((z + 0.25).toFixed(2))))}
            aria-label="Perbesar peta"
            disabled={zoom >= 2}
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Type filter bar */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full w-fit">
        <button
          type="button"
          onClick={() => setActiveType('all')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
            activeType === 'all'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          Semua ({game.mapMarkers.length})
        </button>
        {availableTypes.map((type) => {
          const count = game.mapMarkers.filter((m) => m.type === type).length;
          return (
            <button
              key={type}
              type="button"
              onClick={() => setActiveType(type)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeType === type
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {MARKER_META[type].label} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Map Viewport */}
        <div className="lg:col-span-8 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-200 dark:bg-slate-900 overflow-auto max-h-[540px]">
          <div
            className="relative aspect-[16/9] transition-transform duration-200 origin-top-left"
            style={{ width: `${zoom * 100}%`, minWidth: '100%' }}
          >
            <GameArtwork
              src={game.mapImage}
              alt={`Peta dunia ${game.title}`}
              className="w-full h-full object-cover select-none"
            />
            {visibleMarkers.map((marker) => {
              const meta = MARKER_META[marker.type];
              const Icon = meta.Icon;
              const isSelected = selectedMarker?.id === marker.id;
              return (
                <button
                  key={marker.id}
                  type="button"
                  onClick={() => setSelectedId(marker.id)}
                  aria-label={`Lokasi ${marker.name} (${meta.label})`}
                  style={{ left: `${marker.x}%`, top: `${marker.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center rounded-full border-2 shadow-lg transition-transform duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-500 ${
                    meta.colorClass
                  } ${isSelected ? 'w-10 h-10 scale-110 z-20 ring-4 ring-white/80 dark:ring-slate-950/80' : 'w-8 h-8 hover:scale-110 z-10'}`}
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Location Detail Drawer */}
        <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          {selectedMarker ? (
            <>
              <div className="space-y-1 border-b border-slate-100 dark:border-slate-800 pb-3">
                <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
                  {MARKER_META[selectedMarker.type].label} · {selectedMarker.region}
                </p>
                <h3
                  data-testid="map-selected-title"
                  className="font-display text-lg font-bold text-slate-900 dark:text-slate-100"
                >
                  {selectedMarker.name}
                </h3>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  Koordinat X: {selectedMarker.x} · Y: {selectedMarker.y}
                  {selectedMarker.recommendedLevel ? ` · Disarankan Lv.${selectedMarker.recommendedLevel}` : ''}
                </p>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {selectedMarker.description}
              </p>

              {selectedMarker.respawn && (
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">Respawn:</span>{' '}
                  {selectedMarker.respawn}
                </div>
              )}

              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Loot &amp; hasil utama
                </p>
                <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                  {selectedMarker.loot.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-teal-600 dark:text-teal-400 mt-1 text-[10px]" aria-hidden="true">
                        ●
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  Tips pemain
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedMarker.tip}
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Pilih lokasi pada peta untuk melihat detail lengkap.
            </p>
          )}

          {/* Quick list of visible markers */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              Daftar titik ({visibleMarkers.length})
            </p>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {visibleMarkers.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                    selectedMarker?.id === m.id
                      ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 font-semibold'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="truncate">{m.name}</span>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {MARKER_META[m.type].label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
