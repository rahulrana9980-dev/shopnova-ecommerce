import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ShopNova` : 'ShopNova — E-Commerce Storefront';
  }, [title]);
}
