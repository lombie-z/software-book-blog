import { cn } from '@/lib/utils';
import { useId } from 'react';

const GROOVE_WIDTH = 6.5;
// The hero's carved side lines (inlay-hero.tsx RUNS and ENDINGS) with x and y swapped, so they run across the page.
// `reach` is how far each ending carries on past the end of the run, in pixels.
const RUN = 'M0.5 2.5C30 -5 62 8 100 0';
const ENDINGS = {
  flick: { d: 'M0 0C44 3 70 0 80 -16C86 -26 80 -38 66 -42', reach: 84 },
  // Mirrored to curl up into the space above the line, clear of whatever sits under it.
  loop: { d: 'M0 0C44 2.6 70 -12.8 66 -38.8C62 -66.8 24 -70.8 20 -46.8C16 -24.8 54 -18.8 80 -36.8C94 -46.8 98 -60.8 88 -66.8', reach: 102 },
};

interface CarvedRuleProps {
  end: keyof typeof ENDINGS;
  /** The ending hangs past the column into the gutter, and is left off where the page has no room beside the column (below lg). */
  overhang?: boolean;
  className?: string;
}

/** A line across the page, carved into the plaster like the hero's side lines and lit from the top left. */
export function CarvedRule({ end, overhang, className }: CarvedRuleProps) {
  const filterId = `carved-rule-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const y = GROOVE_WIDTH / 2;
  const { d, reach } = ENDINGS[end];
  return (
    <div className={className} style={overhang ? undefined : { paddingRight: reach }} aria-hidden='true'>
      <svg className='block w-full overflow-visible' height={GROOVE_WIDTH}>
        <defs>
          {/* In page pixels: the default box is sized from the line's own bounds, which are too flat to hold the walls. */}
          <filter id={filterId} filterUnits='userSpaceOnUse' x={-10} y={-90} width='140%' height={180} colorInterpolationFilters='sRGB'>
            <feOffset in='SourceAlpha' dx={1.4} dy={1.4} result='down' />
            <feGaussianBlur in='down' stdDeviation={0.7} result='downSoft' />
            <feComposite in='SourceAlpha' in2='downSoft' operator='out' result='upperWall' />
            <feFlood floodColor='#3b322b' floodOpacity='0.7' />
            <feComposite in2='upperWall' operator='in' result='shade' />
            <feOffset in='SourceAlpha' dx={-1.1} dy={-1.1} result='up' />
            <feGaussianBlur in='up' stdDeviation={0.7} result='upSoft' />
            <feComposite in='SourceAlpha' in2='upSoft' operator='out' result='lowerWall' />
            <feFlood floodColor='#ffffff' floodOpacity='0.9' />
            <feComposite in2='lowerWall' operator='in' result='light' />
            <feMerge>
              <feMergeNode in='SourceGraphic' />
              <feMergeNode in='shade' />
              <feMergeNode in='light' />
            </feMerge>
          </filter>
        </defs>
        <g fill='none' stroke='var(--plaster-shade)' strokeWidth={GROOVE_WIDTH} strokeLinecap='round' strokeLinejoin='round' filter={`url(#${filterId})`}>
          {/* The run stretches to the column's width while the stroke keeps its own. */}
          <svg y={y} width='100%' height={GROOVE_WIDTH} viewBox={`0 0 100 ${GROOVE_WIDTH}`} preserveAspectRatio='none' overflow='visible'>
            <path d={RUN} vectorEffect='non-scaling-stroke' />
          </svg>
          <svg x='100%' y={y} overflow='visible' className={cn(overhang && 'max-lg:hidden')}>
            <path d={d} />
          </svg>
        </g>
      </svg>
    </div>
  );
}
