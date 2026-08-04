import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table, Button, Input, Select, Modal, Form, Upload, Popconfirm, message, Empty,
} from 'antd';
import {
  PlusOutlined, DeleteOutlined, EditOutlined, LogoutOutlined,
  FileTextOutlined, TeamOutlined, ThunderboltOutlined, LinkOutlined,
} from '@ant-design/icons';
import api, { uploadFile, logout } from '../api/client';
import '../styles/dashboard.css';

const { Option } = Select;

const decodeEmail = () => {
  try {
    return JSON.parse(atob((localStorage.getItem('token') || '').split('.')[1])).email || '';
  } catch {
    return '';
  }
};

const fmtDate = (d) => {
  const x = new Date(d);
  return isNaN(x.getTime()) ? '-' : x.toLocaleDateString('en-GB');
};
const fmtMoney = (v) => `₹ ${Number(v || 0).toLocaleString('en-IN')}`;
const isUrl = (t) => typeof t === 'string' && /^https?:\/\//i.test(t);

const Dashboard = () => {
  const navigate = useNavigate();
  const email = decodeEmail();

  const [tab, setTab] = useState('overview');
  const [clients, setClients] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [invoiceSearch, setInvoiceSearch] = useState('');
  const [clientSearch, setClientSearch] = useState('');

  // client modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState([]);
  const [logoUrl, setLogoUrl] = useState('');
  const [saving, setSaving] = useState(false);

  // generate invoice
  const [genClientId, setGenClientId] = useState(null);

  const loadClients = async () => {
    try {
      const { data } = await api.get('/clients/get-clients');
      setClients(Array.isArray(data) ? data : []);
    } catch {
      /* interceptor handles 401 */
    }
  };
  const loadInvoices = async () => {
    try {
      const { data } = await api.get('/invoices/get-all-invoicess');
      setInvoices(Array.isArray(data) ? data : []);
    } catch {
      /* ignore */
    }
  };

  // Load everything once on mount so lists/dropdowns are ready immediately.
  useEffect(() => {
    loadClients();
    loadInvoices();
  }, []);

  const filteredInvoices = useMemo(
    () => invoices.filter((i) => (i.client_name || '').toLowerCase().includes(invoiceSearch.toLowerCase())),
    [invoices, invoiceSearch]
  );
  const filteredClients = useMemo(
    () => clients.filter((c) => `${c.first_name} ${c.company_name}`.toLowerCase().includes(clientSearch.toLowerCase())),
    [clients, clientSearch]
  );

  const totalRevenue = useMemo(
    () => invoices.reduce((s, i) => s + Number(i.payable_amount || 0), 0),
    [invoices]
  );

  const openAdd = () => {
    setEditing(null);
    form.resetFields();
    setFileList([]);
    setLogoUrl('');
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    form.setFieldsValue({
      first_name: c.first_name, last_name: c.last_name, company_name: c.company_name,
      email: c.email, country: c.country, phone: c.phone, gst_no: c.gst_no,
      address: c.address, postal: c.postal, city: c.city,
    });
    setLogoUrl(c.image_url || '');
    setFileList(c.image_url ? [{ uid: '-1', name: 'logo', status: 'done', url: c.image_url }] : []);
    setModalOpen(true);
  };

  // Upload straight to the local backend; call onSuccess so the tile leaves
  // the "uploading" state instead of spinning forever.
  const customUpload = async ({ file, onSuccess, onError }) => {
    try {
      const url = await uploadFile(file);
      setLogoUrl(url);
      onSuccess({ url }, file);
      message.success('Logo uploaded');
    } catch (e) {
      onError(e);
      message.error('Logo upload failed');
    }
  };

  const submitClient = async (values) => {
    const payload = { ...values, image_url: logoUrl || null };
    try {
      setSaving(true);
      if (editing) {
        await api.put('/clients/update-client', payload);
        message.success('Client updated');
      } else {
        await api.post('/clients/create-client', payload);
        message.success('Client added');
      }
      setModalOpen(false);
      loadClients();
    } catch (e) {
      message.error(e?.response?.data?.error || 'Could not save client');
    } finally {
      setSaving(false);
    }
  };

  const deleteClient = async (id) => {
    try {
      await api.delete(`/clients/delete-client/${id}`);
      message.success('Client deleted');
      loadClients();
    } catch (e) {
      message.error(e?.response?.data?.error || 'Could not delete client');
    }
  };

  const deleteInvoice = async (id) => {
    try {
      await api.delete(`/invoices/delete-invoice/${id}`);
      message.success('Invoice deleted');
      loadInvoices();
    } catch (e) {
      message.error(e?.response?.data?.error || 'Could not delete invoice');
    }
  };

  const goCreateInvoice = (client) => {
    navigate('/new', {
      state: {
        clientid: client.client_id,
        clientcompanyname: client.company_name,
        clientaddress: client.address,
        clientname: client.first_name,
        clientlogo: client.image_url,
        clientgstin: client.gst_no,
      },
    });
  };

  const invoiceColumns = [
    { title: 'Invoice #', dataIndex: 'invoice_id', key: 'invoice_id', width: 100 },
    { title: 'Client', dataIndex: 'client_name', key: 'client_name' },
    { title: 'Issued', dataIndex: 'date_of_invoice_generation', key: 'date', render: fmtDate },
    { title: 'Amount', dataIndex: 'payable_amount', key: 'amount', render: fmtMoney },
    {
      title: 'Invoice', dataIndex: 'invoice_link', key: 'link',
      render: (t) => isUrl(t) ? <a href={t} target="_blank" rel="noreferrer"><LinkOutlined /> View</a> : <span className="muted">—</span>,
    },
    {
      title: '', key: 'action', width: 90,
      render: (_, r) => (
        <Popconfirm title="Delete this invoice?" onConfirm={() => deleteInvoice(r.invoice_id)} okText="Delete" cancelText="Cancel">
          <Button danger size="small" icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ];

  const uploadButton = (
    <div>
      <PlusOutlined />
      <div style={{ marginTop: 6, fontSize: 12 }}>Upload logo</div>
    </div>
  );

  return (
    <div className="dash">
      <aside className="dash-side">
        <div className="dash-brand"><span className="mark">🧾</span> InvoiceLand</div>
        <nav className="dash-nav">
          <button className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}>
            <span className="i"><FileTextOutlined /></span> Invoices
          </button>
          <button className={tab === 'clients' ? 'active' : ''} onClick={() => setTab('clients')}>
            <span className="i"><TeamOutlined /></span> Clients
          </button>
          <button className={tab === 'generate' ? 'active' : ''} onClick={() => setTab('generate')}>
            <span className="i"><ThunderboltOutlined /></span> Generate invoice
          </button>
        </nav>
        <div className="dash-side-foot">
          <div className="dash-user">
            <div className="avatar">{(email[0] || 'U').toUpperCase()}</div>
            <div className="who"><div className="e">{email || 'Signed in'}</div></div>
          </div>
          <Button block icon={<LogoutOutlined />} onClick={() => { logout(); navigate('/'); }}>Sign out</Button>
        </div>
      </aside>

      <main className="dash-main">
        {/* OVERVIEW */}
        {tab === 'overview' && (
          <>
            <div className="dash-head">
              <h1>Dashboard</h1>
              <p>An overview of your clients and invoices.</p>
            </div>

            <div className="stat-grid">
              <div className="stat">
                <div className="top"><span className="l">Total clients</span><span className="ico"><TeamOutlined /></span></div>
                <div className="n">{clients.length}</div>
              </div>
              <div className="stat">
                <div className="top"><span className="l">Total invoices</span><span className="ico"><FileTextOutlined /></span></div>
                <div className="n">{invoices.length}</div>
              </div>
              <div className="stat">
                <div className="top"><span className="l">Total billed</span><span className="ico">₹</span></div>
                <div className="n">{fmtMoney(totalRevenue)}</div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head"><h2>Recent invoices</h2></div>
              {invoices.length === 0 ? (
                <div className="empty"><div className="big">🧾</div>No invoices yet. Generate your first one!</div>
              ) : (
                <div className="rec-grid">
                  {invoices.slice(-4).reverse().map((inv) => (
                    <div className="rec-card" key={inv.invoice_id}>
                      <div className="id">#{inv.invoice_id}</div>
                      <div className="name">{inv.client_name}</div>
                      <div className="amt">{fmtMoney(inv.payable_amount)}</div>
                      <div className="date">{fmtDate(inv.date_of_invoice_generation)}</div>
                      {isUrl(inv.invoice_link) && <a href={inv.invoice_link} target="_blank" rel="noreferrer">View invoice →</a>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="panel">
              <div className="panel-head">
                <h2>All invoices</h2>
                <Input.Search placeholder="Search by client…" allowClear style={{ maxWidth: 260 }}
                  onChange={(e) => setInvoiceSearch(e.target.value)} />
              </div>
              <Table
                rowKey="invoice_id"
                columns={invoiceColumns}
                dataSource={filteredInvoices}
                pagination={{ pageSize: 6 }}
                locale={{ emptyText: <Empty description="No invoices" /> }}
              />
            </div>
          </>
        )}

        {/* CLIENTS */}
        {tab === 'clients' && (
          <>
            <div className="dash-head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <div>
                <h1>Clients</h1>
                <p>Manage the people and companies you invoice.</p>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <Input.Search placeholder="Search clients…" allowClear style={{ width: 220 }}
                  onChange={(e) => setClientSearch(e.target.value)} />
                <Button type="primary" icon={<PlusOutlined />} onClick={openAdd}>Add client</Button>
              </div>
            </div>

            {filteredClients.length === 0 ? (
              <div className="panel"><div className="empty"><div className="big">👥</div>No clients yet. Add your first client to start invoicing.</div></div>
            ) : (
              <div className="client-grid">
                {filteredClients.map((c) => (
                  <div className="client-card" key={c.client_id}>
                    <div className="cavatar">
                      {c.image_url ? <img src={c.image_url} alt={c.company_name} /> : (c.first_name?.[0] || 'C').toUpperCase()}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="cname">{c.company_name}</div>
                      <div className="cmeta">{c.first_name} {c.last_name}</div>
                      <div className="cmeta">{c.email}</div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                        <Button size="small" type="primary" icon={<ThunderboltOutlined />} onClick={() => goCreateInvoice(c)}>Invoice</Button>
                        <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(c)}>Edit</Button>
                        <Popconfirm title="Delete this client?" onConfirm={() => deleteClient(c.client_id)} okText="Delete" cancelText="Cancel">
                          <Button size="small" danger icon={<DeleteOutlined />} />
                        </Popconfirm>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* GENERATE */}
        {tab === 'generate' && (
          <>
            <div className="dash-head"><h1>Generate invoice</h1><p>Pick a client to start a new invoice.</p></div>
            <div className="gen-wrap">
              <div className="ico"><ThunderboltOutlined /></div>
              <h2 style={{ marginBottom: 8 }}>Select a client</h2>
              <p className="muted" style={{ marginBottom: 22 }}>The invoice will be pre-filled with their details.</p>
              <Select
                showSearch
                style={{ width: '100%', marginBottom: 18 }}
                size="large"
                placeholder="Choose a client"
                optionFilterProp="children"
                value={genClientId}
                onChange={setGenClientId}
              >
                {clients.map((c) => (
                  <Option key={c.client_id} value={c.client_id}>{c.company_name} — {c.first_name}</Option>
                ))}
              </Select>
              <Button
                type="primary" size="large" block disabled={!genClientId}
                onClick={() => {
                  const c = clients.find((x) => x.client_id === genClientId);
                  if (c) goCreateInvoice(c);
                }}
              >
                Continue
              </Button>
              {clients.length === 0 && <p className="muted" style={{ marginTop: 16 }}>Add a client first in the Clients tab.</p>}
            </div>
          </>
        )}
      </main>

      {/* CLIENT MODAL */}
      <Modal
        title={editing ? 'Edit client' : 'Add client'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText={editing ? 'Save changes' : 'Add client'}
        confirmLoading={saving}
        width={640}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={submitClient} initialValues={{ country: 'India' }} style={{ marginTop: 10 }}>
          <div style={{ display: 'flex', gap: 20 }}>
            <div>
              <Upload
                listType="picture-card"
                fileList={fileList}
                customRequest={customUpload}
                onChange={({ fileList: fl }) => setFileList(fl.slice(-1))}
                onRemove={() => { setLogoUrl(''); setFileList([]); }}
                maxCount={1}
                accept="image/*"
              >
                {fileList.length >= 1 ? null : uploadButton}
              </Upload>
              <div className="logo-hint">Company logo</div>
            </div>
            <div style={{ flex: 1 }}>
              <Form.Item name="company_name" label="Company name" rules={[{ required: true, message: 'Company name is required' }]}>
                <Input placeholder="Acme Inc." />
              </Form.Item>
              <div style={{ display: 'flex', gap: 12 }}>
                <Form.Item name="first_name" label="First name" style={{ flex: 1 }} rules={[{ required: true, message: 'Required' }]}>
                  <Input placeholder="Jane" />
                </Form.Item>
                <Form.Item name="last_name" label="Last name" style={{ flex: 1 }} rules={[{ required: true, message: 'Required' }]}>
                  <Input placeholder="Doe" />
                </Form.Item>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="email" label="Email" style={{ flex: 1 }} rules={[{ required: true, type: 'email', message: 'Valid email required' }]}>
              <Input placeholder="jane@acme.com" disabled={!!editing} />
            </Form.Item>
            <Form.Item name="phone" label="Phone" style={{ flex: 1 }} rules={[{ required: true, message: 'Required' }]}>
              <Input placeholder="9999999999" />
            </Form.Item>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="gst_no" label="GSTIN" style={{ flex: 1 }}>
              <Input placeholder="22AAAAA0000A1Z5" />
            </Form.Item>
            <Form.Item name="country" label="Country" style={{ flex: 1 }} rules={[{ required: true, message: 'Required' }]}>
              <Select>
                <Option value="India">India</Option>
                <Option value="USA">USA</Option>
                <Option value="England">England</Option>
              </Select>
            </Form.Item>
          </div>

          <Form.Item name="address" label="Address" rules={[{ required: true, message: 'Required' }]}>
            <Input placeholder="Street address" />
          </Form.Item>

          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="city" label="City" style={{ flex: 1 }} rules={[{ required: true, message: 'Required' }]}>
              <Input placeholder="City" />
            </Form.Item>
            <Form.Item name="postal" label="Postal code" style={{ flex: 1 }} rules={[{ required: true, message: 'Required' }]}>
              <Input placeholder="500001" />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default Dashboard;
