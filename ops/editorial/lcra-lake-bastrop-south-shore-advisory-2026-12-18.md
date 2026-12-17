# Lake Bastrop South Shore Park: December 18, 2026

Verified December 17, 2026 against the [official LCRA park notice](https://lcraparks.com/parks/lake-bastrop-south-shore-park). LCRA says some trails at South Shore Park may close December 18 because of a planned prescribed burn. It does not name particular trails or give an end time. The notice does not say the burn occurred, that the campground is closed, or that trails are open after the date.

Proposed temporary visitor note, only while the official advisory still applies:

> LCRA says some trails at Lake Bastrop South Shore Park may close December 18 due to a planned prescribed burn. Check the official park notice before heading to the trails.

Do not publish this note after December 18 without freshly confirmed dates from LCRA; remove expired text without claiming clearance. Do not alter profile review dates or campsite facts. Current TexasDefined camping directory profile provides the LCRA park link, but neither its inspected South Shore profile section nor the indexed Lake Bastrop camping guide displays this dated trail advisory.

Refresh: `scripts/data/refresh-camping-alerts.mjs` → `src/data/camping/official-alerts.generated.ts` via `.github/workflows/refresh-camping-authority.yml`. The existing refresh is source-specific and does not yet include LCRA or this destination. Do not inject a manual row into generated output. If adding that support separately, verify the exact named park and dated advisory, preserve uncertainty, and suppress expired display without asserting reopening.

Separate audit evidence: `50128087343` artifact `17151600170` records current hash `706b17e0ca1fcd1cf7cc155fbdb7198d557634e77c3617462a34a4dea20eab14`. Omitting only the dated advisory in a diagnostic recovers baseline `738a16dfd033c40b2b915e54a5956a4730f01ed3d413d5416cd8985fc5cbfb69`; this is a genuine warning, not a suppression candidate. No live copy or workflow changed.
