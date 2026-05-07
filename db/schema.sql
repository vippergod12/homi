-- HOMI — Cho thuê căn hộ chung cư
-- Postgres schema (Neon serverless)

CREATE TABLE IF NOT EXISTS admins (
  id            SERIAL PRIMARY KEY,
  username      VARCHAR(50)  UNIQUE NOT NULL,
  password_hash TEXT         NOT NULL,
  created_at    TIMESTAMPTZ  DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS districts (
  id            SERIAL PRIMARY KEY,
  slug          VARCHAR(120) UNIQUE NOT NULL,
  name          VARCHAR(150) NOT NULL,
  city          VARCHAR(100) DEFAULT 'TP.HCM',
  description   TEXT,
  image         TEXT,
  sort_order    INT DEFAULT 0,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  updated_at    TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_districts_sort ON districts(sort_order);

CREATE TABLE IF NOT EXISTS apartments (
  id                SERIAL PRIMARY KEY,
  slug              VARCHAR(220) UNIQUE NOT NULL,
  name              VARCHAR(220) NOT NULL,
  district_id       INT NOT NULL REFERENCES districts(id) ON DELETE CASCADE,

  type              VARCHAR(40)  DEFAULT 'apartment',
                            -- studio | 1pn | 2pn | 3pn | duplex | penthouse | officetel
  building          VARCHAR(220),
  address           TEXT,

  area_m2           INT,
  bedrooms          INT DEFAULT 1,
  bathrooms         INT DEFAULT 1,
  floor             INT,
  furnished         VARCHAR(20) DEFAULT 'full',
                            -- full | basic | empty

  price_monthly     BIGINT NOT NULL,
  deposit_months    INT    DEFAULT 2,
  service_fee       INT    DEFAULT 0,
  electricity_rate  INT    DEFAULT 0,
  water_rate        INT    DEFAULT 0,
  min_lease_months  INT    DEFAULT 6,

  amenities         TEXT[] DEFAULT '{}',
  description       TEXT,
  short_description TEXT,

  hero_image        TEXT,
  images            TEXT[] DEFAULT '{}',

  status            VARCHAR(20) DEFAULT 'available',
                            -- available | rented | maintenance
  is_featured       BOOLEAN DEFAULT FALSE,
  featured_order    INT,
                            -- vị trí hiển thị trong section "Tiêu biểu" trên homepage
                            -- NULL khi không thuộc danh sách tiêu biểu
  is_hero           BOOLEAN DEFAULT FALSE,

  views             INT DEFAULT 0,
  available_from    DATE,

  contact_phone     VARCHAR(20),

  created_at        TIMESTAMPTZ DEFAULT NOW(),
  updated_at        TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_apartments_district ON apartments(district_id);
CREATE INDEX IF NOT EXISTS idx_apartments_status   ON apartments(status);
CREATE INDEX IF NOT EXISTS idx_apartments_price    ON apartments(price_monthly);
CREATE INDEX IF NOT EXISTS idx_apartments_type     ON apartments(type);
CREATE INDEX IF NOT EXISTS idx_apartments_featured ON apartments(is_featured) WHERE is_featured = TRUE;

ALTER TABLE apartments ADD COLUMN IF NOT EXISTS featured_order INT;
CREATE INDEX IF NOT EXISTS idx_apartments_featured_order
  ON apartments(featured_order) WHERE is_featured = TRUE;
CREATE INDEX IF NOT EXISTS idx_apartments_hero     ON apartments(is_hero) WHERE is_hero = TRUE;

CREATE TABLE IF NOT EXISTS contact_submissions (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(120) NOT NULL,
  phone         VARCHAR(40)  NOT NULL,
  email         VARCHAR(120),
  budget        VARCHAR(80),
  type          VARCHAR(80),
  district      VARCHAR(150),
  note          TEXT,
  status        VARCHAR(20)  NOT NULL DEFAULT 'new',
                            -- new | read | replied | archived
  ip            VARCHAR(45),
  user_agent    TEXT,
  source        VARCHAR(60)  DEFAULT 'lien-he',
                            -- lien-he | apartment | hero-cta | ...
  created_at    TIMESTAMPTZ  DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_status_created
  ON contact_submissions(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_created
  ON contact_submissions(created_at DESC);
