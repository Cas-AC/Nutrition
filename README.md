# Nutrients

Food diary app and medium widget for [Scriptable](https://scriptable.app) on iPhone.

- `src/`: source. `build.sh` builds `index.html` (browser preview) and `scriptable/` (what the phone downloads).
- The app checks `scriptable/version.json` on the `main` branch when it opens and installs a new version by itself.
- The diary stays on the phone, in `Scriptable/Nutrients data`. It is never uploaded here.

Food data: Dutch Food Composition Database, NEVO-online version 2025/9.0, RIVM, CC BY 4.0, adapted. Vitamin B5, choline and
manganese: USDA National Nutrient Database, release 28. Remaining gaps are estimated from similar foods.
