const { test } = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function lineItem(hsn, price, qty) {
  // Model checkout lines that save an HSN but no explicit GST rate.
  return { hsn, price, qty, gstRate: undefined };
}

function totals({ subtotal, discount, tax, cgst, sgst, total }) {
  return { subtotal, discount, tax, cgst, sgst, total };
}

const cases = [
  {
    name: '#1001 invoice uses the 5% and 12% HSN slabs',
    order: {
      id: 1001,
      coupon: '',
      items: [lineItem('1104', 90, 1), lineItem('0405', 520, 1)],
    },
    invoice: {
      subtotal: 610, discount: 0, tax: 66.90, cgst: 33.45, sgst: 33.45, total: 676.90,
      lineGst: [[5, 4.50], [12, 62.40]],
    },
    checkout: {
      subtotal: 610, discount: 0, tax: 66.90, cgst: 33.45, sgst: 33.45, total: 676.90,
      lineGst: [[5, 4.50], [12, 62.40]],
    },
  },
  {
    name: '#1002 invoice applies SAVE10 before GST',
    order: {
      id: 1002,
      coupon: 'SAVE10',
      items: [lineItem('1006', 640, 1), lineItem('1512', 190, 2)],
    },
    invoice: {
      subtotal: 1020, discount: 102, tax: 45.90, cgst: 22.95, sgst: 22.95, total: 963.90,
      lineGst: [[5, 28.80], [5, 17.10]],
    },
    checkout: {
      subtotal: 1020, discount: 102, tax: 45.90, cgst: 22.95, sgst: 22.95, total: 963.90,
      lineGst: [[5, 28.80], [5, 17.10]],
    },
  },
  {
    name: '#1004 invoice honors the ₹150 SAVE10 cap',
    order: {
      id: 1004,
      coupon: 'SAVE10',
      items: [lineItem('1006', 1120, 2)],
    },
    invoice: {
      subtotal: 2240, discount: 150, tax: 104.50, cgst: 52.25, sgst: 52.25, total: 2194.50,
      lineGst: [[5, 104.50]],
    },
    checkout: {
      subtotal: 2240, discount: 150, tax: 104.50, cgst: 52.25, sgst: 52.25, total: 2194.50,
      lineGst: [[5, 104.50]],
    },
  },
  {
    name: '#1008 invoice matches checkout for 18% items without a coupon',
    order: {
      id: 1008,
      coupon: '',
      items: [lineItem('0902', 200, 1), lineItem('0901', 300, 1)],
    },
    invoice: {
      subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590,
      lineGst: [[18, 36], [18, 54]],
    },
    checkout: {
      subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590,
      lineGst: [[18, 36], [18, 54]],
    },
  },
];

for (const { name, order, invoice: expectedInvoice, checkout: expectedCheckout } of cases) {
  test(`CURRENT BEHAVIOUR: ${name}`, () => {
    const invoiceFigures = invoice.computeInvoiceFigures(order);
    const checkoutFigures = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual({
      ...totals(invoiceFigures),
      lineGst: invoiceFigures.rows.map(row => [row.gstPercent, row.lineTax]),
    }, expectedInvoice, 'printable invoice figures');

    assert.deepEqual({
      ...totals(checkoutFigures),
      lineGst: checkoutFigures.lines.map(line => [line.gstPercent, line.tax]),
    }, expectedCheckout, 'checkout figures');
  });
}

test('invoice matches checkout GST and capped SAVE10 on a mixed-slab order', () => {
  const items = [lineItem('1006', 1200, 1), lineItem('0405', 520, 2)];
  const coupon = 'SAVE10';
  const checkoutFigures = pricing.computeTotals(items, coupon);
  const billed = totals(checkoutFigures);
  const invoiceFigures = invoice.computeInvoiceFigures({ items, coupon, ...billed });

  assert.deepEqual(billed, {
    subtotal: 2240, discount: 150, tax: 172.42, cgst: 86.21, sgst: 86.21, total: 2262.42,
  });

  assert.deepEqual({
    ...totals(invoiceFigures),
    lineGst: invoiceFigures.rows.map(row => [row.gstPercent, row.lineTax]),
  }, {
    ...billed,
    lineGst: [[5, 55.98], [12, 116.44]],
  });
});
