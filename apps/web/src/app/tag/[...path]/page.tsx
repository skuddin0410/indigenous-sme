import { listPage } from '@/ui/listPage'

export const dynamic = 'force-dynamic'

const p = listPage('tag', (n) => `Articles tagged ${n} from Indigenous-SME Business Magazine.`)
export const generateMetadata = p.generateMetadata
export default p.Page
