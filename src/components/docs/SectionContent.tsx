import ApiKeysDocs from './ApiKeys'
import EndpointsDocs from './EndpointsDocs'
import SunatDocs from './SunatDocs'

type SectionKey = 'api-keys' | 'sunat' | 'endpoints' | 'formats'

export default function SectionContent({ section }: { section: SectionKey }) {
  if (section === 'api-keys') return <ApiKeysDocs />
  if (section === 'sunat') return <SunatDocs />
  if (section === 'endpoints') return <EndpointsDocs />

  return null
}
