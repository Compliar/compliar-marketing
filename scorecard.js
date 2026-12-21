// Compliar records scorecard: ten yes / sometimes / no questions.
// The score is simply the number of "yes" answers. Nothing is stored or sent
// unless the visitor chooses to ask for a walk-through at the end.
// "closes" lines describe what Compliar does; they never promise an audit pass.

const QUESTIONS = Object.freeze([
  {
    id: "find-recent",
    text: "Could you find any certificate from the last 12 months in under a minute?",
    closes:
      "Every certificate and report is kept against its site and its job, so you search the site and open it.",
  },
  {
    id: "find-old",
    text: "Could you find one from five years ago?",
    closes:
      "An issued certificate cannot be deleted, and certificates from your old system can be added to any customer or site.",
  },
  {
    id: "finish-on-site",
    text: "Do your engineers finish the certificate before they leave site?",
    closes:
      "Engineers complete the certificate on their phone on site, including where there is no signal.",
  },
  {
    id: "current-layout",
    text: "Are all your certificates laid out to the current British Standard?",
    closes:
      "The certificate templates are built around the British Standards, so the layout is right before you start. What goes on it is still down to you.",
  },
  {
    id: "overdue-visits",
    text: "Do you know today which maintenance visits are overdue?",
    closes:
      "Maintenance plans keep each visit's due date, so due and overdue visits are in one list.",
  },
  {
    id: "defect-quoted",
    text: "Is every defect you find followed up with a quote?",
    closes:
      "A defect logged on site becomes a quote request in the office, so work you found is work you price.",
  },
  {
    id: "edit-trail",
    text: "If a certificate is changed after issue, is there a record of who changed it and why?",
    closes:
      "Every edit to an issued certificate needs a reason, and it is logged against the job.",
  },
  {
    id: "instruments",
    text: "Are your test instruments and their calibration dates recorded in one place?",
    closes:
      "The equipment register holds each instrument and its calibration date, and fills them in on the certificate.",
  },
  {
    id: "customer-access",
    text: "Can your customers see their own records without ringing you?",
    closes:
      "Customers scan the site's QR log book or sign in to the customer portal. The portal is included from the Field plan upwards.",
  },
  {
    id: "software-spend",
    text: "Do you know what you pay each month, in total, for all your software?",
    closes:
      "One app, priced per user: from £15 a month plus VAT, which is about 50p a day.",
  },
]);

const ANSWERS = Object.freeze(["yes", "sometimes", "no"]);

const BANDS = Object.freeze([
  {
    min: 8,
    key: "standing-up",
    title: "Standing up",
    summary:
      "Your records are in good order. The one or two gaps below are worth closing before somebody asks.",
  },
  {
    min: 4,
    key: "thin-record",
    title: "Right work, thin record",
    summary:
      "The work is being done properly. The record behind it is where the risk is, and proving it is costing you time.",
  },
  {
    min: 0,
    key: "on-memory",
    title: "Running on memory",
    summary:
      "A lot of the business lives in people's heads, vans and phones. That is common in small businesses, and it is fixable.",
  },
]);

// answers: { [questionId]: "yes" | "sometimes" | "no" }
function scoreAnswers(answers) {
  const given = answers && typeof answers === "object" ? answers : {};
  let yes = 0;
  let answered = 0;
  const gaps = [];
  for (const q of QUESTIONS) {
    const a = given[q.id];
    if (!ANSWERS.includes(a)) continue;
    answered += 1;
    if (a === "yes") yes += 1;
    else gaps.push({ id: q.id, text: q.text, answer: a, closes: q.closes });
  }
  const complete = answered === QUESTIONS.length;
  const band = BANDS.find((b) => yes >= b.min);
  return {
    yes,
    answered,
    total: QUESTIONS.length,
    complete,
    band: complete ? band : null,
    gaps,
  };
}

const CompliarScorecard = { QUESTIONS, ANSWERS, BANDS, scoreAnswers };

if (typeof module !== "undefined") module.exports = CompliarScorecard;
if (typeof window !== "undefined") window.CompliarScorecard = CompliarScorecard;

if (typeof document !== "undefined") {
  (() => {
    const mount = document.querySelector("[data-scorecard]");
    if (!mount) return;

    // Same destinations as the demo form: email to enquiry@ and a CRM contact.
    const ENDPOINT = "https://api.web3forms.com/submit";
    const ACCESS_KEY = "00a6f18c-3054-40ab-8342-6d7598f91c09";
    const CRM_ENDPOINT =
      "https://api-eu1.hsforms.com/submissions/v3/integration/submit/149777494/0c40e3b2-d662-416a-b557-8b60f871a58c";

    const el = (tag, attrs = {}, text) => {
      const node = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
      if (text !== undefined) node.textContent = text;
      return node;
    };

    const form = el("form", { class: "sc-form", novalidate: "" });
    QUESTIONS.forEach((q, index) => {
      const set = el("fieldset", { class: "sc-q" });
      const legend = el("legend");
      legend.append(
        el("span", { class: "sc-num mono" }, String(index + 1).padStart(2, "0")),
        document.createTextNode(" " + q.text),
      );
      const row = el("div", { class: "sc-options" });
      for (const a of ANSWERS) {
        const id = `sc-${q.id}-${a}`;
        const label = el("label", { class: "sc-option", for: id });
        label.append(
          el("input", { type: "radio", name: q.id, id, value: a }),
          el("span", {}, a.charAt(0).toUpperCase() + a.slice(1)),
        );
        row.append(label);
      }
      set.append(legend, row);
      form.append(set);
    });

    const progress = el("p", { class: "sc-progress", "aria-live": "polite" });
    const submit = el(
      "button",
      { type: "submit", class: "btn btn-primary" },
      "See my result",
    );
    const actions = el("div", { class: "sc-actions" });
    actions.append(submit, progress);
    form.append(actions);

    const result = el("section", {
      class: "sc-result",
      hidden: "",
      tabindex: "-1",
      "aria-labelledby": "sc-result-title",
    });

    mount.replaceChildren(form, result);

    const readAnswers = () => {
      const out = {};
      for (const q of QUESTIONS) {
        const picked = form.querySelector(`input[name="${q.id}"]:checked`);
        if (picked) out[q.id] = picked.value;
      }
      return out;
    };

    const updateProgress = () => {
      const s = scoreAnswers(readAnswers());
      progress.textContent = s.complete
        ? "All ten answered."
        : `${s.answered} of ${s.total} answered.`;
    };
    form.addEventListener("change", updateProgress);
    updateProgress();

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const s = scoreAnswers(readAnswers());
      if (!s.complete) {
        const first = QUESTIONS.find((q) => !readAnswers()[q.id]);
        progress.textContent = `${s.answered} of ${s.total} answered. Please answer every question.`;
        const input = form.querySelector(`input[name="${first.id}"]`);
        if (input) input.focus();
        return;
      }
      renderResult(s);
    });

    function renderResult(s) {
      result.replaceChildren();
      result.append(
        el("p", { class: "sc-score mono" }, `${s.yes} / ${s.total}`),
        el("h2", { id: "sc-result-title" }, s.band.title),
        el("p", { class: "sc-summary" }, s.band.summary),
      );

      if (s.gaps.length) {
        result.append(el("h3", {}, "Your gaps, and what closes them"));
        const list = el("ul", { class: "sc-gaps" });
        for (const gap of s.gaps) {
          const item = el("li");
          item.append(
            el("strong", {}, gap.text),
            el(
              "span",
              { class: "sc-answer" },
              gap.answer === "sometimes" ? "You said: sometimes" : "You said: no",
            ),
            el("span", { class: "sc-closes" }, gap.closes),
          );
          list.append(item);
        }
        result.append(list);
      } else {
        result.append(
          el(
            "p",
            {},
            "Ten out of ten. If all of that lives in more than one system, the question left is what it costs you in time to keep it that way.",
          ),
        );
      }

      result.append(
        el(
          "p",
          { class: "sc-fine" },
          "This is a quick self-check on your own answers. It is not an audit and it is not advice on any standard.",
        ),
      );
      result.append(buildContact(s));
      result.hidden = false;
      result.focus();
      result.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function buildContact(s) {
      const box = el("div", { class: "sc-contact" });
      box.append(
        el("h3", {}, "Want to see how I would close those gaps?"),
        el(
          "p",
          {},
          "I'm Keiran. I have worked in the electrical, fire and security industry for 20 years and I still do. I show every company round Compliar myself: 15 minutes, a live walk-through on a demo account. I set each new company up myself too, so I take on four to eight a month.",
        ),
      );
      const cf = el("form", { class: "demo-form sc-contact-form", novalidate: "" });
      const grid = el("div", { class: "grid2" });
      const field = (name, labelText, type, autocomplete) => {
        const wrap = el("div");
        const id = `sc-contact-${name}`;
        wrap.append(
          el("label", { for: id }, labelText + " *"),
          el("input", { id, name, type, autocomplete, required: "" }),
        );
        return wrap;
      };
      grid.append(
        field("name", "Name", "text", "name"),
        field("company", "Company", "text", "organization"),
        field("email", "Work email", "email", "email"),
      );
      const hp = el("div", { class: "hp", "aria-hidden": "true" });
      const hpLabel = el("label", {}, "Leave this empty ");
      hpLabel.append(
        el("input", {
          type: "text",
          name: "botcheck",
          tabindex: "-1",
          autocomplete: "off",
        }),
      );
      hp.append(hpLabel);
      const error = el("div", { class: "demo-error", role: "alert", hidden: "" });
      const button = el(
        "button",
        { type: "submit", class: "btn btn-primary" },
        "Show me round",
      );
      const fine = el("p", { class: "fine" });
      fine.append(
        document.createTextNode(
          "Your score and the gaps above are sent with your details so I know where to start. We use them only to arrange your walk-through. See our ",
        ),
        el("a", { href: "/privacy/" }, "Privacy Policy"),
        document.createTextNode("."),
      );
      cf.append(grid, hp, error, button, fine);

      const thanks = () => {
        const card = el("div", { class: "demo-thanks", role: "status" });
        card.append(
          el("h3", {}, "Thanks. That's with me."),
          el("p", {}, "I'll get back to you as soon as possible."),
        );
        cf.replaceWith(card);
      };

      cf.addEventListener("submit", async (event) => {
        event.preventDefault();
        error.hidden = true;
        if (!cf.reportValidity()) return;
        if (cf.elements.botcheck.value) return thanks();
        const gapsText = s.gaps.length
          ? s.gaps.map((g) => `- ${g.text} (${g.answer})`).join("\n")
          : "None";
        const payload = {
          access_key: ACCESS_KEY,
          subject: `Compliar scorecard: ${s.yes}/${s.total} (${s.band.title})`,
          from_name: "Compliar website",
          request_type: "scorecard",
          name: cf.elements.name.value.trim(),
          company: cf.elements.company.value.trim(),
          email: cf.elements.email.value.trim(),
          score: `${s.yes} of ${s.total}`,
          result: s.band.title,
          gaps: gapsText,
          page: location.href,
        };
        button.disabled = true;
        button.textContent = "Sending…";
        try {
          const response = await fetch(ENDPOINT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify(payload),
          });
          const body = await response.json();
          if (!response.ok || !body.success)
            throw new Error(body.message || "Request failed");
          saveToCrm(payload);
          thanks();
        } catch (err) {
          error.textContent =
            "Sorry, that didn’t send. Please try again, or email enquiry@compliar.co.uk and we’ll get back to you as soon as possible.";
          error.hidden = false;
          button.disabled = false;
          button.textContent = "Show me round";
        }
      });

      box.append(cf);
      return box;
    }

    // Fire and forget: a CRM failure must never stop the email reaching us.
    function saveToCrm(payload) {
      try {
        const parts = payload.name.split(/\s+/);
        const firstname = parts.shift() || "";
        const fields = [
          { name: "firstname", value: firstname },
          { name: "lastname", value: parts.join(" ") },
          { name: "email", value: payload.email },
          { name: "company", value: payload.company },
          {
            name: "message",
            value: `Scorecard: ${payload.score} (${payload.result})\nGaps:\n${payload.gaps}\nPage: ${payload.page}`,
          },
        ];
        fetch(CRM_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fields,
            context: { pageUri: payload.page, pageName: document.title },
          }),
          keepalive: true,
        }).catch(() => {});
      } catch (e) {
        /* ignore */
      }
    }
  })();
}
