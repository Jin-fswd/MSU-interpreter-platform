export default function MaintenancePage() {
  return (
    <section className="flex min-h-screen items-center justify-center bg-[#fafaff] px-6 py-16">
      <div className="w-full max-w-2xl rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-black/5">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#717f64]">
          Maintenance
        </p>
        <h1 className="mt-4 text-3xl font-bold text-[#171740] sm:text-4xl">
          We&apos;re temporarily unavailable.
        </h1>
        <p className="mt-4 text-base leading-7 text-[#242464]">
          We are performing scheduled maintenance to improve the service.
          Please check back shortly.
        </p>
      </div>
    </section>
  );
}
