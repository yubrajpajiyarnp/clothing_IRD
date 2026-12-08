-- Nested product categories (any depth) for the POS browser and catalog.
-- Backward compatible: existing categories keep parent_id NULL (top level).
ALTER TABLE product_categories ADD COLUMN IF NOT EXISTS parent_id integer;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'product_categories_parent_id_fkey') THEN
    ALTER TABLE product_categories ADD CONSTRAINT product_categories_parent_id_fkey
      FOREIGN KEY (parent_id) REFERENCES product_categories(id) ON DELETE SET NULL;
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS idx_product_categories_parent ON product_categories (parent_id);
