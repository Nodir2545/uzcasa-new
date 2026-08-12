import { Mail, Phone } from "lucide-react"

import { QuoteEmailForm } from "@/components/quote-email-form"
import { Facebook, Instagram, TikTok } from "@/components/social-icons"
import { contact, homeContact } from "@/lib/content"

const socialLinks = [
  { href: contact.instagram, icon: Instagram, label: "Instagram" },
  { href: contact.facebook, icon: Facebook, label: "Facebook" },
  { href: contact.tiktok, icon: TikTok, label: "TikTok" },
]

export function HomeContact() {
  return (
    <section id="contact" className="scroll-mt-18 px-3 pb-3 sm:px-8 sm:pb-8">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-[1.5rem] bg-[#30261f] text-[#fffdf8] sm:rounded-[2rem]">
        <div className="grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="p-6 sm:p-12 lg:p-14">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#e8b39f]">
              {homeContact.eyebrow}
            </p>
            <h2 className="font-poppins mt-4 text-balance text-[2rem] font-semibold leading-tight tracking-[-0.025em] sm:text-5xl">
              {homeContact.title}
            </h2>
            <p className="mt-4 max-w-md text-base leading-7 text-[#fffdf8]/62 sm:mt-5">
              {homeContact.description}
            </p>

            <div className="mt-7 grid gap-3 sm:mt-8">
              <a
                href={contact.phoneHref}
                className="flex min-h-14 w-full items-center justify-between gap-2 rounded-xl bg-[#b85f42] px-3 text-white transition-colors hover:bg-[#a65138] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8b39f] sm:gap-3 sm:px-4"
              >
                <span className="flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-semibold">
                  <Phone className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                  Call Now
                </span>
                <span className="shrink-0 whitespace-nowrap text-xs font-semibold tabular-nums min-[360px]:text-sm">
                  {contact.phone}
                </span>
              </a>
              <a
                href={contact.emailHref}
                className="flex min-h-12 items-center gap-3 rounded-xl border border-[#fffdf8]/14 px-4 text-sm text-[#fffdf8]/78 transition-colors hover:border-[#e8b39f]/55 hover:text-[#fffdf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8b39f]"
              >
                <Mail className="h-5 w-5 shrink-0 text-[#e8b39f]" aria-hidden="true" />
                <span className="break-all">{contact.email}</span>
              </a>
            </div>

            <div className="mt-7 border-t border-[#fffdf8]/10 pt-5 sm:mt-8 sm:pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#fffdf8]/46">
                Follow UZCASA
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`UZCASA on ${social.label}`}
                    className="inline-flex min-h-11 items-center gap-2 rounded-full border border-[#fffdf8]/14 px-3 text-xs font-semibold text-[#fffdf8]/78 transition-colors hover:border-[#e8b39f]/55 hover:text-[#fffdf8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#e8b39f]"
                  >
                    <social.icon className="h-4 w-4 text-[#e8b39f]" />
                    {social.label}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <QuoteEmailForm
            recipient={contact.email}
            note={homeContact.emailDraftNote}
          />
        </div>
      </div>
    </section>
  )
}
