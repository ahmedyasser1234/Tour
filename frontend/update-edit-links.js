const fs = require('fs');
const path = require('path');

const serviceDirs = ['cars', 'safari', 'yachts', 'intercity', 'dolphin-show', 'night-club'];

serviceDirs.forEach(dir => {
  const file = path.join('src', 'app', '[locale]', 'admin', dir, 'page.tsx');
  if (fs.existsSync(file)) {
    let content = fs.readFileSync(file, 'utf8');
    
    // Replace dummy edit button with Link
    const target = /<button className="text-\[#C5A059\] font-bold hover:text-\[#a08248\] ml-4 transition-colors">تعديل<\/button>/g;
    if (content.match(target)) {
      content = content.replace(
        target,
        `<Link href={\`/admin/services/\${s.id}/edit\`} className="text-[#C5A059] font-bold hover:text-[#a08248] ml-4 transition-colors">تعديل</Link>`
      );
      fs.writeFileSync(file, content);
      console.log(`Updated ${dir}`);
    }
  }
});

const routeFile = path.join('src', 'app', '[locale]', 'admin', 'routes', 'page.tsx');
if (fs.existsSync(routeFile)) {
  let content = fs.readFileSync(routeFile, 'utf8');
  const target = /<button className="text-\[#C5A059\] font-bold hover:text-\[#a08248\] ml-4 transition-colors">تعديل<\/button>/g;
  if (content.match(target)) {
    content = content.replace(
      target,
      `<Link href={\`/admin/routes/\${r.id}/edit\`} className="text-[#C5A059] font-bold hover:text-[#a08248] ml-4 transition-colors">تعديل</Link>`
    );
    fs.writeFileSync(routeFile, content);
    console.log(`Updated routes`);
  }
}
