
CREATE DATABASE IF NOT EXISTS smart_home CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE smart_home;

CREATE TABLE rooms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(50) DEFAULT 'home',
  floor INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE device_types (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  category ENUM('lighting','climate','security','entertainment','appliance','sensor') NOT NULL,
  icon VARCHAR(50) NOT NULL,
  capabilities JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE devices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  room_id INT,
  device_type_id INT NOT NULL,
  status ENUM('online','offline','error') DEFAULT 'offline',
  is_on BOOLEAN DEFAULT FALSE,
  ip_address VARCHAR(45),
  mac_address VARCHAR(17),
  firmware_version VARCHAR(20) DEFAULT '1.0.0',
  settings JSON DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL,
  FOREIGN KEY (device_type_id) REFERENCES device_types(id)
);

CREATE TABLE device_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  device_id INT NOT NULL,
  action VARCHAR(100) NOT NULL,
  old_value JSON,
  new_value JSON,
  triggered_by ENUM('user','automation','schedule','sensor') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
  INDEX idx_device_created (device_id, created_at)
);

CREATE TABLE automations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  trigger_type ENUM('time','sensor','device','manual') NOT NULL,
  trigger_config JSON NOT NULL,
  conditions JSON DEFAULT '[]',
  actions JSON NOT NULL,
  last_triggered_at TIMESTAMP NULL,
  trigger_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE scenes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  icon VARCHAR(50) DEFAULT 'zap',
  color VARCHAR(20) DEFAULT '#6366f1',
  actions JSON NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE energy_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  device_id INT NOT NULL,
  watt_hour DECIMAL(10,3) NOT NULL,
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
  INDEX idx_device_recorded (device_id, recorded_at)
);

CREATE TABLE alerts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  device_id INT,
  type ENUM('warning','error','info','security') NOT NULL,
  title VARCHAR(200) NOT NULL,
  message TEXT,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE SET NULL
);

-- Seed Data
INSERT INTO rooms (name, icon, floor) VALUES
('客廳','sofa',1),('主臥室','bed',2),('廚房','chef-hat',1),
('浴室','bath',1),('書房','book-open',2),('兒童房','star',2);

INSERT INTO device_types (name, category, icon, capabilities) VALUES
('智慧燈泡','lighting','lightbulb','{"brightness":true,"color":true,"colorTemp":true}'),
('智慧開關','lighting','toggle-right','{"brightness":false,"color":false}'),
('冷氣空調','climate','wind','{"temperature":true,"mode":true,"fanSpeed":true}'),
('智慧恆溫器','climate','thermometer','{"temperature":true,"humidity":true,"schedule":true}'),
('智慧門鎖','security','lock','{"pin":true,"fingerprint":true,"log":true}'),
('安全攝影機','security','camera','{"motion":true,"nightVision":true,"recording":true}'),
('智慧電視','entertainment','tv','{"volume":true,"channel":true,"input":true}'),
('智慧音箱','entertainment','speaker','{"volume":true,"equalizer":true}'),
('空氣清淨機','appliance','wind','{"fanSpeed":true,"pm25":true,"filter":true}'),
('智慧插座','appliance','plug','{"energy":true,"timer":true}'),
('溫濕度感應器','sensor','activity','{"temperature":true,"humidity":true}'),
('動作感應器','sensor','eye','{"motion":true,"sensitivity":true}');

INSERT INTO devices (name, room_id, device_type_id, status, is_on, settings) VALUES
('客廳主燈',1,1,'online',TRUE,'{"brightness":80,"colorTemp":4000,"color":"#ffffff"}'),
('客廳冷氣',1,3,'online',TRUE,'{"temperature":26,"mode":"cool","fanSpeed":"auto"}'),
('主臥燈',2,1,'online',FALSE,'{"brightness":50,"colorTemp":3000,"color":"#ffeecc"}'),
('主臥冷氣',2,3,'online',FALSE,'{"temperature":24,"mode":"cool","fanSpeed":"low"}'),
('廚房燈',3,2,'online',TRUE,'{}'),
('大門門鎖',1,5,'online',FALSE,'{"autoLock":true,"autoLockDelay":30}'),
('玄關攝影機',1,6,'online',TRUE,'{"motion":true,"nightVision":true,"recording":false}'),
('客廳電視',1,7,'online',FALSE,'{"volume":30,"input":"hdmi1"}'),
('書房音箱',5,8,'online',TRUE,'{"volume":45}'),
('客廳空氣清淨機',1,9,'online',TRUE,'{"fanSpeed":"auto","pm25":12}'),
('客廳智慧插座',1,10,'online',TRUE,'{"energy":true}'),
('臥室溫濕度',2,11,'online',TRUE,'{"temperature":25.5,"humidity":62}'),
('客廳動作感應',1,12,'online',TRUE,'{"sensitivity":"medium"}');

INSERT INTO scenes (name, icon, color, actions) VALUES
('回家模式','home','#10b981','[{"device_id":1,"action":"turn_on","settings":{"brightness":80}},{"device_id":5,"action":"turn_on"}]'),
('離家模式','log-out','#f59e0b','[{"device_id":1,"action":"turn_off"},{"device_id":2,"action":"turn_off"}]'),
('睡眠模式','moon','#6366f1','[{"device_id":3,"action":"turn_on","settings":{"brightness":10,"colorTemp":2700}}]'),
('電影模式','film','#ec4899','[{"device_id":8,"action":"turn_on"},{"device_id":1,"action":"set","settings":{"brightness":20}}]');

INSERT INTO automations (name, description, is_active, trigger_type, trigger_config, conditions, actions) VALUES
('早安模式','每天早上7點自動開燈',TRUE,'time','{"time":"07:00","days":["mon","tue","wed","thu","fri"]}','[]','[{"device_id":1,"action":"turn_on","settings":{"brightness":70}}]'),
('深夜節能','凌晨1點後關閉所有燈光',TRUE,'time','{"time":"01:00","days":["mon","tue","wed","thu","fri","sat","sun"]}','[]','[{"device_id":1,"action":"turn_off"},{"device_id":3,"action":"turn_off"}]');

INSERT INTO alerts (device_id, type, title, message, is_read) VALUES
(6,'security','門鎖異常','大門門鎖偵測到非正常開啟嘗試',FALSE),
(10,'info','濾網提醒','空氣清淨機濾網使用已達80%，建議更換',FALSE),
(4,'warning','溫度異常','主臥冷氣設定溫度偏低，建議調整至26°C以上',TRUE);