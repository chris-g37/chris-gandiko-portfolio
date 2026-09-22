/* Editable project metadata.
 *
 * Bespoke project components (CityLedger, CuriousDictionary, SixtyMD) each
 * import one entry here so the copy — title, category, description, role,
 * status, metrics, links — stays in one place, even though the visual
 * markup for each is tailored to the project. Update copy here; touch the
 * .astro files only when the layout itself needs to change.
 */

export const cityLedger = {
  slug: "cityledger",
  num: "01",
  title: "Salem CityLedger",
  category: "Fetchmate product · Property operations",
  intro:
    "A municipal invoice-processing product I created inside Fetchmate after encountering the problem firsthand through client work.",
  body: [
    "CityLedger takes high-volume City of Johannesburg municipal invoices and turns them into structured, validated and reconciled reporting outputs — replacing repetitive capture with a review-led workflow.",
    "It isn't tied to one client. The system was designed to support this kind of work across property portfolios and future Fetchmate engagements.",
  ],
  scaleLine:
    "The workflow currently covers a mixed commercial and residential portfolio of nine Johannesburg properties, with 836 utility accounts and monthly batches exceeding 800 invoices. What used to be a long stretch of manual hours keying details out of individual PDFs is now automated — turning capture time into review time, and freeing the team to act on the data rather than type it.",
  stats: [
    { value: "800+", label: "Invoice PDFs per monthly batch" },
    { value: "836", label: "Utility accounts in the registry" },
    { value: "9", label: "Properties" },
  ],
  capabilities: [
    "Printed-total validation to the cent",
    "Full-precision VAT using 15/115",
    "Multi-code transaction classification",
    "Effective-date stamping",
    "Cross-batch mismatch detection",
    "Line-item + summary Excel outputs",
  ],
  flow: [
    { step: "01", label: "800+ PDFs" },
    { step: "02", label: "Extract + structure" },
    { step: "03", label: "Validate" },
    { step: "04", label: "Classify + reconcile" },
    { step: "05", label: "Reporting outputs" },
  ],
};

export const curiousDictionary = {
  slug: "curious-dictionary",
  num: "02",
  title: "Curious Dictionary",
  category: "Desktop application · Windows",
  heading: "A small annoyance that became a product.",
  body: [
    "Curious Dictionary started as a browser extension. The idea was simple: make looking something up feel less disruptive.",
    "It has since grown into a Windows desktop application. Press Ctrl+Shift+Space anywhere on your desktop and a minimal search bar appears at the top of the screen. Type a word, hit Enter, get a definition card. Press Escape and it disappears — nothing else on your desktop is touched.",
    "It lives in the system tray, remembers recent lookups, and follows the OS theme. Highlight a word in any Windows app and Ctrl+Shift+D pops the bar open with that word already looked up.",
  ],
  stack: [
    "Electron",
    "Windows",
    "Merriam-Webster API",
    "Global shortcuts",
    "System tray",
  ],
  links: [
    { href: "https://github.com/chris-g37/curious-dictionary-desktop", label: "Desktop repo ↗" },
    { href: "https://github.com/chris-g37/curious-dictionary", label: "Original extension ↗" },
  ],
};

export const sixtyMD = {
  slug: "60md",
  num: "03",
  title: "60MD",
  category: "Consumer product · Fetchmate venture",
  heading: "Building a product means more than writing the code.",
  body: [
    "60MD is an on-demand delivery product I'm developing under Fetchmate Chief Technologies, initially for the University of Zimbabwe.",
    "My role has covered the product direction, service model, user experience, business design and launch planning. The application development itself was contracted to an external developer.",
  ],
  meta: [
    {
      label: "Role",
      value: "Product direction · UX · service design · business model · launch",
    },
    { label: "Status", value: "Preparing for Google Play launch" },
    { label: "Launch market", value: "University of Zimbabwe" },
  ],
};
