import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { message } from 'antd';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import api from '../api/client';
import '../styles/invoice.css';

const emptyItem = { itemName: '', hsn: '', mrp: '', sellingPrice: '', qty: '' };

const Formm = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const client = location.state || {};
  const invoiceRef = useRef(null);
  const scanInputRef = useRef(null);

  const [loading, setLoading] = useState(false);
  const [scannerImg, setScannerImg] = useState('');
  const [form, setForm] = useState({
    companyName: client.clientcompanyname || '',
    companyAddress: client.clientaddress || '',
    invoiceNumber: '',
    invoiceDate: new Date().toLocaleDateString('en-GB'),
    customerName: client.clientname || '',
    gstin: client.clientgstin || '',
    billingAddress: '',
    shippingAddress: '',
    placeToSupply: '',
    gstPercentage: '',
    bankName: '',
    accountNumber: '',
    ifsc: '',
    branch: '',
    recipientCompany: client.clientcompanyname || '',
  });
  const [items, setItems] = useState([{ ...emptyItem }]);

  // No client selected → send the user back to pick one.
  useEffect(() => {
    if (!location.state) navigate('/dashboard', { replace: true });
  }, [location.state, navigate]);

  const setField = (name, value) => setForm((p) => ({ ...p, [name]: value }));
  const setItem = (idx, name, value) =>
    setItems((p) => p.map((it, i) => (i === idx ? { ...it, [name]: value } : it)));
  const addItem = () => setItems((p) => [...p, { ...emptyItem }]);
  const removeItem = (idx) => setItems((p) => (p.length > 1 ? p.filter((_, i) => i !== idx) : p));

  const { totalMRP, subtotal, gst, total } = useMemo(() => {
    const num = (v) => parseFloat(v || 0) || 0;
    const totalMRP = items.reduce((s, it) => s + num(it.mrp) * num(it.qty), 0);
    const subtotal = items.reduce((s, it) => s + num(it.sellingPrice) * num(it.qty), 0);
    const gst = (subtotal * num(form.gstPercentage)) / 100;
    return { totalMRP, subtotal, gst, total: subtotal + gst };
  }, [items, form.gstPercentage]);

  const money = (v) => Number(v || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const onPickScanner = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setScannerImg(reader.result); // data URL → safe for PDF export
    reader.readAsDataURL(file);
  };

  const generate = async () => {
    if (subtotal <= 0) {
      message.warning('Add at least one item with a price and quantity.');
      return;
    }
    const node = invoiceRef.current;
    setLoading(true);
    node.classList.add('exporting');
    try {
      const canvas = await html2canvas(node, { useCORS: true, scale: 2, backgroundColor: '#ffffff' });
      // JPEG keeps the PDF small (PNG can be many MB and exceed the upload limit).
      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      const pdf = new jsPDF('p', 'pt', 'a4');
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      let imgW = pageW;
      let imgH = (canvas.height * imgW) / canvas.width;
      if (imgH > pageH) {
        imgH = pageH;
        imgW = (canvas.width * imgH) / canvas.height;
      }
      pdf.addImage(imgData, 'JPEG', (pageW - imgW) / 2, 0, imgW, imgH);
      pdf.save(`invoice-${form.invoiceNumber || Date.now()}.pdf`);

      // Upload the PDF to local storage so we can save a shareable link.
      const blob = pdf.output('blob');
      const fd = new FormData();
      fd.append('file', blob, `invoice-${Date.now()}.pdf`);
      let invoiceLink = '';
      try {
        const { data } = await api.post('/uploads', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        invoiceLink = data.secure_url || data.url || '';
      } catch {
        message.warning('PDF saved locally, but could not upload the copy.');
      }

      const products = items.filter((it) => it.itemName).map((it) => ({
        itemName: it.itemName, hsn: it.hsn, mrp: it.mrp, sellingPrice: it.sellingPrice, qty: it.qty,
      }));

      await api.post(`/invoices/create-invoice/${client.clientid}`, {
        client_name: form.customerName || client.clientname || 'Client',
        invoice_link: invoiceLink || 'local',
        payable_amount: total.toFixed(2),
        products: products.length ? products : [{ itemName: 'Item' }],
      });

      message.success('Invoice generated and saved!');
    } catch (err) {
      console.error(err);
      message.error('Something went wrong while generating the invoice.');
    } finally {
      node.classList.remove('exporting');
      setLoading(false);
    }
  };

  return (
    <div className="inv-page">
      <div className="inv-toolbar">
        <button className="back" onClick={() => navigate('/dashboard')}>← Back to dashboard</button>
        <button className="btn btn-primary" onClick={generate} disabled={loading}>
          {loading ? 'Generating…' : 'Generate & download PDF'}
        </button>
      </div>

      <div className="invoice" id="invoice" ref={invoiceRef}>
        {/* Header */}
        <div className="inv-top">
          <div style={{ flex: 1 }}>
            <div className="inv-tag">TAX INVOICE</div>
            <input
              className="inv-input strong" style={{ marginTop: 10 }}
              placeholder="Your company name"
              value={form.companyName} onChange={(e) => setField('companyName', e.target.value)}
            />
            <textarea
              className="inv-area" style={{ marginTop: 10 }}
              placeholder="Company address"
              value={form.companyAddress} onChange={(e) => setField('companyAddress', e.target.value)}
            />
          </div>
          <div>
            <div className="inv-recip">ORIGINAL FOR RECIPIENT</div>
            <div className="inv-logo-box">
              {client.clientlogo
                ? <img src={client.clientlogo} alt="logo" crossOrigin="anonymous" />
                : 'Client logo'}
            </div>
          </div>
        </div>

        <hr className="inv-hr" />

        {/* Meta */}
        <div className="inv-meta">
          <div>
            <span className="inv-label">Invoice #</span>
            <input className="inv-input" placeholder="INV-001" value={form.invoiceNumber} onChange={(e) => setField('invoiceNumber', e.target.value)} />
            <span className="inv-label" style={{ marginTop: 12 }}>Invoice date</span>
            <input className="inv-input" value={form.invoiceDate} onChange={(e) => setField('invoiceDate', e.target.value)} />
            <span className="inv-label" style={{ marginTop: 12 }}>Customer name</span>
            <input className="inv-input" placeholder="Customer" value={form.customerName} onChange={(e) => setField('customerName', e.target.value)} />
            <span className="inv-label" style={{ marginTop: 12 }}>GSTIN</span>
            <input className="inv-input" placeholder="GSTIN" value={form.gstin} onChange={(e) => setField('gstin', e.target.value)} />
          </div>
          <div>
            <span className="inv-label">Billing address</span>
            <textarea className="inv-area" style={{ minHeight: 150 }} placeholder="Billing address" value={form.billingAddress} onChange={(e) => setField('billingAddress', e.target.value)} />
          </div>
          <div>
            <span className="inv-label">Shipping address</span>
            <textarea className="inv-area" style={{ minHeight: 150 }} placeholder="Shipping address" value={form.shippingAddress} onChange={(e) => setField('shippingAddress', e.target.value)} />
          </div>
        </div>

        <div style={{ marginTop: 14 }}>
          <span className="inv-label">Place of supply</span>
          <input className="inv-input" style={{ maxWidth: 300 }} placeholder="Place of supply" value={form.placeToSupply} onChange={(e) => setField('placeToSupply', e.target.value)} />
        </div>

        {/* Items */}
        <table className="inv-table">
          <thead>
            <tr>
              <th style={{ width: 34 }}>#</th>
              <th>Item</th>
              <th style={{ width: 90 }}>HSN</th>
              <th style={{ width: 90 }}>MRP</th>
              <th style={{ width: 110 }}>Selling price</th>
              <th style={{ width: 70 }}>Qty</th>
              <th style={{ width: 100 }}>Amount</th>
              <th style={{ width: 40 }} className="no-print"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, idx) => (
              <tr key={idx}>
                <td>{idx + 1}</td>
                <td><input className="inv-input" placeholder="Item name" value={it.itemName} onChange={(e) => setItem(idx, 'itemName', e.target.value)} /></td>
                <td><input className="inv-input" placeholder="HSN" value={it.hsn} onChange={(e) => setItem(idx, 'hsn', e.target.value)} /></td>
                <td><input className="inv-input" type="number" placeholder="0" value={it.mrp} onChange={(e) => setItem(idx, 'mrp', e.target.value)} /></td>
                <td><input className="inv-input" type="number" placeholder="0" value={it.sellingPrice} onChange={(e) => setItem(idx, 'sellingPrice', e.target.value)} /></td>
                <td><input className="inv-input" type="number" placeholder="0" value={it.qty} onChange={(e) => setItem(idx, 'qty', e.target.value)} /></td>
                <td className="inv-amt">{money((parseFloat(it.sellingPrice || 0) || 0) * (parseFloat(it.qty || 0) || 0))}</td>
                <td className="no-print"><button className="row-del" onClick={() => removeItem(idx)}>✕</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button className="add-row no-print" onClick={addItem}>＋ Add item</button>

        {/* Totals */}
        <div className="inv-totals">
          <div className="box">
            <div className="line"><span>Total MRP</span><span>₹ {money(totalMRP)}</span></div>
            <div className="line"><span>Total savings</span><span>₹ {money(totalMRP - subtotal)}</span></div>
            <div className="line"><span>Subtotal</span><span>₹ {money(subtotal)}</span></div>
            <div className="line">
              <span>GST %</span>
              <input className="inv-input gst-input" type="number" placeholder="0" value={form.gstPercentage} onChange={(e) => setField('gstPercentage', e.target.value)} />
            </div>
            <div className="line"><span>GST amount</span><span>₹ {money(gst)}</span></div>
            <div className="grand"><span>Total</span><span>₹ {money(total)}</span></div>
          </div>
        </div>

        {/* Payment + scanner */}
        <div className="inv-pay">
          <div className="inv-bank">
            <div className="inv-label" style={{ marginBottom: 12 }}>Bank details</div>
            <div className="brow"><span>Bank name</span><input className="inv-input" value={form.bankName} onChange={(e) => setField('bankName', e.target.value)} placeholder="Bank name" /></div>
            <div className="brow"><span>Account #</span><input className="inv-input" value={form.accountNumber} onChange={(e) => setField('accountNumber', e.target.value)} placeholder="Account number" /></div>
            <div className="brow"><span>IFSC</span><input className="inv-input" value={form.ifsc} onChange={(e) => setField('ifsc', e.target.value)} placeholder="IFSC code" /></div>
            <div className="brow"><span>Branch</span><input className="inv-input" value={form.branch} onChange={(e) => setField('branch', e.target.value)} placeholder="Branch" /></div>
          </div>

          <div className="inv-scan">
            <div className="inv-label" style={{ marginBottom: 10 }}>Payment QR / Scanner</div>
            <div className="scan-box" onClick={() => scanInputRef.current?.click()}>
              {scannerImg ? <img src={scannerImg} alt="scanner" /> : <span>Click to upload<br />your QR / scanner</span>}
            </div>
            <input ref={scanInputRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onPickScanner} />
            {scannerImg
              ? <div className="scan-actions no-print"><button onClick={() => setScannerImg('')}>Remove image</button></div>
              : <div className="cap">Upload your own UPI / payment scanner</div>}
          </div>
        </div>

        {/* Notes */}
        <div className="inv-notes">
          <h4>Notes</h4>
          <p>Thank you for your business.</p>
          <h4 style={{ marginTop: 12 }}>Terms &amp; conditions</h4>
          <ol>
            <li>Goods once sold cannot be taken back or exchanged.</li>
            <li>All sales are final; no returns or exchanges.</li>
            <li>Payment is due within the agreed terms.</li>
          </ol>
          <div style={{ textAlign: 'right', marginTop: 20, fontWeight: 700, color: 'var(--ink-500)' }}>
            For&nbsp;
            <input className="inv-input" style={{ width: 200, display: 'inline-block' }} value={form.recipientCompany} onChange={(e) => setField('recipientCompany', e.target.value)} placeholder="Recipient company" />
          </div>
        </div>
      </div>

      <div className="inv-generate">
        <button className="btn btn-primary" onClick={generate} disabled={loading}>
          {loading ? 'Generating…' : 'Generate & download PDF'}
        </button>
      </div>
    </div>
  );
};

export default Formm;
