import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center bg-off px-5 py-24 text-center font-sans text-body">
      <div>
        <p className="mb-3 text-[11.5px] font-bold uppercase tracking-[2.4px] text-teal">Not found</p>
        <h1 className="mb-4 font-serif text-[44px] font-semibold text-teal-deep">This page isn’t on the shelf.</h1>
        <Link href="/shop" className="inline-flex min-h-11 items-center rounded-full bg-teal px-6 font-bold text-white hover:bg-teal-deep">
          Browse the collection
        </Link>
      </div>
    </main>
  );
}
