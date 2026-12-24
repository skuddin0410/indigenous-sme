import { listPage } from '@/ui/listPage'

export const dynamic = 'force-dynamic'

const p = listPage('category', (n) => `Articles about ${n} from Indigenous-SME Business Magazine.`)
export const generateMetadata = p.generateMetadata
export default p.Page
