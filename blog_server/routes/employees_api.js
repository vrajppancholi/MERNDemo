// ─────────────────────────────────────────────
// FILE: routes/employees_api.js
// BASE URL (local):      http://localhost:5000/api/employee
// BASE URL (production): http://sunshineproduct.in/mernstack/api/employee
// ─────────────────────────────────────────────

const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const { pool } = require("../config/db_mysql"); // Use the shared MySQL pool

// ═══════════════════════════════════════════════════════
// POST /api/employee/addemployee
// Add a new employee into MySQL tbl_employees
//
// Postman → POST → http://localhost:5000/api/employee/addemployee
// Body (raw JSON):
// {
//   "emp_name": "Rahul Patel",
//   "emp_number": 9876543210,
//   "emp_email": "rahul@example.com",
//   "emp_gender": "Male",
//   "emp_dob": "1995-08-15",
//   "emp_password": "secure123",
//   "emp_department": "Engineering",
//   "emp_salary": 45000,
//   "emp_status": "Active"
// }
// ═══════════════════════════════════════════════════════
router.post("/addemployee", async (req, res) => {
  try {
    const {
      emp_name,
      emp_number,
      emp_email,
      emp_gender,
      emp_dob,
      emp_password,
      emp_department,
      emp_salary,
      emp_status,
    } = req.body;

    // Check required fields
    if (!emp_name || !emp_number || !emp_dob || !emp_password) {
      return res.status(400).json({
        success: false,
        message: "emp_name, emp_number, emp_dob, and emp_password are required",
      });
    }

    // Hash the password before saving — same as MongoDB approach
    const hashedPassword = await bcrypt.hash(emp_password, 10);

    // Parameterized query with ? placeholders — prevents SQL injection attacks
    const sql = `
      INSERT INTO tbl_employees
        (emp_name, emp_number, emp_email, emp_gender, emp_dob, emp_password, emp_department, emp_salary, emp_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await pool.execute(sql, [
      emp_name,
      emp_number,
      emp_email || null, // null if not provided
      emp_gender || "Male",
      emp_dob, // MySQL DATE accepts "YYYY-MM-DD" string directly
      hashedPassword,
      emp_department || null,
      emp_salary || null,
      emp_status || "Pending",
    ]);

    // result.insertId = the auto-incremented ID of the new row
    return res.status(201).json({
      success: true,
      message: "Employee added successfully",
      data: {
        emp_id: result.insertId,
        emp_name,
        emp_email,
        emp_status: emp_status || "Pending",
      },
    });
  } catch (error) {
    // ER_DUP_ENTRY = duplicate unique key (like email)
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({
        success: false,
        message: "Duplicate entry — email already exists",
      });
    }
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

// ═══════════════════════════════════════════════════════
// GET /api/employee/viewemployees
// Get all employees
//
// Postman → GET → http://localhost:5000/api/employee/viewemployees
// ═══════════════════════════════════════════════════════
router.get("/viewemployees", async (req, res) => {
  try {
    // Never select emp_password — never expose hashes to client
    const sql = `
      SELECT emp_id, emp_name, emp_number, emp_email, emp_gender,
             emp_dob, emp_department, emp_salary, emp_status, created_at
      FROM tbl_employees
      ORDER BY created_at DESC
    `;

    const [rows] = await pool.execute(sql);

    return res.status(200).json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

// ═══════════════════════════════════════════════════════
// GET /api/employee/viewemployees/:id
// Get single employee by emp_id
//
// Postman → GET → http://localhost:5000/api/employee/viewemployees/1
// ═══════════════════════════════════════════════════════
router.get("/viewemployees/:id", async (req, res) => {
  try {
    const empId = req.params.id;

    // Validate that ID is a positive integer — MySQL IDs are always integers
    if (!Number.isInteger(Number(empId)) || Number(empId) <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid employee ID" });
    }

    const sql = `
      SELECT emp_id, emp_name, emp_number, emp_email, emp_gender,
             emp_dob, emp_department, emp_salary, emp_status, created_at
      FROM tbl_employees
      WHERE emp_id = ?
    `;

    const [rows] = await pool.execute(sql, [empId]);

    // rows is always an array — if empty, no record found
    if (rows.length === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Employee not found" });
    }

    return res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

// ═══════════════════════════════════════════════════════
// PUT /api/employee/updateemployee/:id
// Update employee — send only the fields you want to change
//
// Postman → PUT → http://localhost:5000/api/employee/updateemployee/1
// Body (raw JSON):
// {
//   "emp_salary": 55000,
//   "emp_status": "Active"
// }
// ═══════════════════════════════════════════════════════
router.put("/updateemployee/:id", async (req, res) => {
  try {
    const empId = req.params.id;

    if (!Number.isInteger(Number(empId)) || Number(empId) <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid employee ID" });
    }

    const {
      emp_name,
      emp_number,
      emp_email,
      emp_gender,
      emp_dob,
      emp_password,
      emp_department,
      emp_salary,
      emp_status,
    } = req.body;

    // Build SET clause dynamically — only fields provided will be updated
    const fields = [];
    const values = [];

    if (emp_name) {
      fields.push("emp_name = ?");
      values.push(emp_name);
    }
    if (emp_number) {
      fields.push("emp_number = ?");
      values.push(emp_number);
    }
    if (emp_email) {
      fields.push("emp_email = ?");
      values.push(emp_email);
    }
    if (emp_gender) {
      fields.push("emp_gender = ?");
      values.push(emp_gender);
    }
    if (emp_dob) {
      fields.push("emp_dob = ?");
      values.push(emp_dob);
    }
    if (emp_department) {
      fields.push("emp_department = ?");
      values.push(emp_department);
    }
    if (emp_salary) {
      fields.push("emp_salary = ?");
      values.push(emp_salary);
    }
    if (emp_status) {
      fields.push("emp_status = ?");
      values.push(emp_status);
    }

    // Hash new password if it's being changed
    if (emp_password) {
      const hashed = await bcrypt.hash(emp_password, 10);
      fields.push("emp_password = ?");
      values.push(hashed);
    }

    if (fields.length === 0) {
      return res
        .status(400)
        .json({ success: false, message: "No fields provided to update" });
    }

    // Add emp_id at the end for the WHERE clause
    values.push(empId);

    const sql = `UPDATE tbl_employees SET ${fields.join(", ")} WHERE emp_id = ?`;
    const [result] = await pool.execute(sql, values);

    // affectedRows === 0 means no row matched that ID
    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Employee not found" });
    }

    return res
      .status(200)
      .json({ success: true, message: "Employee updated successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

// ═══════════════════════════════════════════════════════
// DELETE /api/employee/deleteemployee/:id
// Delete employee by emp_id
//
// Postman → DELETE → http://localhost:5000/api/employee/deleteemployee/1
// ═══════════════════════════════════════════════════════
router.delete("/deleteemployee/:id", async (req, res) => {
  try {
    const empId = req.params.id;

    if (!Number.isInteger(Number(empId)) || Number(empId) <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid employee ID" });
    }

    const sql = `DELETE FROM tbl_employees WHERE emp_id = ?`;
    const [result] = await pool.execute(sql, [empId]);

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ success: false, message: "Employee not found" });
    }

    return res
      .status(200)
      .json({ success: true, message: "Employee deleted successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
});

module.exports = router;
