-- Per-language key art: US pages show the en-US poster, TR pages the tr-TR one. NULL → title.poster_path.
ALTER TABLE "title_localization" ADD COLUMN "poster_path" TEXT;
