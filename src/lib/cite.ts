/**
 * Citations in this archive are text references (a Purana chapter, a temple
 * board, a reference work), not URLs — and we never invent URLs. To still
 * make every source clickable, each one links to a web search for its exact
 * wording, opening in a new tab. Image entries are the exception: they carry
 * a real source URL (the Commons file page) and link there directly.
 */
export const searchUrl = (q: string) =>
  `https://www.google.com/search?q=${encodeURIComponent(q)}`;
