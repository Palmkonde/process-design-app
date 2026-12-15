// The team's meme pictures live in public/memes/. To add one, drop the file
// there and add a line here. `feeling` is what the meme means when it is
// stuck on a note on step 6; `worry` puts that note in "Talk about these".
export const MEMES = [
  { id: "frog", label: "Frog", src: "/memes/frog.svg", feeling: "Fine", worry: false },
  { id: "this-is-fine", label: "This is fine", src: "/memes/this-is-fine.svg", feeling: "Worried", worry: true },
  { id: "cat", label: "Cat", src: "/memes/cat.svg", feeling: "Not sure", worry: true },
  { id: "ship-it", label: "Ship it", src: "/memes/ship-it.svg", feeling: "Can't wait", worry: false },
] as const;

export type Meme = (typeof MEMES)[number];

export const memeById = (id: string | undefined) => MEMES.find((m) => m.id === id);
