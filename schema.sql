-- Hospital Employee Management System schema
-- I kept names close to your requested names and fixed FK references.

DROP DATABASE IF EXISTS hospital_ems;
CREATE DATABASE hospital_ems;
USE hospital_ems;

-- department table
CREATE TABLE department (
  depId INT AUTO_INCREMENT PRIMARY KEY,
  depName VARCHAR(120) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- post table (role/position)
CREATE TABLE post (
  postId INT AUTO_INCREMENT PRIMARY KEY,
  postTitle VARCHAR(120) NOT NULL UNIQUE
) ENGINE=InnoDB;

-- staff table
CREATE TABLE staff (
  employeeId INT AUTO_INCREMENT PRIMARY KEY,
  depId INT NOT NULL,
  postId INT NOT NULL,
  firstName VARCHAR(80) NOT NULL,
  lastName VARCHAR(80) NOT NULL,
  gender ENUM('Male', 'Female', 'Other') DEFAULT 'Male',
  dob DATE NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  phone VARCHAR(40) NULL,
  address VARCHAR(255) NULL,
  CONSTRAINT fk_staff_department
    FOREIGN KEY (depId) REFERENCES department(depId)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_staff_post
    FOREIGN KEY (postId) REFERENCES post(postId)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

-- recruitment table
CREATE TABLE recruitment (
  recId INT AUTO_INCREMENT PRIMARY KEY,
  employeeId INT NOT NULL,
  hireDate DATE NOT NULL,
  salary DECIMAL(12,2) NOT NULL,
  status VARCHAR(40) NOT NULL DEFAULT 'Active',
  CONSTRAINT uk_recruitment_employee UNIQUE (employeeId),
  CONSTRAINT fk_recruitment_staff
    FOREIGN KEY (employeeId) REFERENCES staff(employeeId)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- user table
CREATE TABLE `user` (
  userId INT AUTO_INCREMENT PRIMARY KEY,
  employeeId INT NOT NULL,
  username VARCHAR(80) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  CONSTRAINT uk_user_employee UNIQUE (employeeId),
  CONSTRAINT fk_user_staff
    FOREIGN KEY (employeeId) REFERENCES staff(employeeId)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB;

-- seed sample departments and posts so dropdowns can work quickly
INSERT INTO department (depName)
VALUES ('Cardiology'), ('Nursing'), ('Pharmacy'), ('Laboratory');

INSERT INTO post (postTitle)
VALUES ('Doctor'), ('Nurse'), ('Pharmacist'), ('Lab Technician');
