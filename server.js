const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const app = express();
app.use(express.json());

// Khởi tạo Database SQLite
const db = new sqlite3.Database("./it_assets.db", (err) => {
  if (err) console.error("Lỗi kết nối database:", err.message);
  else console.log("Đã kết nối cơ sở dữ liệu SQLite thành công.");
});

// Tạo các bảng: Tài sản, Tài khoản & Nhật ký Hệ thống (Audit Logs)
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS assets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        asset_name TEXT NOT NULL,
        status TEXT NOT NULL,
        assigned_to TEXT
    )`);

  db.run(`CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        operator TEXT NOT NULL,
        action TEXT NOT NULL,
        target_id INTEGER,
        details TEXT,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

  db.get("SELECT COUNT(*) as count FROM assets", (err, row) => {
    if (row.count === 0) {
      db.run(
        "INSERT INTO assets (asset_name, status, assigned_to) VALUES ('MacBook Pro M2', 'Active', 'Nguyen Van A')",
      );
      db.run(
        "INSERT INTO assets (asset_name, status, assigned_to) VALUES ('Dell XPS 15', 'Maintenance', 'IT Stock')",
      );
    }
  });
});

// MIDDLEWARE: Phân quyền & Giám sát
function authorizeRole(allowedRoles) {
  return (req, res, next) => {
    const userRole = req.headers["x-user-role"];
    if (!userRole || !allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message:
          "Từ chối truy cập: Bạn không có quyền thực hiện hành động này!",
      });
    }
    next();
  };
}

//API: Cập nhật trạng thái thiết bị
app.put("/api/assets/:id", authorizeRole(["IT_Admin"]), (req, res) => {
  const assetId = req.params.id;
  const { status, assigned_to } = req.body;
  const operator = req.headers["x-user-name"] || "Unknown_User";

  db.get("SELECT * FROM assets WHERE id = ?", [assetId], (err, oldAsset) => {
    if (!oldAsset)
      return res.status(404).json({ message: "Không tìm thấy thiết bị" });

    const updateQuery = `UPDATE assets SET status = ?, assigned_to = ? WHERE id = ?`;
    db.run(updateQuery, [status, assigned_to, assetId], function (err) {
      if (err) return res.status(500).json({ error: err.message });

      const logDetails = `Thay đổi trạng thái từ [${oldAsset.status}] thành [${status}]. Người sở hữu cũ: [${oldAsset.assigned_to}] -> Mới: [${assigned_to}]`;
      const logQuery = `INSERT INTO audit_logs (operator, action, target_id, details) VALUES (?, ?, ?, ?)`;

      db.run(
        logQuery,
        [operator, "UPDATE_ASSET", assetId, logDetails],
        (logErr) => {
          if (logErr) console.error("Lỗi ghi log:", logErr.message);

          res.json({
            success: true,
            message: `Cập nhật thiết bị ID ${assetId} thành công và đã lưu vết hệ thống.`,
            data: { id: assetId, status, assigned_to },
          });
        },
      );
    });
  });
});

// API: Lấy danh sách nhật ký hệ thống
app.get("/api/audit-logs", authorizeRole(["IT_Admin"]), (req, res) => {
  db.all(
    "SELECT * FROM audit_logs ORDER BY timestamp DESC",
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, logs: rows });
    },
  );
});

// Khởi chạy Server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server Helpdesk/MIS đang chạy tại: http://localhost:${PORT}`);
});
