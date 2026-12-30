import Link from 'next/link';

export default function NoSuchDay() {
  return (
    <section className="bg-tone-341 text-husk">
      <div className="wrap flex min-h-[60vh] flex-col justify-end pt-24 pb-14 md:pb-24">
        <h1 className="max-w-[16ch] type-page">There are no rates for this date.</h1>
        <p className="mt-5 max-w-[48ch] type-lead">
          The rate sheet has nothing for it. Choose another date from the latest board.
        </p>
        <p className="mt-10">
          <Link href="/prices" className="btn inline-block bg-husk text-soil">
            See the latest rates
          </Link>
        </p>
      </div>
    </section>
  );
}
