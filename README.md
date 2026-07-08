# Mini IT Asset & Operational Log Management System

Một hệ thống Backend thu nhỏ được thiết kế để giải quyết bài toán cốt lõi trong mảng **Hệ thống thông tin quản lý (MIS)** và hỗ trợ công tác vận hành của bộ phận **IT Helpdesk/Operations** trong doanh nghiệp. Dự án tập trung vào tính bảo mật, phân quyền nghiêm ngặt và tính minh bạch tuyệt đối của dữ liệu.

## Mục tiêu bài toán doanh nghiệp giải quyết

Trong một tổ chức, việc quản lý trang thiết bị (Laptop, PC, Monitor) cấp phát cho nhân viên thường đối mặt với rủi ro mất mát dữ liệu hoặc thay đổi thông tin trái phép. Hệ thống này giải quyết 2 bài toán cốt lõi:

1. **Role-Based Access Control (RBAC):** Chỉ nhân viên có thẩm quyền (IT_Admin) mới được phép thay đổi trạng thái thiết bị. Nhân viên thông thường (Staff) bị từ chối truy cập.
2. **Audit Logging (Tính minh bạch):** Mọi hành vi cập nhật thông tin tài sản đều được hệ thống tự động lưu vết chi tiết (Ai thao tác, thời gian nào, dữ liệu cũ là gì, dữ liệu mới thay đổi ra sao) vào cơ sở dữ liệu để phục vụ công tác đối soát, tra cứu lỗi khi có sự cố xảy ra.

---

## Công nghệ sử dụng

- **Backend Environment:** Node.js
- **Framework:** Express.js
- **Database:** SQLite (Thiết kế gọn nhẹ, toàn vẹn dữ liệu, dễ dàng kiểm tra cơ cấu bảng)
- **Tools:** Git, Postman/Thunder Client để test API

---

## Cấu trúc Cơ sở dữ liệu (Database Schema)

### 1. Bảng Tài sản (`assets`)

Lưu trữ thông tin phần cứng hiện có của công ty.
| Trường dữ liệu | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `id` | INTEGER (PK) | Mã định danh thiết bị (Tự tăng) |
| `asset_name`| TEXT | Tên thiết bị (Ví dụ: MacBook Pro M2) |
| `status` | TEXT | Trạng thái (Active, Maintenance, Broken) |
| `assigned_to`| TEXT | Tên nhân viên đang giữ thiết bị |

### 2. Bảng Nhật ký Hệ thống (`audit_logs`) - Phục vụ Tính Minh Bạch

Nơi lưu vết toàn bộ hoạt động để IT Helpdesk đối soát dữ liệu.
| Trường dữ liệu | Kiểu dữ liệu | Mô tả |
| :--- | :--- | :--- |
| `id` | INTEGER (PK) | Mã log (Tự tăng) |
| `operator` | TEXT | Tên người thực hiện thao tác |
| `action` | TEXT | Loại hành động (Ví dụ: UPDATE_ASSET) |
| `target_id` | INTEGER | ID của thiết bị bị tác động |
| `details` | TEXT | Chi tiết thay đổi (Lưu giá trị Cũ -> Mới) |
| `timestamp` | DATETIME | Thời gian hệ thống ghi nhận thao tác |

---

## Hướng dẫn cài đặt và chạy thử

### 1. Cài đặt các thư viện liên quan

```bash
npm install
```
