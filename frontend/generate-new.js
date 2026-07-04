const fs = require('fs');
const path = require('path');

const services = [
  {dir: 'cars', type: 'TRANSFER', title: 'إضافة سيارة جديدة'},
  {dir: 'safari', type: 'TOUR_SAFARI', title: 'إضافة رحلة سفاري'},
  {dir: 'yachts', type: 'YACHT', title: 'إضافة يخت'},
  {dir: 'intercity', type: 'INTERCITY', title: 'إضافة رحلة بين المحافظات'},
  {dir: 'dolphin-show', type: 'DOLPHIN_SHOW', title: 'إضافة عرض دولفين'},
  {dir: 'night-club', type: 'NIGHT_CLUB', title: 'إضافة حفلة نايت كلاب'}
];

services.forEach(s => {
  const content = `import { ServiceForm } from '@/components/admin/ServiceForm';

export default function NewServicePage() {
  return <ServiceForm type="${s.type}" title="${s.title}" />;
}`;

  const dirPath = path.join('src', 'app', '[locale]', 'admin', s.dir, 'new');
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
  fs.writeFileSync(path.join(dirPath, 'page.tsx'), content);
});

// Destination
const destContent = `import { DestinationForm } from '@/components/admin/DestinationForm';

export default function NewDestinationPage() {
  return <DestinationForm title="إضافة مدينة / معلم جديد" />;
}`;
const destDir = path.join('src', 'app', '[locale]', 'admin', 'destinations', 'new');
if (!fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });
fs.writeFileSync(path.join(destDir, 'page.tsx'), destContent);

// Route
const routeContent = `import { RouteForm } from '@/components/admin/RouteForm';

export default function NewRoutePage() {
  return <RouteForm title="إضافة مسار تسعير جديد" />;
}`;
const routeDir = path.join('src', 'app', '[locale]', 'admin', 'routes', 'new');
if (!fs.existsSync(routeDir)) fs.mkdirSync(routeDir, { recursive: true });
fs.writeFileSync(path.join(routeDir, 'page.tsx'), routeContent);

console.log('All /new pages created.');
