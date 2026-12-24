import type { Field, GlobalConfig } from 'payload'

import { anyone, isStaff } from '../access'
import { GROUP, urlField } from '../collections/site/helpers'
import { notifyFrontend } from '../utilities/revalidate'

/** A homepage box: its heading and the categories it takes its newest articles from. */
const box = (name: string, label: string, title: string, note = ''): Field => ({
  type: 'collapsible',
  label,
  admin: { initCollapsed: true },
  fields: [
    {
      name,
      type: 'group',
      label: false,
      fields: [
        { name: 'title', type: 'text', label: 'Heading', defaultValue: title },
        {
          name: 'categories',
          type: 'relationship',
          relationTo: 'categories',
          hasMany: true,
          admin: { description: `The newest articles in any of these categories fill this box. "See all" opens the first one.${note ? ` ${note}` : ''}` },
        },
      ],
    },
  ],
})

const ad = (name: string, label: string, size: string): Field => ({
  name,
  type: 'group',
  label,
  fields: [
    { name: 'image', type: 'upload', relationTo: 'media', admin: { description: size } },
    { name: 'alt', type: 'text', label: 'What the ad says' },
    urlField('link', 'Where the ad goes.'),
  ],
})

/**
 * The homepage. It fills itself: each box takes the newest articles of its categories, and no article is
 * shown in two boxes.
 */
export const Homepage: GlobalConfig = {
  slug: 'homepage',
  label: 'Homepage',
  admin: { group: GROUP.homepage, description: 'The homepage fills itself with the newest articles. Here you choose headings, categories, ads and the magazine edition.' },
  access: { read: anyone, update: isStaff },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Article boxes',
          fields: [
            {
              name: 'heroPosts',
              type: 'relationship',
              relationTo: 'posts',
              hasMany: true,
              maxRows: 5,
              label: 'Top stories (optional)',
              admin: { description: 'Up to 5 articles for the big boxes at the top; the first is the largest. Any left empty are filled with the newest articles.' },
            },
            {
              name: 'skipCategories',
              type: 'relationship',
              relationTo: 'categories',
              hasMany: true,
              label: 'Never in the general boxes',
              admin: { description: 'Articles in these categories only show in boxes that name their category.' },
            },
            box('latest', 'Latest stories', 'Latest stories', 'This box always shows the newest articles; the category is only for "More stories".'),
            box('popular', 'Most read', 'Most read'),
            box('womanOfMonth', 'Business Woman of the Month', 'Business Woman of the Month'),
            box('colA', 'Three columns: left', 'Indigenous businesses'),
            box('colB', 'Three columns: middle', 'Tech and innovation'),
            box('colC', 'Three columns: right', 'Small business'),
            box('interviews', 'Exclusive interviews', 'Exclusive interviews'),
            box('women', 'Women entrepreneurship', 'Women entrepreneurship'),
            box('culture', 'Culture, tourism and community', 'Culture, tourism and community'),
            box('editors', "Editor's picks", "Editor's picks"),
            box('more', 'More from the magazine', 'More from the magazine', 'This box always shows the newest articles not shown above.'),
            {
              name: 'topics',
              type: 'array',
              label: 'Explore by topic',
              labels: { singular: 'Topic', plural: 'Topics' },
              admin: { initCollapsed: true, description: 'The first 10 also show as "Popular topics".' },
              fields: [
                { name: 'category', type: 'relationship', relationTo: 'categories', required: true },
                { name: 'alsoCount', type: 'relationship', relationTo: 'categories', hasMany: true, admin: { description: 'Optional: count the articles of these categories too.' } },
              ],
            },
          ],
        },
        {
          label: 'Magazine edition',
          fields: [
            {
              name: 'magazine',
              type: 'group',
              label: 'Current edition',
              admin: { description: 'For a new issue, paste its Issuu or read.canadiansme.ca link below: the homepage shows its cover and opens it on the page. No link: the newest issue on read.canadiansme.ca.' },
              fields: [
                { name: 'title', type: 'text', label: 'Edition name', admin: { description: 'e.g. "November-December 2026 edition"' } },
                { name: 'text', type: 'textarea' },
                urlField('url', 'Link of the current issue, e.g. https://issuu.com/canadiansme/docs/...'),
                { name: 'cover', type: 'upload', relationTo: 'media', admin: { description: 'Optional: another cover than the one of the issue.' } },
              ],
            },
          ],
        },
        {
          label: 'Ads',
          fields: [
            ad('leaderboard', 'Wide banner', 'Wide banner under the top stories.'),
            ad('sidebar', 'Tall banner', '300 x 600, beside the latest stories. Empty: a "Your ad here" box.'),
            {
              name: 'headerAd',
              type: 'group',
              // The logo and the menu share one line now; there is no space beside the logo any more.
              admin: { hidden: true },
              label: 'Space beside the logo (every page)',
              fields: [
                { name: 'image', type: 'upload', relationTo: 'media', admin: { description: '728 x 90. Empty: the text below is shown.' } },
                { name: 'alt', type: 'text', label: 'What the ad says' },
                { name: 'title', type: 'text', defaultValue: 'Put your brand in front of Indigenous business owners' },
                { name: 'button', type: 'text', defaultValue: 'Advertise with us' },
                { ...(urlField('link') as object), defaultValue: '/advertise-with-us/' } as Field,
              ],
            },
          ],
        },
        {
          label: 'Advertise & newsletter bands',
          fields: [
            {
              name: 'advertise',
              type: 'group',
              label: 'Advertise band',
              fields: [
                { name: 'title', type: 'text' },
                { name: 'text', type: 'textarea' },
                {
                  name: 'items',
                  type: 'array',
                  label: 'Ways to advertise',
                  fields: [
                    { name: 'title', type: 'text', required: true },
                    { name: 'text', type: 'text' },
                  ],
                },
              ],
            },
            {
              name: 'newsletter',
              type: 'group',
              fields: [
                { name: 'boxTitle', type: 'text', label: 'Side box heading' },
                { name: 'boxText', type: 'textarea', label: 'Side box text' },
                { name: 'bandTitle', type: 'text', label: 'Bottom band heading' },
                { name: 'bandText', type: 'textarea', label: 'Bottom band text' },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [
      async ({ doc, req }) => {
        await notifyFrontend(req, { collection: 'homepage', event: 'change', paths: ['/'], tags: ['homepage', 'site'] })
        return doc
      },
    ],
  },
}
