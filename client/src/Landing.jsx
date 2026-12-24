import { useEffect, useRef, useState } from "react";
import "./landing.css";

const EMAIL = "geetikapanda4@gmail.com";
const STATUSES = ["To Do", "In Progress", "Done"];

export default function Landing({ onAuth }) {
  const root = useRef(null);
  const [step, setStep] = useState(0);
  const [priority, setPriority] = useState("High");

  useEffect(() => {
    const seen = new IntersectionObserver(
      (items) => items.forEach((i) => i.isIntersecting && i.target.classList.add("in")),
      { threshold: 0.2 }
    );
    root.current.querySelectorAll(".lp-reveal").forEach((el) => seen.observe(el));
    const onScroll = () => root.current.style.setProperty("--s", window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      seen.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function onMove(e) {
    root.current.style.setProperty("--x", e.clientX / window.innerWidth - 0.5);
    root.current.style.setProperty("--y", e.clientY / window.innerHeight - 0.5);
  }

  function send(e) {
    e.preventDefault();
    const { name, message } = Object.fromEntries(new FormData(e.target));
    const subject = encodeURIComponent(`BugBoard message from ${name}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${encodeURIComponent(message)}`;
  }

  return (
    <div className="lp" ref={root}>
      <nav className="lp-nav">
        <a className="lp-logo" href="#home">BugBoard</a>
        <div className="lp-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#contact">Contact</a>
        </div>
        <div className="lp-auth">
          <button className="lp-btn ghost" onClick={() => onAuth("login")}>Log in</button>
          <button className="lp-btn" onClick={() => onAuth("signup")}>Sign up</button>
        </div>
      </nav>

      <section id="home" className="lp-hero" onMouseMove={onMove}>
        <i className="shape circle" /><i className="shape square" /><i className="shape half" />
        <i className="shape ring" /><i className="shape pill" />
        <div className="lp-blob">
          <h1>Catch bugs before they multiply</h1>
          <p>A shared board where your team reports bugs, picks who fixes them and follows each one until it's done.</p>
          <button className="lp-btn dark" onClick={() => onAuth("signup")}>Start your board</button>
          <a className="lp-btn ghost" href="#features">See features</a>
        </div>
        <button className={`lp-ticket s${step}`} onClick={() => setStep((step + 1) % 3)}>
          <b>Login button not working</b>
          <span>{STATUSES[step]}</span>
          <small>{step === 2 ? "Squashed! Click to reopen" : "Click to move me"}</small>
        </button>
      </section>

      <section id="features" className="lp-features">
        <h2 className="lp-reveal">Everything a bug needs</h2>

        <div className="lp-row lp-reveal">
          <div className="lp-card art coral">
            <div className="faces"><i>G</i><i>A</i><i>+</i></div>
          </div>
          <div className="lp-card navy">
            <h3>Projects and teammates</h3>
            <p>Make a project and add people by email. Only members can see its bugs.</p>
          </div>
        </div>

        <div className="lp-row flip lp-reveal">
          <div className="lp-card orange">
            <h3>Priority and owner</h3>
            <p>Mark each bug Low, Medium or High and give it to one person, so nobody has to ask who's on it.</p>
            <div className="lp-picks">
              {["High", "Medium", "Low"].map((p) => (
                <button key={p} className="lp-try" aria-pressed={priority === p} onClick={() => setPriority(p)}>{p}</button>
              ))}
            </div>
          </div>
          <div className="lp-card art navy">
            <div className="chips">
              {["High", "Medium", "Low"].map((p) => <i key={p} className={priority === p ? "on" : ""}>{p}</i>)}
            </div>
          </div>
        </div>

        <div className="lp-row lp-reveal">
          <div className="lp-card art yellow">
            <div className="columns">
              <i /><i /><i />
            </div>
          </div>
          <div className="lp-card blue">
            <h3>Board, filters and comments</h3>
            <p>Move bugs from To Do to Done, filter by priority or person, and talk it through in comments.</p>
          </div>
        </div>
      </section>

      <section id="contact" className="lp-contact">
        <i className="orb one" /><i className="orb two" /><i className="orb three" />
        <form className="lp-glass lp-reveal" onSubmit={send}>
          <h2>Say hello</h2>
          <p>Found a bug in our bug tracker? Tell us.</p>
          <input name="name" placeholder="Your name" aria-label="Your name" required />
          <textarea name="message" rows={4} placeholder="Your message" aria-label="Your message" required />
          <button className="lp-btn">Write email</button>
        </form>
        <footer>
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="https://github.com/mydemonicarc/Bugboard" target="_blank" rel="noreferrer">GitHub</a>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </footer>
      </section>
    </div>
  );
}