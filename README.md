# Danish Cargo Size Mix

Compare gross tonnage per cargo-vessel call at major Danish ports. Choose a vessel registration and any two years from 1997 to 2025. The dashboard separates changes in the mix of calls from changes in vessel size within tankers and dry cargo vessels. Browse annual averages or export the comparison as CSV.

[Open the live dashboard](https://ehsan-ch.github.io/danish-cargo-size-mix/)

## Findings for 2025

- Average size rose from **5,396 to 6,159 GT per call**, up **14.2%**. Cargo-vessel calls fell from **16,661 to 15,742**.
- Changes in average size within tanker and dry cargo categories added **778.4 GT per call**. The change in the mix of calls contributed **−21.4 GT per call**. The residual from reconciling with the separately published totals added **6.7 GT per call**.
- Average tanker size rose from **6,992 to 8,132 GT**. Average dry cargo vessel size rose from **5,036 to 5,739 GT**. These figures are weighted by visits, so one vessel can contribute multiple calls.

## Method

Use the published all-vessel GT and calls to calculate the main averages. Convert the source’s thousands of GT to GT before dividing. Gross tonnage is an index based on enclosed vessel volume. The observed ratios describe vessel size per call. Cargo weight, load factor and fleet-level averages require different data.

For the two available vessel types, define each type’s weight as its calls divided by total calls across those two types, and its average size as its GT divided by its calls. The size effect sums each type’s change in average size multiplied by its mean weight across the two years. The mix effect sums each type’s change in weight multiplied by its mean average size. This symmetric decomposition reproduces the change in the two-type weighted average. The residual bridges the published all-vessel change to that two-type result. Published totals can differ from the sum of the published subcategories, so the residual is kept explicit without an attribution.

The comparison needs positive call counts and available tonnage for both types in both years to calculate effects. The published averages can still be shown when that decomposition is unavailable. Registrations and regional buckets follow the source.

## Reproduce

Open `index.html` directly. To rebuild and test with Python 3.12 and Node 22, run:

```sh
python build.py
python -m unittest -v
node --test test_model.cjs
```

Use `python build.py --refresh` to download the latest source snapshot. Statistics Denmark can revise historical data.

## Sources

[Statistics Denmark, Statbank SKIB21](https://m.statbank.dk/TableInfo/SKIB21?lang=1) and [maritime transport definitions](https://www.dst.dk/en/Statistik/dokumentation/documentationofstatistics/maritime-transport-over-danish-ports/statistical-presentation). The archived response records revision 12 May 2026 at 06:00 UTC. Statistics Denmark’s [CC BY 4.0 terms](https://www.dst.dk/en/Statistik/hjaelp-til-statistikbanken/api) cover the data. The code is [MIT licensed](LICENSE).
