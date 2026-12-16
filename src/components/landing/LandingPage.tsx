import { Anton, Inter, Saira_Condensed } from 'next/font/google'
import { ArrowRight, ArrowUpRight, MapPin, Phone, MessageCircle, FileCheck2, BadgeCheck, Plus, Navigation } from 'lucide-react'
import { CTA_SLIDES, type LandingData, linkWhatsApp } from '@/lib/landing'
import { ENDERECO, NOME_EMPRESA, SITE_URL } from '@/lib/site'
import Navbar from './Navbar'
import Revelar from './Revelar'
import Contador from './Contador'
import PlacaHero from './PlacaHero'
import Estrada from './Estrada'
import FormOrcamento from './FormOrcamento'
import IconeWhatsApp from './IconeWhatsApp'
import Logo, { Cone } from './Logo'
import './landing.css'

const display = Anton({ subsets: ['latin'], weight: '400', variable: '--font-lp-display' })
const corpo = Inter({ subsets: ['latin'], variable: '--font-lp-body' })
const placaFonte = Saira_Condensed({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-lp-placa' })

const MAPS_LINK = 'https://maps.app.goo.gl/1HE6bHSv8T9hQS3z8'
const MAPS_EMBED = 'https://maps.google.com/maps?q=-21.412371,-42.196294&z=16&output=embed'

const AVISOS = ['Multa? A gente faz o recurso', 'Transferência de veículo', 'Licenciamento em dia', '2ª via de CRV e CRLV', 'Tudo pelo WhatsApp', 'Atendimento em Miracema - RJ']

const PASSOS = [
  { n: '01', icone: MessageCircle, titulo: 'Chame no WhatsApp', texto: 'Conte o que precisa. Atendimento de gente de verdade, sem robô e sem fila.' },
  { n: '02', icone: FileCheck2, titulo: 'Mande as fotos', texto: 'Dizemos exatamente quais documentos enviar. Tudo por foto, digital e seguro.' },
  { n: '03', icone: BadgeCheck, titulo: 'Receba resolvido', texto: 'A gente cuida da burocracia com o DETRAN e te avisa em cada etapa.' },
]

const PERGUNTAS = [
  {
    p: 'Preciso ir até o escritório?',
    r: 'Não precisa. A maior parte do atendimento é feita pelo WhatsApp, com os documentos enviados por foto. Se preferir, também atendemos presencialmente no escritório em Miracema.',
  },
  {
    p: 'Quais documentos eu preciso?',
    r: 'Depende do serviço. Assim que você disser o que precisa, mandamos a lista exata, sem pedir nada a mais.',
  },
  {
    p: 'Quanto custa?',
    r: 'O valor depende do serviço e das taxas do DETRAN de cada caso. Mande uma mensagem e receba um orçamento sem compromisso.',
  },
  {
    p: 'Recebi uma multa. Ainda dá para recorrer?',
    r: 'Na maioria dos casos, sim, desde que dentro do prazo indicado na notificação. Fazemos o recurso por você — quanto antes você chamar, melhor.',
  },
]

/** Formatos de placa de trânsito usados nos cartões de alerta */
const SINAIS = ['losango', 'circulo', 'quadrado'] as const

function Sinal({ forma, emoji }: { forma: (typeof SINAIS)[number]; emoji: string }) {
  return (
    <span className="relative flex h-20 w-20 shrink-0 items-center justify-center">
      {forma === 'losango' && <span className="absolute h-14 w-14 rotate-45 rounded-md border-[3px] border-[#0d0d0d] bg-[#ffb000]" />}
      {forma === 'circulo' && <span className="absolute h-16 w-16 rounded-full border-[7px] border-[#e3262f] bg-white outline outline-[3px] outline-[#0d0d0d]" />}
      {forma === 'quadrado' && <span className="absolute h-16 w-16 rounded-lg border-[3px] border-[#0d0d0d] bg-[#0b3ea8]" />}
      <span className="relative text-2xl">{emoji}</span>
    </span>
  )
}

function Titulo({ eyebrow, children, sub, claro, centro }: { eyebrow: string; children: React.ReactNode; sub?: string; claro?: boolean; centro?: boolean }) {
  return (
    <div className={centro ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <span data-revelar className={`lp-placa-fonte inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.22em] text-[#ff5a00]`}>
        <span className="h-2.5 w-2.5 bg-[#ff5a00]" />
        {eyebrow}
      </span>
      <h2 data-revelar className={`lp-display mt-3 text-[3.4rem] sm:text-7xl lg:text-[5.5rem] ${claro ? 'text-[#f5f0e6]' : 'text-[#0d0d0d]'}`}>
        {children}
      </h2>
      {sub && (
        <p data-revelar className={`mt-4 text-base sm:text-lg ${claro ? 'text-[#f5f0e6]/70' : 'text-[#0d0d0d]/70'} ${centro ? 'mx-auto max-w-xl' : 'max-w-xl'}`}>
          {sub}
        </p>
      )}
    </div>
  )
}

/** Selo redondo girando com o cone no meio */
function Selo() {
  return (
    <div aria-hidden="true" className="relative h-32 w-32 sm:h-36 sm:w-36">
      <svg viewBox="0 0 200 200" className="lp-gira absolute inset-0 h-full w-full">
        <circle cx="100" cy="100" r="98" fill="#0d0d0d" />
        <defs>
          <path id="lp-circulo" d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" />
        </defs>
        <text fill="#f5f0e6" fontSize="17.5" fontWeight="700" letterSpacing="2.2" style={{ fontFamily: 'var(--font-lp-placa)' }}>
          <textPath href="#lp-circulo">SEM FILA • SEM BUROCRACIA • PELO WHATSAPP •</textPath>
        </text>
      </svg>
      <Cone className="absolute inset-0 m-auto h-12 w-10" />
    </div>
  )
}

export default function LandingPage({ data }: { data: LandingData }) {
  const { wa, hero, stats, services, cta } = data
  const waPrincipal = linkWhatsApp(wa.primary)
  const waSecundario = linkWhatsApp(wa.secondary)
  const ano = new Date().getFullYear()

  // Dados de empresa local para o Google (endereço, telefone, serviços)
  const dadosEmpresa = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: NOME_EMPRESA,
    description: hero.desc,
    url: SITE_URL,
    image: `${SITE_URL}/opengraph-image`,
    telephone: `+${wa.primary.replace(/\D/g, '')}`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: ENDERECO.rua,
      addressLocality: ENDERECO.cidade,
      addressRegion: ENDERECO.estado,
      postalCode: ENDERECO.cep,
      addressCountry: 'BR',
    },
    geo: { '@type': 'GeoCoordinates', latitude: ENDERECO.latitude, longitude: ENDERECO.longitude },
    hasMap: MAPS_LINK,
    areaServed: ENDERECO.cidade,
    makesOffer: services.map(s => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.title } })),
  }

  return (
    <div id="topo" className={`lp ${display.variable} ${corpo.variable} ${placaFonte.variable} min-h-screen overflow-x-clip bg-[#f5f0e6] antialiased`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEmpresa).replace(/</g, '\\u003c') }}
      />
      <Revelar />

      {/* ── FAIXA DE AVISOS ── */}
      <div className="relative z-40 flex h-10 items-center overflow-hidden bg-[#0d0d0d] text-[#f5f0e6]">
        <div className="lp-marquee flex w-max" style={{ ['--dur' as string]: '38s' }}>
          {[0, 1].map(k => (
            <div key={k} className="flex shrink-0" aria-hidden={k === 1}>
              {AVISOS.map(a => (
                <span key={a} className="lp-placa-fonte flex items-center gap-5 whitespace-nowrap px-5 text-sm font-bold uppercase tracking-[0.16em]">
                  {a}
                  <span className="h-2 w-2 rotate-45 bg-[#ff5a00]" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Navbar waHref={waPrincipal} />

      {/* ── TOPO ── */}
      <section className="lp-grao relative overflow-hidden pb-20 pt-28 sm:pt-32 lg:pb-28">
        <div aria-hidden="true" className="lp-pontos absolute inset-0 [mask-image:linear-gradient(180deg,#000,transparent_85%)]" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.25fr_1fr] lg:gap-10">
          <div>
            <span className="lp-entra inline-flex items-center gap-2 rounded-full border-2 border-[#0d0d0d] bg-white py-1.5 pl-2.5 pr-4 text-sm font-semibold">
              <span className="relative flex h-2.5 w-2.5">
                <span className="lp-ping absolute inline-flex h-full w-full rounded-full bg-[#25d366]" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#25d366]" />
              </span>
              {hero.badge}
            </span>

            <h1 className="lp-display mt-6 text-[clamp(3rem,15vw,5.5rem)] sm:text-[clamp(4.5rem,11vw,6.5rem)] lg:text-[clamp(4rem,8.2vw,7.4rem)]">
              <span className="lp-linha"><span style={{ ['--d' as string]: '60ms' }}>{hero.line1}</span></span>
              <span className="lp-linha"><span style={{ ['--d' as string]: '160ms' }}>{hero.line2}</span></span>
              <span className="lp-carimbo mt-2 rounded-xl border-[3px] border-[#0d0d0d] bg-[#ff5a00] px-3 pb-1 pt-2 text-[#f5f0e6] shadow-[6px_6px_0_#0d0d0d]" style={{ ['--d' as string]: '520ms' }}>
                {hero.highlight}
              </span>
            </h1>

            <p className="lp-entra mt-8 max-w-xl text-lg leading-relaxed text-[#0d0d0d]/75 sm:text-xl" style={{ ['--d' as string]: '300ms' }}>
              {hero.desc}
            </p>

            <div className="lp-entra mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold" style={{ ['--d' as string]: '380ms' }}>
              <a href="#servicos" className="group inline-flex items-center gap-2 border-b-2 border-[#0d0d0d] pb-0.5">
                Ver todos os serviços
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
              <a href={`tel:+${wa.secondary.replace(/\D/g, '')}`} className="inline-flex items-center gap-2 hover:text-[#ff5a00]">
                <Phone className="h-4 w-4" />
                {wa.secondaryDisplay}
              </a>
            </div>

            <div className="lp-entra mt-10 flex flex-wrap gap-3" style={{ ['--d' as string]: '460ms' }}>
              {[
                { valor: `+${stats.clients}`, rotulo: 'clientes atendidos' },
                { valor: `${stats.experience} anos`, rotulo: 'de experiência' },
                { valor: 'Miracema', rotulo: 'e todo o RJ' },
              ].map(s => (
                <span key={s.rotulo} className="rounded-xl border-2 border-[#0d0d0d] bg-white px-3.5 py-2 leading-tight">
                  <span className="lp-display block text-2xl">{s.valor}</span>
                  <span className="block text-xs text-[#0d0d0d]/60">{s.rotulo}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="lp-entra relative" style={{ ['--d' as string]: '240ms' }}>
            <div className="absolute -right-3 -top-14 z-10 sm:-right-8 sm:-top-16">
              <Selo />
            </div>
            <div className="rotate-[1.2deg] transition-transform duration-500 hover:rotate-0">
              <PlacaHero numero={wa.primary} />
            </div>
          </div>
        </div>
      </section>

      {/* ── ZEBRA + FAIXAS GIGANTES ── */}
      <div aria-hidden="true" className="lp-zebra lp-zebra-anda h-5 border-y-[3px] border-[#0d0d0d]" />
      <section aria-label="Serviços" className="overflow-hidden bg-[#0d0d0d] py-8 sm:py-10">
        {[false, true].map(volta => (
          <div key={String(volta)} className={`${volta ? 'lp-marquee-volta' : 'lp-marquee'} flex w-max`} style={{ ['--dur' as string]: volta ? '60s' : '50s' }}>
            {[0, 1].map(k => (
              <div key={k} className="flex shrink-0" aria-hidden={volta || k === 1}>
                {services.map((s, i) => (
                  <span key={`${s.title}-${i}`} className="lp-display flex items-center gap-6 whitespace-nowrap px-6 text-6xl sm:text-8xl">
                    <span className={(i + (volta ? 1 : 0)) % 2 ? 'lp-contorno-claro' : 'text-[#f5f0e6]'}>{s.title}</span>
                    <span className="text-4xl sm:text-6xl">{s.icon}</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        ))}
      </section>
      <div aria-hidden="true" className="lp-zebra lp-zebra-anda h-5 border-y-[3px] border-[#0d0d0d]" />

      {/* ── ALERTAS ── */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <Titulo eyebrow="Atenção, motorista" sub="Se você se encaixa em algum desses casos, chame agora. Quanto antes, menos dor de cabeça.">
          Tá com algum <span className="text-[#ff5a00]">desses problemas?</span>
        </Titulo>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {CTA_SLIDES.map((s, i) => {
            const [emoji, ...resto] = s.eye.split(' ')
            return (
              <a
                key={s.h}
                href={linkWhatsApp(wa.primary, `Olá! Vim pelo site. ${resto.join(' ')} ${s.h}`)}
                target="_blank"
                rel="noopener noreferrer"
                data-revelar
                style={{ ['--d' as string]: `${(i % 3) * 90}ms` }}
                className={`lp-caixa group flex flex-col rounded-3xl bg-white p-6 transition-transform duration-300 hover:-translate-y-1.5 hover:rotate-0 ${i % 2 ? 'lg:rotate-[0.8deg]' : 'lg:-rotate-[0.8deg]'}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <Sinal forma={SINAIS[i % SINAIS.length]} emoji={emoji} />
                  <span className="lp-placa-fonte rounded-full border-2 border-[#0d0d0d] px-3 py-1 text-xs font-bold uppercase tracking-wider">
                    {resto.join(' ')}
                  </span>
                </div>
                <h3 className="lp-display mt-5 text-[2.1rem] leading-[1.02]">{s.h}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#0d0d0d]/70">{s.sub}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-extrabold text-[#ff5a00]">
                  {s.cta}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1.5" />
                </span>
              </a>
            )
          })}
        </div>
      </section>

      {/* ── SERVIÇOS ── */}
      <section id="servicos" className="scroll-mt-24 bg-[#0d0d0d] py-20 text-[#f5f0e6] lg:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <Titulo eyebrow="O que fazemos" sub="Toque no serviço e fale direto com a gente pelo WhatsApp." claro>
              {services.length} serviços.<br />
              <span className="text-[#ff5a00]">Zero fila.</span>
            </Titulo>
            <a
              data-revelar
              href={waPrincipal}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border-2 border-[#f5f0e6] px-5 py-3 text-sm font-bold transition hover:bg-[#f5f0e6] hover:text-[#0d0d0d] md:self-auto"
            >
              Não achou? Pergunte
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          <ul className="mt-14 border-t-2 border-[#f5f0e6]/15">
            {services.map((s, i) => (
              <li key={`${s.title}-${i}`} data-revelar style={{ ['--d' as string]: `${Math.min(i, 4) * 40}ms` }}>
                <a
                  href={linkWhatsApp(wa.primary, `Olá! Vim pelo site e quero saber sobre: ${s.title}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="lp-linha-servico group flex items-center gap-4 border-b-2 border-[#f5f0e6]/15 px-2 py-5 outline-none transition-colors duration-300 hover:text-[#0d0d0d] focus-visible:text-[#0d0d0d] sm:gap-8 sm:px-4 sm:py-6"
                >
                  <span className="lp-placa-fonte hidden w-8 text-sm font-bold opacity-50 sm:block">{String(i + 1).padStart(2, '0')}</span>
                  <span className="text-3xl sm:text-4xl">{s.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="lp-display block text-[1.9rem] sm:text-5xl">{s.title}</span>
                    <span className="mt-1.5 block max-w-2xl text-sm opacity-70">{s.desc}</span>
                  </span>
                  <span className="lp-seta flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-current transition-all duration-300 sm:h-14 sm:w-14">
                    <ArrowRight className="h-5 w-5" />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── COMO FUNCIONA ── */}
      <section id="como-funciona" className="scroll-mt-24 mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <Titulo eyebrow="Simples assim" sub="Em três passos a documentação do seu veículo sai do papel, sem você sair de casa." centro>
          Do problema ao <span className="text-[#ff5a00]">resolvido</span>
        </Titulo>

        <div data-revelar className="mt-14">
          <Estrada />
        </div>

        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {PASSOS.map((p, i) => (
            <li key={p.n} data-revelar style={{ ['--d' as string]: `${i * 120}ms` }} className="lp-caixa relative overflow-hidden rounded-3xl bg-white p-7">
              <span aria-hidden="true" className="lp-display lp-contorno absolute -right-2 -top-4 text-[7rem] opacity-25">{p.n}</span>
              <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl border-[3px] border-[#0d0d0d] bg-[#ff5a00] text-[#f5f0e6]">
                <p.icone className="h-6 w-6" />
              </span>
              <h3 className="lp-display relative mt-6 text-4xl">{p.titulo}</h3>
              <p className="relative mt-3 text-sm leading-relaxed text-[#0d0d0d]/70">{p.texto}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── NÚMEROS ── */}
      <section className="border-y-[3px] border-[#0d0d0d] bg-[#ff5a00]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
          {[
            { valor: stats.clients, sufixo: '+', rotulo: 'Clientes atendidos' },
            { valor: stats.experience, sufixo: '+', rotulo: 'Anos de experiência' },
            { valor: stats.services, sufixo: '', rotulo: 'Tipos de serviço' },
          ].map((s, i) => (
            <div key={s.rotulo} data-revelar style={{ ['--d' as string]: `${i * 80}ms` }} className={`border-[#0d0d0d] px-5 py-10 sm:px-8 sm:py-14 ${i % 2 === 0 ? 'border-r-[3px]' : 'lg:border-r-[3px]'} ${i < 2 ? 'border-b-[3px] lg:border-b-0' : ''}`}>
              <p className="lp-display text-7xl text-[#0d0d0d] sm:text-8xl">
                <Contador valor={s.valor} sufixo={s.sufixo} />
              </p>
              <p className="lp-placa-fonte mt-3 text-sm font-bold uppercase tracking-[0.18em] text-[#0d0d0d]/80">{s.rotulo}</p>
            </div>
          ))}
          <div data-revelar style={{ ['--d' as string]: '240ms' }} className="px-5 py-10 sm:px-8 sm:py-14">
            <p className="lp-display text-6xl text-[#f5f0e6] [-webkit-text-stroke:3px_#0d0d0d] sm:text-7xl xl:text-8xl">Online</p>
            <p className="lp-placa-fonte mt-3 text-sm font-bold uppercase tracking-[0.18em] text-[#0d0d0d]/80">e presencial em Miracema</p>
          </div>
        </div>
      </section>

      {/* ── CHAMADA ── */}
      <section className="lp-grao relative overflow-hidden bg-[#0d0d0d] py-20 text-[#f5f0e6] lg:py-28">
        <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
          <h2 data-revelar className="lp-display whitespace-pre-line text-[3.2rem] sm:text-7xl lg:text-[6.2rem]">{cta.title}</h2>
          <p data-revelar className="mt-6 max-w-2xl text-lg text-[#f5f0e6]/70">{cta.sub}</p>
          <div data-revelar className="mt-10 grid gap-4 sm:grid-cols-2 lg:max-w-3xl">
            {[
              { href: waPrincipal, rotulo: 'WhatsApp principal', numero: wa.primaryDisplay },
              { href: waSecundario, rotulo: 'WhatsApp secundário', numero: wa.secondaryDisplay },
            ].map(b => (
              <a
                key={b.rotulo}
                href={b.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex items-center gap-4 rounded-2xl border-[3px] border-[#f5f0e6] bg-[#25d366] p-4 text-[#0d0d0d] shadow-[6px_6px_0_#f5f0e6] transition hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[8px_8px_0_#f5f0e6]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#0d0d0d] text-[#25d366]">
                  <IconeWhatsApp className="h-6 w-6" />
                </span>
                <span className="flex-1 leading-tight">
                  <span className="block text-xs font-bold uppercase tracking-wider opacity-70">{b.rotulo}</span>
                  <span className="lp-display block text-3xl">{b.numero}</span>
                </span>
                <ArrowUpRight className="h-6 w-6 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── ORÇAMENTO ── */}
      <section id="contato" className="scroll-mt-24 mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <Titulo eyebrow="Orçamento sem compromisso" sub="Preencha ao lado e a mensagem vai pronta para o nosso WhatsApp. Ou fale direto:">
              Vamos resolver o <span className="text-[#ff5a00]">seu caso?</span>
            </Titulo>

            <div className="mt-10 space-y-4">
              {[
                { href: waPrincipal, externo: true, icone: <IconeWhatsApp className="h-5 w-5" />, cor: 'bg-[#25d366]', rotulo: 'WhatsApp', valor: wa.primaryDisplay },
                { href: waSecundario, externo: true, icone: <IconeWhatsApp className="h-5 w-5" />, cor: 'bg-[#25d366]', rotulo: 'WhatsApp 2', valor: wa.secondaryDisplay },
                { href: `tel:+${wa.secondary.replace(/\D/g, '')}`, externo: false, icone: <Phone className="h-5 w-5" />, cor: 'bg-[#ff5a00] text-[#f5f0e6]', rotulo: 'Ligar', valor: wa.secondaryDisplay },
              ].map((c, i) => (
                <a
                  key={c.rotulo}
                  href={c.href}
                  {...(c.externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  data-revelar
                  style={{ ['--d' as string]: `${i * 80}ms` }}
                  className="lp-botao group flex items-center gap-4 rounded-2xl bg-white p-4"
                >
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl border-2 border-[#0d0d0d] ${c.cor}`}>{c.icone}</span>
                  <span className="flex-1 leading-tight">
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#0d0d0d]/60">{c.rotulo}</span>
                    <span className="block text-lg font-extrabold">{c.valor}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              ))}
            </div>
          </div>

          <div data-revelar className="lp-caixa rounded-[2rem] bg-white p-6 sm:p-9">
            <h3 className="lp-display text-5xl">Pedir orçamento</h3>
            <p className="mb-7 mt-2 text-sm text-[#0d0d0d]/70">Leva menos de um minuto.</p>
            <FormOrcamento numero={wa.primary} servicos={services.map(s => s.title)} />
          </div>
        </div>
      </section>

      {/* ── PERGUNTAS ── */}
      <section className="mx-auto max-w-4xl px-5 pb-20 sm:px-8 lg:pb-28">
        <Titulo eyebrow="Dúvidas" centro>
          Perguntas <span className="text-[#ff5a00]">frequentes</span>
        </Titulo>
        <div className="mt-12 space-y-4">
          {PERGUNTAS.map((q, i) => (
            <details key={q.p} data-revelar style={{ ['--d' as string]: `${i * 60}ms` }} className="group rounded-2xl border-[3px] border-[#0d0d0d] bg-white px-5 transition-shadow open:shadow-[6px_6px_0_#ff5a00]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-extrabold [&::-webkit-details-marker]:hidden">
                {q.p}
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#0d0d0d] transition-all duration-300 group-open:rotate-45 group-open:bg-[#ff5a00] group-open:text-[#f5f0e6]">
                  <Plus className="h-5 w-5" />
                </span>
              </summary>
              <p className="pb-6 leading-relaxed text-[#0d0d0d]/75">{q.r}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── LOCALIZAÇÃO ── */}
      <section id="localizacao" className="scroll-mt-24 mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <div data-revelar className="lp-caixa relative overflow-hidden rounded-[2rem]">
          <iframe
            src={MAPS_EMBED}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Localização do escritório — Thiago Antunes Assessoria de Trânsito"
            className="lp-mapa block h-[28rem] w-full sm:h-[32rem]"
            allowFullScreen
          />
          <div className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:max-w-sm">
            <div className="rounded-2xl border-[3px] border-[#0d0d0d] bg-[#f5f0e6] p-5 shadow-[5px_5px_0_#0d0d0d]">
              <p className="lp-placa-fonte flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-[#ff5a00]">
                <MapPin className="h-4 w-4" />
                Nosso escritório
              </p>
              <p className="mt-2 font-semibold leading-snug">{ENDERECO.completo}</p>
              <p className="mt-1 text-xs text-[#0d0d0d]/60">Atendimento presencial e pelo WhatsApp</p>
              <a
                href={MAPS_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="lp-botao mt-4 inline-flex items-center gap-2 rounded-full bg-[#ff5a00] px-4 py-2.5 text-sm font-bold text-[#f5f0e6]"
              >
                <Navigation className="h-4 w-4" />
                Como chegar
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── RODAPÉ ── */}
      <footer className="overflow-hidden bg-[#0d0d0d] text-[#f5f0e6]">
        <div aria-hidden="true" className="lp-zebra h-4" />
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-5 pt-14 sm:px-8 md:flex-row md:items-center">
          <Logo claro />
          <nav className="flex flex-wrap gap-x-7 gap-y-2 text-sm font-semibold text-[#f5f0e6]/70">
            <a href="#servicos" className="hover:text-[#ff5a00]">Serviços</a>
            <a href="#como-funciona" className="hover:text-[#ff5a00]">Como funciona</a>
            <a href="#contato" className="hover:text-[#ff5a00]">Orçamento</a>
            <a href="#localizacao" className="hover:text-[#ff5a00]">Onde estamos</a>
          </nav>
        </div>
        <p aria-hidden="true" className="lp-display mt-6 select-none px-3 text-center text-[24vw] leading-[0.8] text-[#ff5a00] lg:text-[17rem]">
          Antunes
        </p>
        <div className="border-t border-[#f5f0e6]/10">
          <p className="mx-auto max-w-7xl px-5 py-6 text-center text-xs text-[#f5f0e6]/50 sm:px-8">
            © {ano} Thiago Antunes Assessoria de Trânsito · {ENDERECO.cidade} - {ENDERECO.estado}. Todos os direitos reservados.
          </p>
        </div>
      </footer>

      {/* ── BOTÃO FLUTUANTE ── */}
      <a
        href={waPrincipal}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        className="lp-entra fixed bottom-5 right-5 z-40 flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-[#0d0d0d] bg-[#25d366] text-[#0d0d0d] shadow-[4px_4px_0_#0d0d0d] transition hover:scale-105"
        style={{ ['--d' as string]: '1200ms' }}
      >
        <span className="lp-ping-suave absolute inset-0 rounded-full bg-[#25d366]" />
        <IconeWhatsApp className="relative h-8 w-8" />
      </a>
    </div>
  )
}
