CREATE TABLE `open_alerts` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`customer_id` text NOT NULL,
	`phone` text NOT NULL,
	`status` text DEFAULT 'waiting' NOT NULL,
	`last_error` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	FOREIGN KEY (`customer_id`) REFERENCES `app_auth__user`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `open_alerts_customer_uq` ON `open_alerts` (`product_id`,`customer_id`);--> statement-breakpoint
CREATE INDEX `open_alerts_status_idx` ON `open_alerts` (`status`,`product_id`);--> statement-breakpoint
CREATE INDEX `open_alerts_mine_idx` ON `open_alerts` (`customer_id`,`status`);--> statement-breakpoint
CREATE TABLE `preorders` (
	`id` text PRIMARY KEY NOT NULL,
	`product_id` text NOT NULL,
	`opens_at` integer NOT NULL,
	`closes_at` integer NOT NULL,
	`prints_on` text NOT NULL,
	`packs_on` text NOT NULL,
	`ships_on` text NOT NULL,
	`step` text,
	`note` text DEFAULT '' NOT NULL,
	`customer_limit` integer,
	`total_limit` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	`deleted_at` integer,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE no action,
	CONSTRAINT "preorders_period_check" CHECK("preorders"."closes_at" > "preorders"."opens_at"),
	CONSTRAINT "preorders_limit_check" CHECK(coalesce("preorders"."customer_limit", 1) > 0 AND coalesce("preorders"."total_limit", 1) > 0)
);
--> statement-breakpoint
CREATE INDEX `preorders_product_idx` ON `preorders` (`product_id`,`deleted_at`,`closes_at`);--> statement-breakpoint
CREATE INDEX `preorders_period_idx` ON `preorders` (`deleted_at`,`closes_at`,`opens_at`);--> statement-breakpoint
DROP INDEX `shipments_order_uq`;--> statement-breakpoint
CREATE INDEX `shipments_order_idx` ON `shipments` (`order_id`);--> statement-breakpoint
ALTER TABLE `carts` ADD `delivery` text DEFAULT 'together' NOT NULL;--> statement-breakpoint
ALTER TABLE `order_items` ADD `preorder_id` text REFERENCES preorders(id);--> statement-breakpoint
ALTER TABLE `order_items` ADD `shipment_id` text REFERENCES shipments(id);--> statement-breakpoint
CREATE INDEX `order_items_preorder_idx` ON `order_items` (`preorder_id`);--> statement-breakpoint
ALTER TABLE `orders` ADD `delivery` text DEFAULT 'together' NOT NULL;