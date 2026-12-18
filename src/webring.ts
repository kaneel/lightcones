(function() {
  const MEMBERS = new URL("./members.json", document.currentScript.src)
  const LOGO = new URL("./logo.webp", document.currentScript.src)
  const WEBRING_URL = new URL(document.currentScript.src)

  const rnd = mulberry32(Math.floor(Math.random() * 1000000));

  class WebRingComponent extends HTMLElement {
    constructor() {
      super();
      this.hostname = window.location.hostname;
      this.attachShadow({ mode: "open" })

      window.fetch(MEMBERS).then((res) => res.json()).then((data) => {
        this.members = data;
        this.currentIndex = this.members.findIndex((member) => new URL(member.url).hostname === this.hostname);

        if (this.currentIndex === -1 && this.hostname !== 'localhost') {
          return;
        }

        const previous = this.members[(this.currentIndex - 1 + this.members.length) % this.members.length];
        const next = this.members[(this.currentIndex + 1) % this.members.length];

        const withBorder = this.getAttribute('withBorder') === ''

        this.shadowRoot.innerHTML = `
          <style>
            :host { display:block }
            .webring {
              font-family: sans-serif;
              font-size: var(--font-size, 1.2rem);
              gap: 10px;
              align-items: center;
              position: relative;
              display: inline-flex;
              color: inherit;
              
              ${withBorder && `
                padding: 0.5rem 1rem;
                border: 1px solid var(--border-colour, currentColor);
                border-radius: 4px;`}
            }
            .webring:before {
              content: "~";
              z-index: -1;
              position: absolute;
              inset: 0;
              color: white;
              font-size: 20rem;
              font-weight: 100;
            }
            .webring-info p {
              margin: 0;
            }
            .logo {
              filter: var(--logo-filter, none);
              width: 40px;
              height: 40px;
              border-radius: 50%;
              overflow: hidden;
            }

            a, a:visited, a:active {
              font-size: var(--font-size, 1.2rem);
              text-decoration: none;
              color: var(--anchor-color, blue);
            }

            a:hover {
              color: var(--anchor-hover-color, purple);
            }
          
            .webring-actions {
              display: flex;
              gap: 5px;
              margin: 0;
              padding: 0;
              list-style: none;
              font-size: var(--font-size, 1.2rem);
              font-family: monospace;
              font-weight: bold;
            }
          </style>
          <div class="webring">
            <img class="logo" src="${LOGO}" alt="lightcones logo">
            <div class="webring-info">
              <p>part of the <a href="${WEBRING_URL}">lightcones webring</a></p>
              <ul class="webring-actions">
                <li><a class="random" href="#" id="random" title="no peeking! only click!">rnd</a></li>
                <li><a class="prev" href="${previous.url}" title="${previous.description}">&lt;&lt;</a></li>
                <li><a class="next" href="${next.url}" title="${next.description}">&gt;&gt;</a></li>
              </ul>
            </div>
          </div>
        `;

        this.shadowRoot.getElementById("random").addEventListener("click", (e) => {
          e.preventDefault();
          const random = this.members[Math.floor(rnd() * this.members.length)];
          window.location.href = random.url;
        })
      }).catch((err) => {
        console.error("Error loading members data:", err);
      });
    }
  }
  customElements.define("lightcones-webring", WebRingComponent);

  function mulberry32(a) {
    return function() {
      var t = a += 0x6D2B79F5;
      t = Math.imul(t ^ t >>> 15, t | 1);
      t ^= t + Math.imul(t ^ t >>> 7, t | 61);
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    }
  }
})();

