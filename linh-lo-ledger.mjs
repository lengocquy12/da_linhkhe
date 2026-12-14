const KEEP_RECEIPTS = 16;
const ID_PATTERN = /^(\d{1,15}):[A-Za-z0-9_-]{8,80}$/;

export function linhLoNextOperation(state) {
  return state.linhLo?.nextOperation ?? 1;
}

export function linhLoLatestReceipt(state) {
  return state.linhLo?.receipts?.at(-1);
}

export function runLinhLoOperation(state, id, action, itemId, apply) {
  const fail = message => ({ receipt: { id, action, itemId, ok: false, message }, save: false });
  const sequence = typeof id === 'string' && id.match(ID_PATTERN);
  if (!sequence) return fail('Lệnh Linh Lô thiếu mã giao dịch hợp lệ. Mở lại bảng rồi thử.');
  const ledger = state.linhLo;
  const receipts = ledger?.receipts ?? [];
  const earlier = receipts.find(receipt => receipt.id === id);
  if (earlier) {
    if (earlier.action === action && earlier.itemId === itemId) return { receipt: earlier, save: false };
    return fail('Mã giao dịch đã dùng cho thao tác khác.');
  }
  // A serial below the saved watermark remains closed as old receipts roll out.
  const expected = linhLoNextOperation(state);
  if (Number(sequence[1]) !== expected) {
    return fail('Lượt Linh Lô đã thay đổi. Xem lại số liệu rồi xác nhận lượt mới.');
  }
  const receipt = { id, action, itemId, ...apply() };
  const target = state.linhLo ??= {};
  target.nextOperation = expected + 1;
  target.receipts = [...receipts.slice(1 - KEEP_RECEIPTS), receipt];
  return { receipt, save: true };
}
