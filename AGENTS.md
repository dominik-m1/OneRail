# Project instructions

Use Node.js 26.13.1 and npm 11.20.0 as declared in package.json.
Keep components small, use the atomic UI hierarchy and feature public APIs,
and keep transport and pure catalog selection separate from React components.
Organize the whole application by responsibility: grouping directories contain
named module folders, not loose unrelated implementations. Each component and
page has its own PascalCase folder with a named implementation and a local
index.ts public entry. Keep its tests, context, types and helpers in that folder.
Give hooks their own named folders; group API, model and library files by domain
or responsibility. Colocate unit tests and keep feature integration suites in
tests/integration. Import component folders through their entries; inside a
module import concrete files instead of its own index. Avoid aggregate barrels
for atomic levels or pages so lazy page and feature UI boundaries stay intact.
See README.md for the source layout and examples.
Run npm run check and npm run test:e2e for behavior changes.
