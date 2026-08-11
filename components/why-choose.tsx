import { Check } from "lucide-react"

import { homeTrust } from "@/lib/content"

export function WhyChoose() {
  const panels = [
    {
      label: "Craftsmanship",
      items: homeTrust.craftsmanship,
      dark: true,
    },
    {
      label: "Service",
      items: homeTrust.service,
      dark: false,
    },
  ] as const

  return (
    <section className="py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl">
          <h2 className="font-poppins text-balance text-4xl font-semibold leading-[1.08] tracking-[-0.025em] text-[#30261f] sm:text-5xl">
            Why Choose UZCASA
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-[#6f6258]">
            Thoughtful work, clear communication, and respect for your home
            from start to finish.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {panels.map((panel) => (
            <article
              key={panel.label}
              className={`rounded-3xl border p-7 sm:p-8 lg:p-10 ${
                panel.dark
                  ? "border-[#235b57] bg-[#235b57] text-[#fffdf8]"
                  : "border-[#30261f]/8 bg-[#f7f1e7]/55 text-[#30261f]"
              }`}
            >
              <p
                className={`text-xs font-semibold uppercase tracking-[0.18em] ${
                  panel.dark ? "text-[#e8b39f]" : "text-[#b85f42]"
                }`}
              >
                {panel.label}
              </p>
              <ul className="mt-5">
                {panel.items.map((item, index) => (
                  <li
                    key={item.title}
                    className={`grid grid-cols-[auto_1fr] gap-4 py-5 ${
                      index === 0
                        ? ""
                        : panel.dark
                          ? "border-t border-[#fffdf8]/12"
                          : "border-t border-[#30261f]/10"
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-full ${
                        panel.dark
                          ? "border border-[#fffdf8]/15 bg-[#fffdf8]/8 text-[#e8b39f]"
                          : "bg-[#b85f42]/10 text-[#b85f42]"
                      }`}
                    >
                      <Check
                        className="h-4 w-4"
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                    </span>
                    <div>
                      <h3 className="font-poppins text-lg font-semibold tracking-[-0.015em]">
                        {item.title}
                      </h3>
                      <p
                        className={`mt-2 text-sm leading-6 ${
                          panel.dark ? "text-[#fffdf8]/72" : "text-[#6f6258]"
                        }`}
                      >
                        {item.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
