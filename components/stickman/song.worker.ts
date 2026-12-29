import { renderSong } from "./song";

// Mixing takes about half a second of maths. Doing it here keeps the page smooth.
const post = self.postMessage.bind(self) as (message: unknown, transfer: Transferable[]) => void;
self.onmessage = () => {
  const song = renderSong();
  post(song, [...song.loop, ...song.opening, ...song.chord].map((c) => c.buffer));
};
