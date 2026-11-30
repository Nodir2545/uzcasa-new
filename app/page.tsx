import { Credentials } from "@/components/home/credentials"
import { Crew } from "@/components/home/crew"
import { Hero } from "@/components/home/hero"
import { ProcessDrawdown } from "@/components/home/process-drawdown"
import { ServicesStrip } from "@/components/home/services-strip"
import { TryIt } from "@/components/home/try-it"
import { WorkTicket } from "@/components/home/work-ticket"
import { QuoteTicket } from "@/components/quote/quote-ticket"

export default function HomePage() {
  return (
    <>
      <Hero />
      <Credentials />
      <WorkTicket />
      <ServicesStrip />
      <Crew />
      <ProcessDrawdown />
      <TryIt />
      <QuoteTicket />
    </>
  )
}
