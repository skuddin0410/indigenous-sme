import { listPage } from '@/ui/listPage'

export const dynamic = 'force-dynamic'

const p = listPage('author', (n) => `Articles by ${n} in Indigenous-SME Business Magazine.`)
export const generateMetadata = p.generateMetadata
export default p.Page
