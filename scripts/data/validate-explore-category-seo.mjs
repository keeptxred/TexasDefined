import './validate-explore-category-authority.mjs';
import './validate-editorial-collection-seo.mjs';
import './validate-events-seo.mjs';
import './validate-explore-landing-seo.mjs';
import './validate-moving-checklist-seo.mjs';
import './validate-practical-guides-seo.mjs';
import './validate-property-tax-guide-seo.mjs';
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

const root = process.cwd();
const route = fs.readFileSync(path.join(root, 'src/routes/explore.$category.tsx'), 'utf8');
const landing = fs.readFileSync(path.join(root, 'src/routes/explore.index.tsx'), 'utf8');
const categoryPage = fs.readFileSync(path.join(root, 'src/components/editorial/CategoryPage.tsx'), 'utf8');
const collectionGrid = fs.readFileSync(path.join(root, 'src/components/editorial/DestinationCollectionGrid.tsx'), 'utf8');
const discovery = fs.readFileSync(path.join(root, 'src/components/editorial/ExploreDiscovery.tsx'), 'utf8');
const indexability = fs.readFileSync(path.join(root, 'src/data/explore-category-indexability.ts'), 'utf8');
const articleCountManifest = fs.readFileSync(path.join(root, 'src/data/explore-category-article-counts.ts'), 'utf8');
const types = fs.readFileSync(path.join(root, 'src/data/types.ts'), 'utf8');
const fixtureTaxonomy = fs.readFileSync(path.join(root, 'src/data/fixtures/texas-category-data.ts'), 'utf8');
const supplemental = fs.readFileSync(path.join(root, 'src/data/explore-categories.ts'), 'utf8');
const queries = fs.readFileSync(path.join(root, 'src/data/queries.ts'), 'utf8');
const remote = fs.readFileSync(path.join(root, 'src/data/explore-remote.ts'), 'utf8');
const sitemap = fs.readFileSync(path.join(root, 'src/routes/sitemap-explore[.]xml.ts'), 'utf8');
const brand = fs.readFileSync(path.join(root, 'src/brand/texasdefined.ts'), 'utf8');
const header = fs.readFileSync(path.join(root, 'src/components/layout/Header.tsx'), 'utf8');
const exploreFeatureStubs = fs.readFileSync(path.join(root, 'src/data/fixtures/lazy-explore-feature-articles.ts'), 'utf8');
const routeFiles = fs.readdirSync(path.join(root, 'src/routes'));
const errors = [];

const EXPLORE_CATEGORY_SLUGS = [
  'lakes-rivers', 'major-springs', 'state-parks', 'national-parks', 'caverns',
  'beaches-coast', 'historic-sites', 'road-trips', 'small-towns', 'food-bbq', 'outdoors',
];
const EXPLORE_CATEGORY_SET = new Set(EXPLORE_CATEGORY_SLUGS);
const ARTICLE_COUNT_CAP = 3;

function resolveLocalModule(fromFile, specifier) {
  if (!specifier.startsWith('.')) return null;
  const base = path.resolve(path.dirname(fromFile), specifier);
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')]) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
  }
  return null;
}

function parseSourceFile(filename) {
  return ts.createSourceFile(filename, fs.readFileSync(filename, 'utf8'), ts.ScriptTarget.Latest, true, filename.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
}

function unwrapExpression(expression) {
  let current = expression;
  while (ts.isParenthesizedExpression(current) || ts.isAsExpression(current) || ts.isTypeAssertionExpression(current) || ts.isSatisfiesExpression(current)) {
    current = current.expression;
  }
  return current;
}

function propertyNameText(name) {
  return ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNoSubstitutionTemplateLiteral(name) ? name.text : null;
}

function objectStringProperty(object, name) {
  for (const property of object.properties) {
    if (!ts.isPropertyAssignment(property) || propertyNameText(property.name) !== name) continue;
    const initializer = unwrapExpression(property.initializer);
    if (ts.isStringLiteral(initializer) || ts.isNoSubstitutionTemplateLiteral(initializer)) return initializer.text;
  }
  return null;
}

function importedModules(filename) {
  const sourceFile = parseSourceFile(filename);
  const modules = new Set();
  const walk = (node) => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const resolved = resolveLocalModule(filename, node.moduleSpecifier.text);
      if (resolved) modules.add(resolved);
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments.length === 1 && ts.isStringLiteral(node.arguments[0])) {
      const resolved = resolveLocalModule(filename, node.arguments[0].text);
      if (resolved) modules.add(resolved);
    }
    ts.forEachChild(node, walk);
  };
  walk(sourceFile);
  return [...modules];
}

function canonicalArticleRoots() {
  const filename = path.join(root, 'src/data/fixtures/repositories.ts');
  const sourceFile = parseSourceFile(filename);
  const roots = new Set();
  const walk = (node) => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier) && node.importClause?.namedBindings && ts.isNamedImports(node.importClause.namedBindings)) {
      const importsArticleStubs = node.importClause.namedBindings.elements.some((element) => element.name.text.endsWith('Stubs'));
      if (importsArticleStubs) {
        const resolved = resolveLocalModule(filename, node.moduleSpecifier.text);
        if (resolved) roots.add(resolved);
      }
    }
    if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && node.arguments.length === 1 && ts.isStringLiteral(node.arguments[0])) {
      const resolved = resolveLocalModule(filename, node.arguments[0].text);
      if (resolved) roots.add(resolved);
    }
    ts.forEachChild(node, walk);
  };
  walk(sourceFile);
  return [...roots];
}

function deriveCanonicalExploreArticleCounts() {
  const visited = new Set();
  const articles = new Map();
  const dataRoot = `${path.join(root, 'src/data')}${path.sep}`;

  const visit = (filename) => {
    if (visited.has(filename) || !filename.startsWith(dataRoot)) return;
    visited.add(filename);
    const sourceFile = parseSourceFile(filename);
    const walk = (node) => {
      if (ts.isObjectLiteralExpression(node)) {
        const brandId = objectStringProperty(node, 'brandId');
        const slug = objectStringProperty(node, 'slug');
        const category = objectStringProperty(node, 'category');
        const title = objectStringProperty(node, 'title');
        if (brandId === 'texasdefined' && slug && category && title) {
          const prior = articles.get(slug);
          if (prior && prior !== category) errors.push(`Canonical article ${slug} has conflicting categories: ${prior} and ${category}.`);
          articles.set(slug, category);
        }
      }
      ts.forEachChild(node, walk);
    };
    walk(sourceFile);
    for (const imported of importedModules(filename)) visit(imported);
  };

  const roots = canonicalArticleRoots();
  if (roots.length < 8) errors.push(`Canonical fixture repository exposed only ${roots.length} article source roots; expected the editorial article graph.`);
  for (const filename of roots) visit(filename);

  const counts = new Map(EXPLORE_CATEGORY_SLUGS.map((slug) => [slug, 0]));
  for (const category of articles.values()) {
    if (EXPLORE_CATEGORY_SET.has(category)) counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  return counts;
}

function manifestCounts() {
  const counts = new Map();
  for (const match of articleCountManifest.matchAll(/^\s*"([^"]+)":\s*(\d+),?\s*$/gm)) counts.set(match[1], Number(match[2]));
  return counts;
}

function sitemapCounts() {
  const block = sitemap.match(/const EXPLORE_CATEGORY_ARTICLE_COUNTS = \{([\s\S]*?)\} as const;/)?.[1] ?? '';
  const counts = new Map();
  for (const match of block.matchAll(/^\s*"([^"]+)":\s*(\d+),?\s*$/gm)) counts.set(match[1], Number(match[2]));
  return counts;
}

for (const feature of [
  '"@type": "CollectionPage"',
  '"@type": "ItemList"',
  '"@type": "BreadcrumbList"',
  'numberOfItems: itemListElement.length',
  'articlesQuery({ category: category.slug })',
  'destinationsQuery({ category: category.slug })',
  '`${siteUrl}/article/${article.slug}`',
  '`${siteUrl}/destination/${destination.slug}`',
  'absoluteUrl(texasDefinedBrand, article.hero.src)',
  'absoluteUrl(texasDefinedBrand, destination.hero.src)',
  'isPartOf: { "@id": `${siteUrl}/#website` }',
  'const indexReady = isExploreCategoryIndexReady(',
  'loaderData.articles.length + loaderData.destinations.length + featuredCollectionItems.length',
  '"noindex, follow, max-image-preview:large"',
]) {
  if (!route.includes(feature)) errors.push(`Explore category SEO feature missing: ${feature}.`);
}

for (const feature of [
  'MIN_EXPLORE_CATEGORY_INDEX_ITEMS = 3',
  'itemCount: number',
  '!STAGED_EXPLORE_CATEGORY_SLUGS.has(category) && itemCount >= MIN_EXPLORE_CATEGORY_INDEX_ITEMS',
]) {
  if (!indexability.includes(feature)) errors.push(`Explore category indexability guard missing: ${feature}.`);
}

for (const feature of [
  'EXPLORE_CATEGORY_ARTICLE_COUNTS',
  'as const satisfies Partial<Record<CategorySlug, number>>',
  'exploreCategoryArticleCount(category: CategorySlug)',
]) {
  if (!articleCountManifest.includes(feature)) errors.push(`Explore category lightweight article manifest missing: ${feature}.`);
}

const derivedCounts = deriveCanonicalExploreArticleCounts();
const checkedInCounts = manifestCounts();
const inlineCounts = sitemapCounts();
for (const slug of EXPLORE_CATEGORY_SLUGS) {
  const actual = derivedCounts.get(slug) ?? 0;
  const expected = Math.min(actual, ARTICLE_COUNT_CAP);
  const checkedIn = checkedInCounts.get(slug);
  const inline = inlineCounts.get(slug) ?? 0;
  if (checkedIn !== expected) {
    errors.push(`Explore article-count manifest drift for ${slug}: checked in ${checkedIn ?? 'missing'}, expected ${expected} (canonical inventory has ${actual}).`);
  }
  if (inline !== expected) {
    errors.push(`Explore sitemap article-count drift for ${slug}: inline ${inline}, expected ${expected} (canonical inventory has ${actual}).`);
  }
}
for (const slug of checkedInCounts.keys()) {
  if (!EXPLORE_CATEGORY_SET.has(slug)) errors.push(`Explore article-count manifest contains non-Explore category: ${slug}.`);
}
for (const slug of inlineCounts.keys()) {
  if (!EXPLORE_CATEGORY_SET.has(slug)) errors.push(`Explore sitemap article-count table contains non-Explore category: ${slug}.`);
}

if (sitemap.includes('@/data/index') || sitemap.includes('explore-category-inventory') || sitemap.includes('createServerFn') || sitemap.includes('explore-category-article-counts')) {
  errors.push('Explore sitemap must not pull the full article platform or article inventory modules into its runtime route graph.');
}
const genericTagArchiveRoute = routeFiles.find((file) => /(^|\.)tags?\.\$[^.]+/.test(file));
if (genericTagArchiveRoute) errors.push(`Generic tag archive route must not be introduced without an explicit indexability policy: ${genericTagArchiveRoute}.`);

for (const feature of [
  'aria-label="Breadcrumb"',
  '<Link to="/"',
  '<Link to="/explore"',
  'aria-current="page"',
  'ExploreDiscovery',
  'DestinationCollectionGrid',
  'categoriesQuery()',
  'destinations.length.toLocaleString',
]) {
  if (!categoryPage.includes(feature)) errors.push(`Visible Explore category feature missing: ${feature}.`);
}

for (const feature of [
  'const PAGE_SIZE = 24',
  'const filtered = useMemo',
  'const visible = filtered.slice(0, visibleCount)',
  'const remaining = Math.max(0, filtered.length - visible.length)',
  'onClick={() => setVisibleCount((count) => Math.min(count + PAGE_SIZE, filtered.length))}',
  'remaining > 0',
  'visible.length.toLocaleString("en-US")',
  'filtered.length.toLocaleString("en-US")',
  '<DestinationCard',
  'value={query}',
  'value={region}',
  'value={activity}',
  'value={sort}',
]) {
  if (!collectionGrid.includes(feature)) errors.push(`Destination collection rendering feature missing: ${feature}.`);
}

for (const feature of [
  'const EXPLORE_DEPARTMENTS = new Set<CategorySlug>',
  'item.slug !== currentCategory',
  'EXPLORE_DEPARTMENTS.has(item.slug)',
  'aria-label="More ways to explore Texas"',
  'aria-label="Choose a part of Texas"',
  'relatedCategories.map',
  'regions.map',
  'to="/explore/$category"',
  'to="/explore/region/$region"',
]) {
  if (!discovery.includes(feature)) errors.push(`Explore discovery feature missing: ${feature}.`);
}

const migratedCategories = ['major-springs', 'national-parks', 'caverns', 'beaches-coast', 'historic-sites'];
for (const category of migratedCategories) {
  if (!types.includes(`| "${category}"`)) errors.push(`Category type missing: ${category}.`);
  if (!supplemental.includes(`slug: "${category}"`) && !fixtureTaxonomy.includes(`slug: "${category}"`)) errors.push(`Category metadata missing: ${category}.`);
  if (!landing.includes(`"${category}"`)) errors.push(`Explore landing category missing: ${category}.`);
  if (!brand.includes(`/explore/${category}`)) errors.push(`Explore navigation link missing: ${category}.`);
}

function validateMegaMenuImages(label, expectedCount) {
  // The positional representation must construct a unique, real image object
  // for each item; never silently accept an absent or duplicate image.
  if (!brand.includes('const illustratedNavLinks =')) errors.push('Illustrated nav factory missing.');
  const block = brand.match(new RegExp('label: "' + label + '",[\\s\\S]*?children: illustratedNavLinks\\(\\[([\\s\\S]*?)\\n      \\]\\),'))?.[1] ?? '';
  const items = [...block.matchAll(/^\s*\["([^"]+)",\s*"[^"]+",\s*(?:"[^"]+"|undefined),\s*([^,]+),\s*"[^"]+"\],?$/gm)]
    .map((match) => ({ label: match[1], source: 'image: { src: ' + match[2] + ' }' }));
  if (items.length !== expectedCount) {
    errors.push(label + ' mega-menu image guard found ' + items.length + ' children; expected ' + expectedCount + '.');
    return;
  }
  const seenSources = new Map();
  for (const item of items) {
    const source = item.source.match(/image:\s*\{\s*src:\s*([^,}]+)/)?.[1]?.trim();
    if (!source) {
      errors.push(label + ' mega-menu item "' + item.label + '" must have a real image instead of the generic placeholder.');
      continue;
    }
    const prior = seenSources.get(source);
    if (prior) errors.push(label + ' mega-menu items "' + prior + '" and "' + item.label + '" reuse the same image source ' + source + '.');
    else seenSources.set(source, item.label);
  }
}

validateMegaMenuImages('Explore', 14);
validateMegaMenuImages('Texas Life', 12);

if (!header.includes('onFocus={() => setOpenGroup(hasChildren ? item.to : null)} onClick={() => setOpenGroup(null)} aria-haspopup={hasChildren ? "true" : undefined}')) {
  errors.push('Desktop top-level navigation must close any open mega-menu when a destination is clicked.');
}

const fixtureCategoryTable = fixtureTaxonomy.match(/export const categories: Category\[\] = \[([\s\S]*?)\n\];/)?.[1] ?? '';
const landingCategoryTable = landing.match(/export const EXPLORE_CATEGORIES = \[([^\]]+)\] as const;/)?.[1] ?? '';
const landingCategorySlugs = [...landingCategoryTable.matchAll(/"([^"]+)"/g)].map((match) => match[1]);

function categorySourceBlock(source, slug) {
  return source.match(new RegExp('slug: "' + slug + '"(?: as Category\\["slug"\\])?,[\\s\\S]*?(?=\\n  \\},\\n  \\{|\\n  \\},\\n\\];|\\n  \\},?$)'))?.[0] ?? '';
}

function categoryImageToken(block) {
  const objectSrc = block.match(/image:\s*\{[\s\S]*?src:\s*([^,\n}]+)/)?.[1]?.trim();
  if (objectSrc) return objectSrc;
  return block.match(/image:\s*([A-Za-z_$][A-Za-z0-9_.$]*)/)?.[1] ?? null;
}

const landingImageOwners = new Map();
for (const slug of landingCategorySlugs) {
  const block = categorySourceBlock(supplemental, slug) || categorySourceBlock(fixtureCategoryTable, slug);
  const token = categoryImageToken(block);
  if (!token) {
    errors.push(`Explore landing category ${slug} must have a real image instead of the generic gradient placeholder.`);
    continue;
  }
  const prior = landingImageOwners.get(token);
  if (prior) errors.push(`Explore landing categories ${prior} and ${slug} reuse the same image source ${token}.`);
  else landingImageOwners.set(token, slug);
}

if (landingCategorySlugs.length !== 13) {
  errors.push(`Explore landing image guard found ${landingCategorySlugs.length} categories; expected 13.`);
}

const categoryQuerySource = queries.slice(queries.indexOf('export const categoriesQuery'), queries.indexOf('export const regionsQuery'));
const fixtureRepositorySource = fs.readFileSync(path.join(root, 'src/data/fixtures/repositories.ts'), 'utf8');
if (!categoryQuerySource.includes('await import("./fixtures/texas-category-data")') || !categoryQuerySource.includes('return getFixtureExploreCategories()') || categoryQuerySource.includes('loadPlatform(')) errors.push('Explore taxonomy query must use the lightweight shared fixture metadata.');
if (!fixtureRepositorySource.includes('async categories() {\n    return getFixtureExploreCategories();')) errors.push('Fixture repository and category query must use the same canonical category source.');
for (const feature of ['supplementalExploreCategories', 'const merged = new Map', 'return [...merged.values()]']) {
  if (!fixtureTaxonomy.includes(feature)) errors.push(`Merged Explore taxonomy feature missing: ${feature}.`);
}

for (const feature of [
  'supplementalExploreCategories',
  'const EXPLORE_CATEGORY_ARTICLE_COUNTS = {',
  'const categoryCandidates =',
  'const categorySlugs = categoryCandidates.filter((slug) => isExploreCategoryIndexReady(',
  '(EXPLORE_CATEGORY_ARTICLE_COUNTS[slug as keyof typeof EXPLORE_CATEGORY_ARTICLE_COUNTS] ?? 0)',
  '+ indexableDestinations.filter((destination) => destination.category === slug).length',
  '+ (slug === "food-bbq" ? 1 : 0)',
  'categorySlugs.map((slug)',
  'new Map(destinations.filter((item) => item.slug)',
  'isPrimaryTripPlannerDestination(destination)',
  'auditDestination(destination).readyForIndexing',
  '.map((item) => entry(`/destination/${item.slug}`',
]) {
  if (!sitemap.includes(feature)) errors.push(`Explore sitemap feature missing: ${feature}.`);
}

for (const feature of [
  'return "major-springs"', 'return "national-parks"', 'return "caverns"', 'return "beaches-coast"', 'return "historic-sites"',
  '"lighthouse"', '"wildlife_refuge"', '"wildlife_management_area"', 'return "outdoors"', 'explore_entity_types(key,name)', 'MAX_REMOTE_DESTINATIONS',
]) {
  if (!remote.includes(feature)) errors.push(`Migrated Explore catalog feature missing: ${feature}.`);
}

for (const feature of [
  'readingMinutes: 4', 'function estimateReadingMinutes(article: Article): number', 'Math.max(3, Math.ceil(words / 200))', 'readingMinutes: estimateReadingMinutes(article)',
]) {
  if (!exploreFeatureStubs.includes(feature)) errors.push(`Explore feature reading-time contract missing: ${feature}.`);
}
if (exploreFeatureStubs.includes('readingMinutes: 1,')) errors.push('Explore feature catalog must not advertise substantive feature guides as one-minute reads.');

if (errors.length) {
  console.error('Explore category SEO validation failed:');
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log('Explore categories, sparse-archive indexability, tag-archive governance, lightweight inventory drift protection, classification, filterable collections, taxonomy, duplicate-safe mega-menu imagery, duplicate-safe Explore landing imagery, navigation, dedicated quality-gated sitemap, related links, regions, structured data, breadcrumbs, and body-derived feature reading times passed validation.');