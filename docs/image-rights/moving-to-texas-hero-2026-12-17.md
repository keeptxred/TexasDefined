# Moving to Texas hub hero image provenance

## Initial review of replaced illustration

Scope: existing /moving-to-texas hero only. At this initial review no new image was downloaded, generated, or reused.

- Repository asset: `src/assets/road-trip.jpg` (1600 × 1067).
- SHA-256: `412ba2e44d36d558e47a1c6424c90f12ae7558f841f3e6a1366073354eccb8d4`.
- Reviewed 2026-12-17: the JPEG's embedded XMP includes `Iptc4xmpExt:DigitalSourceType="http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"`.
- The [IPTC vocabulary entry](https://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia) identifies this source type as generative AI, not documentary photography.
- Editorial treatment: the page's alt text, social image alt and visible note identify an AI-generated illustration, not a photographed or verified Texas road. Do not infer a named creator, model/provider, photographer, specific location or a public-domain/Creative Commons license from the embedded metadata.
- Original generation record and tool terms have not been identified; no claim of independently proven original license is made. Do not certify rights beyond available evidence. Recheck the repository asset's hash before applying this provenance record to a future replacement.

## Replacement: verified documentary public-domain image (2026-12-17)

- Exact [Library of Congress item 2014631666](https://www.loc.gov/item/2014631666/): *“Forever view” down Texas Farm Road 1111 in Hudspeth County, Texas*, by Carol M. Highsmith, March 23, 2014. Reproduction LC-DIG-highsm-27466. Item API (`?fo=json`) records no known restrictions on publication; the [collection's rights statement](https://guides.loc.gov/p-and-p-rights-and-restrictions#482_high.html), underlying Library of Congress rights dataset entry `482_high.html`, confirms that the photographer stipulated public-domain status (third-party artwork may independently be restricted). No third-party artwork, recognizable person, or private interior is visible in the inspected road photo. The archive is not granting a Creative Commons license and none is asserted.
- Original credit: The Lyda Hill Texas Collection of Photographs in Carol M. Highsmith's America Project, Library of Congress, Prints and Photographs Division; photographer Carol M. Highsmith. The on-page credit links both exact photograph and actual public-domain rights statement. The page's image alt, social metadata and CollectionPage ImageObject use the same image identity, creator, credit, source and rights. No invented photographer, firsthand travel, or current road condition.
- Downloaded 1840 × 1228 JPEG derivative, [exact LOC IIIF rendition](https://tile.loc.gov/image-services/iiif/service:pnp:highsm:27400:27466/full/pct:25/0/default.jpg), direct HTTPS with verified platform trust on 2026-12-17: SHA-256 `fd56b5bacb8c780b6c972e40c5859ed4a4bedbdb1c7bd8b7f1da10dfbeeea6b1`. Original source: [digital reproduction](https://www.loc.gov/resource/highsm.27466/).
- Published candidate: `public/images/editorial/moving/texas-fm-1111-hudspeth-county-highsmith.webp`, 1440 × 961 pixels, 131,692 bytes, SHA-256 `3f93ef121da693e29e2682dd8c0c0a011c272aec577821bb9e760cbb51c947c8`. Resized without crop or other content alteration (Lanczos; WebP quality 74, method 6). Original rendition and compressed output visually inspected; photograph is subject-relevant and exact reproduction not already referenced by existing TexasDefined source/asset manifests. Retain photographic date rather than suggesting present-day conditions. Original AI asset and unrelated routes not modified.
