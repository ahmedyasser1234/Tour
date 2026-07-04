const fs = require('fs');
const path = require('path');

const filesToUpdate = [
  'yacht/page.tsx',
  'water-sports/page.tsx',
  'transfers/page.tsx',
  'tours/page.tsx',
  'services/[id]/page.tsx',
  'page.tsx', // homepage destinations
  'night-club/page.tsx',
  'dolphin-show/page.tsx',
];

const basePath = path.join('src', 'app', '[locale]');

filesToUpdate.forEach(relPath => {
  const filePath = path.join(basePath, relPath);
  if (!fs.existsSync(filePath)) return;

  let content = fs.readFileSync(filePath, 'utf8');

  // Add getLocale import if needed
  if (!content.includes('getLocale')) {
    if (content.includes('getTranslations')) {
      content = content.replace('getTranslations', 'getTranslations, getLocale');
    } else {
      content = 'import { getLocale } from "next-intl/server";\n' + content;
    }
  }

  // Inject const locale = await getLocale();
  if (!content.includes('const locale = await getLocale();')) {
    content = content.replace(
      /(export default async function \w+\([^)]*\)\s*{)/,
      '$1\n  const locale = await getLocale();'
    );
  }

  // Update fetch URLs
  // Match: fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/services?type=YACHT'
  content = content.replace(
    /fetch\(\(process\.env\.NEXT_PUBLIC_API_URL \|\| 'http:\/\/localhost:3001'\) \+ '([^']+)'/g,
    (match, urlPath) => {
      // If it already has lang=, skip
      if (urlPath.includes('lang=')) return match;
      
      const hasQuery = urlPath.includes('?');
      const separator = hasQuery ? '&' : '?';
      return `fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + \`${urlPath}${separator}lang=\${locale}\``;
    }
  );

  // Match: fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/services/${params.id}`)
  content = content.replace(
    /fetch\(`\$\{process\.env\.NEXT_PUBLIC_API_URL \|\| 'http:\/\/localhost:3001'\}(\/[^`]+)`\)/g,
    (match, urlPath) => {
      if (urlPath.includes('lang=')) return match;
      const hasQuery = urlPath.includes('?');
      const separator = hasQuery ? '&' : '?';
      return `fetch(\`\${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}${urlPath}${separator}lang=\${locale}\`)`;
    }
  );

  fs.writeFileSync(filePath, content);
  console.log(`Updated ${relPath}`);
});
