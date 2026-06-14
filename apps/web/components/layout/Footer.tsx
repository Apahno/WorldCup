'use client';

import { useT } from '@/lib/i18n';

export function AppFooter() {
  const { t } = useT();

  return (
    <footer className="text-center text-text-muted text-sm py-6 border-t border-gray-200">
      {t('app.footer')}
    </footer>
  );
}
