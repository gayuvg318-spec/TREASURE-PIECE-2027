/* Treasure Piece 2027 — client-side behaviour only (nothing is stored or sent). */
(function () {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---- Mobile menu + smooth scrolling for in-page links ---- */
  const burger = $("#burger"), links = $("#links");
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    burger.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
  });
  $$('a[href^="#"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
      links.classList.remove("open"); burger.classList.remove("open");
    })
  );

  /* ---- Nav background, active link, back-to-top ---- */
  const nav = $("#nav"), top = $("#top");
  const sections = $$("main section[id]");
  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 40);
    top.classList.toggle("show", y > 600);
    let current = "home";
    sections.forEach((s) => { if (y >= s.offsetTop - 120) current = s.id; });
    $$(".links a:not(.btn)").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
  }
  window.addEventListener("scroll", onScroll, { passive: true }); onScroll();
  top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---- Countdown to the fest (12 Mar 2027, 9:00) ---- */
  const fest = new Date("2027-03-12T09:00:00").getTime();
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
  function tick() {
    const diff = Math.max(0, fest - Date.now());
    $("#cd-d").textContent = pad(Math.floor(diff / 864e5));
    $("#cd-h").textContent = pad(Math.floor(diff / 36e5) % 24);
    $("#cd-m").textContent = pad(Math.floor(diff / 6e4) % 60);
    $("#cd-s").textContent = pad(Math.floor(diff / 1e3) % 60);
  }
  tick(); setInterval(tick, 1000);

  /* ---- Reveal cards on scroll ---- */
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("show"); io.unobserve(en.target); }
  }), { threshold: 0.15 });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = i * 0.1 + "s"; io.observe(el); });

  /* ---- Schedule data + tabs ---- */
  const schedule = {
    1: [["09:00", "Opening Ceremony — Set Sail!", "Main Auditorium"], ["10:30", "Code Combat: Round 1", "Lab Block A"], ["13:00", "Grand Line Hackathon Begins", "Innovation Hall"], ["16:00", "Pirate Arena Qualifiers", "Gaming Zone"]],
    2: [["09:30", "Franky's Workshop: Robo Race", "Robotics Arena"], ["11:00", "Code Combat: Semi-finals", "Lab Block A"], ["14:00", "Pirate Arena Quarter-finals", "Gaming Zone"], ["18:00", "Bonfire Night & Music", "Open Grounds"]],
    3: [["09:00", "Hackathon Final Pitches", "Innovation Hall"], ["11:30", "Robo War Finals", "Robotics Arena"], ["14:00", "Code Combat & Gaming Finals", "Main Auditorium"], ["17:00", "Treasure Ceremony — Prizes!", "Main Auditorium"]],
  };
  const timeline = $("#timeline");
  function renderDay(day) {
    timeline.innerHTML = schedule[day].map(([t, h, p], i) =>
      `<li style="animation-delay:${i * 0.08}s"><time>${t}</time><div><h4>${h}</h4><p>📍 ${p}</p></div></li>`).join("");
  }
  $$(".tab").forEach((tab) => tab.addEventListener("click", () => {
    $$(".tab").forEach((t) => { t.classList.remove("active"); t.setAttribute("aria-selected", "false"); });
    tab.classList.add("active"); tab.setAttribute("aria-selected", "true");
    renderDay(tab.dataset.day);
  }));
  renderDay(1);

  /* ---- Event card "Register" buttons pre-select the event ---- */
  $$("[data-event]").forEach((b) => b.addEventListener("click", () => {
    $("#event").value = b.dataset.event;
    $("#register").scrollIntoView({ behavior: "smooth" });
  }));

  /* ---- Registration form: client-side validation + confirmation ---- */
  const form = $("#form"), err = $("#error"), success = $("#success");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = { name: $("#name"), email: $("#email"), college: $("#college"), event: $("#event") };
    Object.values(f).forEach((el) => el.classList.remove("invalid"));
    const bad = [];
    if (!f.name.value.trim()) bad.push(f.name);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) bad.push(f.email);
    if (!f.college.value.trim()) bad.push(f.college);
    if (!f.event.value) bad.push(f.event);
    if (bad.length) {
      bad.forEach((el) => el.classList.add("invalid"));
      err.textContent = "Oi! Fill in every field correctly before setting sail.";
      bad[0].focus(); return;
    }
    err.textContent = "";
    $("#s-name").textContent = f.name.value.trim();
    $("#s-msg").textContent = `You're signed up for ${f.event.selectedOptions[0].text} representing ${f.college.value.trim()}. See you on the Grand Line!`;
    form.hidden = true; success.hidden = false;
  });
  $("#again").addEventListener("click", () => { form.reset(); success.hidden = true; form.hidden = false; });
})();
