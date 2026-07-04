const fs = require('fs');
const path = require('path');

const dirs = [
  'yacht',
  'transfers',
  'tours',
  'safari',
  'night-club',
  'water-sports',
  'dolphin-show'
];

dirs.forEach(dir => {
  const file = path.join('src', 'app', '[locale]', dir, 'page.tsx');
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    
    // Regular expression to match the Link block for bookNow
    const bookNowRegex = /<Link href=\{`\/book\?service=\$\{item\.id\}`\} className="bg-\[#111111\] text-white px-6 py-3 rounded-xl font-bold hover:bg-\[#0B3D91\] transition-colors">\s*\{t\('bookNow'\)\}\s*<\/Link>/g;
    
    if (content.match(bookNowRegex) && !content.includes('href={`/services/${item.id}`}')) {
      content = content.replace(bookNowRegex, (match) => {
        return `<div className="flex gap-2">
                    <Link href={\`/services/\${item.id}\`} className="bg-white border border-[#0B3D91] text-[#0B3D91] px-4 py-3 rounded-xl font-bold hover:bg-[#0B3D91] hover:text-white transition-colors text-center text-sm md:text-base">
                      عرض التفاصيل
                    </Link>
                    ${match.replace('px-6', 'px-4').replace('className="', 'className="text-center text-sm md:text-base ')}
                  </div>`;
      });
      fs.writeFileSync(file, content);
      console.log(`Updated ${dir}`);
    } else {
      console.log(`Skipped ${dir} (either no match or already updated)`);
    }
  }
});
