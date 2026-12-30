import type { Direction } from './data';

/** Symbol, wordmark, lockup, small sizes, one colour and stencil for one concept. */
export function LogoSheet({ direction }: { direction: Direction }) {
  const { Mark, name } = direction.logo;
  const word = direction.wordmarkClass;
  const isCalyx = direction.id === 'c';
  const fieldTone = isCalyx ? 'bg-soil' : 'bg-chilli';

  return (
    <div className="grid gap-3 text-soil md:grid-cols-12 md:gap-6">
      <div className={`${fieldTone} flex items-center justify-center p-12 text-husk md:col-span-5 md:row-span-2`}>
        <Mark className="w-full max-w-72" title={`${name}, symbol`} />
      </div>
      <div className="flex flex-col justify-center gap-8 bg-paper p-8 md:col-span-7 md:p-12">
        <p className="flex items-center gap-4 text-chilli md:gap-6">
          <Mark className="size-14 shrink-0 md:size-24" />
          <span className={`text-[2.125rem] leading-none text-soil md:text-[4rem] ${word}`}>Guntur Mirchi</span>
        </p>
        <p className="flex items-center gap-4 text-chilli md:gap-6">
          <Mark className="size-10 shrink-0 md:size-14" />
          <span lang="te" className="text-[1.75rem] leading-[1.5] font-medium text-soil md:text-[2.5rem]">
            గుంటూరు మిర్చి
          </span>
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-8 bg-paper p-8 md:col-span-4">
        {[64, 32, 16].map((size) => (
          <span key={size} className="flex flex-col items-center gap-3 text-sm leading-[1.4]">
            <Mark width={size} height={size} />
            {size}px
          </span>
        ))}
      </div>
      <div className="flex flex-col justify-between gap-6 bg-jute p-8 md:col-span-3">
        <span className="relative block w-24">
          <Mark className="w-24" title={`${name}, cut as a stencil`} />
          {isCalyx ? <span className="absolute top-[64%] left-1/2 h-[14%] w-[6%] -translate-x-1/2 bg-jute" /> : null}
        </span>
        <span className="text-sm leading-[1.4]">Stencil on a jute sack</span>
      </div>
    </div>
  );
}
