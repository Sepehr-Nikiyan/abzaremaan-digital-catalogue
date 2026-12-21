import { emptyBox } from '../ui/components.js';

export const notFound = () => `<div class="container not-found">${emptyBox('search', 'صفحه پیدا نشد', 'آدرس صفحه یا محصول معتبر نیست.', `<a class="btn btn-primary" href="#/">بازگشت به خانه</a>`)}</div>`;
