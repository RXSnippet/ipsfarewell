import React, {useMemo} from 'react';
import {Mail} from 'lucide-react';
import type {FarewellNote} from '../types';

interface LeaderboardViewProps {
  notes: FarewellNote[];
  loading: boolean;
  onSelectNote: (note: FarewellNote) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  notes,
  loading,
  onSelectNote,
}) => {
  const ranked = useMemo(() => {
    return [...notes]
      .sort((a, b) => b.stampCount - a.stampCount || b.createdAt - a.createdAt)
      .slice(0, 20);
  }, [notes]);

  return (
    <section
      aria-label="Most Stamped Notes"
      className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden px-3.5 pt-3 pb-24"
    >
      <div className="px-0.5 pb-3.5">
        <h2 className="font-display text-[26px] leading-tight font-bold text-[#5A3A1E]">
          Most Stamped Notes 🏆
        </h2>
        <p className="mt-0.5 text-[12px] font-light text-[#695C52]">
          Top 20 cherished letters · Updates live
        </p>
      </div>

      {loading && (
        <div className="flex flex-col gap-2.5" aria-busy="true">
          {Array.from({length: 5}).map((_, i) => (
            <div
              key={i}
              className="h-[66px] animate-pulse rounded-2xl border border-[#DFC1A9]/50 bg-white/70"
            />
          ))}
        </div>
      )}

      {!loading && ranked.length > 0 && (
        <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
          {ranked.map((note, idx) => {
            const rank = idx + 1;
            const typeLabel =
              note.type === 'farewell' ? 'Farewell' : 'Thank You';
            const rankBadgeClass =
              rank === 1
                ? 'wax-gold text-[#FFFBF2]'
                : rank === 2
                  ? 'wax-silver text-white'
                  : rank === 3
                    ? 'wax-bronze text-[#FFFBF2]'
                    : 'bg-[#F9EFE8] text-[#8B5E34]';

            return (
              <li key={note.id}>
                <button
                  type="button"
                  onClick={() => onSelectNote(note)}
                  aria-label={`Rank ${rank}, ${note.authorName}, ${typeLabel}, ${note.stampCount} stamps. Tap to open.`}
                  className="flex min-h-[66px] w-full items-center gap-3 rounded-2xl border border-[#DFC1A9]/70 bg-white px-3 py-2.5 text-left shadow-[0_6px_18px_-6px_rgba(90,58,30,0.12)] transition-transform duration-200 active:scale-[0.98]"
                >
                  {/* Wax-seal Rank Emblem */}
                  <span
                    className={`font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[17px] font-bold tabular-nums ${rankBadgeClass}`}
                  >
                    {rank}
                  </span>

                  {/* Writer Name + Quiet Unboxed Metadata */}
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-hand truncate text-[23px] leading-[1.1] font-semibold text-[#5A3A1E]">
                      {note.authorName}
                    </span>
                    <span className="mt-0.5 flex items-center gap-1.5 text-[11px] font-normal text-[#695C52]">
                      <span className="text-[#8B5E34]">{typeLabel}</span>
                      {note.authorTag && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{note.authorTag}</span>
                        </>
                      )}
                    </span>
                  </span>

                  {/* Tabular Stamp Count + Envelope Icon */}
                  <span className="flex shrink-0 items-center gap-2.5">
                    <span className="text-[13px] font-semibold tabular-nums text-[#8B5E34]">
                      ✦ {note.stampCount}
                    </span>
                    <Mail
                      className="h-[18px] w-[18px] text-[#B8864B]"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}

      {!loading && ranked.length === 0 && (
        <div className="px-5 py-14 text-center">
          <p className="font-display text-[23px] font-semibold text-[#5A3A1E]">
            No stamped letters yet
          </p>
          <p className="mt-1.5 text-[13px] font-light text-[#695C52]">
            Open any letter on the Notes Wall and press a postage stamp to
            honour it.
          </p>
        </div>
      )}
    </section>
  );
};
