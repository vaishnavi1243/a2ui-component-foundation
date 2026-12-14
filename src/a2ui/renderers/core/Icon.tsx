import { type Render, testIdOf } from '../shared';
import { ICON_SHAPES } from './icons';

const ICON_SIZE = 24;
const MAX_PATH_LENGTH = 4000;

/** The drawing of an icon: a catalogue name, or a custom `{ svgPath }` (a path `d` on a 24x24 grid). */
const shapesOf = (name: unknown) => {
  if (typeof name === 'string') return ICON_SHAPES[name] ?? null;
  if (typeof name === 'object' && name !== null) {
    const path = (name as Record<string, unknown>).svgPath;
    if (typeof path === 'string' && path.length <= MAX_PATH_LENGTH) return [{ d: path }];
  }
  return null;
};

/** Icon: line art in the text colour; an unknown name draws nothing but keeps its place. */
export const render: Render = ({ props, context }) => {
  const shapes = shapesOf(props.name);
  const label = typeof props.name === 'string' ? props.name : 'icon';
  return (
    <svg
      width={ICON_SIZE}
      height={ICON_SIZE}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      aria-label={label}
      data-testid={testIdOf(context.componentModel.id)}
    >
      {(shapes ?? []).map((shape, index) => (
        <path
          key={index}
          d={shape.d}
          fill={'filled' in shape && shape.filled ? 'currentColor' : 'none'}
        />
      ))}
    </svg>
  );
};
