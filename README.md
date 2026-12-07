# pcmusik-assets

Offentlige billeder til PC Musik (Tølløse), serveret via GitHub Pages.

- Galleri: https://mjdk85.github.io/pcmusik-assets/
- Manifest: https://mjdk85.github.io/pcmusik-assets/manifest.json
- Billeder: `https://mjdk85.github.io/pcmusik-assets/images/<filnavn>`

Samlingen indeholder alle billeder fra PC Musiks Facebook-side (hentet december 2026), uden dubletter og uden billeder med påført tekst, memes og grafik. Nyeste billede har det laveste nummer.

Hvert billede findes som original (`.jpg`) og som `.webp` (maks. 1920 px bred, kvalitet 82).

## Tilføj flere billeder

1. Læg billedfilen (jpg/png) i `images/`. Brug små bogstaver og bindestreger i filnavnet, fx `pc-musik-415.jpg`.
2. Generér manifestet (laver også `.webp`-versionen):

   ```
   npm install        # kun første gang
   npm run manifest
   ```

3. Åbn `manifest.json` og skriv en dansk `alt`-tekst for det nye billede. Eksisterende alt-tekster bevares, når scriptet køres igen.
4. Commit og push:

   ```
   git add images manifest.json
   git commit -m "Tilføj billeder"
   git push
   ```

GitHub Pages opdaterer typisk inden for 1–2 minutter.

## Felter i manifest.json

| Felt | Betydning |
|---|---|
| `filename` | Filnavn i `images/` |
| `url` | Absolut URL til originalen |
| `webp_url` | Absolut URL til webp-versionen |
| `width`, `height` | Dimensioner i pixels (original) |
| `filesize`, `webp_filesize` | Filstørrelser i bytes |
| `alt` | Dansk alt-tekst |
| `fbid` | Facebook-foto-ID, hvis billedet kommer fra Facebook |
| `facebook_caption` | Billedtekst fra Facebook, hvis der var en |
| `note` | Valgfri bemærkning, fx at billedet er et fritlagt producentbillede |
