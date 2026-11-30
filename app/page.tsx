import Registration from "./registration";
import { Icon } from "./icons";

const programs = [
  ["4", "Orientation", "Introduction to industry practices", "Project development guidance", "Practical learning exposure"],
  ["8", "Extended orientation", "Deeper project development exposure", "Continued professional mentorship", "Portfolio-oriented project work", "Optional add-on: Project Pitch Analysis"],
];
const benefits = [
  ["◈", "Industry Mentorship", "Learn from professionals with real-world IT experience."],
  ["⌘", "Practical Exposure", "Understand how industry-level projects are approached."],
  ["⚡", "Modern Technologies", "Explore modern development tools and technologies."],
  ["▱", "Portfolio Development", "Understand how to build meaningful project experience."],
];
const faq = [
  ["Who can participate in this program?", "The program is designed for college students and aspiring developers interested in software development and practical industry exposure."],
  ["What is the difference between the 4-week and 8-week programs?", "Both introduce industry practices and project development. The 8-week option adds deeper project exposure, continued mentorship and portfolio-oriented project work."],
  ["What is Project Pitch Analysis?", "An add-on for students enrolled in the 8-week program who want to level up their project and pitch it."],
  ["Is prior programming knowledge required?", "Pending confirmation from Diona Digital Labs."],
  ["Will industry professionals provide mentorship?", "Yes. Yes. Aro Barath Chandru and Ashok Sai are the program’s industry mentors."],
  ["Will participants receive certification?", "UDYAM-registered certification will be provided subject to the program’s confirmed certification terms. The detailed terms are pending confirmation."],
  ["How do I complete registration?", "Choose a duration, fill in the registration form and submit it. The site displays a confirmation after saving your submission."],
  ["How will I receive confirmation after registering?", "You’ll see a confirmation on screen. Diona Digital Labs will contact you with further program details using the contact information you provide."],
];
const nav = [["Home","#home"],["About Program","#about"],["Mentorship","#mentor"],["Program Structure","#program"],["Perks","#perks"],["FAQ","#faq"]];
const perks = [
  ["file","Internship Offer Letter","Receive an official offer letter when you join the program."],
  ["check","Internship Completion Letter","Get a completion letter on successfully finishing your internship."],
  ["award","Project Completion Certificate","Earn a certificate recognising the project you complete."],
];
function Brand() { return <a href="#home" className="brand"><img className="logo-img" src="/logo.png" alt="" width={44} height={44}/><span>DIONA<span className="brand-sub">DIGITAL LABS</span></span></a>; }

export default function Home() {
  return <>
    <a className="skip" href="#home">Skip to content</a>
    <header><div className="wrap nav"><Brand/><nav aria-label="Main navigation">{nav.map(([label,href])=><a key={href} href={href}>{label}</a>)}</nav><a className="button small nav-cta" href="#register">Register Now</a><details className="mobile"><summary aria-label="Menu">☰</summary><nav aria-label="Mobile navigation">{nav.map(([label,href])=><a key={href} href={href}>{label}</a>)}<a href="#register">Register Now</a></nav></details></div></header>
    <main id="home">
      <section className="hero"><div className="wrap hero-grid">
        <div>
          <p className="eyebrow" data-enter="1">Organised by Diona Digital Labs</p>
          <h1 data-enter="2">Mentor-led project program <span>for college students</span></h1>
          <h2 className="hero-sub" data-enter="3">4 or 8 weeks of orientation and project development guidance from working IT professionals.</h2>
          <p>Get introduced to industry practices and learn how real software projects are built, with a mentor beside you.</p>
          <div className="durations" data-enter="4"><a href="#four-weeks"><strong>4 Weeks</strong><span>Orientation &amp; guidance</span></a><a href="#eight-weeks"><strong>8 Weeks</strong><span>Extended mentorship</span></a></div>
          <div className="actions"><a className="button" href="#register">Register Now</a><a className="button secondary" href="#about">See the program</a></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="orb"/><div className="orbit first"/><div className="orbit second"/><div className="core"><div/><div/><div/></div><span className="code code-one">&lt; / &gt;</span><span className="code code-two">｛ ｝</span><span className="code code-three">✦</span></div>
      </div></section>
      <section id="about" className="wrap section"><p className="eyebrow">Why this program</p><h2>What the program <em>covers.</em></h2><div className="grid four">{benefits.map(([icon,title,desc])=><article className="card" key={title}><span className="icon" aria-hidden="true">{icon}</span><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
      <section id="mentor" className="band"><div className="wrap section"><p className="eyebrow">Mentors</p><h2>Your industry <em>mentors.</em></h2><div className="mentor-list"><article className="mentor-card"><div className="portrait"><img src="/aro.webp" alt="Aro Barath Chandru, industry mentor" width={280} height={280} loading="lazy"/></div><h3>ARO BARATH CHANDRU</h3><p className="role">GenAI Software Developer at Hexaware</p><p>Industry mentor for Diona Digital Labs’ orientation and project development program. Explore how software projects are approached in a professional setting.</p></article><article className="mentor-card"><div className="portrait"><img src="/ashok.webp" alt="Ashok Sai, industry mentor" width={280} height={280} loading="lazy"/></div><h3>ASHOK SAI</h3><p className="role">AIML Engineer at ZGROW SOLUTIONS</p><p>Industry mentor for Diona Digital Labs’ orientation and project development program, guiding students on practical AI and ML project work.</p></article></div></div></section>
      <section id="program" className="wrap section"><p className="eyebrow">Program structure</p><h2>4-week and 8-week <em>programs.</em></h2><div className="grid two">{programs.map(([duration,...items])=><article id={duration==="4"?"four-weeks":"eight-weeks"} key={duration} className="card program"><p className="eyebrow">{duration === "4" ? "Orientation program" : "Extended program"}</p><h3>{duration} Weeks</h3><ul>{items.map(item=><li key={item}>{item}</li>)}</ul><a className="button" href={`?duration=${duration}#register`}>Choose the {duration}-week program</a></article>)}</div></section>
      <section className="band"><div className="wrap section"><p className="eyebrow">Registration process</p><h2>How registration <em>works.</em></h2><div className="grid four steps">{[["Explore the Program","#about"],["Select Your Duration","#program"],["Complete Registration","#register"],["Receive Program Communication","#faq"]].map(([step,href],i)=><a href={href} key={step}><span>0{i+1}</span>{step}</a>)}</div></div></section>
      <section id="perks" className="wrap section"><p className="eyebrow">Perks</p><h2>Perks <em>included.</em></h2><div className="grid three">{perks.map(([icon,title,desc])=><article className="card" key={title}><span className="icon" aria-hidden="true"><Icon name={icon}/></span><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
      <section id="addon" className="wrap section"><article className="card addon"><p className="eyebrow">Add-on · 8-week program</p><h2>Pitch your project <em>after week 8.</em></h2><h3>Project Pitch Analysis</h3><p>Available as an add-on for students enrolled in the 8-week program who want to take their project to the next level and pitch it.</p><a className="button" href="?duration=8#register">Choose the 8-Week Program</a></article></section>
      <section className="wrap section certificate"><div className="certificate-art" aria-hidden="true"><span>✧</span><i/><i/><b>◈</b></div><div><p className="eyebrow">Certification</p><h2>Program <em>certification.</em></h2><p>UDYAM-registered certification will be provided, subject to the program’s confirmed certification terms.</p></div></section>
      <section id="register" className="band"><div className="wrap section registration"><div><p className="eyebrow">Registration</p><h2>Register for the <em>program.</em></h2><p>Choose your program duration and tell us a little about yourself. Diona Digital Labs will use your details to process your registration and contact you about the program.</p></div><Registration/></div></section>
      <section id="faq" className="wrap section faq"><p className="eyebrow">FAQ</p><h2>Frequently asked <em>questions.</em></h2>{faq.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
      <section className="end"><div className="wrap section"><h2>Your ideas deserve <em>to be built.</em></h2><p>Take the first step towards understanding professional project development with Diona Digital Labs.</p><a className="button" href="#register">Register Now</a></div></section>
    </main>
    <footer className="wrap footer"><div><Brand/><p>Professional Mentor-Based Orientation &amp; Project Development Program</p><p>© {new Date().getUTCFullYear()} Diona Digital Labs</p></div><div>{nav.map(([label,href])=><a key={href} href={href}>{label}</a>)}</div><div><strong>Contact &amp; social</strong><p className="contact-line"><Icon name="mail" size={18}/><a href="mailto:trydiona@gmail.com">trydiona@gmail.com</a></p><p className="contact-line"><Icon name="phone" size={18}/><a href="tel:+918248272707">8248272707</a></p><p className="contact-line"><Icon name="linkedin" size={18}/><a href="https://www.linkedin.com/in/vaishnavi-s-486736229/" target="_blank" rel="noopener noreferrer">Organiser LinkedIn</a></p></div></footer>
  </>;
}
