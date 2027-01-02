/**
 * Hiệu ứng chuyển động đang bật hay tắt. Khách chưa chọn thì theo cài đặt của máy.
 * Class `no-motion` do index.html đặt từ trước khi vẽ trang.
 */
export const isMotionOn = () => !document.documentElement.classList.contains('no-motion')
