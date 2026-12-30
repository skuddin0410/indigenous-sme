import type { Issue } from './reader'

/**
 * The slides at the top of the homepage. The first one always shows the newest issue on the reading site;
 * the others are set here. `gold` is the part of a line shown in gold.
 */
export type Slide = {
  id: string
  label: string
  /** Small line above the heading. */
  over?: string[]
  lines: { t: string; gold?: string; end?: string }[]
  text: string
  /** Wide picture, its smaller copy for phones, and which part phones show (0–100, left to right). */
  bg: string
  bgSmall: string
  focus: number
  cover?: { src: string; alt: string }
  main: { t: string; href: string }
  second: { t: string; href: string }
  look: 'issue' | 'story' | 'long' | 'ups'
}

const READ = 'https://read.canadiansme.ca/read?issue='

export const heroSlides = (issue: Issue, cover: string): Slide[] => [
  {
    id: 'latest',
    label: 'Latest issue',
    look: 'issue',
    over: ['People', 'Business', 'Opportunity'],
    lines: [{ t: 'Celebrating' }, { t: '', gold: 'Indigenous' }, { t: 'Entrepreneurs' }],
    text: 'Stories, insights, and opportunities to support Indigenous businesses across Canada.',
    bg: '/assets/hero/indigenous.webp',
    bgSmall: '/assets/hero/indigenous-960.webp',
    focus: 50,
    cover: { src: cover, alt: `Cover of the ${issue.name} issue` },
    main: { t: 'Read latest issue', href: issue.href },
    second: { t: 'Subscribe free', href: '/subscribe-now/' },
  },
  {
    id: 'sep-oct-2026',
    label: 'September–October 2026 issue',
    look: 'story',
    over: ['September–October 2026', 'Issue No. 23'],
    lines: [{ t: 'Leading' }, { t: 'With ', gold: 'Purpose' }],
    text: 'Kahsennenhawe Sky-Deer’s vision for Indigenous business. Founder of Sky-Deer Consulting and Vice President of Dable Advisory and Consulting Services.',
    bg: '/assets/hero/boardroom.webp',
    bgSmall: '/assets/hero/boardroom-960.webp',
    focus: 58,
    cover: { src: '/assets/hero/cover-sep-oct-2026.webp', alt: 'Cover of the September–October 2026 issue: Kahsennenhawe Sky-Deer' },
    main: { t: 'Read this issue', href: `${READ}indigenous-sme-indigenoussme-sep-oct-2026-a477` },
    second: { t: 'Read the interview', href: '/leading-with-purpose-kahsennenhawe-sky-deers-vision-for-indigenous-business/' },
  },
  {
    // CanadianSME.ca's UPS slide, as it is there. Its winter picture: /assets/hero/ups-holiday.webp.
    id: 'ups',
    label: 'UPS offer for small businesses',
    look: 'ups',
    lines: [{ t: 'Grow Locally' }, { t: 'or Globally' }, { t: '', gold: 'UPS', end: ' is here to Help!' }],
    text: 'Exclusive savings, resources and support for the CanadianSME community on UPS® small package shipping — helping your business go further.',
    bg: '/assets/hero/ups-holiday.webp',
    bgSmall: '/assets/hero/ups-holiday-960.webp',
    focus: 62,
    main: { t: 'Learn More', href: 'https://www.membersonlyprogram.com/canadiansme' },
    second: { t: 'Watch Video', href: 'https://www.youtube.com/c/CanadianSMESmallBusinessMagazine' },
  },
  {
    id: 'jul-aug-2026',
    label: 'July–August 2026 issue',
    look: 'long',
    over: ['July–August 2026', 'Issue No. 22'],
    lines: [{ t: 'Building Financial' }, { t: 'Pathways for' }, { t: '', gold: 'Indigenous' }, { t: '', gold: 'Entrepreneurs' }],
    text: 'Wade Kerr, Manager, Indigenous Entrepreneurship, BDC',
    bg: '/assets/hero/walkway.webp',
    bgSmall: '/assets/hero/walkway-960.webp',
    focus: 60,
    cover: { src: '/assets/hero/cover-jul-aug-2026.webp', alt: 'Cover of the July–August 2026 issue: Wade Kerr' },
    main: { t: 'Read this issue', href: `${READ}indigenous-sme-indigenous-sme-magazine-july-august-2026-edition-fb42` },
    second: { t: 'Read the interview', href: '/building-financial-pathways-for-indigenous-entrepreneurs/' },
  },
]
