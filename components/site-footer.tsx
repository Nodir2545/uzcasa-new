import { Facebook, Instagram, TikTok } from "@/components/social-icons"
import { contact } from "@/lib/content"

const socialLinks = [
  { href: contact.instagram, icon: Instagram, label: "Instagram" },
  { href: contact.facebook, icon: Facebook, label: "Facebook" },
  { href: contact.tiktok, icon: TikTok, label: "TikTok" },
] as const

export function SiteFooter() {
  return (
    <footer className="bg-[#fcfbf8] py-7 sm:py-9">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 text-center text-sm text-[#6f6258] sm:gap-5 sm:px-8 md:flex-row md:text-left lg:px-10">
        <a
          href="/"
          className="font-poppins text-xl font-semibold text-[#30261f]"
          aria-label="UZCASA home"
        >
          UZCASA<span className="text-[#b85f42]">.</span>
        </a>
        <p>© {new Date().getFullYear()} UZCASA Painting &amp; Maintenance</p>
        <div className="flex gap-2">
          {socialLinks.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Follow UZCASA on ${social.label}`}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#30261f]/10 transition-colors hover:bg-[#f2f1ec] md:h-9 md:w-9"
            >
              <social.icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
