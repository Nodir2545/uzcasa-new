import { homeProcessSteps } from "@/lib/content"

export function HowItWorks() {
  return (
    <section id="process" aria-labelledby="process-heading" className="bg-[#f2f1ec] py-16 sm:py-20 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16 lg:px-10">
        <div className="max-w-xl">
          <h2 id="process-heading" className="font-poppins text-balance text-[2rem] font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-4xl lg:text-5xl">
            How It Works
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-[#6f6258]">
            Four clear steps keep your project simple from first call to finished result.
          </p>
        </div>

        <ol className="border-t border-[#30261f]/12">
          {homeProcessSteps.map((step) => (
            <li
              key={step.step}
              className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-[#30261f]/12 py-6 sm:grid-cols-[3rem_0.8fr_1.2fr] sm:items-start sm:gap-6 sm:py-7"
            >
              <span aria-hidden="true" className="font-poppins text-sm font-semibold text-[#b85f42]">
                {step.step.padStart(2, "0")}
              </span>
              <h3 className="font-poppins text-lg font-semibold leading-tight tracking-[-0.02em] text-[#30261f] sm:text-xl">
                {step.title}
              </h3>
              <p className="col-start-2 mt-1 text-sm leading-6 text-[#6f6258] sm:col-start-auto sm:mt-0">
                {step.description}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
