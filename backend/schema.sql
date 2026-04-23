-- Run this SQL to set up the database
CREATE DATABASE IF NOT EXISTS nexus_db;
USE nexus_db;

CREATE TABLE IF NOT EXISTS users (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  name            VARCHAR(255),
  email           VARCHAR(255) UNIQUE NOT NULL,
  profile_picture TEXT,
  auth_type       ENUM('google','email') DEFAULT 'email',
  password_hash   VARCHAR(255),
  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
