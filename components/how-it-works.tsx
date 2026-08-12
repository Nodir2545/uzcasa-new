import { homeProcessSteps } from "@/lib/content"

export function HowItWorks() {
  return (
    <section id="process" className="bg-[#f7f1e7] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <h2 className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
            How It Works
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6258]">
            Four clear steps keep your project simple from first call to
            finished result.
          </p>
        </div>

        <ol className="relative mt-9 grid gap-3 min-[360px]:grid-cols-2 sm:mt-12 sm:gap-4 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-0">
          <span
            aria-hidden="true"
            className="absolute left-[12.5%] right-[12.5%] top-6 hidden h-px bg-[#30261f]/14 lg:block"
          />
          {homeProcessSteps.map((step) => (
            <li
              key={step.step}
              className="relative rounded-2xl border border-[#30261f]/8 bg-[#fffdf8]/65 p-4 lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:text-center"
            >
              <span
                aria-hidden="true"
                className="font-poppins flex h-10 w-10 items-center justify-center rounded-full bg-[#b85f42] text-xs font-semibold text-white ring-4 ring-[#f7f1e7] sm:h-11 sm:w-11 lg:mx-auto lg:h-12 lg:w-12 lg:text-sm lg:ring-8"
              >
                {step.step}
              </span>
              <h3 className="font-poppins mt-4 text-lg font-semibold leading-tight tracking-[-0.02em] text-[#30261f] sm:text-xl lg:mt-6 lg:text-2xl">
                {step.title}
              </h3>
              <p className="mt-2 text-[13px] leading-5 text-[#6f6258] sm:text-sm sm:leading-6 lg:mx-auto lg:mt-3 lg:max-w-xs">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
