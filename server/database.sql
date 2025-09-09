-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS music_player;

-- Use the database
USE music_player;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create liked_songs table
CREATE TABLE IF NOT EXISTS liked_songs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    song_key VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_song (user_id, song_key)
);

-- Create indexes for better performance
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_liked_songs_user ON liked_songs(user_id);
CREATE INDEX idx_liked_songs_song ON liked_songs(song_key);

-- Optional: Create a test user (password: test123)
-- Note: In production, you should use proper password hashing
INSERT INTO users (name, email, password) 
VALUES ('Test User', 'test@example.com', '$2a$10$YourHashedPasswordHere')
ON DUPLICATE KEY UPDATE id=id; 