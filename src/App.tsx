import { ArrowDown, ArrowUpRight, Check, Globe2, ShieldCheck, Sparkles } from 'lucide-react';

const principles = [
  {
    icon: ShieldCheck,
    title: 'Clarity before action',
    description: 'Make it easier to pause, ask questions, and make informed decisions online.',
  },
  {
    icon: Globe2,
    title: 'Designed for context',
    description: 'Build digital trust tools with the needs and realities of African communities in mind.',
  },
  {
    icon: Sparkles,
    title: 'Technology with people at its center',
    description: 'Present useful information in a way that feels understandable, not intimidating.',
  },
];

function App() {
  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="TrustLayer Africa home">
          <span className="brand-mark"><ShieldCheck size={21} strokeWidth={2.2} /></span>
          <span>trustlayer<span className="brand-light">.africa</span></span>
        </a>
        <a className="top-link" href="#about">
          Our vision <ArrowUpRight size={16} />
        </a>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> A digital trust initiative for Africa</div>
          <h1>Make your next move online with <span>more confidence.</span></h1>
          <p className="hero-intro">
            The internet opens doors. TrustLayer Africa is being built to help people navigate
            digital risks with clearer information and greater confidence.
          </p>
          <a className="primary-link" href="#about">
            Discover our vision <ArrowDown size={17} />
          </a>
          <div className="hero-note">
            <Check size={15} /> Built around people, context, and informed choices
          </div>
        </div>

        <div className="hero-art" aria-label="Abstract illustration representing digital trust">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="orbit orbit-three" />
          <div className="glow" />
          <div className="trust-emblem">
            <div className="emblem-inner"><ShieldCheck size={56} strokeWidth={1.4} /></div>
          </div>
          <div className="signal signal-top"><span className="signal-dot" /> Trust, made clearer</div>
          <div className="signal signal-bottom"><span className="signal-bars"><i /><i /><i /></span> Confidence through context</div>
          <span className="art-caption">A safer digital future starts with trust.</span>
        </div>
      </section>

      <section className="focus-strip" aria-label="Areas of focus">
        <span>Our focus</span>
        <div><i /> Digital confidence</div>
        <div><i /> Accessible information</div>
        <div><i /> African-led innovation</div>
      </section>

      <section className="about" id="about">
        <div className="section-heading">
          <p className="eyebrow">A foundation for digital trust</p>
          <h2>More understanding.<br /><span>Better decisions.</span></h2>
        </div>
        <div className="about-copy">
          <p>
            From messages and links to emerging digital assets, online choices can carry real
            consequences. We believe people deserve tools that make the unfamiliar easier to
            understand.
          </p>
          <p>
            TrustLayer Africa is an initiative focused on making digital trust more accessible.
            We’re shaping the foundation now, with local context and people at the heart of it.
          </p>
        </div>
      </section>

      <section className="principles" aria-label="Our principles">
        {principles.map(({ icon: Icon, title, description }, index) => (
          <article className="principle-card" key={title}>
            <div className="principle-top"><span>0{index + 1}</span><Icon size={21} /></div>
            <h3>{title}</h3>
            <p>{description}</p>
          </article>
        ))}
      </section>

      <footer>
        <a className="brand footer-brand" href="#top">
          <span className="brand-mark"><ShieldCheck size={19} /></span>
          <span>trustlayer<span className="brand-light">.africa</span></span>
        </a>
        <span>Digital trust, built with Africa in mind.</span>
        <span>© {new Date().getFullYear()} TrustLayer Africa</span>
      </footer>
    </main>
  );
}

export default App;
