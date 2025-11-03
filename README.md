# Mass Assignment Vulnerability — Demo & Fix
# Triệu Quang Hưng - 22810310293
# Nguyễn Cảnh Phúc - 
# Nguyễn Hoàng Phúc -

## 1. Giới thiệu ngắn gọn

Dự án minh họa lỗ hổng **Mass Assignment** (còn gọi là Insecure Direct Object/Parameter Binding) trong API: kịch bản một endpoint cập nhật thông tin user chấp nhận tất cả trường JSON, dẫn đến attacker có thể gửi `{"role":"admin"}` hoặc `{"isAdmin":true}` để nâng quyền. Repo chứa:

* Phiên bản **vulnerable** (để demo exploit)
* Phiên bản **fixed** (sử dụng whitelist / explicit mapping để chỉ cho phép những trường hợp lệ)

Mục tiêu: trình diễn lỗ hổng, cách tấn công (ví dụ bằng `curl`/Postman), cách phòng (whitelist, validation), và hướng dẫn chạy dự án để chấm.

---

## 2. Công nghệ sử dụng

* **Ngôn ngữ:** JavaScript (Node.js)
* **Backend:** Express
* **ORM / ODM:** Mongoose (MongoDB)
* **Database:** MongoDB
* **Các thư viện chính:** express, mongoose, dotenv, body-parser, nodemon (dev)

---

## 3. Cấu trúc thư mục (giải thích các thư mục chính)

```
/ (root)
├─ README.md
├─ package.json
├─ .env.example
├─ /src
│  ├─ server.js           # entrypoint
│  ├─ /routes
│  │  └─ users.js         # endpoint vulnerable & fixed
│  ├─ /controllers
│  │  └─ userController.js
│  ├─ /models
│  │  └─ User.js          # schema mongoose
│  └─ /utils
│     └─ whitelist.js     # helper whitelist function
├─ /db
│  └─ MSSV_MassAssign_DB.dump  # (mongodump export) hoặc MSSV_MassAssign_DB.sql
└─ /screenshots
   ├─ exploit_request.png
   ├─ exploit_response.png
   └─ fixed_response.png
```

Giải thích ngắn:

* `src/routes/users.js` chứa endpoint `PUT /users/:id` (phiên bản vulnerable và phiên bản đã fix được đánh dấu rõ trong code).
* `src/models/User.js` định nghĩa các field user (email, name, password, role, isAdmin...).
* `db/` chứa file export DB theo đúng quy ước tên file.
* `screenshots/` chứa 3-5 ảnh minh họa yêu cầu nộp.

---

## 4. Yêu cầu môi trường (phiên bản đề xuất)

* Node.js >= 18 (hoặc phiên bản nhóm bạn đang dùng)
* npm >= 9
* MongoDB community (local) hoặc Atlas (URI trong `.env`)

---

## 5. Hướng dẫn cài đặt & chạy chương trình

### 5.1. Clone repo

```bash
git clone <repo-link>
cd <repo-folder>
```

### 5.2. Cài đặt dependencies

```bash
npm install
```

### 5.3. Tạo file cấu hình môi trường

Sao chép `.env.example` thành `.env` và chỉnh thông tin:

```
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/mass_assign_demo
JWT_SECRET=your_jwt_secret
```

### 5.4. Import database

* Nếu dùng **mongodump/mongorestore** (nộp folder export):

  * File nộp: `db/MSSV_MassAssign_DB/` (thư mục mongodump)
  * Restore:

    ```bash
    mongorestore --uri mongodb://127.0.0.1:27017 --nsInclude=mass_assign_demo.* db/MSSV_MassAssign_DB/
    ```
* Nếu nộp file **.db** (SQLite): chỉ cần đặt file vào `db/` và chỉnh `DATABASE_URL`.
* Nếu dùng **MySQL**: nộp `MSSV_MassAssign_DB.sql` và import bằng:

  ```bash
  mysql -u root -p mass_assign_demo < MSSV_MassAssign_DB.sql
  ```

### 5.5. Chạy ứng dụng

```bash
npm run dev   # nếu có nodemon (phát triển)
# hoặc
npm start
```

Ứng dụng sẽ chạy trên `http://localhost:3000` (hoặc PORT trong `.env`).

---

## 6. Cấu hình kết nối DB

* `.env.example` chứa biến `MONGODB_URI` (hoặc `DATABASE_URL` nếu SQL). **KHÔNG** nộp file `.env` thực có thông tin nhạy cảm lên Git public. Chỉ nộp `.env.example`.

Ví dụ `src/server.js` kết nối MongoDB bằng `process.env.MONGODB_URI`.

---

## 7. Tài khoản demo để đăng nhập

(Thêm chính xác username/password mà bạn import vào DB hoặc seed trong `db/`)

* **Admin (mẫu vulnerable)**

  * Username: `alice@example.com`
  * Password: `password123`
  * Role: `user` (ban đầu là user, attacker có thể nâng role bằng mass assignment)

* **User bình thường**

  * Username: `bob@example.com`
  * Password: `password123`
  * Role: `user`

> Nếu bạn seed DB khác, cập nhật phần này trước khi nộp.

---

## 8. Hướng dẫn tái tạo lỗ hổng (PoC)

Dưới đây là kịch bản ngắn để chấm có thể tái tạo lỗ hổng trên endpoint `PUT /users/:id` (ví dụ):

1. Đăng nhập bằng user `alice@example.com` -> lấy token (nếu API dùng JWT).
2. Gửi request cập nhật với JSON chứa trường nhạy cảm:

```bash
curl -X PUT http://localhost:3000/api/users/<alice_id> \
 -H "Authorization: Bearer <token>" \
 -H "Content-Type: application/json" \
 -d '{"name":"Alice Modified","role":"admin"}'
```

3. Kiểm tra response hoặc GET `/users/<alice_id>` để thấy `role` đã thay đổi thành `admin` — đây là mass assignment exploit.

> Trong phiên bản fixed, server sẽ **bỏ qua** `role` từ body hoặc chỉ map những field nằm trong whitelist (ví dụ `['name', 'email']`).

---

## 9. Code mẫu (tóm tắt cách fix bằng whitelist)

**Vulnerable (ví dụ):**

```js
// userController.update (vulnerable)
const update = async (req, res) => {
  const updated = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(updated);
};
```

**Fixed (whitelist):**

```js
// utils/whitelist.js
function pick(obj, allowedFields) {
  const out = {};
  allowedFields.forEach(f => { if (obj.hasOwnProperty(f)) out[f] = obj[f]; });
  return out;
}
module.exports = { pick };

// userController.update (fixed)
const { pick } = require('../utils/whitelist');
const allowed = ['name', 'email'];
const update = async (req, res) => {
  const data = pick(req.body, allowed);
  const updated = await User.findByIdAndUpdate(req.params.id, data, { new: true });
  res.json(updated);
};
```

Ghi chú: bạn có thể thay `pick` bằng thư viện lodash `_.pick` hoặc implement tương tự trong các ngôn ngữ/framework khác (Rails: `strong_parameters`, Laravel: `$request->only(...)`, v.v.).

---

## 10. Kết quả & ảnh minh họa

(Đảm bảo nộp 3-5 ảnh trong `screenshots/`)

* `exploit_request.png` — request attacker gửi (có `role: "admin"`).
* `exploit_response.png` — response cho thấy role thay đổi.
* `fixed_response.png` — response sau khi áp whitelist (role không đổi).

---

## 11. Checklist nộp bài (theo yêu cầu GG Class)

* [ ] Link Git (public) — repo có đầy đủ source (không nạp `node_modules`, `.env`, file rác)
* [ ] Database export trong thư mục `db/` với tên `MSSV_MassAssign_DB.*` (theo DB bạn dùng)
* [ ] README.md (file này) có đầy đủ: giới thiệu, công nghệ, cấu trúc, hướng dẫn cài đặt, cách import DB, cách cấu hình, lệnh chạy, tài khoản demo, ảnh minh họa
* [ ] Ảnh minh họa (3-5 ảnh) trong `screenshots/`
* [ ] Các file code liên quan (vulnerable + fixed) được ghi chú rõ ràng

---

## 12. Tài liệu tham khảo (đề xuất để viết báo cáo)

* OWASP — Mass Assignment / APIs
* PortSwigger labs (API/parameter tampering)
* Snyk / blog posts về Mass Assignment

---

## 13. Ghi chú cuối

* **Không** push file `.env` thật hoặc file chứa secret lên repo public.
* Nếu nhóm bạn dùng stack khác, tôi có thể điều chỉnh phần lệnh và ví dụ (ví dụ: MySQL/Sequelize, Django, Spring Boot).
