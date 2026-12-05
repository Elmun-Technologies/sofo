import { describe, expect, it } from "vitest";
import loader from "./image-loader";

describe("image loader", () => {
  it("maps poster widths to the nearest TMDB poster size", () => {
    expect(loader({ src: "https://image.tmdb.org/t/p/w342/a.jpg", width: 128 })).toBe("https://image.tmdb.org/t/p/w154/a.jpg");
    expect(loader({ src: "https://image.tmdb.org/t/p/w342/a.jpg", width: 384 })).toBe("https://image.tmdb.org/t/p/w500/a.jpg");
    expect(loader({ src: "https://image.tmdb.org/t/p/w500/a.jpg", width: 3840 })).toBe("https://image.tmdb.org/t/p/w780/a.jpg");
  });
  it("keeps backdrops on backdrop sizes", () => {
    expect(loader({ src: "https://image.tmdb.org/t/p/w1280/b.jpg", width: 640 })).toBe("https://image.tmdb.org/t/p/w780/b.jpg");
    expect(loader({ src: "https://image.tmdb.org/t/p/w1280/b.jpg", width: 1920 })).toBe("https://image.tmdb.org/t/p/w1280/b.jpg");
  });
  it("leaves local assets on our origin", () => {
    expect(loader({ src: "/sample/p1.jpg", width: 256 })).toBe("/sample/p1.jpg?w=256");
  });
});
