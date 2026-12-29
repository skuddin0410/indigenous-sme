import type { Field, GlobalConfig } from 'payload'

import { anyone, isStaff } from '../access'
import { GROUP, urlField } from '../collections/site/helpers'
import { notifyFrontend } from '../utilities/revalidate'

const notify = (slug: string) => async ({ doc, req }: { doc: unknown; req: never }) => {
  await notifyFrontend(req, { collection: slug, event: 'change', paths: ['/'], tags: [slug, 'site'] })
  return doc
}

/** Names, logos, social links, contact details, newsletter and tracking. */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site settings',
  admin: { group: GROUP.settings },
  access: { read: anyone, update: isStaff },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'General',
          fields: [
            { name: 'name', type: 'text', defaultValue: 'Indigenous-SME' },
            { name: 'title', type: 'text', defaultValue: 'Indigenous-SME Business Magazine', admin: { description: 'Used after page titles in Google.' } },
            { name: 'tagline', type: 'text' },
            { name: 'description', type: 'textarea', admin: { description: 'Footer text, and the Google summary of pages without their own.' } },
            { name: 'group', type: 'text', label: 'Copyright owner', defaultValue: 'CanadianSME Media Group' },
            { name: 'logo', type: 'upload', relationTo: 'media', label: 'Logo on white', admin: { description: 'Empty: the built-in logo.' } },
            { name: 'logoLight', type: 'upload', relationTo: 'media', label: 'Logo on dark', admin: { description: 'Empty: the built-in logo.' } },
            { name: 'shareImage', type: 'upload', relationTo: 'media', label: 'Default picture for social media' },
            { name: 'social', type: 'group', fields: [urlField('linkedin'), urlField('instagram'), urlField('x', 'X (Twitter)'), urlField('facebook')] },
          ],
        },
        {
          label: 'Contact',
          fields: [
            { name: 'email', type: 'text', label: 'Main email' },
            { name: 'company', type: 'text' },
            { name: 'address', type: 'textarea' },
            { name: 'phones', type: 'textarea', admin: { description: 'One per line.' } },
            { name: 'emails', type: 'textarea', admin: { description: 'One per line, with what it is for in front: "Advertising: name@indigenous-sme.ca". Shown on Contact and About Us.' } },
            urlField('contactFormUrl', 'The form shown on the Contact page (Fillout or CSME Forms link).'),
            urlField('mediaKitUrl', 'The "Get the media kit" buttons.'),
          ],
        },
        {
          label: 'Newsletter & tracking',
          fields: [
            { name: 'mailchimpAction', type: 'text', admin: { hidden: true } } /* not used any more: sign-ups go through the Mailchimp API */,
            { name: 'googleAnalyticsId', type: 'text', admin: { description: 'Starts with G-. Empty: no tracking.' }, validate: (v: unknown) => (!v || (typeof v === 'string' && /^(G|GT|AW)-[A-Z0-9]+$/i.test(v)) ? true : 'Looks like G-XXXXXXXXXX') },
          ],
        },
      ],
    },
  ],
  hooks: { afterChange: [notify('site-settings') as never] },
}

const link: Field[] = [{ name: 'label', type: 'text', required: true }, urlField('href', 'Site path like /about-us/ or a full https:// link.', true)]

/** The main menu and the footer's "CanadianSME family" links. */
export const Navigation: GlobalConfig = {
  slug: 'navigation',
  label: 'Menus',
  admin: { group: GROUP.homepage },
  access: { read: anyone, update: isStaff },
  fields: [
    { name: 'items', type: 'array', label: 'Main menu', maxRows: 12, fields: link },
    { name: 'family', type: 'array', label: 'Footer: CanadianSME family', maxRows: 15, fields: link },
  ],
  hooks: { afterChange: [notify('navigation') as never] },
}
