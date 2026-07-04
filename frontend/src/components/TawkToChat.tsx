'use client';

import { useEffect } from 'react';

export function TawkToChat() {
  useEffect(() => {
    // Inject Tawk.to script
    const script = document.createElement('script');
    script.async = true;
    // Replace YOUR_PROPERTY_ID with actual Tawk.to property ID
    script.src = 'https://embed.tawk.to/64a1b2c3d4e5f6g7h8i9j0k/default';
    script.charset = 'UTF-8';
    script.setAttribute('crossorigin', '*');
    
    const s0 = document.getElementsByTagName('script')[0];
    if (s0 && s0.parentNode) {
      s0.parentNode.insertBefore(script, s0);
    } else {
      document.head.appendChild(script);
    }

    return () => {
      // Optional: Cleanup if necessary
    };
  }, []);

  return null;
}
