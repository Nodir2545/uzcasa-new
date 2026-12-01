import {
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Icon as LucideIcon,
  MapPin,
  Mail,
  Menu,
  MessageSquare,
  Phone,
  ShieldCheck,
  Star,
  X,
  type LucideProps,
} from "lucide-react"

const icons = {
  arrow: ArrowRight,
  camera: Camera,
  check: Check,
  close: X,
  left: ChevronLeft,
  right: ChevronRight,
  mail: Mail,
  menu: Menu,
  pin: MapPin,
  phone: Phone,
  shield: ShieldCheck,
  sms: MessageSquare,
  star: Star,
} as const

export type IconName = keyof typeof icons

export function Icon({ name, drawCheck, ...props }: { name: IconName; drawCheck?: boolean } & LucideProps) {
  if (name === "check" && drawCheck) {
    return (
      <LucideIcon
        aria-hidden="true"
        strokeWidth={2.25}
        // drawn from the short stroke to the long one, the way a hand ticks a box
        iconNode={[["path", { d: "M4 12l5 5L20 6", pathLength: "1", key: "check" }]]}
        {...props}
      />
    )
  }
  const C = icons[name]
  return <C aria-hidden="true" strokeWidth={2.25} {...props} />
}
