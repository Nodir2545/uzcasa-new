import { homeProcessSteps } from "@/lib/content"

export function HowItWorks() {
  return (
    <section id="process" className="bg-[#f7f1e7] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <h2 className="font-poppins text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-5xl">
            How It Works
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6258]">
            Four clear steps keep your project simple from first call to
            finished result.
          </p>
        </div>

        <ol className="relative mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-0">
          <span
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-6 hidden h-px bg-[#30261f]/14 lg:block"
          />
          {homeProcessSteps.map((step) => (
            <li key={step.step} className="relative lg:text-center">
              <span
                aria-hidden="true"
                className="font-poppins flex h-12 w-12 items-center justify-center rounded-full bg-[#b85f42] text-sm font-semibold text-white ring-8 ring-[#f7f1e7] lg:mx-auto"
              >
                {step.step}
              </span>
              <h3 className="font-poppins mt-6 text-xl font-semibold tracking-[-0.02em] text-[#30261f] sm:text-2xl">
                {step.title}
              </h3>
              <p className="mt-3 max-w-xs text-sm leading-6 text-[#6f6258] lg:mx-auto">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
