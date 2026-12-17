import { ArrowRight } from "lucide-react"

import { Link } from "@/i18n/navigation"

type Href = React.ComponentProps<typeof Link>["href"]

interface SectionHeadingProps {
  /** id of the <h2>, for the section's aria-labelledby. */
  id: string
  title: string
  subtitle?: string
  /** Optional "see all" link on the right. */
  action?: { href: Href; label: string; hideOnMobile?: boolean }
}

/**
 * The heading row every home-page section shares: a large display-face title
 * with a quiet subtitle, and an optional "see all" link — a pill in the
 * pastel theme, an underlined text link in atelier.
 */
export function SectionHeading({ id, title, subtitle, action }: SectionHeadingProps) {
  return (
    <div className="mb-7 flex items-end justify-between gap-4 sm:mb-9">
      <div>
        <h2 id={id} className="text-[30px] leading-tight sm:text-[38px] atelier:text-[36px] atelier:sm:text-[48px] atelier:leading-[1.05]">
          {title}
        </h2>
        {subtitle && <p className="mt-1.5 text-body text-muted-foreground">{subtitle}</p>}
      </div>
      {action && (
        <Link
          href={action.href}
          className={
            "group shrink-0 items-center gap-1.5 text-[14px] font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pastel:h-10 pastel:rounded-full pastel:border-[1.5px] pastel:border-border pastel:bg-card pastel:px-4 pastel:text-primary-deep pastel:hover:border-ring atelier:border-b atelier:border-foreground atelier:pb-0.5 atelier:text-foreground " +
            (action.hideOnMobile ? "hidden sm:inline-flex" : "inline-flex")
          }
        >
          {action.label}
          <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
        </Link>
      )}
    </div>
  )
}
