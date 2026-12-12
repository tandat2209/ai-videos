# TikTok layout evidence — read 11 December 2026

## Primary sources

1. [TikTok Auction In-Feed Ads](https://ads.tiktok.com/resources/help/article/tiktok-auction-in-feed-ads), page updated June 2026, sections Non-Spark Ads and Safe Zone. Recommends vertical 9:16. Safe-zone choice depends on dimensions, caption length and added formats; the device-independent preview can differ from live delivery. Supplies separate standard/anchor and LTR/RTL ZIPs.
2. [Reservation in-feed specifications](https://ads.tiktok.com/resources/help/article/tiktok-reservation-in-feed-ads-reach-frequency), page updated July 2025, Safe Zone Notes and Ad Caption. Required text/logos can be covered outside the mask; longer copy reduces the available area. Recommends previewing the actual placement. Phone/OS affect displayed caption lines. Do not mix this older placement's duration rules with Auction rules.
3. [Creative best practices](https://ads.tiktok.com/resources/help/article/creative-best-practices), page updated June 2025, TikTok first. Recommends 9:16, sound, sufficient resolution and keeping content within the UI safe zone. Its ad-caption advice does not override a user's request to omit burned-in speech captions.

No primary source read here establishes a universal organic-post pixel mask. Third-party organic figures differ; none is promoted to an official rule. The standard ad mask is a conservative project proxy, not a promise for every consumer UI state.

## Download and direct inspection

URLs were extracted from the actual official page HTML, not guessed:

- [Standard LTR ZIP](https://lf-tt4b.tiktokcdn.com/obj/i18nblog/tt4b_cms/en-US/5jqet0ab9qci-10e7f5Vig4uhAscNP8XPB0.zip): 86,310 bytes, SHA-256 `1bca1f5755b738ea809926f42b49fc59a24acca0dee40db7f978730d0c52ca53`.
- [Anchor LTR ZIP](https://lf-tt4b.tiktokcdn.com/obj/i18nblog/tt4b_cms/en-US/5jqet0ab9qci-2ECwVwzIZXPqszI99UlWm3.zip): 4,048,266 bytes, SHA-256 `d3796b32b4c974d1677b33e603627200b2024faf70eba50cf8e08b84bb112d45`.

Original downloads/HTML and pixel evidence are local under ignored `out/research/tiktok-safe-zone/`. Do not commit these third-party source assets. Retain URLs/checksums and re-fetch on another checkout. This skill's overlay is an original geometric reconstruction without TikTok branding or copied artwork.

### Standard: inspected actual Feed.png

`In-Feed/Feed.png` is **2880×5120 raster pixels**, although its diagram labels use a **720×1280 coordinate canvas** (4 raster pixels per labelled unit). Read image metadata rather than trusting filenames or DPI.

At 720×1280: left/right strips are 80; top is 160; bottom is 440. The lower-right red notch begins at x=520, y=560 and extends to x=640, y=840. This gives a stepped safe polygon:

```text
(80,160) → (640,160) → (640,560) → (520,560) → (520,840) → (80,840)
```

At 1080×1920, multiply by 1.5:

```text
(120,240) → (960,240) → (960,840) → (780,840) → (780,1260) → (120,1260)
```

Boundary pixels were sampled directly: red→transparent at raster y=639/640; transparent→red at y=3359/3360; side boundaries x=319/320 and x=2559/2560; notch boundaries x=2079/2080 and y=2239/2240. A central transparent area and the template's large logo are not separate layout exclusions.

The helper adds 24 px local padding: outer working limits x=144…936, y=264…1236, with the expanded notch beginning x=756, y=816. For an easy all-height rectangle, use x=144…756 and y=264…1236; the stepped mask also permits wider content above the notch. Padding is authored policy, not an official TikTok number.

### Anchor: inspected actual feed_4.png

The ZIP contains vertical, square and horizontal versions, each with one through four caption-line variants. Its included instruction note confirms that the four versions represent caption line counts. The vertical PNGs are actually **750×1334**, despite the folder saying `540x960`. The inspected four-line template has a much smaller green area and an earlier right-side exclusion than the standard mask. Do not reuse the standard profile for an anchor or derive measurements by blindly treating 750 raster pixels as 540.

## Applied finding from episode 007 v3

Actual encoded representative frames were available. The v3 headline at approximately y=142 and model note at y=1740 sit outside this standard reference; a key point at y=1510 is also in the lower UI reserve. A composition that looks balanced full-screen can therefore still fail TikTok visibility. This is a baseline finding, not an automatic instruction to change an episode during a research-only request. Keep the video draft until a scoped layout fix and verification are complete.

## Interpretation correction — 12 December 2026

The template coordinates above are unchanged. Earlier project wording incorrectly required whole scientific objects/rendering containers to fit inside the information-safe polygon. That was a project interpretation, not a conclusion supported by the cited template. The red regions indicate possible UI overlap for information; imagery can still render underneath. Protect essential text and the local scientific feature being explained, while allowing extended context to use the full canvas.

The user supplied `v14044g50000dbvaomvog65hvcump38g.MP4`. Ten sampled frames show full-frame grid/context and broad cards/charts, rather than a scene clipped to a small safe panel. Timestamped evidence and limitations are in `references/videos/v14044g50000dbvaomvog65hvcump38g/style-notes.md` at the repository root. The downloaded clip lacks live app controls and cannot establish a replacement organic mask or certify its own text placement.
