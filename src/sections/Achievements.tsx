import { lazy, Suspense } from 'react'
import type { InfiniteMenuItem } from '../components/InfiniteMenu'
import { certifications } from '../data/certifications'

const InfiniteMenu = lazy(() => import('../components/InfiniteMenu'))

type CertificateMenuItem = InfiniteMenuItem & { url: string }

const MENU_ITEMS: CertificateMenuItem[] = certifications.map(cert => ({
  image: cert.preview ?? '',
  title: cert.title,
  url: cert.credential ?? cert.preview ?? '',
}))

function openCertificate(item: InfiniteMenuItem) {
  const url = (item as CertificateMenuItem).url
  if (url) window.open(url, '_blank', 'noopener,noreferrer')
}

export default function Achievements() {
  return (
    <section id="achievements" className="achievements-page" aria-labelledby="achievements-heading">
      <h2 id="achievements-heading" className="sr-only">
        Certifications &amp; Achievements
      </h2>
      <Suspense fallback={null}>
        <InfiniteMenu
          items={MENU_ITEMS}
          count={160}
          tileSize={0.63}
          roundness={0.2}
          zoom={1.65}
          pullBack={1}
          stretch={0.6}
          inertia={0.6}
          autoplay={3}
          grayscale
          dim={0.5}
          intro
          showInfo
          theme="dark"
          accentColor="#ffffff"
          onItemClick={openCertificate}
        />
      </Suspense>
    </section>
  )
}
