CACH AP DUNG GIAO DIEN ADMIN MOI

1. Dat file admin-redesign.module.css vao cung thu muc voi app/admin/page.js.
   Cau truc:
     app/
       admin/
         page.js
         admin-redesign.module.css

2. Ap dung 3 thay doi trong integration.patch vao page.js:
   - Them import styles from './admin-redesign.module.css';
   - Them styles.loginShell va styles.loginCard vao 2 wrapper dang nhap.
   - Them styles.shell vao wrapper chinh sau khi dang nhap va mo rong max-w-2xl thanh max-w-6xl.

3. Luu file va chay lai Next.js. Khong can cai them thu vien animation.

GHI CHU
- File CSS chi thay doi presentation; khong sua useState/useEffect, API endpoint,
  payload, ham them/sua/xoa phim, lich chieu, ImageUploader hay buff online/tim.
- Animation dung CSS keyframes, khong can framer-motion.
- Co ho tro prefers-reduced-motion cho nguoi dung tat hieu ung chuyen dong.
