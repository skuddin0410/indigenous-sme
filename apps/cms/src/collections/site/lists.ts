import type { CollectionConfig } from 'payload'

import { anyone, canPublishShows, isStaff } from '../../access'
import { GROUP, nextNumber, orderField, siteHooks, urlField } from './helpers'

/** Podcast page and the homepage podcast band. The highest number is the newest episode. */
export const PodcastEpisodes: CollectionConfig = {
  slug: 'podcast-episodes',
  labels: { singular: 'Podcast episode', plural: 'Podcast episodes' },
  admin: {
    group: GROUP.magazine,
    useAsTitle: 'title',
    defaultColumns: ['number', 'title', 'image', 'updatedAt'],
    description: 'Shown on /podcast/ and on the homepage, newest (highest number) first.',
  },
  access: { read: anyone, create: canPublishShows, update: canPublishShows, delete: isStaff },
  defaultSort: '-number',
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'summary', type: 'textarea' },
    urlField('url', 'Where people listen to the episode.', true),
    {
      name: 'number',
      type: 'number',
      index: true,
      defaultValue: nextNumber('podcast-episodes'),
      admin: { position: 'sidebar', description: 'Order on the website: highest first. Filled in for a new episode.' },
    },
  ],
  hooks: siteHooks('podcast-episodes', () => [], () => ['/', '/podcast/']),
}

/** The contributor cards on /contributors/. */
export const Contributors: CollectionConfig = {
  slug: 'contributors',
  labels: { singular: 'Contributor', plural: 'Contributors' },
  admin: {
    group: GROUP.pages,
    useAsTitle: 'name',
    defaultColumns: ['image', 'name', 'order'],
    description: 'Profile cards on /contributors/: a tall picture with LinkedIn and X links.',
  },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true, admin: { description: 'Used to describe the picture for people who cannot see it.' } },
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    urlField('linkedin', 'LinkedIn profile'),
    urlField('x', 'X (Twitter) profile'),
    orderField,
  ],
  hooks: siteHooks('contributors', () => [], () => ['/contributors/']),
}

/** The partner cards on /business-partners/. */
export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: { singular: 'Business partner', plural: 'Business partners' },
  admin: { group: GROUP.pages, useAsTitle: 'name', defaultColumns: ['name', 'kicker', 'order'], description: 'Cards on /business-partners/.' },
  access: { read: anyone, create: isStaff, update: isStaff, delete: isStaff },
  defaultSort: 'order',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'kicker', type: 'text', label: 'Type of partner', admin: { description: 'e.g. "Exclusive shipping partner"' } },
    { name: 'text', type: 'textarea' },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    urlField('logoUrl', 'Where the logo links to.'),
    urlField('url', '"Learn more" button link.'),
    orderField,
  ],
  hooks: siteHooks('partners', () => [], () => ['/business-partners/']),
}
