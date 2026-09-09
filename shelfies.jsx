import { useState, useEffect, useRef } from "react";

/* ============================================================
   SHELFIES
   A social network shaped like a room. Your profile is a set
   of oak shelves holding the things you love. You visit other
   rooms, admire what's on the shelf, leave a note, or borrow a
   thing you love onto your own shelf.

   The room has a window. It follows the time of day where you
   are, and you can flip it: the sun sets, dusk washes the
   walls, the sconces warm up, and the dust in the sunbeam
   turns into fireflies.
   ============================================================ */

const KEY = "shelfies:state:v4";

const uid = () => Math.random().toString(36).slice(2, 9);
const clone = (o) => JSON.parse(JSON.stringify(o));
const keyOf = (r, s, i) => r + "|" + s + "|" + i;
const guessTheme = () => { const h = new Date().getHours(); return h >= 7 && h < 19 ? "day" : "night"; };

/* deterministic pseudo random so sprites sit the same every render */
const rnd = (i, salt) => { const x = Math.sin((i + 1) * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };

const CATS = {
  record: { label: "Record",  emoji: "💿", variant: "disc",  tint: "#c9b6d8" },
  book:   { label: "Book",    emoji: "📖", variant: "book",  tint: "#8fb3a6" },
  photo:  { label: "Someone", emoji: "🖼️", variant: "frame", tint: "#e0b3ad" },
  memory: { label: "Memory",  emoji: "🎟️", variant: "frame", tint: "#e5c197" },
  trophy: { label: "Trophy",  emoji: "🏆", variant: "def",   tint: "#dcc582" },
  plant:  { label: "Plant",   emoji: "🪴", variant: "def",   tint: "#a8c193" },
  game:   { label: "Game",    emoji: "🎲", variant: "def",   tint: "#adaacf" },
  travel: { label: "Travel",  emoji: "🧭", variant: "def",   tint: "#9dbcd4" },
  curio:  { label: "Curio",   emoji: "🔮", variant: "def",   tint: "#c4aecf" },
};
const catOf = (c) => CATS[c] || CATS.curio;

const SEED_ROOMS = [
  {
    id: "june", owner: "June Park", handle: "junereverb", loc: "San Francisco",
    color: "#8a4a9e", avatar: "🎧", admirers: 214,
    tagline: "Vinyl, strong tea, and the exact right song for the exact right moment.",
    now: "relearning the piano, badly and very happily",
    shelves: [
      { id: "j1", name: "Now Spinning", items: [
        { id: "j1a", category: "record", title: "Rumours", subtitle: "Fleetwood Mac, 1977", story: "The one I put on when I need everything to feel a little more golden. Side B, always.", admirers: 61,
          notes: [{ author: "marcusmakes", text: "Side B is a religious experience. Great shelf." }] },
        { id: "j1b", category: "record", title: "A Moon Shaped Pool", subtitle: "Radiohead", story: "Bought it the week I moved cities. It still smells faintly of that first apartment.", admirers: 34 },
        { id: "j1c", category: "record", title: "Blue", subtitle: "Joni Mitchell", story: "My mom's copy. I am not allowed to lose it, so naturally I play it constantly.", admirers: 52 },
        { id: "j1d", category: "record", title: "Voodoo", subtitle: "D'Angelo, 2000", emoji: "🎶", story: "For slow Sundays and cooking far too much food for two people.", admirers: 28 },
      ]},
      { id: "j2", name: "The Regulars", items: [
        { id: "j2a", category: "photo", title: "Mom and me", subtitle: "1998", emoji: "👩🏻‍🦳", story: "She taught me that a house isn't finished until there is music in it.", admirers: 44 },
        { id: "j2b", category: "photo", title: "Dae, my person", emoji: "🧑🏻", story: "Fourteen years of friendship and one shared record shelf we still argue about.", admirers: 30 },
        { id: "j2c", category: "photo", title: "Miso", emoji: "🐈", story: "Sits on the turntable lid. Reviews every album by sleeping through it.", admirers: 71 },
      ]},
      { id: "j3", name: "Small Joys", items: [
        { id: "j3a", category: "curio", title: "The good teacup", emoji: "🍵", story: "Chipped, perfect, holds exactly one honest cup.", admirers: 19 },
        { id: "j3b", category: "memory", title: "First show stub", subtitle: "2011", story: "Standing room, terrible sound, best night. I keep it folded in my wallet.", admirers: 22 },
        { id: "j3c", category: "curio", title: "Pressed camellia", emoji: "🌸", story: "From the tree outside my first place. It only ever bloomed once.", admirers: 26 },
      ]},
    ],
  },
  {
    id: "marcus", owner: "Marcus Webb", handle: "marcusmakes", loc: "Portland, Oregon",
    color: "#7c5330", avatar: "🪚", admirers: 167,
    tagline: "Dad first. I make things out of wood, and sometimes out of nothing, on weekends.",
    now: "building a bookshelf that is, ironically, taking forever",
    shelves: [
      { id: "m1", name: "The Crew", items: [
        { id: "m1a", category: "photo", title: "Nora", subtitle: "age 7", emoji: "👧🏽", story: "Runs the household. Do not question the ruling.", admirers: 40 },
        { id: "m1b", category: "photo", title: "Theo", subtitle: "age 4", emoji: "👦🏽", story: "Is fairly sure he is also a dog. We are letting it ride for now.", admirers: 38 },
        { id: "m1c", category: "photo", title: "Sam", emoji: "👩🏽", story: "Married up. Everyone agrees on this, including me.", admirers: 55 },
      ]},
      { id: "m2", name: "The Workshop", items: [
        { id: "m2a", category: "curio", title: "Grandpa's hand plane", emoji: "🛠️", story: "Older than me. Sharper than me. The first tool I ever held.", admirers: 33 },
        { id: "m2b", category: "trophy", title: "The wobbly first table", emoji: "🪑", story: "Three legs agree on the height. The fourth one is an artist.", admirers: 47 },
        { id: "m2c", category: "curio", title: "Safety glasses", emoji: "🥽", story: "Scratched to pieces. Kept every eye where it belongs. Worth it.", admirers: 12 },
      ]},
      { id: "m3", name: "Won and Kept", items: [
        { id: "m3a", category: "trophy", title: "First marathon", subtitle: "2019, 4:11", emoji: "🏅", story: "Slow. Finished. Cried at mile 24 and then again at the medal.", admirers: 29 },
        { id: "m3b", category: "trophy", title: "Nora's spelling ribbon", emoji: "🎗️", story: "Her win, my shelf. That is the deal in this house.", admirers: 41 },
      ]},
    ],
  },
  {
    id: "priya", owner: "Priya Nair", handle: "priyawanders", loc: "currently Lisbon",
    color: "#3a76a6", avatar: "🧭", admirers: 289,
    tagline: "Thirty-seven countries, forty-one houseplants, and one extremely tired backpack.",
    now: "keeping a fig tree alive in a rental, against all odds",
    shelves: [
      { id: "p1", name: "Where I've Been", items: [
        { id: "p1a", category: "travel", title: "Shell from Cascais", emoji: "🐚", story: "Picked it up the morning I decided to stay another month. Still might.", admirers: 58 },
        { id: "p1b", category: "travel", title: "Tokyo metro card", emoji: "🚉", story: "Ran the balance to zero in the best possible way. Keeping it forever.", admirers: 44 },
        { id: "p1c", category: "travel", title: "Peru bus ticket", emoji: "🎫", story: "Fourteen hours, one flat tire, three new friends. Would ride again.", admirers: 33 },
        { id: "p1d", category: "curio", title: "Sand jar", subtitle: "Zanzibar", emoji: "🏝️", story: "A spoonful from a beach I will probably never find on a map again.", admirers: 51 },
      ]},
      { id: "p2", name: "The Jungle", items: [
        { id: "p2a", category: "plant", title: "Monty the monstera", emoji: "🪴", story: "Moved apartments with me twice. Bigger than some of my furniture now.", admirers: 63,
          notes: [{ author: "theobuilds", text: "Monty is thriving. Mine would be a sad stick by now." }] },
        { id: "p2b", category: "plant", title: "Pothos, unkillable", emoji: "🌿", story: "I have tried to end it through neglect. It thanks me for the attention.", admirers: 40 },
        { id: "p2c", category: "plant", title: "The dramatic fern", emoji: "🌱", story: "Faints if I look at it wrong. We are working on the relationship.", admirers: 37 },
      ]},
      { id: "p3", name: "Comfort Objects", items: [
        { id: "p3a", category: "book", title: "The Dispossessed", subtitle: "Ursula K. Le Guin", story: "Read on six long flights. The spine is basically origami at this point.", admirers: 55 },
        { id: "p3b", category: "curio", title: "Nani's ring", emoji: "💍", story: "My grandmother's. I don't wear it. I just like knowing it is here.", admirers: 60 },
      ]},
    ],
  },
  {
    id: "theo", owner: "Theo Adeyemi", handle: "theobuilds", loc: "Austin, Texas",
    color: "#5a52b5", avatar: "🎲", admirers: 132,
    tagline: "Software by day, board games by night, dad jokes on a strict twenty-four-hour cycle.",
    now: "losing a co-op game to my six-year-old and loving every second",
    shelves: [
      { id: "t1", name: "On Rotation", items: [
        { id: "t1a", category: "game", title: "Catan", emoji: "🎲", story: "Has ended one friendship and started two relationships at this table.", admirers: 39 },
        { id: "t1b", category: "game", title: "Codenames", emoji: "🕵️", story: "The great equalizer. My mother-in-law is genuinely terrifying at it.", admirers: 31 },
        { id: "t1c", category: "game", title: "Chess set", emoji: "♟️", story: "A hand-me-down. Missing one pawn, replaced by a bottle cap since 2016.", admirers: 27 },
      ]},
      { id: "t2", name: "The Team", items: [
        { id: "t2a", category: "photo", title: "Lena", emoji: "👩🏾", story: "Reads the rules so that I don't have to. The real MVP of this house.", admirers: 46 },
        { id: "t2b", category: "photo", title: "Kofi", subtitle: "age 6", emoji: "👦🏾", story: "Cheats adorably and completely in the open. We allow it. For now.", admirers: 42 },
        { id: "t2c", category: "photo", title: "Biscuit", emoji: "🐕", story: "Eats at least one game piece a year. We consider it part of the scoring.", admirers: 58 },
      ]},
      { id: "t3", name: "Desk Things", items: [
        { id: "t3a", category: "curio", title: "The clacky keyboard", emoji: "⌨️", story: "Loud enough that Lena always knows exactly when I am procrastinating.", admirers: 22 },
        { id: "t3b", category: "curio", title: "Debugging duck", emoji: "🦆", story: "Has solved more bugs than most of my coworkers. No offense to them.", admirers: 35 },
        { id: "t3c", category: "curio", title: "Okayest Dad mug", emoji: "☕", story: "A gift. Aspirational, honestly. I am working toward it.", admirers: 19 },
      ]},
    ],
  },
];

const SEED_ACTIVITY = [
  { id: "s1", room: "priya", text: "added a shell from Cascais to Where I've Been", when: "2 hours ago" },
  { id: "s2", room: "june",  text: "borrowed The Dispossessed from @priyawanders", when: "4 hours ago" },
  { id: "s3", room: "marcus",text: "admired five things in @theobuilds's room", when: "6 hours ago" },
  { id: "s4", room: "june",  text: "added Blue by Joni Mitchell to Now Spinning", when: "yesterday" },
  { id: "s5", room: "priya", text: "started following @marcusmakes", when: "2 days ago" },
];

const defaultState = () => ({
  theme: guessTheme(),
  myRoom: {
    id: "you", owner: "You", handle: "you", loc: "add your city", color: "#6d7f6a",
    avatar: "🏡", admirers: 3,
    tagline: "This is your room. Put the things you love where people can see them.",
    now: "just moved in",
    shelves: [
      { id: "y1", name: "Starting Out", items: [
        { id: "y1a", category: "record", title: "Your first record", subtitle: "open me to write the story", story: "Every shelf starts with one thing that matters. Open me and make me yours.", admirers: 1, borrowedFrom: null },
        { id: "y1b", category: "book", title: "A book that changed you", story: "The one you press into people's hands. Open this to write why.", admirers: 1, borrowedFrom: null },
        { id: "y1c", category: "photo", title: "Someone you love", emoji: "💛", story: "Family, a friend, a pet. Add a photo of your people and put them on the shelf.", admirers: 1, borrowedFrom: null },
      ]},
      { id: "y2", name: "Someday Shelf", items: [] },
    ],
  },
  admired: {},
  notes: {},
  follows: [],
  activity: [],
});

/* ---------------------------- image handling ---------------------------- */
const shrinkImage = (file, max = 260) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onerror = () => reject(new Error("read"));
  reader.onload = () => {
    const img = new Image();
    img.onerror = () => reject(new Error("decode"));
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      resolve(c.toDataURL("image/jpeg", 0.74));
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});

function ImagePicker({ img, onPick, onClear, label = "Add a photo" }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const handle = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    setErr(""); setBusy(true);
    try { onPick(await shrinkImage(file)); }
    catch (x) { setErr("That file would not open. Try a jpg or png."); }
    setBusy(false);
  };
  return (
    <div className="picker-row">
      <input ref={ref} type="file" accept="image/*" onChange={handle} style={{ display: "none" }} />
      {img
        ? <span className="pick-thumb"><img alt="" src={img} /></span>
        : <span className="pick-thumb empty">no photo</span>}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="btn" onClick={() => ref.current && ref.current.click()} disabled={busy}>
          {busy ? "Loading" : (img ? "Replace photo" : label)}
        </button>
        {img && <button className="btn btn-quiet" onClick={onClear}>Remove</button>}
      </div>
      {err && <div className="warn">{err}</div>}
    </div>
  );
}

/* ---------------------------- icons ---------------------------- */
const sb = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round" };
const IconHome = () => (<svg {...sb}><path d="M4 10.6 12 4l8 6.6" /><path d="M6 9.5V19a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V9.5" /><path d="M10 20v-5h4v5" /></svg>);
const IconDoor = () => (<svg {...sb}><path d="M6 20V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v15" /><path d="M4 20h16" /><circle cx="13.6" cy="12.4" r=".9" fill="currentColor" stroke="none" /></svg>);
const IconLeaf = () => (<svg {...sb}><path d="M5 19c0-7 5-13 14-14 1 9-3 15-10 15-2 0-4-.4-4-1z" /><path d="M9 19c1-4 3-7 7-9" /></svg>);
const IconPlus = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>);
const IconBack = () => (<svg {...sb}><path d="M15 5l-7 7 7 7" /></svg>);
const IconX = () => (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>);
const IconPencil = () => (<svg {...sb}><path d="M4 20.5h4.2L20 8.7 15.3 4 3.5 15.8V20.5z" /><path d="M13.5 5.8 18.2 10.5" /></svg>);
const IconBorrow = () => (<svg {...sb}><path d="M9 7l-5 5 5 5" /><path d="M4 12h11a5 5 0 0 0 5-5" /></svg>);
const IconSun = () => (<svg {...sb}><circle cx="12" cy="12" r="4.1" /><path d="M12 3.2v1.9M12 18.9v1.9M3.2 12h1.9M18.9 12h1.9M5.9 5.9l1.3 1.3M16.8 16.8l1.3 1.3M18.1 5.9l-1.3 1.3M7.2 16.8l-1.3 1.3" /></svg>);
const IconMoon = () => (<svg {...sb}><path d="M20 14.5A8.2 8.2 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" /></svg>);
const Heart = ({ filled }) => (
  filled
    ? <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.4S3.6 15.5 2.4 9.6C1.7 6.3 3.8 4 6.5 4c1.9 0 3.3 1.1 4.1 2.4C11.5 5.1 12.9 4 14.8 4c2.7 0 4.8 2.3 4.1 5.6C17.7 15.5 12 20.4 12 20.4z" /></svg>
    : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"><path d="M12 20.4S3.6 15.5 2.4 9.6C1.7 6.3 3.8 4 6.5 4c1.9 0 3.3 1.1 4.1 2.4C11.5 5.1 12.9 4 14.8 4c2.7 0 4.8 2.3 4.1 5.6C17.7 15.5 12 20.4 12 20.4z" /></svg>
);

/* ---------------------------- styles ---------------------------- */
const CSS = `
.root{
  --col:600px;
  --serif:"Iowan Old Style","Palatino Linotype",Palatino,"Book Antiqua","Hoefler Text",Georgia,serif;
  --sans:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
  font-family:var(--sans);color:var(--text);-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;
}
.root.day{
  --wall-a:#e6dfcb;--wall-b:#d9d0b8;--wall-c:#cfc4a9;
  --text:#33291f;--text-2:#6f6151;--text-3:#9b8b78;
  --panel:rgba(255,252,244,.72);--panel-line:rgba(90,70,45,.16);--panel-2:rgba(255,252,244,.5);
  --wood-hi:#e0b378;--wood-top:#c9944f;--wood-face:#a97236;--wood-edge:#7d5023;--wood-grain:rgba(72,42,14,.14);
  --niche:#efe9db;--niche-2:#e2d9c6;
  --accent:#a2452f;--accent-soft:rgba(162,69,47,.12);
  --lamp:#c98a2c;--lamp-glow:rgba(255,196,102,0);
  --ink-btn:#3a2c1e;
}
.root.night{
  --wall-a:#241d1e;--wall-b:#1b1516;--wall-c:#151011;
  --text:#f2e8dc;--text-2:#b6a698;--text-3:#8a7a6d;
  --panel:rgba(52,42,38,.5);--panel-line:rgba(255,232,200,.12);--panel-2:rgba(52,42,38,.34);
  --wood-hi:#9a6f3e;--wood-top:#7f5629;--wood-face:#62401f;--wood-edge:#3f2712;--wood-grain:rgba(0,0,0,.26);
  --niche:#2a2220;--niche-2:#1f1917;
  --accent:#e07a5f;--accent-soft:rgba(224,122,95,.16);
  --lamp:#ffc46a;--lamp-glow:rgba(255,196,102,.5);
  --ink-btn:#f2e8dc;
}
*{box-sizing:border-box;}
.canvas{min-height:100vh;position:relative;overflow:hidden;
  background:
    radial-gradient(120% 70% at 50% 0%,var(--wall-a),transparent 62%),
    radial-gradient(90% 60% at 50% 108%,var(--wall-c),transparent 60%),
    repeating-linear-gradient(92deg,rgba(0,0,0,.022) 0 1px,transparent 1px 34px),
    var(--wall-b);
  transition:background 1.1s ease;}

/* top bar */
.topbar{position:sticky;top:0;z-index:34;background:var(--panel);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--panel-line);transition:background 1.1s ease,border-color 1.1s ease;}
.bar-in{max-width:var(--col);margin:0 auto;height:54px;display:flex;align-items:center;gap:12px;padding:0 18px;}
.wordmark{font-family:var(--serif);font-size:24px;letter-spacing:-.4px;font-weight:600;}
.spacer{margin-left:auto;}

/* theme switch */
.tswitch{position:relative;width:74px;height:32px;border-radius:999px;border:1px solid var(--panel-line);background:var(--panel-2);cursor:pointer;display:flex;align-items:center;padding:0 7px;justify-content:space-between;color:var(--text-3);transition:background 1.1s ease;}
.tswitch svg{width:15px;height:15px;position:relative;z-index:2;}
.tswitch .knob{position:absolute;top:3px;left:3px;width:26px;height:26px;border-radius:50%;background:var(--lamp);box-shadow:0 2px 6px rgba(0,0,0,.28),0 0 14px -2px var(--lamp-glow);transition:transform .5s cubic-bezier(.4,0,.2,1),background 1.1s ease;}
.root.night .tswitch .knob{transform:translateX(39px);}
.root.day .tswitch .sun-i{color:#4a3a26;}
.root.night .tswitch .moon-i{color:#3a2c1e;}
.top-portrait{cursor:pointer;}

.app{max-width:var(--col);margin:0 auto;padding-bottom:126px;position:relative;z-index:2;}

/* ---------- the wall scene ---------- */
.wall{position:relative;height:246px;overflow:hidden;}
.lightpool{position:absolute;top:0;width:230px;height:246px;pointer-events:none;transition:opacity 1.1s ease;
  background:radial-gradient(58% 44% at 50% 34%,rgba(255,198,120,.5),transparent 72%);}
.lightpool.l{left:-52px;} .lightpool.r{right:-52px;}
.root.day .lightpool{opacity:.16;} .root.night .lightpool{opacity:.9;}

/* window */
.win{position:absolute;left:50%;top:26px;transform:translateX(-50%);width:214px;height:170px;border-radius:106px 106px 6px 6px;
  border:9px solid var(--frame-c,#f2ebdd);overflow:hidden;
  box-shadow:0 20px 40px -20px rgba(30,18,6,.6),inset 0 0 0 1px rgba(0,0,0,.1);transition:border-color 1.1s ease;}
.root.day .win{--frame-c:#f7f1e3;}
.root.night .win{--frame-c:#4a3b33;}
.sky{position:absolute;inset:0;transition:background 1.4s ease;}
.root.day .sky{background:linear-gradient(180deg,#8fc4e8 0%,#bfdcf0 52%,#e9e3cf 100%);}
.root.night .sky{background:linear-gradient(180deg,#111a33 0%,#1c2747 58%,#2f3253 100%);}
.hills{position:absolute;left:-10%;right:-10%;bottom:0;height:44px;
  background:radial-gradient(60% 130% at 22% 100%,var(--hill) 0 60%,transparent 62%),radial-gradient(64% 150% at 76% 100%,var(--hill2) 0 60%,transparent 62%);transition:background 1.4s ease;}
.root.day .hills{--hill:#9db08a;--hill2:#89a07b;}
.root.night .hills{--hill:#1c2434;--hill2:#161d2b;}

.sun,.moon{position:absolute;left:50%;top:52px;margin-left:-23px;width:46px;height:46px;border-radius:50%;
  transition:transform 1.7s cubic-bezier(.42,0,.35,1),opacity 1.3s ease;}
.sun{background:radial-gradient(circle at 42% 38%,#fffce9,#ffd968 58%,#f5b73c);box-shadow:0 0 34px 10px rgba(255,214,110,.55);}
.moon{background:radial-gradient(circle at 62% 34%,#fdfaf0,#dfe2ea 62%,#b9bfd0);box-shadow:0 0 26px 6px rgba(206,216,240,.35);}
.moon::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 30% 62%,rgba(150,156,175,.5) 0 14%,transparent 15%),radial-gradient(circle at 64% 70%,rgba(150,156,175,.42) 0 9%,transparent 10%),radial-gradient(circle at 58% 30%,rgba(150,156,175,.36) 0 7%,transparent 8%);}
.root.day .sun{transform:translate(-34px,0);opacity:1;}
.root.night .sun{transform:translate(58px,150px);opacity:0;}
.root.day .moon{transform:translate(-64px,168px);opacity:0;}
.root.night .moon{transform:translate(34px,-6px);opacity:1;}

.star{position:absolute;width:2px;height:2px;border-radius:50%;background:#fff;transition:opacity 1.5s ease;}
.root.day .star{opacity:0;}
.root.night .star{opacity:.85;animation:twinkle 3.4s ease-in-out infinite;}
@keyframes twinkle{0%,100%{opacity:.28;}50%{opacity:.95;}}

.cloud{position:absolute;border-radius:999px;background:rgba(255,255,255,.92);filter:blur(.4px);transition:background 1.4s ease,opacity 1.4s ease;}
.cloud::before,.cloud::after{content:"";position:absolute;border-radius:999px;background:inherit;}
.root.night .cloud{background:rgba(150,160,190,.3);opacity:.7;}
.c1{width:60px;height:17px;top:44px;animation:drift 46s linear infinite;}
.c1::before{width:26px;height:26px;top:-12px;left:12px;}
.c1::after{width:18px;height:18px;top:-8px;left:34px;}
.c2{width:44px;height:13px;top:88px;animation:drift 64s linear infinite;animation-delay:-22s;}
.c2::before{width:20px;height:20px;top:-9px;left:9px;}
.c3{width:74px;height:19px;top:118px;animation:drift 82s linear infinite;animation-delay:-46s;opacity:.75;}
.c3::before{width:28px;height:28px;top:-12px;left:16px;}
@keyframes drift{from{transform:translateX(-90px);}to{transform:translateX(300px);}}

.bird{position:absolute;color:#6b6f63;transition:opacity 1s ease;}
.bird svg{width:13px;height:9px;}
.root.night .bird{opacity:0;}
.b1{top:62px;animation:fly 27s linear infinite;}
.b2{top:74px;animation:fly 27s linear infinite;animation-delay:-1.6s;}
@keyframes fly{0%{transform:translateX(-30px) translateY(0);opacity:0;}12%{opacity:.85;}50%{transform:translateX(120px) translateY(-12px);}88%{opacity:.85;}100%{transform:translateX(260px) translateY(6px);opacity:0;}}

.dusk{position:absolute;inset:0;pointer-events:none;opacity:0;
  background:linear-gradient(180deg,rgba(255,138,80,.1),rgba(255,150,70,.62) 55%,rgba(255,196,120,.8));}
.dusk.on{animation:duskpass 1.9s ease;}
@keyframes duskpass{0%{opacity:0;}42%{opacity:1;}100%{opacity:0;}}

.sill{position:absolute;left:50%;transform:translateX(-50%);top:194px;width:246px;height:12px;border-radius:3px;
  background:linear-gradient(180deg,var(--wood-top),var(--wood-face) 55%,var(--wood-edge));
  box-shadow:0 8px 14px -8px rgba(30,18,6,.7);transition:background 1.1s ease;}
.sill-plant{position:absolute;left:50%;margin-left:62px;top:160px;font-size:26px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3));}
.root.night .sill-plant{filter:drop-shadow(0 2px 3px rgba(0,0,0,.5)) brightness(.74);}

/* sconces */
.sconce{position:absolute;top:44px;border:0;background:none;padding:0;cursor:pointer;width:56px;}
.sconce.l{left:16px;} .sconce.r{right:16px;}
.sconce-plate{width:16px;height:34px;border-radius:8px;background:linear-gradient(180deg,#c9a86a,#8d6c3a);margin:0 auto;box-shadow:0 3px 6px rgba(0,0,0,.3);}
.sconce-arm{width:5px;height:16px;background:linear-gradient(90deg,#b2914f,#8a6a38);margin:0 auto;}
.shade{position:relative;width:52px;height:30px;margin:0 auto;border-radius:4px 4px 22px 22px;
  background:linear-gradient(180deg,var(--shade-a),var(--shade-b));border:1px solid rgba(80,55,20,.35);
  box-shadow:inset 0 -6px 10px rgba(255,190,110,.35);transition:background 1.1s ease,box-shadow 1.1s ease;}
.root.day .shade{--shade-a:#e8d9b4;--shade-b:#cdb98c;}
.root.night .shade{--shade-a:#ffe2ab;--shade-b:#f0bf6c;box-shadow:inset 0 -8px 14px rgba(255,180,80,.7),0 0 26px 4px rgba(255,186,92,.5);}
.bulb{position:absolute;left:50%;bottom:-7px;transform:translateX(-50%);width:34px;height:14px;border-radius:50%;
  background:radial-gradient(50% 90% at 50% 0%,var(--lamp),transparent 72%);transition:opacity 1.1s ease;}
.root.day .bulb{opacity:.25;} .root.night .bulb{opacity:1;animation:flicker 5.5s ease-in-out infinite;}
@keyframes flicker{0%,100%{opacity:1;}44%{opacity:.86;}61%{opacity:1;}72%{opacity:.92;}}
.sconce-hint{font-size:10.5px;color:var(--text-3);text-align:center;margin-top:8px;opacity:0;transition:opacity .2s;}
.sconce:hover .sconce-hint,.sconce:focus-visible .sconce-hint{opacity:1;}

/* sunbeams and sprites */
.ambience{position:fixed;inset:0;pointer-events:none;z-index:1;overflow:hidden;}
.beam{position:absolute;top:-90px;left:50%;width:96px;height:150vh;transform-origin:top center;
  background:linear-gradient(180deg,rgba(255,232,175,.5),rgba(255,232,175,.13) 42%,transparent 78%);
  filter:blur(7px);transition:opacity 1.3s ease;}
.beam1{transform:translateX(-190px) rotate(15deg);}
.beam2{transform:translateX(-70px) rotate(19deg);width:58px;}
.beam3{transform:translateX(46px) rotate(23deg);width:38px;opacity:.6;}
.root.night .beam{opacity:0;}
.mote{position:absolute;border-radius:50%;}
.root.day .mote{background:rgba(255,250,232,.95);box-shadow:0 0 5px rgba(255,240,190,.9);}
.root.night .mote{background:#ffd479;box-shadow:0 0 9px 2px rgba(255,190,90,.75);}
.root.night .mote{animation-name:bob,glow!important;}
@keyframes float{0%{transform:translate(0,0);}50%{transform:translate(26px,-46px);}100%{transform:translate(-14px,-96px);}}
@keyframes bob{0%{transform:translate(0,0);}33%{transform:translate(30px,-28px);}66%{transform:translate(-22px,-52px);}100%{transform:translate(12px,-84px);}}
@keyframes glow{0%,100%{opacity:.15;}50%{opacity:1;}}

/* ---------- profile ---------- */
.profile{padding:6px 20px 4px;position:relative;z-index:3;}
.profile-top{display:flex;gap:18px;align-items:flex-start;}
.portrait{position:relative;padding:7px;border-radius:4px;flex:0 0 auto;
  background:linear-gradient(150deg,var(--wood-top),var(--wood-face) 60%,var(--wood-edge));
  box-shadow:0 10px 20px -12px rgba(30,18,6,.75),inset 0 1px 0 rgba(255,255,255,.28);
  transform:rotate(-1.6deg);transition:background 1.1s ease;}
.portrait .mat{background:var(--niche);border-radius:2px;padding:5px;transition:background 1.1s ease;}
.portrait .glass{width:74px;height:74px;border-radius:2px;display:grid;place-items:center;overflow:hidden;
  background:linear-gradient(160deg,rgba(255,255,255,.3),transparent 46%),var(--pc);}
.portrait img{width:100%;height:100%;object-fit:cover;display:block;}
.portrait .hook{position:absolute;top:-9px;left:50%;width:2px;height:9px;background:var(--text-3);transform:translateX(-50%);}
.profile-name{font-family:var(--serif);font-size:26px;letter-spacing:-.4px;line-height:1.1;}
.profile-handle{color:var(--text-2);font-size:13.5px;margin-top:5px;}
.profile-bio{font-family:var(--serif);font-size:16.5px;line-height:1.5;margin-top:11px;color:var(--text);max-width:46ch;}
.profile-now{margin-top:12px;font-size:13px;color:var(--text-2);display:flex;gap:8px;align-items:center;}
.now-dot{width:7px;height:7px;border-radius:50%;background:var(--lamp);box-shadow:0 0 8px var(--lamp-glow);flex:0 0 auto;}
.tally{font-size:13px;color:var(--text-2);margin-top:14px;}
.tally b{color:var(--text);font-weight:600;}
.profile-actions{display:flex;gap:8px;margin-top:16px;}

/* buttons */
.btn{border:1px solid var(--panel-line);background:var(--panel);padding:10px 15px;border-radius:12px;font-weight:600;font-size:13.5px;cursor:pointer;color:var(--text);display:inline-flex;align-items:center;gap:7px;font-family:inherit;transition:background .16s,border-color .16s,transform .05s,color .16s;}
.btn:hover{background:var(--panel-2);border-color:var(--text-3);}
.btn:active{transform:scale(.99);}
.btn-primary{background:var(--ink-btn);border-color:var(--ink-btn);color:var(--wall-a);}
.btn-primary:hover{background:var(--ink-btn);filter:brightness(1.14);}
.btn-quiet{background:transparent;border-color:transparent;color:var(--text-2);}
.btn-quiet:hover{background:var(--panel-2);border-color:transparent;color:var(--text);}
.btn:disabled{opacity:.45;cursor:not-allowed;}
.btn svg{width:16px;height:16px;}
.backbtn{display:inline-flex;align-items:center;gap:5px;background:none;border:0;color:var(--text-2);font-size:13.5px;font-weight:600;cursor:pointer;padding:14px 20px 0;font-family:inherit;}
.backbtn:hover{color:var(--text);}
.backbtn svg{width:17px;height:17px;}

/* ---------- shelves ---------- */
.shelf{margin-top:24px;position:relative;z-index:3;}
.shelf-head{display:flex;align-items:baseline;gap:9px;padding:0 20px 0;}
.shelf-name{font-family:var(--serif);font-size:19px;letter-spacing:-.2px;}
.shelf-count{font-size:12px;color:var(--text-3);}
.shelf-scroll{overflow-x:auto;overflow-y:hidden;-webkit-overflow-scrolling:touch;scrollbar-width:none;}
.shelf-scroll::-webkit-scrollbar{display:none;}
.shelf-track{display:inline-flex;align-items:flex-end;gap:26px;min-width:100%;padding:40px 22px 58px;position:relative;}
/* shadow the plank throws on the wall */
.shelf-track::before{content:"";position:absolute;left:26px;right:26px;bottom:26px;height:16px;border-radius:50%;
  background:radial-gradient(52% 62% at 50% 30%,rgba(40,22,6,.34),transparent 74%);filter:blur(4px);}
/* the plank itself */
.shelf-track::after{content:"";position:absolute;left:12px;right:12px;bottom:42px;height:16px;border-radius:2px 2px 6px 6px;
  background:
    repeating-linear-gradient(90deg,var(--wood-grain) 0 1px,transparent 1px 7px),
    repeating-linear-gradient(88deg,rgba(255,255,255,.05) 0 2px,transparent 2px 23px),
    linear-gradient(180deg,var(--wood-hi) 0 2px,var(--wood-top) 2px 5px,var(--wood-face) 5px 13px,var(--wood-edge) 13px 100%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.34),inset -2px 0 3px rgba(0,0,0,.16),inset 2px 0 3px rgba(0,0,0,.16),0 3px 5px -2px rgba(20,10,0,.4);
  transition:background 1.1s ease;}

/* objects */
.item{position:relative;flex:0 0 auto;background:none;border:0;cursor:pointer;padding:0;font-family:inherit;display:block;
  animation:place .45s ease both;}
@keyframes place{from{opacity:0;transform:translateY(-7px);}to{opacity:1;transform:none;}}
.thing-wrap{position:relative;display:block;}
.contact{position:absolute;left:50%;bottom:-5px;transform:translateX(-50%);width:78%;height:9px;border-radius:50%;
  background:radial-gradient(50% 60% at 50% 40%,rgba(30,16,2,.5),transparent 72%);filter:blur(2px);transition:width .2s,opacity .2s;}
.item:hover .contact{width:60%;opacity:.6;}
.thing{position:relative;transition:transform .22s cubic-bezier(.25,.8,.3,1),box-shadow .22s;}
.item:hover .thing{transform:translateY(-7px);}

/* record */
.thing.disc{width:80px;height:80px;border-radius:50%;
  background:radial-gradient(circle at 50% 50%,#2a2422 0 17%,transparent 17.5%),
    repeating-radial-gradient(circle at 50% 50%,rgba(255,255,255,.055) 0 1px,transparent 1px 3px),
    radial-gradient(circle at 34% 28%,#4a423e,#1a1614 72%);
  box-shadow:0 8px 14px -8px rgba(20,10,0,.8),inset 0 0 0 1px rgba(255,255,255,.08);}
.disc-label{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:34px;height:34px;border-radius:50%;
  display:grid;place-items:center;overflow:hidden;background:var(--tint);box-shadow:inset 0 0 0 1px rgba(0,0,0,.18);}
.disc-label img{width:100%;height:100%;object-fit:cover;}
.disc-label span{font-size:17px;}
.disc-hole{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:6px;height:6px;border-radius:50%;background:var(--niche);z-index:2;}

/* book */
.thing.book{width:44px;height:98px;border-radius:2px 5px 5px 2px;overflow:hidden;
  background:linear-gradient(90deg,rgba(0,0,0,.22) 0 3px,transparent 3px),linear-gradient(170deg,color-mix(in srgb,var(--tint) 78%,#4b3b2a),var(--tint));
  box-shadow:0 8px 14px -8px rgba(20,10,0,.75),inset -3px 0 4px rgba(0,0,0,.18);display:grid;place-items:center;}
.book-title{writing-mode:vertical-rl;font-family:var(--serif);font-size:11.5px;color:#2c231a;letter-spacing:.2px;max-height:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.9;}
.book-bands{position:absolute;left:0;right:0;top:11px;height:1px;background:rgba(0,0,0,.22);box-shadow:0 4px 0 rgba(0,0,0,.16),0 62px 0 rgba(0,0,0,.16),0 66px 0 rgba(0,0,0,.22);}
.thing.book img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;}

/* framed photo */
.thing.frame{padding:5px;border-radius:3px;
  background:linear-gradient(150deg,var(--wood-top),var(--wood-face) 58%,var(--wood-edge));
  box-shadow:0 9px 15px -9px rgba(20,10,0,.8),inset 0 1px 0 rgba(255,255,255,.3);}
.thing.frame .fmat{background:var(--niche);padding:4px;border-radius:1px;}
.thing.frame .fglass{width:66px;height:66px;display:grid;place-items:center;overflow:hidden;background:var(--tint);
  box-shadow:inset 0 0 12px rgba(0,0,0,.14);}
.thing.frame .fglass img{width:100%;height:100%;object-fit:cover;display:block;}
.thing.frame .fglass span{font-size:31px;}

/* generic object */
.thing.def{width:76px;height:76px;border-radius:13px;display:grid;place-items:center;overflow:hidden;
  background:linear-gradient(180deg,rgba(255,255,255,.42),rgba(255,255,255,0) 62%),var(--tint);
  border:1px solid rgba(60,40,16,.14);
  box-shadow:0 9px 15px -9px rgba(20,10,0,.7),inset 0 1px 0 rgba(255,255,255,.5);}
.thing.def span{font-size:35px;}
.thing.def img{width:100%;height:100%;object-fit:cover;}
.root.night .thing.def,.root.night .thing.frame .fglass,.root.night .disc-label{filter:brightness(.84) saturate(.94);}

/* caption sits on the wall under the plank */
.cap{position:absolute;left:50%;bottom:-54px;transform:translateX(-50%);width:112px;text-align:center;}
.cap-t{font-size:12.5px;font-weight:600;color:var(--text);line-height:1.25;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.cap-s{font-size:11px;color:var(--text-3);display:block;margin-top:1px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.heart{position:absolute;top:-9px;right:-9px;width:27px;height:27px;border-radius:50%;background:var(--panel);backdrop-filter:blur(6px);border:1px solid var(--panel-line);display:grid;place-items:center;cursor:pointer;z-index:3;color:var(--text-3);transition:transform .12s,background .16s,color .16s;}
.heart:hover{transform:scale(1.1);color:var(--accent);}
.heart.on{background:var(--accent);border-color:var(--accent);color:#fff;}
.heart svg{width:14px;height:14px;}
.borrowed{position:absolute;top:-9px;left:-9px;width:23px;height:23px;border-radius:50%;background:var(--panel);border:1px solid var(--panel-line);color:var(--lamp);display:grid;place-items:center;z-index:3;}
.borrowed svg{width:12px;height:12px;}
.del{position:absolute;bottom:-8px;right:-10px;background:#a33c2c;color:#fff;border:2px solid var(--wall-b);border-radius:50%;width:23px;height:23px;display:grid;place-items:center;cursor:pointer;z-index:4;}
.del svg{width:11px;height:11px;}
.add-thing{width:76px;height:76px;border-radius:13px;border:1.5px dashed var(--text-3);display:grid;place-items:center;color:var(--text-3);transition:color .2s,border-color .2s,transform .22s;}
.add-thing svg{width:22px;height:22px;}
.item:hover .add-thing{color:var(--accent);border-color:var(--accent);transform:translateY(-6px);}
.emptyshelf{font-family:var(--serif);color:var(--text-3);font-size:14.5px;padding:22px 0;}

/* discover */
.screen-title{padding:20px 20px 2px;position:relative;z-index:3;}
.screen-title h1{font-family:var(--serif);font-size:30px;letter-spacing:-.5px;margin:0;font-weight:600;}
.screen-title p{color:var(--text-2);font-size:14.5px;line-height:1.55;margin:8px 0 0;max-width:48ch;}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:15px;padding:16px 20px 0;position:relative;z-index:3;}
.room-card{background:var(--panel);border:1px solid var(--panel-line);border-radius:16px;padding:12px;cursor:pointer;transition:background .18s,transform .12s,box-shadow .18s;box-shadow:0 12px 26px -22px rgba(30,18,6,.6);}
.room-card:hover{transform:translateY(-2px);box-shadow:0 18px 30px -20px rgba(30,18,6,.7);}
.mini{background:var(--niche-2);border-radius:11px;padding:16px 10px 0;overflow:hidden;transition:background 1.1s ease;}
.mini-track{display:flex;gap:11px;align-items:flex-end;justify-content:center;position:relative;padding-bottom:15px;}
.mini-track::after{content:"";position:absolute;left:6px;right:6px;bottom:0;height:7px;border-radius:2px;
  background:linear-gradient(180deg,var(--wood-top),var(--wood-face) 58%,var(--wood-edge));}
.mini-thing{width:38px;height:38px;border-radius:9px;display:grid;place-items:center;font-size:19px;overflow:hidden;
  background:linear-gradient(180deg,rgba(255,255,255,.4),transparent 60%),var(--tint);box-shadow:0 5px 8px -6px rgba(20,10,0,.7);}
.mini-thing img{width:100%;height:100%;object-fit:cover;}
.rc-foot{display:flex;align-items:center;gap:9px;margin-top:13px;padding:0 2px;}
.rc-av{width:32px;height:32px;border-radius:3px;padding:2px;flex:0 0 auto;background:linear-gradient(150deg,var(--wood-top),var(--wood-edge));}
.rc-av span{display:grid;place-items:center;width:100%;height:100%;font-size:15px;background:var(--pc);border-radius:1px;overflow:hidden;}
.rc-av img{width:100%;height:100%;object-fit:cover;}
.rc-name{font-weight:600;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.rc-handle{color:var(--text-3);font-size:12px;}
.rc-bio{font-family:var(--serif);font-size:13.5px;line-height:1.45;color:var(--text-2);margin:10px 2px 0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;}
.rc-meta{display:flex;gap:12px;margin:9px 2px 2px;font-size:12px;color:var(--text-3);}

/* updates */
.feed{padding:8px 20px 0;position:relative;z-index:3;}
.feed-item{display:flex;gap:12px;align-items:center;padding:14px 0;border-bottom:1px solid var(--panel-line);}
.feed-txt{font-size:14px;line-height:1.45;color:var(--text-2);}
.feed-txt b{color:var(--text);font-weight:600;}
.when{color:var(--text-3);font-size:12px;margin-top:3px;}
.follow-tag{color:var(--accent);}

/* sheet */
.sheet-overlay{position:fixed;inset:0;background:rgba(24,14,4,.5);backdrop-filter:blur(3px);z-index:50;display:flex;justify-content:center;align-items:flex-end;animation:fade .2s ease;}
@keyframes fade{from{opacity:0;}to{opacity:1;}}
.sheet{width:100%;max-width:var(--col);border-radius:22px 22px 0 0;max-height:92vh;overflow:auto;padding-bottom:30px;
  background:
    radial-gradient(120% 60% at 50% 0%,var(--wall-a),transparent 60%),var(--wall-b);
  border-top:1px solid var(--panel-line);box-shadow:0 -22px 50px -18px rgba(20,10,0,.6);
  animation:slideup .3s cubic-bezier(.2,.85,.25,1);}
@keyframes slideup{from{transform:translateY(100%);}to{transform:none;}}
.grabber{width:38px;height:5px;border-radius:3px;background:var(--text-3);opacity:.5;margin:10px auto 2px;}
.sheet-head{padding:12px 22px 18px;display:flex;gap:16px;align-items:flex-start;}
.sheet-body{padding:0 22px;}
.xbtn{margin-left:auto;border:1px solid var(--panel-line);background:var(--panel);width:32px;height:32px;border-radius:50%;cursor:pointer;color:var(--text-2);display:grid;place-items:center;flex:0 0 auto;}
.xbtn:hover{color:var(--text);}
.xbtn svg{width:15px;height:15px;}
.sheet-title{font-family:var(--serif);font-size:22px;letter-spacing:-.3px;line-height:1.15;}
.chipline{display:flex;gap:8px;align-items:center;margin-top:10px;flex-wrap:wrap;}
.cchip{font-size:12px;font-weight:600;border-radius:999px;padding:4px 11px;display:inline-flex;gap:6px;align-items:center;background:var(--panel);border:1px solid var(--panel-line);color:var(--text-2);}
.cchip .dot{width:7px;height:7px;border-radius:50%;flex:0 0 auto;}
.story{font-family:var(--serif);font-size:17px;line-height:1.6;margin:2px 0 0;color:var(--text);}
.row{display:flex;align-items:center;gap:13px;margin-top:20px;padding-top:17px;border-top:1px solid var(--panel-line);flex-wrap:wrap;}
.admire-btn{border:1.5px solid var(--accent);color:var(--accent);background:transparent;border-radius:999px;padding:9px 18px;font-weight:600;cursor:pointer;display:inline-flex;gap:8px;align-items:center;font-family:inherit;font-size:14px;transition:background .16s,color .16s;}
.admire-btn:hover{background:var(--accent-soft);}
.admire-btn.on{background:var(--accent);color:#fff;}
.admire-btn svg{width:15px;height:15px;}
.muted{color:var(--text-2);font-size:13.5px;}
.notes{margin-top:20px;padding-top:17px;border-top:1px solid var(--panel-line);}
.note{background:var(--panel);border:1px solid var(--panel-line);border-radius:13px;padding:11px 14px;margin-top:8px;font-size:14px;line-height:1.45;color:var(--text-2);}
.note b{color:var(--accent);font-weight:600;}
.pickshelf{background:var(--panel);border:1px solid var(--panel-line);border-radius:14px;padding:14px;}

/* forms */
.label{font-size:13px;font-weight:700;margin-bottom:9px;display:block;color:var(--text);}
.input,.textarea{width:100%;border:1px solid var(--panel-line);background:var(--panel);border-radius:12px;padding:12px 14px;font-size:15px;color:var(--text);font-family:inherit;transition:border-color .16s,background .16s;}
.input::placeholder,.textarea::placeholder{color:var(--text-3);}
.input:focus,.textarea:focus{background:var(--panel-2);border-color:var(--accent);outline:none;}
.textarea{min-height:86px;resize:vertical;line-height:1.5;font-family:var(--serif);font-size:16px;}
.chips{display:flex;flex-wrap:wrap;gap:8px;}
.chip{border:1px solid var(--panel-line);background:var(--panel);border-radius:999px;padding:8px 14px;font-size:13.5px;font-weight:600;color:var(--text-2);cursor:pointer;display:inline-flex;gap:7px;align-items:center;font-family:inherit;transition:.15s;}
.chip:hover{color:var(--text);border-color:var(--text-3);}
.chip.sel{border-color:var(--accent);background:var(--accent-soft);color:var(--text);}
.chip .cdot{width:8px;height:8px;border-radius:50%;flex:0 0 auto;}
.field{margin-top:18px;}
.picker-row{display:flex;gap:12px;align-items:center;flex-wrap:wrap;}
.pick-thumb{width:56px;height:56px;border-radius:8px;overflow:hidden;flex:0 0 auto;display:grid;place-items:center;background:var(--panel);border:1px solid var(--panel-line);font-size:10.5px;color:var(--text-3);text-align:center;}
.pick-thumb img{width:100%;height:100%;object-fit:cover;display:block;}
.warn{font-size:12.5px;color:var(--accent);width:100%;}

.hint{margin:28px 20px 0;font-family:var(--serif);color:var(--text-2);font-size:15px;line-height:1.55;background:var(--panel);border:1px solid var(--panel-line);border-radius:14px;padding:15px 17px;position:relative;z-index:3;}
.hint b{color:var(--text);font-weight:600;}
.load{min-height:70vh;display:grid;place-items:center;font-family:var(--serif);color:var(--text-2);font-size:17px;}

/* bottom nav */
.bottomnav{position:fixed;left:0;right:0;bottom:0;z-index:34;background:var(--panel);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);border-top:1px solid var(--panel-line);transition:background 1.1s ease;}
.bottomnav-in{max-width:var(--col);margin:0 auto;display:flex;justify-content:space-around;padding:8px 12px calc(9px + env(safe-area-inset-bottom));}
.navbtn{border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:4px;cursor:pointer;color:var(--text-3);font-size:11px;font-weight:600;padding:3px 14px;font-family:inherit;transition:color .16s;}
.navbtn:hover{color:var(--text-2);}
.navbtn.active{color:var(--text);}
.navicon{height:24px;display:grid;place-items:center;}
.navicon svg{width:23px;height:23px;}
.navbtn.active .navicon{color:var(--accent);}

.fab{position:fixed;bottom:calc(76px + env(safe-area-inset-bottom));right:max(18px,calc(50% - 300px + 18px));z-index:33;width:54px;height:54px;border-radius:17px;border:1px solid rgba(60,40,16,.3);color:#fff3dd;display:grid;place-items:center;cursor:pointer;
  background:linear-gradient(160deg,var(--wood-top),var(--wood-face) 55%,var(--wood-edge));
  box-shadow:0 12px 24px -10px rgba(20,10,0,.75),inset 0 1px 0 rgba(255,255,255,.32);
  transition:transform .16s,box-shadow .16s,background 1.1s ease;}
.fab:hover{transform:translateY(-2px);box-shadow:0 16px 28px -10px rgba(20,10,0,.8),0 0 22px -6px var(--lamp-glow),inset 0 1px 0 rgba(255,255,255,.32);}
.fab:active{transform:scale(.96);}
.fab svg{width:25px;height:25px;}

.toast{position:fixed;bottom:calc(88px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);background:var(--ink-btn);color:var(--wall-a);padding:11px 18px;border-radius:13px;font-size:14px;font-weight:600;z-index:60;box-shadow:0 14px 34px -12px rgba(20,10,0,.7);animation:toastin .26s ease;}
@keyframes toastin{from{opacity:0;transform:translate(-50%,10px);}to{opacity:1;transform:translate(-50%,0);}}

button:focus-visible,.input:focus-visible,.textarea:focus-visible,.item:focus-visible,.chip:focus-visible{outline:2px solid var(--accent);outline-offset:3px;}
@media (prefers-reduced-motion: reduce){
  .item,.mote,.cloud,.bird,.bulb,.star{animation:none!important;}
  *{transition-duration:.001ms!important;}
}
@media (max-width:560px){
  .wall{height:224px;}
  .win{width:186px;height:152px;top:24px;}
  .sill{width:216px;top:174px;}
  .sill-plant{margin-left:52px;top:142px;font-size:23px;}
  .sconce{top:38px;width:48px;}
  .shade{width:44px;height:26px;}
  .screen-title h1{font-size:27px;}
  .profile-name{font-size:23px;}
}
`;

/* ---------------------------- scene ---------------------------- */
const STARS = Array.from({ length: 26 }, (_, i) => ({
  left: 6 + rnd(i, 1) * 88, top: 6 + rnd(i, 2) * 62, delay: rnd(i, 3) * 3.4, size: rnd(i, 4) > 0.78 ? 3 : 2,
}));
const MOTES = Array.from({ length: 17 }, (_, i) => ({
  left: 4 + rnd(i, 7) * 92, top: 14 + rnd(i, 8) * 76, size: 2 + Math.round(rnd(i, 9) * 3),
  dur: 15 + rnd(i, 10) * 20, delay: -rnd(i, 11) * 22,
}));

function Sky({ switching }) {
  return (
    <div className="win">
      <div className="sky" />
      {STARS.map((s, i) => (
        <span key={i} className="star" style={{ left: s.left + "%", top: s.top + "%", width: s.size, height: s.size, animationDelay: s.delay + "s" }} />
      ))}
      <span className="cloud c1" /><span className="cloud c2" /><span className="cloud c3" />
      <span className="bird b1"><svg viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M2 8c3 0 4-4 6-4s3 4 6 4" /></svg></span>
      <span className="bird b2"><svg viewBox="0 0 20 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M2 8c3 0 4-4 6-4s3 4 6 4" /></svg></span>
      <span className="sun" />
      <span className="moon" />
      <div className="hills" />
      <div className={"dusk" + (switching ? " on" : "")} />
    </div>
  );
}

function Sconce({ side, onClick, theme }) {
  return (
    <button className={"sconce " + side} onClick={onClick} title={theme === "day" ? "Turn the lamps on" : "Turn the lamps off"}>
      <div className="sconce-plate" />
      <div className="sconce-arm" />
      <div className="shade"><span className="bulb" /></div>
      <div className="sconce-hint">{theme === "day" ? "lamp on" : "lamp off"}</div>
    </button>
  );
}

function Wall({ theme, switching, onToggle }) {
  return (
    <div className="wall">
      <span className="lightpool l" /><span className="lightpool r" />
      <Sconce side="l" onClick={onToggle} theme={theme} />
      <Sconce side="r" onClick={onToggle} theme={theme} />
      <Sky switching={switching} />
      <div className="sill" />
      <span className="sill-plant">🪴</span>
    </div>
  );
}

function Ambience() {
  return (
    <div className="ambience" aria-hidden="true">
      <span className="beam beam1" /><span className="beam beam2" /><span className="beam beam3" />
      {MOTES.map((m, i) => (
        <span key={i} className="mote" style={{
          left: m.left + "%", top: m.top + "%", width: m.size, height: m.size,
          animation: `float ${m.dur}s linear ${m.delay}s infinite, glow ${6 + (i % 5)}s ease-in-out infinite`,
        }} />
      ))}
    </div>
  );
}

/* ---------------------------- objects ---------------------------- */
function Thing({ item }) {
  const cat = catOf(item.category);
  const glyph = item.emoji || cat.emoji;
  const tint = { "--tint": cat.tint };

  if (cat.variant === "disc") {
    return (
      <div className="thing disc" style={tint}>
        <span className="disc-label">{item.img ? <img alt="" src={item.img} /> : <span>{glyph}</span>}</span>
        <span className="disc-hole" />
      </div>
    );
  }
  if (cat.variant === "book") {
    return (
      <div className="thing book" style={tint}>
        {item.img ? <img alt="" src={item.img} /> : <><span className="book-bands" /><span className="book-title">{item.title}</span></>}
      </div>
    );
  }
  if (cat.variant === "frame") {
    return (
      <div className="thing frame">
        <div className="fmat"><div className="fglass" style={tint}>
          {item.img ? <img alt="" src={item.img} /> : <span>{glyph}</span>}
        </div></div>
      </div>
    );
  }
  return (
    <div className="thing def" style={tint}>
      {item.img ? <img alt="" src={item.img} /> : <span>{glyph}</span>}
    </div>
  );
}

function ItemTile({ item, mine, editing, onOpen, onAdmire, onDelete }) {
  return (
    <button className="item" onClick={onOpen}>
      <span className="thing-wrap">
        <span className={"heart" + (mine ? " on" : "")} onClick={(e) => { e.stopPropagation(); onAdmire(); }} title={mine ? "You admire this" : "Admire"}>
          <Heart filled={mine} />
        </span>
        {item.borrowedFrom && <span className="borrowed" title={"Borrowed from " + item.borrowedFrom}><IconBorrow /></span>}
        {editing && <span className="del" onClick={(e) => { e.stopPropagation(); onDelete(); }} title="Take it off the shelf"><IconX /></span>}
        <Thing item={item} />
        <span className="contact" />
      </span>
      <span className="cap">
        <span className="cap-t">{item.title}</span>
        {item.subtitle && <span className="cap-s">{item.subtitle}</span>}
      </span>
    </button>
  );
}

function Shelf({ room, shelf, mine, editing, admired, onOpen, onAdmire, onAddHere, onDelete }) {
  return (
    <div className="shelf">
      <div className="shelf-head">
        <span className="shelf-name">{shelf.name}</span>
        <span className="shelf-count">{shelf.items.length === 1 ? "1 thing" : shelf.items.length + " things"}</span>
      </div>
      <div className="shelf-scroll">
        <div className="shelf-track">
          {shelf.items.map((it) => {
            const k = keyOf(room.id, shelf.id, it.id);
            return (
              <ItemTile key={it.id} item={it} mine={!!admired[k]} editing={mine && editing}
                onOpen={() => onOpen(room.id, shelf.id, it.id)}
                onAdmire={() => onAdmire(room.id, shelf.id, it)}
                onDelete={() => onDelete(shelf.id, it.id)} />
            );
          })}
          {mine && (
            <button className="item" onClick={() => onAddHere(shelf.id)}>
              <span className="thing-wrap"><span className="thing"><span className="add-thing"><IconPlus /></span></span></span>
              <span className="cap"><span className="cap-t" style={{ color: "var(--text-3)" }}>Add something</span></span>
            </button>
          )}
          {shelf.items.length === 0 && !mine && <div className="emptyshelf">This shelf is waiting for something.</div>}
        </div>
      </div>
    </div>
  );
}

function Portrait({ room, size = 74 }) {
  return (
    <div className="portrait">
      <span className="hook" />
      <div className="mat">
        <div className="glass" style={{ "--pc": room.color, width: size, height: size }}>
          {room.img ? <img alt="" src={room.img} /> : <span style={{ fontSize: Math.round(size * 0.44) }}>{room.avatar}</span>}
        </div>
      </div>
    </div>
  );
}

function RoomCard({ room, onEnter }) {
  const preview = room.shelves.flatMap((s) => s.items).slice(0, 3);
  const count = room.shelves.reduce((n, s) => n + s.items.length, 0);
  return (
    <div className="room-card" onClick={onEnter}>
      <div className="mini">
        <div className="mini-track">
          {preview.map((it) => (
            <div key={it.id} className="mini-thing" style={{ "--tint": catOf(it.category).tint }}>
              {it.img ? <img alt="" src={it.img} /> : (it.emoji || catOf(it.category).emoji)}
            </div>
          ))}
        </div>
      </div>
      <div className="rc-foot">
        <div className="rc-av"><span style={{ "--pc": room.color }}>{room.img ? <img alt="" src={room.img} /> : room.avatar}</span></div>
        <div style={{ minWidth: 0 }}>
          <div className="rc-name">{room.owner}</div>
          <div className="rc-handle">@{room.handle}</div>
        </div>
      </div>
      <div className="rc-bio">{room.tagline}</div>
      <div className="rc-meta">
        <span>{count} things</span>
        <span>{room.admirers} admirers</span>
      </div>
    </div>
  );
}

/* ---------------------------- sheets ---------------------------- */
function ItemModal({ room, item, mine, count, admiredMe, notes, myShelves, onClose, onAdmire, onAddNote, onBorrow, onEditItem }) {
  const cat = catOf(item.category);
  const [noteText, setNoteText] = useState("");
  const [picker, setPicker] = useState(false);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);
  const [sub, setSub] = useState(item.subtitle || "");
  const [story, setStory] = useState(item.story || "");
  const [img, setImg] = useState(item.img || "");
  const post = () => { if (noteText.trim()) { onAddNote(noteText); setNoteText(""); } };

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        <div className="sheet-head">
          <Thing item={editing ? { ...item, title, img } : item} />
          <div style={{ flex: 1, minWidth: 0 }}>
            {editing
              ? <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
              : <div className="sheet-title">{item.title}</div>}
            {editing
              ? <input className="input" style={{ marginTop: 8 }} placeholder="artist, year, place" value={sub} onChange={(e) => setSub(e.target.value)} />
              : (item.subtitle && <div className="muted" style={{ marginTop: 4 }}>{item.subtitle}</div>)}
            <div className="chipline">
              <span className="cchip"><span className="dot" style={{ background: cat.tint }} />{cat.label}</span>
              <span className="muted">{mine ? "on your shelf" : "on " + room.owner + "'s shelf"}</span>
              {item.borrowedFrom && <span className="cchip"><IconBorrow /> {item.borrowedFrom}</span>}
            </div>
          </div>
          <button className="xbtn" onClick={onClose}><IconX /></button>
        </div>

        <div className="sheet-body">
          {editing
            ? <>
                <label className="label">The story</label>
                <textarea className="textarea" value={story} onChange={(e) => setStory(e.target.value)} placeholder="Why does this matter? What does it remind you of?" />
                <div className="field">
                  <label className="label">Photo</label>
                  <ImagePicker img={img} onPick={setImg} onClear={() => setImg("")} />
                </div>
                <div style={{ display: "flex", gap: 8, marginTop: 18 }}>
                  <button className="btn btn-primary" onClick={() => { onEditItem({ title: title.trim() || item.title, subtitle: sub.trim(), story: story.trim(), img }); setEditing(false); }}>Save changes</button>
                  <button className="btn btn-quiet" onClick={() => { setEditing(false); setTitle(item.title); setSub(item.subtitle || ""); setStory(item.story || ""); setImg(item.img || ""); }}>Cancel</button>
                </div>
              </>
            : <>
                <p className="story">{item.story || "No story yet. Some things just belong on the shelf."}</p>
                {mine && <button className="btn" style={{ marginTop: 16 }} onClick={() => setEditing(true)}><IconPencil /> Edit this thing</button>}
              </>}

          <div className="row">
            <button className={"admire-btn" + (admiredMe ? " on" : "")} onClick={onAdmire}>
              <Heart filled={admiredMe} /> {admiredMe ? "Admired" : "Admire"}
            </button>
            <span className="muted">{count} {count === 1 ? "person admires this" : "people admire this"}</span>
          </div>

          {!mine && (
            <div style={{ marginTop: 16 }}>
              {!picker
                ? <button className="btn btn-primary" onClick={() => setPicker(true)}><IconBorrow /> Borrow this to my shelf</button>
                : <div className="pickshelf">
                    <div className="label">Put it on which shelf?</div>
                    <div className="chips">
                      {myShelves.map((s) => <button key={s.id} className="chip" onClick={() => onBorrow(s.id)}>{s.name}</button>)}
                    </div>
                    <button className="btn btn-quiet" style={{ marginTop: 12 }} onClick={() => setPicker(false)}>Cancel</button>
                  </div>}
            </div>
          )}

          <div className="notes">
            <div className="label">{notes.length > 0 ? "Notes (" + notes.length + ")" : "Notes"}</div>
            {notes.length === 0 && <div className="muted">Be the first to leave a note.</div>}
            {notes.map((n, i) => (<div className="note" key={i}>{n.author === "You" ? <b>You</b> : <b>@{n.author}</b>} {n.text}</div>))}
            <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
              <input className="input" placeholder="Leave a kind note" value={noteText} onChange={(e) => setNoteText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") post(); }} />
              <button className="btn btn-primary" onClick={post}>Post</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AddModal({ shelves, presetShelf, onClose, onAdd }) {
  const [cat, setCat] = useState("record");
  const [title, setTitle] = useState("");
  const [sub, setSub] = useState("");
  const [story, setStory] = useState("");
  const [emoji, setEmoji] = useState("");
  const [img, setImg] = useState("");
  const [shelfId, setShelfId] = useState(presetShelf || (shelves[0] && shelves[0].id));
  const c = catOf(cat);
  const ok = title.trim().length > 0;
  const preview = { category: cat, title: title || "Untitled", emoji, img };

  return (
    <div className="sheet-overlay" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        <div className="sheet-head">
          <Thing item={preview} />
          <div style={{ flex: 1 }}>
            <div className="sheet-title">Put something on your shelf</div>
            <div className="muted" style={{ marginTop: 4 }}>Pick what it is, then say why it matters.</div>
          </div>
          <button className="xbtn" onClick={onClose}><IconX /></button>
        </div>
        <div className="sheet-body">
          <label className="label">What is it?</label>
          <div className="chips">
            {Object.entries(CATS).map(([key, v]) => (
              <button key={key} className={"chip" + (cat === key ? " sel" : "")} onClick={() => setCat(key)}>
                <span className="cdot" style={{ background: v.tint }} />{v.label}
              </button>
            ))}
          </div>
          <div className="field"><label className="label">Name it</label>
            <input className="input" placeholder="Rumours, Grandpa's watch, Nora's drawing" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus /></div>
          <div className="field"><label className="label">Detail</label>
            <input className="input" placeholder="artist, author, year, place" value={sub} onChange={(e) => setSub(e.target.value)} /></div>
          <div className="field"><label className="label">The story</label>
            <textarea className="textarea" placeholder="Why does it matter? What does it remind you of?" value={story} onChange={(e) => setStory(e.target.value)} /></div>
          <div className="field"><label className="label">Photo</label>
            <ImagePicker img={img} onPick={setImg} onClear={() => setImg("")} />
            <div className="muted" style={{ marginTop: 9, fontSize: 12.5 }}>Photos are shrunk to a thumbnail so your room stays light.</div></div>
          {!img && (
            <div className="field"><label className="label">Or pick a symbol</label>
              <input className="input" style={{ maxWidth: 104, textAlign: "center", fontSize: 22 }} placeholder={c.emoji} value={emoji} onChange={(e) => setEmoji([...e.target.value].slice(0, 1).join(""))} />
              <div className="muted" style={{ marginTop: 9, fontSize: 12.5 }}>Leave it blank to use {c.emoji}.</div></div>
          )}
          <div className="field"><label className="label">Which shelf?</label>
            <div className="chips">
              {shelves.map((s) => <button key={s.id} className={"chip" + (shelfId === s.id ? " sel" : "")} onClick={() => setShelfId(s.id)}>{s.name}</button>)}
            </div></div>
          <div style={{ display: "flex", gap: 8, marginTop: 24 }}>
            <button className="btn btn-primary" disabled={!ok} onClick={() => ok && onAdd({ shelfId, category: cat, title: title.trim(), subtitle: sub.trim(), story: story.trim(), emoji: emoji.trim(), img })}>Place it on the shelf</button>
            <button className="btn btn-quiet" onClick={onClose}>Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------- app ---------------------------- */
export default function Shelfies() {
  const [S, setS] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [view, setView] = useState({ name: "myroom" });
  const [openCtx, setOpenCtx] = useState(null);
  const [adding, setAdding] = useState(null);
  const [editingRoom, setEditingRoom] = useState(false);
  const [addingShelf, setAddingShelf] = useState(false);
  const [shelfDraft, setShelfDraft] = useState("");
  const [toast, setToast] = useState("");
  const [switching, setSwitching] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      let saved = null;
      try {
        if (window.storage && window.storage.get) {
          const r = await window.storage.get(KEY);
          if (r && r.value) saved = JSON.parse(r.value);
        }
      } catch (e) { /* first visit */ }
      if (!alive) return;
      const base = defaultState();
      setS(saved ? { ...base, ...saved, theme: saved.theme || guessTheme() } : base);
      setLoaded(true);
    })();
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  const persist = (next) => {
    setS(next);
    try { if (window.storage && window.storage.set) window.storage.set(KEY, JSON.stringify(next)).catch(() => {}); } catch (e) {}
  };

  if (!loaded || !S) {
    return (<div className="root day"><style>{CSS}</style><div className="canvas"><div className="load">Opening your room</div></div></div>);
  }

  const theme = S.theme === "night" ? "night" : "day";
  const toggleTheme = () => {
    setSwitching(true);
    setTimeout(() => setSwitching(false), 2000);
    persist({ ...S, theme: theme === "day" ? "night" : "day" });
  };

  const rooms = SEED_ROOMS;
  const roomById = (id) => (id === "you" ? S.myRoom : rooms.find((r) => r.id === id));
  const countItems = (r) => r.shelves.reduce((n, s) => n + s.items.length, 0);

  const admire = (roomId, shelfId, item) => {
    const k = keyOf(roomId, shelfId, item.id);
    const admired = { ...S.admired };
    if (admired[k]) delete admired[k]; else admired[k] = true;
    persist({ ...S, admired });
  };
  const addNote = (roomId, shelfId, itemId, text) => {
    if (!text.trim()) return;
    const k = keyOf(roomId, shelfId, itemId);
    const notes = { ...S.notes };
    notes[k] = [...(notes[k] || []), { author: "You", text: text.trim() }];
    persist({ ...S, notes });
  };
  const borrow = (fromRoomId, item, toShelfId) => {
    const myRoom = clone(S.myRoom);
    const shelf = myRoom.shelves.find((s) => s.id === toShelfId);
    if (!shelf) return;
    const src = roomById(fromRoomId);
    shelf.items.push({ id: uid(), category: item.category, title: item.title, subtitle: item.subtitle, story: item.story, emoji: item.emoji, img: item.img, admirers: 0, borrowedFrom: src ? src.owner : "someone" });
    const act = { id: uid(), room: "you", text: "borrowed " + item.title + " from @" + (src ? src.handle : "someone"), when: "just now" };
    persist({ ...S, myRoom, activity: [act, ...S.activity].slice(0, 50) });
    setOpenCtx(null); setView({ name: "myroom" }); setToast("Borrowed to your shelf");
  };
  const addItem = ({ shelfId, category, title, subtitle, story, emoji, img }) => {
    const myRoom = clone(S.myRoom);
    const shelf = myRoom.shelves.find((s) => s.id === shelfId) || myRoom.shelves[0];
    shelf.items.push({ id: uid(), category, title, subtitle, story, emoji: emoji || "", img: img || "", admirers: 0, borrowedFrom: null });
    const act = { id: uid(), room: "you", text: "added " + title + " to " + shelf.name, when: "just now" };
    persist({ ...S, myRoom, activity: [act, ...S.activity].slice(0, 50) });
    setAdding(null); setToast("Placed on your shelf");
  };
  const editItem = (shelfId, itemId, fields) => {
    const myRoom = clone(S.myRoom);
    const shelf = myRoom.shelves.find((s) => s.id === shelfId);
    const it = shelf && shelf.items.find((i) => i.id === itemId);
    if (it) Object.assign(it, fields);
    persist({ ...S, myRoom });
  };
  const deleteItem = (shelfId, itemId) => {
    const myRoom = clone(S.myRoom);
    const shelf = myRoom.shelves.find((s) => s.id === shelfId);
    if (shelf) shelf.items = shelf.items.filter((i) => i.id !== itemId);
    persist({ ...S, myRoom });
  };
  const addShelf = (name) => {
    if (!name.trim()) return;
    const myRoom = clone(S.myRoom);
    myRoom.shelves.push({ id: uid(), name: name.trim(), items: [] });
    persist({ ...S, myRoom });
    setShelfDraft(""); setAddingShelf(false);
  };
  const setMyPortrait = (img) => { const myRoom = clone(S.myRoom); myRoom.img = img; persist({ ...S, myRoom }); };
  const follow = (roomId) => {
    const has = S.follows.includes(roomId);
    const follows = has ? S.follows.filter((x) => x !== roomId) : [...S.follows, roomId];
    let activity = S.activity;
    if (!has) { const r = roomById(roomId); activity = [{ id: uid(), room: "you", text: "started following @" + (r ? r.handle : "someone"), when: "just now" }, ...activity].slice(0, 50); }
    persist({ ...S, follows, activity });
  };

  const renderRoom = (room, mine, onBack) => {
    const following = S.follows.includes(room.id);
    return (
      <div>
        {onBack && <button className="backbtn" onClick={onBack}><IconBack /> Back to discover</button>}
        <Wall theme={theme} switching={switching} onToggle={toggleTheme} />
        <div className="profile">
          <div className="profile-top">
            <Portrait room={room} />
            <div style={{ minWidth: 0 }}>
              <div className="profile-name">{room.owner}</div>
              <div className="profile-handle">@{room.handle}, {room.loc}</div>
              <div className="tally"><b>{countItems(room)}</b> things on <b>{room.shelves.length}</b> shelves, <b>{room.admirers}</b> admirers</div>
            </div>
          </div>
          <div className="profile-bio">{room.tagline}</div>
          <div className="profile-now"><span className="now-dot" />Right now: {room.now}</div>
          <div className="profile-actions">
            {mine
              ? <>
                  <button className="btn" onClick={() => setEditingRoom((e) => !e)}>{editingRoom ? "Done editing" : "Edit room"}</button>
                  <button className="btn btn-primary" onClick={() => setAdding({ shelfId: room.shelves[0] && room.shelves[0].id })}><IconPlus /> Add a thing</button>
                </>
              : <button className={"btn " + (following ? "" : "btn-primary")} onClick={() => follow(room.id)}>{following ? "Following" : "Follow this room"}</button>}
          </div>
          {mine && editingRoom && (
            <div className="field"><label className="label">Your portrait</label>
              <ImagePicker img={room.img || ""} onPick={setMyPortrait} onClear={() => setMyPortrait("")} label="Add your photo" /></div>
          )}
        </div>

        {room.shelves.map((shelf) => (
          <Shelf key={shelf.id} room={room} shelf={shelf} mine={mine} editing={editingRoom} admired={S.admired}
            onOpen={(rid, sid, iid) => setOpenCtx({ roomId: rid, shelfId: sid, itemId: iid })}
            onAdmire={admire} onAddHere={(sid) => setAdding({ shelfId: sid })} onDelete={deleteItem} />
        ))}

        {mine && editingRoom && (
          <div style={{ padding: "26px 20px 0", position: "relative", zIndex: 3 }}>
            {addingShelf
              ? <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <input className="input" style={{ maxWidth: 250 }} placeholder="Shelf name, like Memory Box" value={shelfDraft} onChange={(e) => setShelfDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addShelf(shelfDraft); }} autoFocus />
                  <button className="btn btn-primary" onClick={() => addShelf(shelfDraft)}>Put up the shelf</button>
                  <button className="btn btn-quiet" onClick={() => { setAddingShelf(false); setShelfDraft(""); }}>Cancel</button>
                </div>
              : <button className="btn" onClick={() => setAddingShelf(true)}><IconPlus /> Put up a new shelf</button>}
          </div>
        )}

        {mine && !editingRoom && (
          <div className="hint">Open any thing to write its story or add a photo. Click a sconce to change the light, and use <b>Edit room</b> to rearrange or put up a new shelf.</div>
        )}
      </div>
    );
  };

  const feedActivity = [...S.activity, ...SEED_ACTIVITY];

  let content = null;
  if (view.name === "myroom") {
    content = renderRoom(S.myRoom, true, null);
  } else if (view.name === "room") {
    const r = roomById(view.roomId);
    content = r ? renderRoom(r, r.id === "you", () => setView({ name: "discover" })) : null;
  } else if (view.name === "discover") {
    content = (
      <div>
        <div className="screen-title"><h1>Rooms worth visiting</h1><p>Step into someone's room, see what they keep close, and borrow a thing you love onto your own shelf.</p></div>
        <div className="grid">
          {rooms.map((r) => (<RoomCard key={r.id} room={r} onEnter={() => setView({ name: "room", roomId: r.id })} />))}
        </div>
      </div>
    );
  } else if (view.name === "feed") {
    content = (
      <div>
        <div className="screen-title"><h1>What's new on shelves</h1><p>No endless scroll. Just the small, good updates: a record added, a memory borrowed, a room you now follow.</p></div>
        <div className="feed">
          {feedActivity.map((a) => {
            const r = roomById(a.room) || S.myRoom;
            const isFollowed = S.follows.includes(a.room) && a.room !== "you";
            return (
              <div className="feed-item" key={a.id}>
                <div className="rc-av" style={{ width: 38, height: 38 }}><span style={{ "--pc": r.color }}>{r.img ? <img alt="" src={r.img} /> : r.avatar}</span></div>
                <div className="feed-txt">
                  <div><b>{r.owner}</b> {a.text}</div>
                  <div className="when">{a.when}{isFollowed ? <span className="follow-tag"> (following)</span> : ""}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  let modal = null;
  if (openCtx) {
    const r = roomById(openCtx.roomId);
    const shelf = r && r.shelves.find((s) => s.id === openCtx.shelfId);
    const item = shelf && shelf.items.find((i) => i.id === openCtx.itemId);
    if (r && shelf && item) {
      const k = keyOf(r.id, shelf.id, item.id);
      const me = !!S.admired[k];
      const count = (item.admirers || 0) + (me ? 1 : 0);
      const allNotes = [...(item.notes || []), ...(S.notes[k] || [])];
      modal = (
        <ItemModal key={k} room={r} item={item} mine={r.id === "you"} count={count} admiredMe={me} notes={allNotes} myShelves={S.myRoom.shelves}
          onClose={() => setOpenCtx(null)} onAdmire={() => admire(r.id, shelf.id, item)}
          onAddNote={(t) => addNote(r.id, shelf.id, item.id, t)} onBorrow={(sid) => borrow(r.id, item, sid)}
          onEditItem={(fields) => editItem(shelf.id, item.id, fields)} />
      );
    }
  }

  const sheetOpen = !!(openCtx || adding);

  return (
    <div className={"root " + theme}><style>{CSS}</style>
      <div className="canvas">
        <Ambience />
        <header className="topbar">
          <div className="bar-in">
            <span className="wordmark">shelfies</span>
            <span className="spacer" />
            <button className="tswitch" onClick={toggleTheme} title={theme === "day" ? "Switch to night" : "Switch to day"} aria-label="Switch light">
              <span className="knob" />
              <span className="sun-i"><IconSun /></span>
              <span className="moon-i"><IconMoon /></span>
            </button>
            <span className="top-portrait" onClick={() => { setView({ name: "myroom" }); setEditingRoom(false); }} title="Your room">
              <div className="rc-av" style={{ width: 34, height: 34 }}>
                <span style={{ "--pc": S.myRoom.color }}>{S.myRoom.img ? <img alt="" src={S.myRoom.img} /> : S.myRoom.avatar}</span>
              </div>
            </span>
          </div>
        </header>

        <main className="app">{content}</main>

        {modal}
        {adding && <AddModal shelves={S.myRoom.shelves} presetShelf={adding.shelfId} onClose={() => setAdding(null)} onAdd={addItem} />}

        {!sheetOpen && (
          <button className="fab" onClick={() => setAdding({ shelfId: S.myRoom.shelves[0] && S.myRoom.shelves[0].id })} title="Add a thing"><IconPlus /></button>
        )}

        <nav className="bottomnav">
          <div className="bottomnav-in">
            <button className={"navbtn" + (view.name === "myroom" ? " active" : "")} onClick={() => { setView({ name: "myroom" }); setEditingRoom(false); }}>
              <span className="navicon"><IconHome /></span>My room
            </button>
            <button className={"navbtn" + (view.name === "discover" || view.name === "room" ? " active" : "")} onClick={() => setView({ name: "discover" })}>
              <span className="navicon"><IconDoor /></span>Discover
            </button>
            <button className={"navbtn" + (view.name === "feed" ? " active" : "")} onClick={() => setView({ name: "feed" })}>
              <span className="navicon"><IconLeaf /></span>What's new
            </button>
          </div>
        </nav>

        {toast && <div className="toast">{toast}</div>}
      </div>
    </div>
  );
}
