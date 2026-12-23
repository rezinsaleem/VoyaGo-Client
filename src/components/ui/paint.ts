export type Paint = 'vermilion' | 'marigold' | 'enamel' | 'chalk' | 'outline-chalk' | 'outline-tar';
export type Size = 'sm' | 'md' | 'lg';

const PAINT: Record<Paint, string> = {
  vermilion: 'bg-vermilion text-chalk border-tar hover:bg-vermilion-deep',
  marigold: 'bg-marigold text-tar border-tar hover:bg-marigold-deep',
  enamel: 'bg-enamel text-chalk border-tar hover:bg-enamel-deep',
  chalk: 'bg-chalk text-tar border-tar hover:bg-white',
  'outline-chalk': 'bg-transparent text-chalk border-chalk hover:bg-chalk hover:text-enamel',
  'outline-tar': 'bg-transparent text-tar border-tar hover:bg-tar hover:text-chalk',
};
const SIZE: Record<Size, string> = {
  sm: 'text-letter-xs px-4 pt-2 pb-1.5',
  md: 'text-letter-sm px-6 pt-3 pb-2',
  lg: 'text-[2.25rem] leading-none tracking-wide px-9 pt-4 pb-3',
};

export function paintClass(paint: Paint = 'vermilion', size: Size = 'md', extra = '') {
  return `letter inline-flex items-center justify-center gap-2 border-[3px] transition-[background-color,color,transform] duration-200 ease-brush active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50 ${PAINT[paint]} ${SIZE[size]} ${extra}`;
}
