const transactions = [
  {
    id: 1,
    date: "2026-06-06",
    type: "income",
    category: "Penjualan",
    paymentMethod: "QRIS",
    amount: 250000,
    note: "Penjualan harian",
    status: "completed"
  },
  {
    id: 2,
    date: "2026-06-06",
    type: "expense",
    category: "Bahan Baku",
    paymentMethod: "Cash",
    amount: 85000,
    note: "Belanja stok pagi",
    status: "completed"
  },
  {
    id: 3,
    date: "2026-06-05",
    type: "income",
    category: "Jasa",
    paymentMethod: "Transfer Bank",
    amount: 450000,
    note: "Pembayaran proyek kecil",
    status: "completed"
  },
  {
    id: 4,
    date: "2026-06-04",
    type: "expense",
    category: "Operasional",
    paymentMethod: "E-Wallet",
    amount: 125000,
    note: "Internet dan transport",
    status: "completed"
  },
  {
    id: 5,
    date: "2026-06-03",
    type: "income",
    category: "Penjualan",
    paymentMethod: "Kartu Debit",
    amount: 320000,
    note: "Penjualan sore",
    status: "completed"
  }
];

const categories = [
  { id: 1, name: "Penjualan", type: "income", isDefault: true },
  { id: 2, name: "Jasa", type: "income", isDefault: true },
  { id: 3, name: "Investasi", type: "income", isDefault: false },
  { id: 4, name: "Bahan Baku", type: "expense", isDefault: true },
  { id: 5, name: "Operasional", type: "expense", isDefault: true },
  { id: 6, name: "Marketing", type: "expense", isDefault: false }
];

const paymentMethods = [
  { id: 1, name: "Cash", isDefault: true, isActive: true },
  { id: 2, name: "Transfer Bank", isDefault: true, isActive: true },
  { id: 3, name: "QRIS", isDefault: true, isActive: true },
  { id: 4, name: "E-Wallet", isDefault: true, isActive: true },
  { id: 5, name: "Kartu Debit", isDefault: false, isActive: true },
  { id: 6, name: "Kartu Kredit", isDefault: false, isActive: false }
];

const businessSettings = {
  businessName: "Usaha Harian",
  currency: "IDR",
  dateFormat: "DD/MM/YYYY",
  monthlyTarget: 10000000,
  theme: "light"
};
