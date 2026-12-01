export function Loading({ label = 'Opening the shop' }: { label?: string }) {
  return (
    <div className="card mt-[30px] p-10 text-center" role="status">
      <p className="serif mb-1.5 text-[22px]">{label}</p>
      <p className="note">One moment.</p>
    </div>
  );
}
