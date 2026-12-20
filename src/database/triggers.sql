-- =============================================================================
-- SMARTRESTAURANT — POSTGRESQL 16 TRIGGERS
-- Synchronized with docs/DATABASE.md (Section 4)
-- =============================================================================

-- 1. Trigger 1: Kiểm Soát Quyền Hạn Hủy Món (trg_check_item_cancellation)
CREATE OR REPLACE FUNCTION fn_check_item_cancellation_permission()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.item_status = 'CANCELLED' AND OLD.item_status != 'CANCELLED' THEN
        IF OLD.item_status IN ('READY', 'SERVED') THEN
            RAISE EXCEPTION 'Món ăn đã hoàn tất (READY/SERVED), không thể hủy.'
                USING ERRCODE = '45004';
        END IF;

        IF NEW.cancelled_by_actor IS NULL THEN
            RAISE EXCEPTION 'Thao tác hủy món bắt buộc khai báo cancelled_by_actor (GUEST/STAFF).'
                USING ERRCODE = '45005';
        END IF;

        IF OLD.item_status = 'COOKING' AND NEW.cancelled_by_actor <> 'STAFF' THEN
            RAISE EXCEPTION 'Món ăn đang trong quá trình chế biến (COOKING). Thực khách không thể tự hủy trực tiếp. Vui lòng gọi nhân viên phục vụ hỗ trợ.'
                USING ERRCODE = '45001';
        END IF;

        IF NEW.cancel_reason IS NULL OR LENGTH(TRIM(NEW.cancel_reason)) = 0 THEN
            RAISE EXCEPTION 'Thao tác hủy món bắt buộc phải cung cấp lý do cụ thể.'
                USING ERRCODE = '45002';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_item_cancellation
BEFORE UPDATE ON order_items
FOR EACH ROW
EXECUTE FUNCTION fn_check_item_cancellation_permission();

-- 2. Trigger 2: Tự Động Ghi Vết Kiểm Toán Hủy Món (trg_audit_order_item_cancellation)
CREATE OR REPLACE FUNCTION fn_audit_order_item_cancellation()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.item_status = 'CANCELLED' AND OLD.item_status != 'CANCELLED' THEN
        INSERT INTO audit_logs (
            action,
            actor_type,
            actor_id,
            session_id,
            old_values,
            new_values,
            reason,
            created_at
        ) VALUES (
            CASE
                WHEN OLD.item_status = 'PENDING' THEN 'CANCEL_ITEM_PENDING'
                ELSE 'CANCEL_ITEM_COOKING'
            END,
            NEW.cancelled_by_actor,
            COALESCE(NEW.cancelled_by_id, 'UNKNOWN'),
            (SELECT session_id FROM orders WHERE id = NEW.order_id),
            jsonb_build_object('item_id', OLD.id, 'status', OLD.item_status, 'quantity', OLD.quantity),
            jsonb_build_object('item_id', NEW.id, 'status', NEW.item_status, 'cancel_reason', NEW.cancel_reason),
            NEW.cancel_reason,
            NOW()
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_order_item_cancellation
AFTER UPDATE ON order_items
FOR EACH ROW
EXECUTE FUNCTION fn_audit_order_item_cancellation();

-- 3. Trigger 3: Bảo Vệ Tính Bất Biến Của Nhật Ký Kiểm Toán
CREATE OR REPLACE FUNCTION fn_prevent_audit_log_modification()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Dữ liệu nhật ký kiểm toán (audit_logs) là bất biến. Nghiêm cấm mọi hành vi UPDATE hoặc DELETE!'
        USING ERRCODE = '45003';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_enforce_audit_immutability
BEFORE UPDATE OR DELETE ON audit_logs
FOR EACH ROW
EXECUTE FUNCTION fn_prevent_audit_log_modification();

CREATE TRIGGER trg_enforce_audit_no_truncate
BEFORE TRUNCATE ON audit_logs
FOR EACH STATEMENT
EXECUTE FUNCTION fn_prevent_audit_log_modification();

-- 4. Trigger 4: Tự Động Chuyển Bàn Sang DIRTY Sau Khi Thanh Toán
CREATE OR REPLACE FUNCTION fn_set_table_dirty_after_payment()
RETURNS TRIGGER AS $$
DECLARE
    v_table_id INT;
    v_reservation_id INT;
BEGIN
    IF NEW.payment_status = 'PAID' AND (OLD.payment_status IS NULL OR OLD.payment_status != 'PAID') THEN
        SELECT table_id, reservation_id INTO v_table_id, v_reservation_id
        FROM table_sessions
        WHERE id = NEW.session_id;

        IF v_table_id IS NOT NULL THEN
            UPDATE tables
            SET status = 'DIRTY', updated_at = NOW()
            WHERE id = v_table_id;

            UPDATE table_sessions
            SET status = 'COMPLETED', closed_at = NOW()
            WHERE id = NEW.session_id;

            UPDATE orders
            SET status = 'PAID'
            WHERE session_id = NEW.session_id AND status = 'OPEN';

            IF v_reservation_id IS NOT NULL THEN
                UPDATE reservations
                SET status = 'COMPLETED'
                WHERE id = v_reservation_id;
            END IF;
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_table_dirty_after_payment
AFTER UPDATE ON invoices
FOR EACH ROW
EXECUTE FUNCTION fn_set_table_dirty_after_payment();

