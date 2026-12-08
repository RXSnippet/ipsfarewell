import React, {useMemo, useState} from 'react';
import type {FarewellNote, WallFilter, WaxColor} from '../types';

interface NotesWallViewProps {
  notes: FarewellNote[];
  loading: boolean;
  currentUid: string;
  myStampedNoteIds: Set<string>;
  onSelectNote: (note: FarewellNote) => void;
  onOpenWrite: () => void;
}

const FILTER_TABS: {id: WallFilter; label: string}[] = [
  {id: 'all', label: 'All'},
  {id: 'thankyou', label: 'Thank You'},
  {id: 'farewell', label: 'Farewell'},
  {id: 'mine', label: 'Mine'},
];

const WAX_CLASS: Record<WaxColor, string> = {
  gold: 'wax-gold',
  bronze: 'wax-bronze',
  rose: 'wax-rose',
};

export const NotesWallView: React.FC<NotesWallViewProps> = ({
  notes,
  loading,
  currentUid,
  myStampedNoteIds,
  onSelectNote,
  onOpenWrite,
}) => {
  const [filter, setFilter] = useState<WallFilter>('all');
  const [visibleCount, setVisibleCount] = useState(10);

  const filteredNotes = useMemo(() => {
    return notes.filter((n) => {
      if (filter === 'thankyou') return n.type === 'thankyou';
      if (filter === 'farewell') return n.type === 'farewell';
      if (filter === 'mine') return n.authorId === currentUid;
      return true;
    });
  }, [notes, filter, currentUid]);

  const visibleNotes = filteredNotes.slice(0, visibleCount);
  const hasMore = filteredNotes.length > visibleCount;

  const handleFilterChange = (next: WallFilter) => {
    setFilter(next);
    setVisibleCount(10);
  };

  return (
    <section
      aria-label="Notes Wall"
      className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden px-3.5 pt-3 pb-24"
    >
      {/* Interactive Filter Segmented Controls */}
      <div
        role="tablist"
        aria-label="Filter letters"
        className="no-scrollbar mb-3.5 flex items-center gap-1.5 overflow-x-auto pb-0.5"
      >
        {FILTER_TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => handleFilterChange(tab.id)}
              className={`min-h-[42px] shrink-0 whitespace-nowrap rounded-xl px-3.5 text-[13px] transition-all duration-200 active:scale-[0.96] ${
                active
                  ? 'bg-[#8B5E34] font-medium text-white shadow-sm'
                  : 'bg-[#F9EFE8]/85 font-normal text-[#695C52]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Loading Skeletons */}
      {loading && (
        <div className="grid grid-cols-2 gap-3.5" aria-busy="true">
          {Array.from({length: 6}).map((_, i) => (
            <div
              key={i}
              className="h-[132px] animate-pulse rounded-[10px] border border-[#DFC1A9]/50 bg-[#FFFFFF]/70"
            />
          ))}
        </div>
      )}

      {/* 2-Column Realistic Folded Paper Envelopes Grid */}
      {!loading && visibleNotes.length > 0 && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-4" aria-live="polite">
          {visibleNotes.map((note, index) => {
            const isMine = note.authorId === currentUid;
            const stamped = myStampedNoteIds.has(note.id);
            const typeLabel =
              note.type === 'farewell' ? 'Farewell' : 'Thank You';
            const tiltA = index % 2 === 0 ? '-1.2deg' : '1.05deg';
            const tiltB = index % 2 === 0 ? '0.95deg' : '-1.15deg';

            return (
              <button
                key={note.id}
                type="button"
                onClick={() => onSelectNote(note)}
                aria-label={`Open ${typeLabel} letter from ${note.authorName}, ${note.stampCount} stamps`}
                style={
                  {
                    '--tilt-a': tiltA,
                    '--tilt-b': tiltB,
                    '--sway-dur': `${4.8 + (index % 4) * 0.7}s`,
                    '--sway-delay': `${-(index * 0.65)}s`,
                  } as React.CSSProperties
                }
                className="env-card-surface relative flex min-h-[134px] flex-col justify-between overflow-hidden rounded-[9px] px-2.5 pt-2 pb-2.5 text-left transition-transform duration-200 active:scale-[0.96]"
              >
                {/* Authentic Folded Paper Envelope Geometry (Side Gussets + Bottom Fold + Shaded V-Flap) */}
                <svg
                  viewBox="0 0 180 134"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 h-full w-full"
                >
                  {/* Side gusset subtle tints */}
                  <polygon points="0,0 90,64 0,134" fill="#FAF1E4" />
                  <polygon points="180,0 90,64 180,134" fill="#F5E8D7" />
                  {/* Bottom overlapping trapezoid fold */}
                  <polygon
                    points="0,134 68,66 112,66 180,134"
                    fill="#FFFDF9"
                  />
                  {/* Bottom diagonal fold creases */}
                  <path
                    d="M0,134 L68,66 L112,66 L180,134"
                    fill="none"
                    stroke="#E1C6AD"
                    strokeWidth="1"
                  />
                  {/* Subtle shadow cast beneath top V-flap */}
                  <path
                    d="M0,3 L90,62 L180,3"
                    fill="none"
                    stroke="rgba(90, 58, 30, 0.11)"
                    strokeWidth="4"
                  />
                  {/* Shaded Top Triangular V-Flap */}
                  <path
                    d="M0,0 L180,0 L95,56 Q90,60 85,56 Z"
                    fill="#FCF5EA"
                    stroke="#D8B89C"
                    strokeWidth="1.1"
                    strokeLinejoin="round"
                  />
                </svg>

                {/* Top row: centered Thank You / Farewell in top middle + perforated postage stamp in corner */}
                <div className="relative z-10 flex w-full items-center justify-center pt-0.5">
                  <span className="px-7 text-center text-[10px] font-medium tracking-[0.03em] text-[#8B5E34]">
                    {typeLabel}
                  </span>

                  <span
                    aria-hidden="true"
                    className={`absolute top-0 right-0 inline-flex shrink-0 items-center gap-0.5 rounded-[3px] border px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                      stamped
                        ? 'border-[#8B5E34] bg-[#FFEEE2] text-[#8B5E34]'
                        : 'border-dashed border-[#B8864B]/85 bg-[#FFFDF9]/95 text-[#8B5E34]'
                    }`}
                  >
                    <span>✦</span>
                    <span>{note.stampCount}</span>
                  </span>
                </div>

                {/* Heirloom Wax Seal seated directly on the V-flap tip */}
                <div
                  aria-hidden="true"
                  className={`relative z-10 mx-auto mt-[15px] flex h-[22px] w-[22px] items-center justify-center rounded-full text-[9px] text-[#FFFBF2] ${WAX_CLASS[note.waxColor]}`}
                >
                  ✦
                </div>

                {/* Writer's Handwritten Name & Optional Section/House Tag on the lower envelope face */}
                <div className="relative z-10 mt-1.5 text-center">
                  <p className="font-hand line-clamp-1 text-[23px] leading-[1.08] font-semibold text-[#5A3A1E]">
                    {note.authorName}
                  </p>
                  {note.authorTag ? (
                    <p className="mt-0.5 truncate text-[10px] font-normal tracking-[0.02em] text-[#695C52]">
                      {note.authorTag}
                    </p>
                  ) : isMine ? (
                    <p className="mt-0.5 text-[10px] font-medium tracking-[0.03em] text-[#B8864B]">
                      Your letter
                    </p>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Lazy-load pagination */}
      {!loading && hasMore && (
        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={() => setVisibleCount((c) => c + 10)}
            className="inline-flex min-h-[48px] items-center justify-center rounded-full border border-[#DFC1A9] bg-[#F9EFE8] px-6 text-[14px] font-medium text-[#5A3A1E] transition-transform duration-200 active:scale-[0.97]"
          >
            Load more letters
          </button>
        </div>
      )}

      {/* Calm Empty State */}
      {!loading && visibleNotes.length === 0 && (
        <div className="px-5 py-14 text-center">
          <p className="font-display text-[24px] font-semibold text-[#5A3A1E]">
            {filter === 'mine'
              ? 'You haven’t sealed a letter yet'
              : 'The letterbox is waiting'}
          </p>
          <p className="mt-1.5 text-[13px] font-light text-[#695C52]">
            {filter === 'mine'
              ? 'Write a thank-you or farewell note to keep your memory on the wall.'
              : 'Be the first to seal a handwritten note for your classmates and teachers.'}
          </p>
          <button
            type="button"
            onClick={onOpenWrite}
            className="btn-gold-grad mt-5 inline-flex min-h-[48px] items-center justify-center rounded-full px-6 text-[14px] font-medium text-white transition-transform duration-200 active:scale-[0.97]"
          >
            Write the first letter
          </button>
        </div>
      )}
    </section>
  );
};
