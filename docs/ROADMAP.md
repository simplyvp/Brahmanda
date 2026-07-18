# The Śruti & Sādhanā track (V-series)

The content axis of Brahmāṇḍa: the words themselves — Upanishads, tantras,
suktas, the saints' own verses — made readable, practicable, and connected.
Runs alongside the Devata Mandala's M-series (spatial/experience work in
`DESIGN-LANGUAGE.md`); the two tracks share one law book.

**The one component this track is built on:** a *stepped reader over cited
verse units*. It plays an Upanishad, a Vijñāna Bhairava dhāraṇā, a sukta, or
a saint's composition — the content type changes, the reading experience
doesn't. Build it once, feed it forever.

## Laws of this track

1. **The gate is the product.** Agents and pipelines only ever write
   `status: draft`. Verification is **two-pass**: a cross-check agent tests
   the draft against trusted teachers (the registry, law 6), then Vishnu
   gives the final read. Neither the drafting agent nor any single
   non-expert human is the authority — the agreement is. When
   `ENFORCE_VERIFICATION` turns on, only verified content ships — nothing
   on this track may assume otherwise.
2. **Translations are ours; editions are cited.** The Sanskrit is public
   domain. Published translations (Olivelle, Radhakrishnan, Jaideva Singh,
   Lakshmanjoo, Nikhilananda…) are copyrighted: consult them, cite them in
   `sources`, never reproduce them. Every `meaning` is our own plain-language
   rendering written from the Sanskrit, checked against public-domain
   translations where they exist.
3. **The Vedas are an anthology, never a corpus.** Short Upanishads get
   complete verse-by-verse treatment; the Vedas get curated suktas
   (Nāsadīya, Puruṣa, Gāyatrī). The Rigveda is ~10,500 mantras — "translate
   the Vedas" never goes on a roadmap.
4. **No synthesized Sanskrit speech.** A mispronounced chant is the audio
   equivalent of a hallucinated temple (the `mantras` schema already enforces
   license + attribution + source for audio). Text-first chant experiences;
   recorded audio only with a clean provenance chain.
5. **Every surface obeys `DESIGN-LANGUAGE.md`** — spatial transitions, one
   idea per surface, the type floor, touch first, reduced-motion cuts.
6. **Trusted teachers are consulted, cited, never republished.** A registry
   of vetted expert sources anchors the cross-check pass — starting with
   **The Sanskrit Channel** (https://www.youtube.com/@TheSanskritChannel),
   which teaches major texts verse by verse. Agents may read transcripts to
   test our interpretations and must cite the specific video when it
   informs a verification; their content is never reproduced or
   republished, same rule as the printed editions in law 2.

## Sessions

### V1 — The first reading *(2026-07-19, this session)*
- `verses` collection: one file per verse — Devanagari, IAST transliteration,
  own `meaning`, optional `note`, concept tags, citation, sources, status.
- Māṇḍūkya Upaniṣad ingested by hand: all 12 mantras (Sanskrit verified
  against sanskritdocuments.org; drafts pending Vishnu's verification).
- The stepped reader at `/philosophy/read/[text]`: one verse per surface,
  staggered bloom (Devanagari → transliteration → meaning), tap/arrow-key
  advance, rising chime per verse, ॐ swell at the close, sources at the end.
- Entry point: "read it, verse by verse →" pill on the philosophy timeline's
  text sheets (only for texts that have verses).

### V2 — The Sādhanā layer
- `teachings` collection (practice | teaching units — the non-narrative
  sibling of `stories`), same citation + status discipline.
- Sādhanā section scaffold on deity pages, iṣṭa-devatā framing.
- **Japa mode**: the deity's mūla mantra as a text-first chant loop —
  breath-paced syllable highlighting, 108-count māla, synthesized tanpura
  drone via `src/scripts/sound.ts`. No recorded audio yet (law 4).
- Mantra entries: Om Namaḥ Śivāya (Shiva), a Devi mūla mantra — the two
  existing Vishnu mantras get wired in.

### V3 — Bhairava speaks
- Vijñāna Bhairava Tantra dhāraṇās 1–10 ingested by hand as `teachings`
  (112 total; Devi asks, Bhairava answers).
- Guided dhāraṇā player on Shiva's Sādhanā section — the V1 reader reused
  with paced, stepped instructions instead of verses.

### V4 — The pipeline and the bench
- Queue manifest per corpus (VBT 11–112 first). A scheduled drafting agent
  takes the next batch, drafts entries with citations + concept tags, never
  verifies.
- **The cross-check bench:** for each draft, an agent finds what the
  trusted teachers (law 6 registry) say about that exact verse — The
  Sanskrit Channel's verse-by-verse series first, via video transcripts —
  and files a short agreement/divergence report against our rendering.
  Divergence blocks verification until resolved; agreement plus Vishnu's
  read flips the status. **First assignment: the twelve Māṇḍūkya drafts
  already waiting.**
- **The idea scout:** a periodic agent that indexes the trusted channels'
  catalogs — which texts they teach, series structure, teaching angles —
  and files ingestion suggestions for this roadmap, never content. More
  channels join the registry as Vishnu vets them.
- Trusted-sources registry file (name, URL, what each teacher is trusted
  for) so the bench and the scout share one allowlist.
- Review flow tuned for verse batches (the `/review` page already lists
  drafts by citation).
- Concept vocabulary formalized (breath, void, surrender, om, turīya…) —
  the tags are the future graph's edges.

### V5 — The saints speak
- Short works of the seventeen documented thinkers promoted from
  `works[].excerpt` to full versed entries the reader can play:
  Nirvāṇa Ṣaṭkam (6 verses — the pilot), Upadeśa Sāram (30),
  Bhaja Govindam (31), Kabir's dohas.
- Reader reachable from philosopher pages ("hear them whole →").

### V6 — The śruti anthology
- Īśā Upaniṣad complete (18 verses).
- Curated suktas: Nāsadīya (Ṛgveda 10.129), Puruṣa (10.90), Gāyatrī (3.62.10).
- Kena begins if appetite remains (34 verses).

### V7 — Threads of one idea
- Concept threads: walk a single idea across the archive — *Tat Tvam Asi*
  from Chāndogya → Gauḍapāda → Śaṅkara → Ramana — every hop cited.
- Rendered in the mandala's visual language (threads, blooms, zooms), not a
  generic graph UI.
- The daily agent extends threads as new content verifies.

## Later / unscheduled
- Mantra audio with clean provenance (recorded, licensed, attributed).
- Guided surrender (śaraṇāgati/prapatti) sequences on Vishnu's side.
- Vijñāna Bhairava complete (all 112) — pipeline cruise, not a session.
