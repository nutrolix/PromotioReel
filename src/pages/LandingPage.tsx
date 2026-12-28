import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BadgeCheck,
  Check,
  ChevronDown,
  Film,
  MapPin,
  Package,
  Play,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HERO_IMAGE_SRC } from '../data/seedData';
import {
  calculateDealBreakdown,
  formatCompactNumber,
  formatINR,
  getDealTypeShort,
  UI_COPY,
} from '../utils';
import { BrandLogo } from '../components/ui/Primitives';

const FAQ_ITEMS = [
  {
    q: 'Are barter or free-product-only deals allowed on PromotionReel?',
    a: 'No. PromotionReel is strictly cash-only. Every campaign has a minimum ₹500 escrow-funded fee so creators are always paid for their production time and reach.',
  },
  {
    q: 'How does escrow protection work for brands and creators?',
    a: 'Brands fund the campaign fee before filming starts. Funds stay locked in a nodal hold account (simulated Razorpay Route / Cashfree Easy Split in preview mode) and are released only after the brand approves the live reel or the 48–72 hour review countdown expires.',
  },
  {
    q: 'Are draft reels visible to the public automatically?',
    a: 'Never. Every submitted draft stays strictly private inside your brand review studio until you explicitly switch on “Approve & Publish to PromotionReel Public Feed”. Secret launches stay private.',
  },
  {
    q: 'Why are creator phone numbers and @handles hidden before booking?',
    a: 'To protect creators from spam and ensure every campaign stays escrow-protected, personal contact details and direct payment links are masked until a booking reaches Funded status.',
  },
  {
    q: 'How are GST and TDS estimates handled on payouts?',
    a: 'GST (18% placeholder) is estimated only on the platform service fee, while TDS is computed on the taxable creator fee excluding GST. Creators without a valid PAN trigger the higher fallback TDS withholding rate until PAN is verified.',
  },
];

export const LandingPage: React.FC = () => {
  const {
    state,
    navigate,
    openAuthModal,
    openLegalModal,
    toggleLanguage,
    openHireModal,
  } = useApp();

  const [howRole, setHowRole] = useState<'brand' | 'creator'>('brand');
  const [budget, setBudget] = useState(5000);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const copy = UI_COPY[state.language];

  const showcaseReels = useMemo(
    () => state.reels.filter((r) => r.visibility === 'public' && r.brandApproved).slice(0, 6),
    [state.reels]
  );

  const calc = useMemo(
    () => calculateDealBreakdown(budget, state.settings, true),
    [budget, state.settings]
  );

  const brandSteps = [
    {
      num: '01',
      title: 'Post a Brief or Pick from Reels',
      desc: 'Choose Local In-Store Visit, D2C Product Shipping, or Digital UGC Video. Filter verified Indian micro-creators by city, niche, and authenticity score.',
    },
    {
      num: '02',
      title: 'Fund Escrow Safely in INR',
      desc: 'Lock the cash fee inside escrow protection via UPI, Card, or NetBanking. Contact details remain guarded and immutable chat logs record every brief point.',
    },
    {
      num: '03',
      title: 'Review Privately & Toggle Public',
      desc: 'Inspect drafts in your private player with timestamped feedback. Release payment once happy — and optionally publish the reel to the Public Discovery Feed.',
    },
  ];

  const creatorSteps = [
    {
      num: '01',
      title: 'Build Your Verified Media Kit',
      desc: 'Get a clean bio link (promotionreel.com/c/you), sync Instagram or YouTube metrics, and publish transparent cash-only rates for Reels, Visits & UGC.',
    },
    {
      num: '02',
      title: 'Share Private Brand Review Links',
      desc: 'Upload draft videos with optional 4-digit PIN protection and watermarked previews — no more WhatsApp compression or endless Drive folders.',
    },
    {
      num: '03',
      title: 'Guaranteed Auto-Release Payouts',
      desc: 'Complete the ASCI #ad checklist and submit your live URL. Escrow auto-releases within 48–72 hours if a brand forgets to click approve.',
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Editable site-wide banner controlled live from Admin Panel */}
      {state.settings.bannerEnabled && state.settings.bannerText && (
        <div className="bg-slate-900 text-slate-100 text-xs py-2 px-4 text-center">
          <span className="font-medium">{state.settings.bannerText}</span>
        </div>
      )}

      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-[1280px] mx-auto h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          <button
            onClick={() => navigate('/')}
            className="whitespace-nowrap shrink-0 focus-visible:rounded-lg"
            aria-label="PromotionReel home"
          >
            <BrandLogo />
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              onClick={() => navigate('/reels')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.exploreReels}
            </button>
            <a
              href="#how-it-works"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.howItWorks}
            </a>
            <a
              href="#deal-formats"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.dealFormats}
            </a>
            <a
              href="#calculator"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              {copy.pricing}
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={toggleLanguage}
              className="hidden sm:inline-flex h-9 px-2.5 items-center text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg whitespace-nowrap shrink-0"
              title="Toggle EN / HI"
            >
              {state.language}
            </button>
            <button
              onClick={() => openAuthModal()}
              className="h-9 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {copy.getStarted}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Split */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="text-sm font-semibold text-indigo-600 mb-3">
              {copy.tagline}
            </p>
            <h1 className="text-[clamp(2.25rem,4.4vw,3.65rem)] font-extrabold tracking-tight text-slate-900 leading-[1.08] [text-wrap:balance]">
              India’s cash-only reel marketplace built for real proof.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 mt-5 leading-relaxed max-w-xl">
              Connect local businesses and D2C brands with verified micro-creators (2K–50K). Review draft videos privately, protect every rupee in escrow, and publish approved reels to discovery.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-8">
              <button
                onClick={() => openAuthModal('creator')}
                className="h-12 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-rose-500 hover:from-indigo-700 hover:to-rose-600 text-white text-sm font-semibold shadow-sm inline-flex items-center gap-2 transition-all active:scale-[0.99] whitespace-nowrap"
              >
                {copy.joinCreator}
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => openAuthModal('brand')}
                className="h-12 px-6 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
              >
                {copy.hireCreators}
              </button>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-5 text-sm">
              <button
                onClick={() => navigate('/reels')}
                className="inline-flex items-center gap-1.5 font-semibold text-slate-800 hover:text-indigo-600 transition-colors"
              >
                <Play className="w-4 h-4 text-rose-500 fill-rose-500" />
                {copy.exploreBrandReels}
              </button>
              <span className="text-slate-300" aria-hidden="true">|</span>
              <button
                onClick={() => navigate('/review/pr-x8k2m')}
                className="font-medium text-slate-600 hover:text-indigo-600 transition-colors"
              >
                Try Private Review Link (PIN 4820)
              </button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-slate-200 min-h-[300px] lg:min-h-[420px] bg-slate-100"
          >
            <img
              src={HERO_IMAGE_SRC}
              alt="Indian micro-creator filming a brand promotion reel inside a sunlit Mumbai cafe"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3 text-white">
              <div>
                <p className="text-xs font-medium text-white/80">Brand-Approved Local Shoot</p>
                <p className="text-base font-bold mt-0.5">BrewHouse Cafe · Navi Mumbai</p>
              </div>
              <span className="font-mono text-xs font-semibold bg-white/15 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/20 tabular-nums">
                Escrow ₹3,000 · Released
              </span>
            </div>
          </motion.div>
        </div>

        {/* Full-width Trust Strip */}
        <div className="mt-10 pt-8 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { title: '100% Cash Deals', sub: 'Strictly no barter-only offers' },
            { title: 'Verified Audience Metrics', sub: 'Authenticity score & real reach' },
            { title: 'Escrow Payment Protection', sub: 'Nodal hold until brief is met' },
            { title: '48–72h Auto-Release', sub: 'Guaranteed creator settlement' },
          ].map((item) => (
            <div key={item.title} className="space-y-1">
              <p className="text-sm font-bold text-slate-900">{item.title}</p>
              <p className="text-xs text-slate-500">{item.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive How It Works Stepper */}
      <section id="how-it-works" className="bg-[#F8FAFC] border-y border-slate-200/80 py-16 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                How PromotionReel works
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2">
                A structured escrow workflow keeping both sides protected from brief to payout.
              </p>
            </div>

            <div className="inline-flex p-1 bg-slate-200/70 rounded-xl shrink-0 self-start">
              <button
                onClick={() => setHowRole('brand')}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                  howRole === 'brand'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                For Brands
              </button>
              <button
                onClick={() => setHowRole('creator')}
                className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all whitespace-nowrap ${
                  howRole === 'creator'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                For Creators
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={howRole}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6"
            >
              {(howRole === 'brand' ? brandSteps : creatorSteps).map((step) => (
                <div
                  key={step.num}
                  className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <span className="font-mono text-sm font-bold text-indigo-600 tabular-nums">
                      {step.num}.
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mt-3">{step.title}</h3>
                    <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Split Feature Showcase: 3 Deal Formats */}
      <section id="deal-formats" className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Three structured promotion formats
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Whether you run a neighborhood café in Vashi or ship D2C skincare nationwide, each deal tracks the exact proof you need.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-7 flex flex-col justify-between">
            <div>
              <MapPin className="w-6 h-6 text-rose-400 mb-4" />
              <h3 className="text-xl font-bold">Local In-Store Visit Reels</h3>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Built for cafés, salons, clinics, gyms, and repair stores. Includes store address, preferred visit window, and hyper-local city discovery.
              </p>
            </div>
            <ul className="mt-6 space-y-2 text-xs text-slate-200">
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> City-level audience matching</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Optional live Instagram Collab post</li>
              <li className="flex items-center gap-2"><Check className="w-3.5 h-3.5 text-emerald-400" /> Typical budget ₹850 – ₹5,200</li>
            </ul>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <Package className="w-6 h-6 text-indigo-600 mb-4" />
                <h3 className="text-lg font-bold text-slate-900">D2C Product Shipping Reels</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Add courier name and tracking ID before the creator’s delivery countdown starts. Ideal for skincare, snacks, apparel & gadgets.
                </p>
              </div>
              <p className="text-xs font-medium text-slate-500 mt-6">
                Courier SLA tracking · Pan-India creators · Cash only
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-7 flex flex-col justify-between">
              <div>
                <Smartphone className="w-6 h-6 text-emerald-600 mb-4" />
                <h3 className="text-lg font-bold text-slate-900">Digital UGC Ad Videos</h3>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  No feed posting required. Receive clean vertical raw video files with paid-ad usage rights transferred for Meta & YouTube ads.
                </p>
              </div>
              <p className="text-xs font-medium text-slate-500 mt-6">
                Ad-ready hooks · Fast 48–72h turnaround · Raw rights
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Top Brand-Approved Showcase Reels */}
      <section className="bg-[#09090B] text-white py-16 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Brand-approved showcase reels
              </h2>
              <p className="text-sm sm:text-base text-zinc-400 mt-2">
                Only reels explicitly approved & toggled public by brands appear in discovery.
              </p>
            </div>
            <button
              onClick={() => navigate('/reels')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-rose-400 transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              Open full scroll feed
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {showcaseReels.map((reel) => (
              <div
                key={reel.id}
                onClick={() => navigate('/reels')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate('/reels')}
                className="group relative aspect-[9/16] rounded-2xl overflow-hidden border border-white/10 cursor-pointer bg-zinc-900"
                style={{ background: reel.visualGradient }}
              >
                {reel.visualSrc && (
                  <img
                    src={reel.visualSrc}
                    alt={reel.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center text-white opacity-90 group-hover:bg-rose-500 transition-colors">
                  <Play className="w-3.5 h-3.5 ml-0.5 fill-white" />
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <p className="text-[11px] font-medium text-zinc-300 truncate">
                    {getDealTypeShort(reel.dealType)} · {reel.city}
                  </p>
                  <p className="text-xs font-bold text-white leading-snug mt-0.5 line-clamp-2">
                    {reel.title}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-300">
                    <span className="inline-flex items-center gap-1 truncate">
                      {reel.creatorDisplayName}
                      {reel.creatorVerified && (
                        <BadgeCheck className="w-3 h-3 text-indigo-400 shrink-0" />
                      )}
                    </span>
                    <span className="font-mono tabular-nums shrink-0">
                      {formatCompactNumber(reel.views)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openHireModal(reel);
                    }}
                    className="mt-2 w-full py-1.5 rounded-lg bg-white/15 hover:bg-indigo-600 backdrop-blur-md text-[11px] font-semibold text-white transition-colors"
                  >
                    From {formatINR(reel.startingPrice)}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Transparent Fee Calculator */}
      <section id="calculator" className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {copy.feeCalculatorTitle}
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              No hidden agency margins. Slide any campaign budget between ₹500 and ₹50,000 to inspect live commission, estimated GST on commission, TDS (excl. GST), and exact net payout.
            </p>
            <div className="mt-6 space-y-2 text-xs text-slate-500">
              <p className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                Live rates synced from Admin Platform Settings ({state.settings.commissionPct}% fee ·{' '}
                {state.settings.feeMode === 'deduct_creator'
                  ? 'Deducted from Creator'
                  : state.settings.feeMode === 'add_brand'
                  ? 'Added on Top for Brand'
                  : 'Split 50/50'}
                )
              </p>
              <p className="flex items-center gap-2">
                <Film className="w-4 h-4 text-indigo-600 shrink-0" />
                Tax estimates are configurable placeholders — verify with a CA before live rollout.
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 sm:p-8">
            <div className="flex items-baseline justify-between gap-4 mb-4">
              <label htmlFor="budget-slider" className="text-sm font-semibold text-slate-700">
                Campaign Budget (INR)
              </label>
              <span className="font-mono text-2xl sm:text-3xl font-extrabold text-slate-900 tabular-nums">
                {formatINR(budget)}
              </span>
            </div>
            <input
              id="budget-slider"
              type="range"
              min={500}
              max={50000}
              step={500}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="w-full pr-slider"
            />
            <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-2 tabular-nums">
              <span>₹500</span>
              <span>₹15,000</span>
              <span>₹30,000</span>
              <span>₹50,000</span>
            </div>

            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">Total Brand Payable</p>
                <p className="font-mono text-2xl font-bold text-indigo-700 mt-1 tabular-nums">
                  {formatINR(calc.brandTotalPayable)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Includes GST {state.settings.gstRatePct}% on fee ({formatINR(calc.gstOnCommission)})
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">Net Creator Payout</p>
                <p className="font-mono text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
                  {formatINR(calc.creatorNetPayout)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  After {calc.commissionPct}% fee & {calc.tdsRatePct}% TDS ({formatINR(calc.tdsAmount)})
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                Platform Commission: <strong className="font-mono tabular-nums">{formatINR(calc.commissionAmount)}</strong>
              </span>
              <span>
                Auto-Release Window: <strong>{state.settings.autoApproveHours} hours</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="bg-[#F8FAFC] border-t border-slate-200/80 py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 mb-8 text-center">
            Frequently asked questions
          </h2>
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-4.5 flex items-center justify-between gap-4 text-left"
                  >
                    <span className="text-sm sm:text-base font-semibold text-slate-900">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-500 shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 text-sm text-slate-600 leading-relaxed">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quiet Professional Footer */}
      <footer className="bg-white border-t border-slate-200 py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between gap-8">
            <div className="max-w-xs">
              <BrandLogo />
              <p className="text-xs text-slate-500 mt-3 leading-relaxed">
                India’s cash-only micro-creator & brand promotion reel marketplace with private review links and escrow protection.
              </p>
              <p className="text-xs text-slate-400 mt-3">promotionreel.com · Vashi, Navi Mumbai</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-xs">
              <div className="space-y-2.5">
                <p className="font-bold text-slate-900">Platform</p>
                <button onClick={() => navigate('/reels')} className="block text-slate-600 hover:text-indigo-600">
                  Public Reel Feed
                </button>
                <button onClick={() => navigate('/c/ananya.reels')} className="block text-slate-600 hover:text-indigo-600">
                  Sample Media Kit
                </button>
                <button onClick={() => navigate('/review/pr-x8k2m')} className="block text-slate-600 hover:text-indigo-600">
                  Private Review Studio
                </button>
              </div>
              <div className="space-y-2.5">
                <p className="font-bold text-slate-900">Legal</p>
                <button onClick={() => openLegalModal('privacy')} className="block text-slate-600 hover:text-indigo-600">
                  Privacy Policy
                </button>
                <button onClick={() => openLegalModal('terms')} className="block text-slate-600 hover:text-indigo-600">
                  Terms of Service
                </button>
                <button onClick={() => openLegalModal('escrow')} className="block text-slate-600 hover:text-indigo-600">
                  Escrow & Refund Policy
                </button>
              </div>
              <div className="space-y-2.5">
                <p className="font-bold text-slate-900">Compliance</p>
                <button onClick={() => openLegalModal('creator')} className="block text-slate-600 hover:text-indigo-600">
                  Creator Agreement
                </button>
                <button onClick={() => openLegalModal('grievance')} className="block text-slate-600 hover:text-indigo-600">
                  IT Rules Grievance Officer
                </button>
              </div>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-[11px] text-slate-400">
            <span>© {new Date().getFullYear()} PromotionReel. All rights reserved.</span>
            <span>Simulated nodal escrow & OAuth metrics for preview architecture.</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
