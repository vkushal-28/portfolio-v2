import { AnimatePresence, motion, useReducedMotion, type Variants } from 'motion/react'
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, CodeXml, X } from 'lucide-react'
import { useEffect, useEffectEvent, useRef } from 'react'
import { ease, rise } from '@/components/motion'
import {
  Badge,
  Button,
  Chip,
  GridPattern,
  IconButton,
  MonoLabel,
  WindowFrame,
} from '@/components/ui'
import { work, type Project } from '@/data'
import { useFocusTrap, useMediaQuery, useScrollLock } from '@/hooks'
import { pad2 } from '@/lib/format'

export type ProjectModalProps = {
  projects: readonly Project[]
  index: number
  /** +1 when moving forward, -1 back, 0 on open: picks the slide direction. */
  direction: -1 | 0 | 1
  onNavigate: (delta: 1 | -1) => void
  onClose: () => void
}

const TITLE_ID = 'project-modal-title'
const copy = work.modal

const swap: Variants = {
  hidden: (dir: number) => ({ opacity: 0, x: dir * 48, filter: 'blur(8px)' }),
  show: {
    opacity: 1,
    x: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.55, ease, staggerChildren: 0.06, delayChildren: 0.1 },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir * -32,
    filter: 'blur(6px)',
    transition: { duration: 0.22, ease: 'easeIn' },
  }),
}

const isRealUrl = (url: string) => url !== '#' && url.length > 0

/** Case-study dialog: tinted hero, overview + highlights, details sidebar, next-project footer. */
export function ProjectModal({
  projects,
  index,
  direction,
  onNavigate,
  onClose,
}: ProjectModalProps) {
  const reduce = useReducedMotion()
  const desktop = useMediaQuery('(min-width: 860px)')
  const ref = useFocusTrap<HTMLDivElement>(true, onClose)
  const scrollRef = useRef<HTMLDivElement>(null)
  useScrollLock(true)

  const project = projects[index]
  const next = projects[(index + 1) % projects.length]
  const many = projects.length > 1
  const facts = project.meta.split(' · ').map((value, i) => ({
    label: copy.factLabels[i] ?? copy.detailsLabel,
    value,
  }))

  const handleArrow = useEffectEvent((event: KeyboardEvent) => {
    if (!many) return
    if (event.key === 'ArrowRight') onNavigate(1)
    if (event.key === 'ArrowLeft') onNavigate(-1)
  })
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => handleArrow(event)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }, [index, reduce])

  const address = isRealUrl(project.liveUrl) ? new URL(project.liveUrl).host : project.title

  return (
    <div className="fixed inset-0 z-70 flex items-end justify-center md:items-center md:p-6">
      {/* Backdrop */}
      <motion.div
        aria-hidden="true"
        onClick={onClose}
        className="absolute inset-0 bg-bg/80 backdrop-blur-md"
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.3 } }}
        transition={{ duration: 0.45, ease }}
      >
        <motion.span
          className="absolute top-1/2 left-1/2 size-[900px] -translate-1/2 rounded-full"
          animate={{
            backgroundImage: `radial-gradient(circle, color-mix(in srgb, ${project.tint} 14%, transparent), transparent 62%)`,
          }}
          transition={{ duration: 0.8, ease }}
        />
      </motion.div>

      {/* Panel */}
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={TITLE_ID}
        className="relative flex max-h-[92dvh] w-full max-w-[1120px] flex-col overflow-hidden rounded-t-[28px] border border-ln2 bg-s1 shadow-[0_60px_140px_-40px_rgb(0_0_0/0.9),0_0_0_1px_rgb(255_255_255/0.02)_inset] md:max-h-[88dvh] md:rounded-[28px]"
        initial={
          reduce
            ? false
            : desktop
              ? { opacity: 0, y: 40, scale: 0.97, filter: 'blur(10px)' }
              : { y: '100%' }
        }
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        exit={
          reduce
            ? { opacity: 0 }
            : desktop
              ? { opacity: 0, y: 24, scale: 0.98, filter: 'blur(6px)' }
              : { y: '100%' }
        }
        transition={{ duration: reduce ? 0 : 0.7, ease }}
      >
        {/* Tinted hairline along the top edge */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px"
          animate={{
            backgroundImage: `linear-gradient(90deg, transparent, ${project.tint}, transparent)`,
          }}
          transition={{ duration: 0.6, ease }}
        />

        {/* Toolbar */}
        <div className="relative z-10 flex items-center justify-between gap-4 border-b border-ln1 bg-s1/80 px-4 py-3 backdrop-blur-md md:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="font-mono text-xs whitespace-nowrap text-mu2 tabular-nums">
              <span className="text-tx">{project.num}</span> / {pad2(projects.length)}
            </span>
            <span aria-hidden="true" className="h-4 w-px bg-ln3" />
            <Badge className="whitespace-nowrap">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full"
                style={{ backgroundColor: project.tint }}
              />
              {project.cat}
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            {many && (
              <>
                <IconButton
                  icon={
                    <ChevronLeft
                      className="size-5 transition-transform duration-300 ease-expo group-hover/arrow:-translate-x-0.5"
                      strokeWidth={2.5}
                    />
                  }
                  label={copy.prevLabel}
                  onClick={() => onNavigate(-1)}
                  className="group/arrow size-11 border-ln4 bg-s3 text-tx shadow-[0_4px_14px_-6px_rgb(0_0_0/0.8)] hover:border-ac hover:bg-ac hover:text-bg"
                />
                <IconButton
                  icon={
                    <ChevronRight
                      className="size-5 transition-transform duration-300 ease-expo group-hover/arrow:translate-x-0.5"
                      strokeWidth={2.5}
                    />
                  }
                  label={copy.nextLabel}
                  onClick={() => onNavigate(1)}
                  className="group/arrow size-11 border-ln4 bg-s3 text-tx shadow-[0_4px_14px_-6px_rgb(0_0_0/0.8)] hover:border-ac hover:bg-ac hover:text-bg"
                />
                <span aria-hidden="true" className="mx-1 hidden h-6 w-px bg-ln2 sm:block" />
              </>
            )}
            <IconButton
              icon={<X className="size-4" />}
              label={copy.closeLabel}
              onClick={onClose}
              className="size-10 hover:rotate-90"
            />
          </div>
        </div>

        {/* Scrollable content */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto overscroll-contain">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.article
              key={project.num}
              custom={direction}
              variants={reduce ? undefined : swap}
              initial={reduce ? false : 'hidden'}
              animate="show"
              exit="exit"
            >
              {/* Hero */}
              <div className="relative h-[clamp(240px,40vw,460px)] overflow-hidden border-b border-ln2 bg-s2">
                <GridPattern
                  size={32}
                  color="var(--color-ln2)"
                  mask="radial-gradient(ellipse at 50% 40%, black 30%, transparent 75%)"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-40 left-1/2 size-[640px] -translate-x-1/2 rounded-full"
                  style={{
                    backgroundImage: `radial-gradient(circle, color-mix(in srgb, ${project.tint} 28%, transparent), transparent 65%)`,
                  }}
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 size-60 rounded-full border border-dashed border-ln3 motion-safe:animate-orbit"
                  style={{ animationDuration: '30s' }}
                />
                <motion.div
                  className="absolute top-[14%] left-1/2 w-[88%] -translate-x-1/2 md:w-[78%]"
                  initial={reduce ? false : { y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 1, ease, delay: 0.15 }}
                >
                  <WindowFrame
                    variant="browser"
                    title={address}
                    macDots
                    className="shadow-[0_40px_90px_-30px_rgb(0_0_0/0.9)]"
                    bodyClassName={project.image ? 'p-0' : 'flex flex-col gap-2.5 p-6'}
                  >
                    {project.image ? (
                      <img
                        src={project.image}
                        alt={`${project.title} screenshot`}
                        width={3022}
                        height={1858}
                        decoding="async"
                        className="block h-auto w-full"
                      />
                    ) : (
                      <>
                        <span
                          className="h-3 w-[45%] rounded-full"
                          style={{ backgroundColor: project.tint }}
                        />
                        <span className="h-2 w-[80%] rounded-full bg-ln3" />
                        <span className="h-2 w-[60%] rounded-full bg-ln3" />
                        <span className="mt-3 h-64 rounded-lg border border-ln2 bg-s2" />
                      </>
                    )}
                  </WindowFrame>
                </motion.div>
                {/* Fade the window into the body */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-s1 to-transparent"
                />
              </div>

              {/* Body */}
              <div className="grid gap-10 px-6 pt-8 pb-12 md:grid-cols-[minmax(0,1fr)_320px] md:gap-14 md:px-12 md:pt-10">
                <div className="min-w-0">
                  <motion.p variants={rise} className="font-mono text-xs text-mu2">
                    {project.num} — {project.meta}
                  </motion.p>
                  <motion.h2
                    variants={rise}
                    id={TITLE_ID}
                    className="mt-4 text-[clamp(26px,3vw,40px)] leading-[1.08] font-semibold tracking-[-0.045em] text-balance text-tx"
                  >
                    {project.title}
                  </motion.h2>

                  <motion.div variants={rise}>
                    <MonoLabel className="mt-10">{copy.overviewLabel}</MonoLabel>
                    <p className="mt-4 text-[17px] leading-[1.75] text-mu">{project.desc}</p>
                  </motion.div>

                  {project.highlights && project.highlights.length > 0 && (
                    <motion.div variants={rise}>
                      <MonoLabel className="mt-12">{copy.highlightsLabel}</MonoLabel>
                      <ol className="mt-5 grid gap-3 sm:grid-cols-2">
                        {project.highlights.map((item, i) => (
                          <li
                            key={item}
                            className="group/hl relative flex gap-4 overflow-hidden rounded-2xl border border-ln2 bg-s2/60 p-5 transition-colors duration-500 hover:border-ln4"
                          >
                            <span
                              aria-hidden="true"
                              className="font-mono text-xs leading-6 text-ac tabular-nums"
                            >
                              {pad2(i + 1)}
                            </span>
                            <span className="text-[15px] leading-6 text-tx2">{item}</span>
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 transition-transform duration-700 ease-expo group-hover/hl:scale-x-100"
                              style={{ backgroundColor: project.tint }}
                            />
                          </li>
                        ))}
                      </ol>
                    </motion.div>
                  )}
                </div>

                {/* Sidebar */}
                <motion.aside variants={rise} className="md:sticky md:top-8 md:self-start">
                  <div className="rounded-[20px] border border-ln2 bg-bg/50 p-6">
                    <MonoLabel>{copy.detailsLabel}</MonoLabel>
                    <dl className="mt-4 divide-y divide-ln1">
                      {facts.map((fact) => (
                        <div
                          key={fact.label}
                          className="flex items-baseline justify-between gap-4 py-3"
                        >
                          <dt className="text-sm text-mu2">{fact.label}</dt>
                          <dd className="text-right text-sm font-medium text-tx">
                            {fact.label === copy.factLabels[2] ? (
                              <span className="inline-flex items-center gap-2">
                                <span className="relative flex size-2">
                                  <span className="absolute inset-0 rounded-full bg-ac motion-safe:animate-ping" />
                                  <span className="relative size-2 rounded-full bg-ac" />
                                </span>
                                {fact.value}
                              </span>
                            ) : (
                              fact.value
                            )}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    <MonoLabel className="mt-6">{copy.stackLabel}</MonoLabel>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {project.stack.map((tech) => (
                        <Chip key={tech} as="li" interactive>
                          {tech}
                        </Chip>
                      ))}
                    </ul>

                    <div className="mt-8 flex flex-col gap-3">
                      {isRealUrl(project.liveUrl) && (
                        <Button
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full"
                          icon={
                            <ArrowUpRight
                              aria-hidden="true"
                              className="size-4 transition-transform duration-300 ease-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          }
                        >
                          {copy.liveCta}
                        </Button>
                      )}
                      {isRealUrl(project.codeUrl) && (
                        <Button
                          href={project.codeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          variant="ghost"
                          className="w-full"
                          icon={<CodeXml aria-hidden="true" className="size-4" />}
                        >
                          {copy.codeCta}
                        </Button>
                      )}
                    </div>
                  </div>
                  {many && (
                    <p className="mt-4 hidden text-center font-mono text-[11px] text-mu2 md:block">
                      {copy.keyHint}
                    </p>
                  )}
                </motion.aside>
              </div>

              {/* Next project */}
              {many && (
                <button
                  type="button"
                  onClick={() => onNavigate(1)}
                  className="group/next relative flex w-full items-center justify-between gap-6 overflow-hidden border-t border-ln1 px-6 py-8 text-left md:px-12 md:py-10"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover/next:opacity-100"
                    style={{
                      backgroundImage: `radial-gradient(ellipse at 20% 100%, color-mix(in srgb, ${next.tint} 16%, transparent), transparent 60%)`,
                    }}
                  />
                  <span className="relative min-w-0">
                    <MonoLabel as="span">{copy.nextUp}</MonoLabel>
                    <span className="mt-2 block truncate text-[clamp(22px,3vw,38px)] font-semibold tracking-[-0.04em] text-tx transition-colors duration-500 group-hover/next:text-ac">
                      {next.title}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="relative grid size-14 shrink-0 place-items-center rounded-full border border-ln3 transition-all duration-500 ease-expo group-hover/next:border-ac group-hover/next:bg-ac group-hover/next:text-bg"
                  >
                    <ArrowRight className="size-5 transition-transform duration-500 ease-expo group-hover/next:-rotate-45" />
                  </span>
                </button>
              )}
            </motion.article>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}
