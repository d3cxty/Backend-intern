const bcrypt = require('bcryptjs');
const pool = require('../db');

async function seedStaffAndRecruitment() {
  const [existing] = await pool.query('SELECT COUNT(*) AS total FROM staff');
  if (existing[0].total > 0) {
    console.log('ℹ️ Staff data already exists, skipping base staff seed');
    return;
  }

  // simple student style sample data
  const sampleStaff = [
    {
      depId: 1,
      postId: 1,
      firstName: 'James',
      lastName: 'Mwangi',
      gender: 'Male',
      dob: '1988-05-11',
      email: 'james.doctor@hospital.com',
      phone: '0701000001',
      address: 'Block A',
      hireDate: '2021-02-10',
      salary: 120000,
      status: 'Active',
    },
    {
      depId: 2,
      postId: 2,
      firstName: 'Linda',
      lastName: 'Achieng',
      gender: 'Female',
      dob: '1992-09-19',
      email: 'linda.nurse@hospital.com',
      phone: '0701000002',
      address: 'Block B',
      hireDate: '2022-01-15',
      salary: 80000,
      status: 'Active',
    },
    {
      depId: 3,
      postId: 3,
      firstName: 'Kevin',
      lastName: 'Otieno',
      gender: 'Male',
      dob: '1990-03-03',
      email: 'kevin.pharmacy@hospital.com',
      phone: '0701000003',
      address: 'Block C',
      hireDate: '2023-06-20',
      salary: 90000,
      status: 'Active',
    },
  ];

  for (const item of sampleStaff) {
    const [result] = await pool.query(
      `INSERT INTO staff
        (depId, postId, firstName, lastName, gender, dob, email, phone, address)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        item.depId,
        item.postId,
        item.firstName,
        item.lastName,
        item.gender,
        item.dob,
        item.email,
        item.phone,
        item.address,
      ]
    );

    await pool.query(
      'INSERT INTO recruitment (employeeId, hireDate, salary, status) VALUES (?, ?, ?, ?)',
      [result.insertId, item.hireDate, item.salary, item.status]
    );
  }

  console.log('✅ Sample staff and recruitment seeded');
}

async function seedUsers() {
  const [staffRows] = await pool.query('SELECT employeeId FROM staff ORDER BY employeeId ASC LIMIT 2');
  if (staffRows.length === 0) {
    console.log('ℹ️ No staff found, skipping user seed');
    return;
  }

  const usersToSeed = [
    { employeeId: staffRows[0].employeeId, username: 'admin', password: 'admin123' },
    ...(staffRows[1] ? [{ employeeId: staffRows[1].employeeId, username: 'manager', password: 'manager123' }] : []),
  ];

  for (const user of usersToSeed) {
    const [exists] = await pool.query('SELECT userId FROM `user` WHERE username = ? OR employeeId = ?', [
      user.username,
      user.employeeId,
    ]);

    if (exists.length > 0) {
      console.log(`ℹ️ User ${user.username} already exists, skipping`);
      continue;
    }

    const hashed = await bcrypt.hash(user.password, 10);
    await pool.query('INSERT INTO `user` (employeeId, username, password) VALUES (?, ?, ?)', [
      user.employeeId,
      user.username,
      hashed,
    ]);

    console.log(`✅ Seeded user: ${user.username} / ${user.password}`);
  }
}

async function main() {
  try {
    await seedStaffAndRecruitment();
    await seedUsers();
    console.log('✅ Seed completed');
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error('❌ Seed failed:', error.message);
  process.exit(1);
});
