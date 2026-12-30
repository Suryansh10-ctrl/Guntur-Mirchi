import { longDate, rupees } from '@/lib/prices/format';
import { latestBoard } from '@/lib/prices/source';
import type { Grade } from '@/lib/prices/types';

async function find(id: string, grade: Grade) {
  const board = await latestBoard();
  const line = board.main.find((l) => l.id === id);
  const price = line?.grades.find((g) => g.grade === grade)?.price;
  return line && price ? { name: line.name, price, date: board.marketDate } : null;
}

/** The latest rate inside a sentence. Always with its date when it is the full price. */
export async function Rate({ id, grade, per = 'quintal' }: { id: string; grade: Grade; per?: 'quintal' | 'kg' }) {
  const found = await find(id, grade);
  if (!found) return <>a price per quintal</>;
  if (per === 'kg') return <span className="whitespace-nowrap">₹{(found.price / 100).toLocaleString('en-IN')} a kilo</span>;
  return (
    <>
      {found.name}, {grade}, {found.price.toLocaleString('en-IN')} on {longDate(found.date)}
    </>
  );
}

/** Twenty tonnes at the latest rate, step by step. */
export async function WorkedExample() {
  const [variety, grade, tonnes] = ['teja-s17', 'Best' as Grade, 20];
  const found = await find(variety, grade);
  if (!found) return null;
  const steps = [
    ['Rate', `${rupees(found.price)} a quintal`, `${found.name}, ${grade}, ${longDate(found.date)}`],
    ['Weight', `${tonnes * 10} quintals`, `${tonnes} tonnes, at 10 quintals to a tonne`],
    ['Chilli alone', rupees(found.price * tonnes * 10), `${((found.price * tonnes * 10) / 100_000).toLocaleString('en-IN')} lakh rupees`],
    ['Still to add', 'Five costs', 'Hamali, cartage, cess, commission and GST. For export, also cleaning, packing, road and port.'],
  ];
  return (
    <dl className="my-8 bg-paper px-4 py-2 font-sans max-md:-mx-4 md:px-8">
      {steps.map(([name, value, note]) => (
        <div key={name} className="grid gap-x-6 border-t border-soil/25 py-5 first:border-t-0 md:grid-cols-[8rem_1fr]">
          <dt className="text-umber">{name}</dt>
          <dd>
            <span className="figures block text-2xl font-medium">{value}</span>
            <span className="mt-1 block max-w-[48ch] text-base">{note}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
