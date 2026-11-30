import {
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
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

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const C = icons[name]
  return <C aria-hidden="true" strokeWidth={2.25} {...props} />
}
