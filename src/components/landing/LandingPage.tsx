import { Bricolage_Grotesque, Inter } from 'next/font/google'
import {
  ArrowRight, ArrowUpRight, MapPin, Phone, MessageCircle, FileCheck2, BadgeCheck, Plus, Navigation,
} from 'lucide-react'
import { type LandingData, linkWhatsApp } from '@/lib/landing'
import { ENDERECO, NOME_EMPRESA, SITE_URL } from '@/lib/site'
import Navbar from './Navbar'
import Revelar from './Revelar'
import Contador from './Contador'
import CarrosselDestaques from './CarrosselDestaques'
import FormOrcamento from './FormOrcamento'
import IconeWhatsApp from './IconeWhatsApp'
import Logo, { Cone } from './Logo'
import './landing.css'

const display = Bricolage_Grotesque({ subsets: ['latin'], weight: ['600', '700', '800'], variable: '--font-lp-display' })
const corpo = Inter({ subsets: ['latin'], variable: '--font-lp-body' })

const MAPS_LINK = 'https://maps.app.goo.gl/1HE6bHSv8T9hQS3z8'
const MAPS_EMBED = 'https://maps.google.com/maps?q=-21.412371,-42.196294&z=16&output=embed'

const PASSOS = [
  { n: '01', icone: MessageCircle, titulo: 'Chame no WhatsApp', texto: 'Conte o que precisa. O atendimento é rápido e personalizado, sem robô.' },
  { n: '02', icone: FileCheck2, titulo: 'Envie os documentos', texto: 'Dizemos exatamente o que é necessário. Tudo digital e seguro, por foto.' },
  { n: '03', icone: BadgeCheck, titulo: 'Receba tudo resolvido', texto: 'Cuidamos da burocracia com o DETRAN e avisamos você em cada etapa.' },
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

function Titulo({ eyebrow, children, sub, centro }: { eyebrow: string; children: React.ReactNode; sub?: string; centro?: boolean }) {
  return (
    <div className={centro ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'}>
      <span data-revelar className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#ff8a2a]">
        <span className="h-px w-6 bg-[#ff6b00]" />
        {eyebrow}
      </span>
      <h2 data-revelar className="lp-display mt-4 text-4xl font-extrabold leading-[1.02] text-white sm:text-5xl">
        {children}
      </h2>
      {sub && (
        <p data-revelar className="mt-4 text-base text-zinc-400 sm:text-lg">
          {sub}
        </p>
      )}
    </div>
  )
}

/** Conversa ilustrativa no topo (não é depoimento real) */
function ChatIlustrativo() {
  return (
    <div className="relative mx-auto w-full max-w-[22rem]">
      <div aria-hidden="true" className="absolute -inset-10 rounded-full bg-[#ff6b00]/25 blur-3xl" />
      <div className="lp-flutua relative overflow-hidden rounded-[2.2rem] border border-white/10 bg-zinc-900 shadow-2xl shadow-black/60">
        <div className="flex items-center gap-3 border-b border-white/5 bg-zinc-800/80 px-4 py-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-950">
            <Cone className="h-6 w-5" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-white">Antunes Assessoria</p>
            <p className="text-[11px] text-[#25D366]">online</p>
          </div>
        </div>
        <div
          className="space-y-2.5 px-3.5 py-4 text-[13px] leading-snug"
          style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.04) 1px, transparent 1px)', backgroundSize: '14px 14px' }}
        >
          <p className="lp-msg ml-auto w-fit max-w-[85%] rounded-2xl rounded-tr-sm bg-[#005c4b] px-3 py-2 text-white" style={{ ['--d' as string]: '700ms' }}>
            Oi! Comprei um carro e preciso fazer a transferência 🚗
          </p>
          <p className="lp-msg w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-zinc-800 px-3 py-2 text-zinc-100" style={{ ['--d' as string]: '1300ms' }}>
            Oi! A gente resolve pra você. Me manda uma foto do CRV assinado e dos seus documentos 📄
          </p>
          <div className="lp-msg ml-auto flex w-fit items-center gap-2.5 rounded-2xl rounded-tr-sm bg-[#005c4b] px-3 py-2 text-white" style={{ ['--d' as string]: '1900ms' }}>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
              <FileCheck2 className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-xs font-semibold">CRV_assinado.jpg</span>
              <span className="block text-[10px] text-white/60">Foto · 1,2 MB</span>
            </span>
          </div>
          <p className="lp-msg w-fit max-w-[85%] rounded-2xl rounded-tl-sm bg-zinc-800 px-3 py-2 text-zinc-100" style={{ ['--d' as string]: '2500ms' }}>
            Recebido! Já demos entrada no DETRAN. Te aviso a cada etapa ✅
          </p>
        </div>
      </div>

      <div className="lp-entra lp-flutua absolute -left-8 -bottom-6 hidden items-center gap-2.5 rounded-2xl border border-white/10 bg-zinc-900/90 px-3.5 py-2.5 shadow-xl backdrop-blur sm:flex" style={{ ['--d' as string]: '900ms' }}>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#25D366]/15 text-[#25D366]">
          <BadgeCheck className="h-4 w-4" />
        </span>
        <span className="leading-tight">
          <span className="block text-[10px] uppercase tracking-wider text-zinc-500">Sem filas</span>
          <span className="block text-xs font-semibold text-white">Tudo pelo celular</span>
        </span>
      </div>
      <div className="lp-entra lp-flutua absolute -right-5 -top-7 hidden items-center gap-2.5 rounded-2xl border border-white/10 bg-zinc-900/90 px-3.5 py-2.5 shadow-xl backdrop-blur sm:flex" style={{ ['--d' as string]: '1200ms' }}>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ff6b00]/15 text-[#ff8a2a]">
          <FileCheck2 className="h-4 w-4" />
        </span>
        <span className="leading-tight">
          <span className="block text-[10px] uppercase tracking-wider text-zinc-500">DETRAN</span>
          <span className="block text-xs font-semibold text-white">Sem burocracia</span>
        </span>
      </div>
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
    <div id="topo" className={`lp ${display.variable} ${corpo.variable} min-h-screen overflow-x-clip bg-[#09090b] text-zinc-100 antialiased`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(dadosEmpresa).replace(/</g, '\\u003c') }}
      />
      <Revelar />
      <Navbar waHref={waPrincipal} />

      {/* ── TOPO ── */}
      <section className="lp-noise relative overflow-hidden pt-32 pb-20 sm:pt-40 lg:pb-28">
        <div aria-hidden="true" className="lp-grid absolute inset-0" />
        <div aria-hidden="true" className="absolute -top-40 left-1/2 h-[36rem] w-[60rem] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(255,107,0,.28),transparent)]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <span className="lp-entra inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-2 pr-3.5 text-xs font-medium text-zinc-300 backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="lp-ping absolute inline-flex h-full w-full rounded-full bg-[#25D366]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-[#25D366]" />
              </span>
              {hero.badge}
            </span>

            <h1 className="lp-display mt-6 text-[2.8rem] font-extrabold leading-[0.98] text-white sm:text-6xl lg:text-[4.6rem]">
              {hero.line1} <br className="hidden sm:block" />
              {hero.line2} <span className="lp-gradient-text">{hero.highlight}</span>
            </h1>

            <p className="lp-entra mt-6 max-w-xl text-lg leading-relaxed text-zinc-400" style={{ ['--d' as string]: '160ms' }}>
              {hero.desc}
            </p>

            <div className="lp-entra mt-9 flex flex-wrap gap-3" style={{ ['--d' as string]: '240ms' }}>
              <a
                href={waPrincipal}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#25D366] px-6 py-4 text-sm font-bold text-black shadow-lg shadow-[#25D366]/20 transition hover:brightness-110"
              >
                <IconeWhatsApp className="h-5 w-5" />
                Solicitar orçamento
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </a>
              <a
                href="#servicos"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-4 text-sm font-semibold text-white transition hover:bg-white/5"
              >
                Ver serviços
              </a>
            </div>

            <div className="lp-entra mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-zinc-400" style={{ ['--d' as string]: '320ms' }}>
              <a href={waPrincipal} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-white">
                <IconeWhatsApp className="h-4 w-4 text-[#25D366]" />
                {wa.primaryDisplay}
              </a>
              <a href={`tel:+${wa.secondary.replace(/\D/g, '')}`} className="inline-flex items-center gap-2 hover:text-white">
                <Phone className="h-4 w-4 text-[#ff8a2a]" />
                {wa.secondaryDisplay}
              </a>
            </div>
          </div>

          <div className="lp-entra" style={{ ['--d' as string]: '200ms' }}>
            <ChatIlustrativo />
          </div>
        </div>
      </section>

      {/* ── FAIXA DE SERVIÇOS ── */}
      <div className="lp-marquee-wrap relative overflow-hidden border-y border-white/5 bg-white/[0.02] py-5">
        <div className="lp-marquee flex w-max gap-10 pr-10">
          {[...services, ...services].map((s, i) => (
            <span key={i} className="flex items-center gap-3 whitespace-nowrap text-sm font-medium text-zinc-400" aria-hidden={i >= services.length}>
              <span className="text-lg">{s.icon}</span>
              {s.title}
              <span className="ml-7 h-1 w-1 rounded-full bg-[#ff6b00]" />
            </span>
          ))}
        </div>
      </div>

      {/* ── NÚMEROS ── */}
      <section className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/5 bg-white/5 lg:grid-cols-4">
          {[
            { valor: stats.clients, rotulo: 'Clientes atendidos' },
            { valor: stats.experience, rotulo: 'Anos de experiência' },
            { valor: stats.services, rotulo: 'Tipos de serviço', sufixo: '' },
          ].map((s, i) => (
            <div key={s.rotulo} data-revelar style={{ ['--d' as string]: `${i * 80}ms` }} className="bg-[#09090b] p-6 sm:p-8">
              <p className="lp-display text-4xl font-extrabold text-white sm:text-5xl">
                <Contador valor={s.valor} sufixo={s.sufixo ?? '+'} />
              </p>
              <p className="mt-2 text-sm text-zinc-500">{s.rotulo}</p>
            </div>
          ))}
          <div data-revelar style={{ ['--d' as string]: '240ms' }} className="bg-[#09090b] p-6 sm:p-8">
            <p className="lp-display lp-gradient-text text-4xl font-extrabold sm:text-5xl">Online</p>
            <p className="mt-2 text-sm text-zinc-500">e presencial em Miracema</p>
          </div>
        </div>
      </section>

      {/* ── SERVIÇOS ── */}
      <section id="servicos" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <Titulo eyebrow="O que fazemos" sub="Clique no serviço e fale direto com a gente pelo WhatsApp.">
            Todos os serviços <span className="lp-gradient-text">de despachante</span>
          </Titulo>
          <a
            data-revelar
            href={waPrincipal}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-white/15 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/5 md:self-auto"
          >
            Não achou? Pergunte
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>

        <div className="mt-12 grid auto-rows-fr gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => {
            const grande = i === 0
            const largo = i === 1
            return (
              <a
                key={`${s.title}-${i}`}
                href={linkWhatsApp(wa.primary, `Olá! Vim pelo site e quero saber sobre: ${s.title}.`)}
                target="_blank"
                rel="noopener noreferrer"
                data-revelar
                style={{ ['--d' as string]: `${(i % 4) * 60}ms` }}
                className={`lp-card group relative flex flex-col overflow-hidden rounded-3xl p-6 transition-colors ${
                  grande ? 'sm:col-span-2 lg:row-span-2 justify-end bg-gradient-to-br from-[#ff6b00]/20 via-transparent to-transparent p-8' : ''
                } ${largo ? 'sm:col-span-2' : ''}`}
              >
                {grande && (
                  <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-56 w-56 rounded-full bg-[#ff6b00]/20 blur-3xl transition-opacity group-hover:opacity-100 opacity-60" />
                )}
                <span
                  className={`flex items-center justify-center rounded-2xl border border-white/10 bg-white/5 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110 ${
                    grande ? 'h-16 w-16 text-3xl' : 'h-12 w-12 text-2xl'
                  }`}
                >
                  {s.icon}
                </span>
                <h3 className={`lp-display mt-5 font-bold text-white ${grande ? 'text-3xl sm:text-4xl' : 'text-lg'}`}>{s.title}</h3>
                <p className={`mt-2 text-zinc-400 ${grande ? 'max-w-sm text-base' : 'text-sm'}`}>{s.desc}</p>
                <span className="mt-auto flex items-center gap-1.5 pt-5 text-xs font-semibold text-[#ff8a2a] opacity-70 transition group-hover:opacity-100">
                  Falar sobre isso
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </a>
            )
          })}
        </div>
      </section>

      {/* ── COMO FUNCIONA ── */}
      <section id="como-funciona" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <Titulo eyebrow="Simples assim" sub="Em três passos você resolve a documentação do seu veículo sem sair de casa." centro>
          Como funciona o <span className="lp-gradient-text">atendimento</span>
        </Titulo>

        <div className="relative mt-14">
        <div aria-hidden="true" className="absolute left-0 right-0 top-[3.25rem] hidden h-px bg-gradient-to-r from-transparent via-[#ff6b00]/50 to-transparent md:block" />
        <ol className="relative grid gap-4 md:grid-cols-3">
          {PASSOS.map((p, i) => (
            <li key={p.n} data-revelar style={{ ['--d' as string]: `${i * 120}ms` }} className="lp-card relative rounded-3xl p-7">
              <div className="flex items-center justify-between">
                <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ffb020] to-[#ff5a00] text-black shadow-lg shadow-[#ff6b00]/30">
                  <p.icone className="h-5 w-5" />
                </span>
                <span className="lp-display text-5xl font-extrabold text-white/[0.07]">{p.n}</span>
              </div>
              <h3 className="lp-display mt-6 text-xl font-bold text-white">{p.titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{p.texto}</p>
            </li>
          ))}
        </ol>
        </div>

        <div data-revelar className="lp-card mt-4 flex flex-col items-start justify-between gap-6 rounded-3xl p-7 sm:p-9 lg:flex-row lg:items-center">
          <div>
            <h3 className="lp-display whitespace-pre-line text-2xl font-bold text-white sm:text-3xl">{cta.title}</h3>
            <p className="mt-2 max-w-xl text-zinc-400">{cta.sub}</p>
          </div>
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {[
              { href: waPrincipal, rotulo: 'WhatsApp principal', numero: wa.primaryDisplay },
              { href: waSecundario, rotulo: 'WhatsApp secundário', numero: wa.secondaryDisplay },
            ].map(b => (
              <a
                key={b.rotulo}
                href={b.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 transition hover:border-[#25D366]/60 hover:bg-[#25D366]/10"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#25D366] text-black">
                  <IconeWhatsApp className="h-5 w-5" />
                </span>
                <span className="leading-tight">
                  <span className="block text-[11px] text-zinc-500">{b.rotulo}</span>
                  <span className="block text-sm font-semibold text-white">{b.numero}</span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ── DESTAQUES (carrossel) ── */}
      <section className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-16" data-revelar>
        <CarrosselDestaques numero={wa.primary} />
      </section>

      {/* ── CONTATO ── */}
      <section id="contato" className="scroll-mt-24 mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <Titulo eyebrow="Contato direto" sub="Escolha como prefere falar com a gente. Respondemos rapidinho.">
              Vamos resolver o <span className="lp-gradient-text">seu caso?</span>
            </Titulo>

            <div className="mt-10 space-y-3">
              {[
                { href: waPrincipal, externo: true, icone: <IconeWhatsApp className="h-5 w-5" />, cor: 'bg-[#25D366] text-black', rotulo: 'WhatsApp', valor: wa.primaryDisplay },
                { href: waSecundario, externo: true, icone: <IconeWhatsApp className="h-5 w-5" />, cor: 'bg-[#25D366] text-black', rotulo: 'WhatsApp 2', valor: wa.secondaryDisplay },
                { href: `tel:+${wa.secondary.replace(/\D/g, '')}`, externo: false, icone: <Phone className="h-5 w-5" />, cor: 'bg-[#ff6b00] text-black', rotulo: 'Telefone', valor: wa.secondaryDisplay },
              ].map((c, i) => (
                <a
                  key={c.rotulo}
                  href={c.href}
                  {...(c.externo ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  data-revelar
                  style={{ ['--d' as string]: `${i * 80}ms` }}
                  className="lp-card group flex items-center gap-4 rounded-2xl p-4 transition-colors"
                >
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${c.cor}`}>{c.icone}</span>
                  <span className="flex-1 leading-tight">
                    <span className="block text-xs text-zinc-500">{c.rotulo}</span>
                    <span className="block font-semibold text-white">{c.valor}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-zinc-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
                </a>
              ))}
            </div>
          </div>

          <div data-revelar className="relative">
            <div aria-hidden="true" className="absolute -inset-px rounded-[2rem] bg-gradient-to-b from-[#ff6b00]/40 via-white/5 to-transparent" />
            <div className="relative rounded-[2rem] bg-zinc-950 p-6 sm:p-9">
              <h3 className="lp-display text-2xl font-bold text-white">Pedir orçamento</h3>
              <p className="mt-1 mb-7 text-sm text-zinc-400">Preencha e a mensagem vai pronta para o nosso WhatsApp.</p>
              <FormOrcamento numero={wa.primary} servicos={services.map(s => s.title)} />
            </div>
          </div>
        </div>
      </section>

      {/* ── PERGUNTAS ── */}
      <section className="mx-auto max-w-3xl px-5 py-16 sm:px-8 lg:py-20">
        <Titulo eyebrow="Dúvidas" centro>
          Perguntas <span className="lp-gradient-text">frequentes</span>
        </Titulo>
        <div className="mt-10 space-y-3">
          {PERGUNTAS.map((q, i) => (
            <details key={q.p} data-revelar style={{ ['--d' as string]: `${i * 60}ms` }} className="lp-card group rounded-2xl px-5 py-1 open:border-[#ff6b00]/40">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-white [&::-webkit-details-marker]:hidden">
                {q.p}
                <Plus className="h-5 w-5 shrink-0 text-[#ff8a2a] transition-transform duration-300 group-open:rotate-45" />
              </summary>
              <p className="pb-5 text-sm leading-relaxed text-zinc-400">{q.r}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── LOCALIZAÇÃO ── */}
      <section id="localizacao" className="scroll-mt-24 mx-auto max-w-6xl px-5 pb-24 pt-10 sm:px-8">
        <div data-revelar className="relative overflow-hidden rounded-[2rem] border border-white/10">
          <iframe
            src={MAPS_EMBED}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Localização do escritório — Thiago Antunes Assessoria de Trânsito"
            className="lp-mapa block h-[26rem] w-full sm:h-[30rem]"
            allowFullScreen
          />
          <div className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:max-w-sm">
            <div className="rounded-2xl border border-white/10 bg-zinc-950/90 p-5 shadow-2xl backdrop-blur-xl">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#ff8a2a]">
                <MapPin className="h-4 w-4" />
                Nosso escritório
              </p>
              <p className="mt-2 text-sm leading-relaxed text-zinc-200">{ENDERECO.completo}</p>
              <p className="mt-1 text-xs text-zinc-500">Atendimento presencial e pelo WhatsApp</p>
              <a
                href={MAPS_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-black transition hover:bg-zinc-200"
              >
                <Navigation className="h-3.5 w-3.5" />
                Como chegar
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── RODAPÉ ── */}
      <footer className="border-t border-white/5">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-5 py-10 sm:px-8 md:flex-row">
          <Logo />
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-zinc-400">
            <a href="#servicos" className="hover:text-white">Serviços</a>
            <a href="#como-funciona" className="hover:text-white">Como funciona</a>
            <a href="#contato" className="hover:text-white">Contato</a>
            <a href="#localizacao" className="hover:text-white">Localização</a>
          </nav>
        </div>
        <div className="border-t border-white/5">
          <p className="mx-auto max-w-6xl px-5 py-6 text-center text-xs text-zinc-600 sm:px-8">
            © {ano} Thiago Antunes Assessoria de Trânsito. Todos os direitos reservados.
          </p>
        </div>
      </footer>

      {/* ── BOTÃO FLUTUANTE ── */}
      <a
        href={waPrincipal}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        className="lp-entra fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-black shadow-xl shadow-black/40 transition hover:scale-105"
        style={{ ['--d' as string]: '1200ms' }}
      >
        <span className="lp-ping-suave absolute inset-0 rounded-full bg-[#25D366]" />
        <IconeWhatsApp className="relative h-7 w-7" />
      </a>
    </div>
  )
}
