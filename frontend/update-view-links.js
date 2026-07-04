const fs = require('fs');
const path = require('path');

const dirs = ['cars', 'safari', 'yachts', 'intercity', 'dolphin-show', 'night-club'];

dirs.forEach(dir => {
  const file = path.join('src', 'app', '[locale]', 'admin', dir, 'page.tsx');
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    
    // Add "عرض التفاصيل" before "تعديل"
    if (!content.includes('عرض التفاصيل')) {
      content = content.replace(
        /<button className="text-\[#C5A059\] font-bold hover:text-\[#a08248\] ml-4 transition-colors">تعديل<\/button>/g,
        `<Link href={\`/services/\${s.id}\`} target="_blank" className="text-blue-500 font-bold hover:text-blue-700 ml-4 transition-colors">عرض التفاصيل</Link>\n                    <button className="text-[#C5A059] font-bold hover:text-[#a08248] ml-4 transition-colors">تعديل</button>`
      );
      fs.writeFileSync(file, content);
      console.log(`Updated ${dir}`);
    }
  }
});
