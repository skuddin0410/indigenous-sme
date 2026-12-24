import type { Field, GlobalConfig } from 'payload'

import { anyone, isStaff } from '../access'
import { GROUP } from '../collections/site/helpers'
import { notifyFrontend } from '../utilities/revalidate'

const refresh = (slug: string, path: string) => ({
  afterChange: [
    async ({ doc, req }: any) => { // eslint-disable-line @typescript-eslint/no-explicit-any
      await notifyFrontend(req, { collection: slug, event: 'change', paths: [path], tags: [slug, 'site'] })
      return doc
    },
  ],
})
const access = { read: anyone, update: isStaff }

const text = (name: string, label?: string): Field => ({ name, type: 'text', ...(label ? { label } : {}) })
const area = (name: string, label?: string, note = 'Blank line = new paragraph.'): Field => ({ name, type: 'textarea', ...(label ? { label } : {}), admin: { description: note } })
const group = (name: string, label: string, fields: Field[]): Field => ({ name, type: 'group', label, fields })
const cards = (name: string, label: string, extra: Field[] = []): Field => ({
  name,
  type: 'array',
  label,
  admin: { initCollapsed: true },
  fields: [{ name: 'title', type: 'text', required: true }, area('text', undefined, ''), ...extra],
})
const google: Field = area('description', 'Summary for Google', 'One or two sentences.')

/** /about-us/ */
export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'About us page',
  admin: { group: GROUP.pages },
  access,
  fields: [
    google,
    group('hero', 'Top band', [text('kicker'), text('title'), area('text'), { name: 'image', type: 'upload', relationTo: 'media' }]),
    group('mission', 'Why we exist', [
      text('kicker'),
      text('title'),
      area('text'),
      { name: 'stats', type: 'array', label: 'Figures', fields: [text('value'), text('label')] },
      text('boxTitle', 'Box heading'),
      area('boxText', 'Box text', 'Blank line = new paragraph. The last paragraph is shown in bold.'),
    ]),
    group('team', 'Team', [
      text('title'),
      { name: 'people', type: 'array', fields: [{ name: 'name', type: 'text', required: true }, text('role'), { name: 'photo', type: 'upload', relationTo: 'media' }] },
    ]),
    group('goal', 'Our goal', [text('kicker'), text('title'), area('text'), area('quote', 'Highlighted text', '')]),
    group('why', 'Why Indigenous businesses matter', [text('title'), cards('items', 'Cards')]),
    group('cta', 'Gold band', [text('title'), area('text', undefined, '')]),
  ],
  hooks: refresh('about-page', '/about-us/'),
}

/** /advertise-with-us/ */
export const AdvertisePage: GlobalConfig = {
  slug: 'advertise-page',
  label: 'Advertise page',
  admin: { group: GROUP.pages },
  access,
  fields: [
    google,
    group('hero', 'Top band', [text('kicker'), text('title'), area('text')]),
    group('options', 'Ways to advertise', [
      text('title'),
      cards('items', 'Options', [
        text('bestFor', 'Best for'),
        {
          name: 'icon',
          type: 'select',
          defaultValue: 'page',
          options: [
            { label: 'Page', value: 'page' },
            { label: 'Banner', value: 'banner' },
            { label: 'Envelope', value: 'mail' },
            { label: 'Article', value: 'article' },
            { label: 'Microphone', value: 'mic' },
          ],
        },
      ]),
      text('combineTitle', 'Maroon card heading'),
      area('combineText', 'Maroon card text', ''),
      text('combineButton', 'Maroon card button'),
    ]),
    group('roles', 'Built for marketing leaders', [text('title'), cards('items', 'Cards')]),
    group('why', 'Why Indigenous-SME', [text('kicker'), text('title'), cards('items', 'Reasons')]),
    group('how', 'How it works', [text('kicker'), text('title'), cards('items', 'Steps')]),
    group('cta', 'Media kit band', [text('title'), area('text', undefined, '')]),
  ],
  hooks: refresh('advertise-page', '/advertise-with-us/'),
}

/** Heading, intro and Google summary of the pages whose content comes from elsewhere in the CMS. */
const page = (name: string, label: string, extra: Field[] = []) => group(name, label, [text('title'), area('intro', 'Text under the heading', ''), google, ...extra])

export const PageTexts: GlobalConfig = {
  slug: 'page-texts',
  label: 'Other page headings',
  admin: { group: GROUP.pages, description: 'Headings and introductions of the Podcast, Contact, Contributors, Partners, Provinces, Topics and Subscribe pages.' },
  access,
  fields: [
    page('podcast', 'Podcast'),
    page('contact', 'Contact us'),
    page('contributors', 'Contributors'),
    page('partners', 'Business partners', [text('boxTitle', 'Box heading'), area('boxText', 'Box text', ''), text('boxButton', 'Box button')]),
    page('provinces', 'Provinces and territories'),
    page('topics', 'Topics'),
    page('subscribe', 'Subscribe now'),
  ],
  hooks: refresh('page-texts', '/'),
}
