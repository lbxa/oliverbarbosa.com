# Local Fonts

The desktop uses unmodified variable TrueType fonts from the Google Fonts repository:

- `Geist.ttf`: [Geist](https://github.com/google/fonts/tree/main/ofl/geist), weights 100–900; license in `Geist-OFL.txt`.
- `PixelifySans.ttf`: [Pixelify Sans](https://github.com/google/fonts/tree/main/ofl/pixelifysans), weights 400–700; license in `PixelifySans-OFL.txt`.

The browser loads `Geist-Regular.woff2` and `PixelifySans-Regular.woff2` through `next/font/local` in `app/layout.tsx`. Only weight 400 is used by the current interface. These subsets retain Latin characters, common combining marks, punctuation, arrows, and mathematical symbols. Every character used by the current portfolio is retained; other scripts use the browser's fallback font. Keeping the files here avoids network font downloads during development and production builds.

`Geist-Regular.ttf` and `PixelifySans-Regular.ttf` are static weight-400 instances of those same files, used only by `app/opengraph-image.tsx`. Next's image renderer cannot parse the bundled variable fonts. They retain the respective OFL licenses above.

To regenerate them with FontTools 4.65.0 (a maintenance tool, not a build dependency):

```sh
fonttools varLib.instancer app/fonts/Geist.ttf wght=400 -o app/fonts/Geist-Regular.ttf
fonttools varLib.instancer app/fonts/PixelifySans.ttf wght=400 -o app/fonts/PixelifySans-Regular.ttf
fonttools subset app/fonts/Geist-Regular.ttf --output-file=app/fonts/Geist-Regular.woff2 --flavor=woff2 --unicodes=U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2190-22FF,U+FEFF,U+FFFD --layout-features='*'
fonttools subset app/fonts/PixelifySans-Regular.ttf --output-file=app/fonts/PixelifySans-Regular.woff2 --flavor=woff2 --unicodes=U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2190-22FF,U+FEFF,U+FFFD --layout-features='*'
```

WOFF2 compression requires FontTools' `woff` extra (`fonttools[woff]==4.65.0`). These files are checked in; FontTools is not needed by the web build.
