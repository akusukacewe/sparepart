import { BrowserRouter as Router, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';

// --- PROTECTED ROUTE LOGIC ---
const AdminRoute = ({ children }) => {
  const user = JSON.parse(localStorage.getItem('user'));
  if (!user || user.role !== 'admin') {
    alert("Akses Ditolak! Khusus Admin.");
    return <Navigate to="/login" />;
  }
  return children;
};

// --- KOMPONEN REGISTER ---
const Register = () => {
  const [user, setUser] = useState({ nama: '', email: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost/jualsparepart/api/register.php', user);
      alert(res.data.message);
      navigate('/login');
    } catch (err) { alert("Registrasi Gagal"); }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.brand}>LAMBORGHINI</h1>
        <p style={styles.tagline}>CREATE ACCOUNT</p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <input placeholder="FULL NAME" onChange={(e) => setUser({...user, nama: e.target.value})} style={styles.input} required />
          <input type="email" placeholder="EMAIL" onChange={(e) => setUser({...user, email: e.target.value})} style={styles.input} required />
          <input type="password" placeholder="PASSWORD" onChange={(e) => setUser({...user, password: e.target.value})} style={styles.input} required />
          <button type="submit" style={styles.button}>REGISTER</button>
        </form>
        <Link to="/login" style={styles.link}>Already have an account? Login</Link>
      </div>
    </div>
  );
};

// --- KOMPONEN LOGIN ---
const Login = () => {
  const [creds, setCreds] = useState({ email: '', password: '' });
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost/jualsparepart/api/login.php', creds);
      localStorage.setItem('user', JSON.stringify(res.data.user)); 
      alert("Welcome, " + res.data.user.nama);
      
      if(res.data.user.role === 'admin') navigate('/admin');
      else navigate('/dashboard');
      
      window.location.reload(); 
    } catch (err) { alert("Login Gagal! Periksa Email/Password"); }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.brand}>LAMBORGHINI</h1>
        <p style={styles.tagline}>ACCESS PORTAL</p>
        <form onSubmit={handleLogin} style={styles.form}>
          <input type="email" placeholder="EMAIL" onChange={(e) => setCreds({...creds, email: e.target.value})} style={styles.input} required />
          <input type="password" placeholder="PASSWORD" onChange={(e) => setCreds({...creds, password: e.target.value})} style={styles.input} required />
          <button type="submit" style={styles.button}>LOGIN</button>
        </form>
        <Link to="/" style={styles.link}>Don't have an account? Register</Link>
      </div>
    </div>
  );
};

// --- KOMPONEN ADMIN DASHBOARD ---
const AdminDashboard = () => {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ id: null, nama_sparepart: '', deskripsi: '', harga: '', stok: '', gambar: null });
  const [isEdit, setIsEdit] = useState(false);

  const fetchProducts = async () => {
    const res = await axios.get('http://localhost/jualsparepart/api/products.php');
    setProducts(res.data);
  };

  useEffect(() => { fetchProducts(); }, []);

  const startEdit = (p) => {
    setForm({ ...p, gambar: null });
    setIsEdit(true);
    window.scrollTo(0, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    if(isEdit) data.append('id', form.id);
    data.append('nama_sparepart', form.nama_sparepart);
    data.append('deskripsi', form.deskripsi);
    data.append('harga', form.harga);
    data.append('stok', form.stok);
    if (form.gambar) data.append('gambar', form.gambar);

    const url = isEdit 
      ? 'http://localhost/jualsparepart/api/edit_product.php' 
      : 'http://localhost/jualsparepart/api/add_products.php';

    try {
      const res = await axios.post(url, data);
      alert(res.data.message);
      setIsEdit(false);
      setForm({ id: null, nama_sparepart: '', deskripsi: '', harga: '', stok: '', gambar: null });
      fetchProducts();
    } catch (err) { alert("Proses Gagal!"); }
  };

  const deleteProduct = async (id) => {
    if(window.confirm("Delete this product?")) {
        await axios.delete(`http://localhost/jualsparepart/api/products.php?id=${id}`);
        fetchProducts();
    }
  };

  return (
    <div style={{ backgroundColor: '#000', minHeight: '100vh', color: '#fff', width: '100%' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '60px 20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px', borderBottom: '2px solid #d4af37', paddingBottom: '20px' }}>
          <h2 style={{ letterSpacing: '3px', margin: 0 }}>ADMIN INVENTORY</h2>
          <button onClick={() => {localStorage.clear(); window.location.href='/login'}} style={{ background: 'none', border: '1px solid #d4af37', color: '#d4af37', padding: '8px 20px', cursor: 'pointer', fontWeight: 'bold' }}>LOGOUT</button>
        </div>
        
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '60px' }}>
          <form onSubmit={handleSubmit} style={{ width: '100%', maxWidth: '600px', display: 'grid', gap: '15px' }}>
            <input value={form.nama_sparepart} placeholder="Product Name" onChange={e => setForm({...form, nama_sparepart: e.target.value})} style={styles.input} required />
            <textarea value={form.deskripsi} placeholder="Description" onChange={e => setForm({...form, deskripsi: e.target.value})} style={{...styles.input, height: '80px'}} required />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <input value={form.harga} type="number" placeholder="Price" onChange={e => setForm({...form, harga: e.target.value})} style={styles.input} required />
              <input value={form.stok} type="number" placeholder="Stock" onChange={e => setForm({...form, stok: e.target.value})} style={styles.input} required />
            </div>
            <input type="file" onChange={e => setForm({...form, gambar: e.target.files[0]})} style={{...styles.input, fontSize: '12px'}} />
            <button type="submit" style={styles.button}>{isEdit ? 'UPDATE COLLECTION' : 'ADD TO COLLECTION'}</button>
            {isEdit && <button type="button" onClick={() => setIsEdit(false)} style={{backgroundColor: '#333', color: '#fff', border: 'none', padding: '10px', cursor: 'pointer', marginTop: '5px'}}>CANCEL</button>}
          </form>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#050505' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #222', color: '#d4af37' }}>
                <th style={styles.td}>IMAGE</th>
                <th style={styles.td}>NAME</th>
                <th style={styles.td}>PRICE</th>
                <th style={styles.td}>STOCK</th>
                <th style={styles.td}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #111' }}>
                  <td style={styles.td}><img src={`http://localhost/jualsparepart/api/${p.gambar}`} width="60" height="60" style={{objectFit: 'cover'}} alt="part" /></td>
                  <td style={styles.td}>{p.nama_sparepart}</td>
                  <td style={styles.td}>Rp {Number(p.harga).toLocaleString()}</td>
                  <td style={styles.td}>{p.stok}</td>
                  <td style={styles.td}>
                    <button onClick={() => startEdit(p)} style={{backgroundColor:'#d4af37', border:'none', marginRight:'10px', padding:'8px 15px', fontWeight:'bold', cursor:'pointer'}}>EDIT</button>
                    <button onClick={() => deleteProduct(p.id)} style={{backgroundColor:'red', color:'white', border:'none', padding:'8px 15px', fontWeight:'bold', cursor:'pointer'}}>DELETE</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- KOMPONEN CUSTOMER DASHBOARD ---
const CustomerDashboard = ({ addToCart, cartCount }) => {
  const [products, setProducts] = useState([]);
  const [user, setUser] = useState(null); // Biarkan null dulu di awal

  useEffect(() => {
    const fetchData = async () => {
      // 1. Ambil data user dari localStorage dulu untuk dapat ID
      const saved = localStorage.getItem('user');
      if (!saved) return;
      const localUser = JSON.parse(saved);

      try {
        // 2. Ambil data saldo TERBARU dari database
        const resUser = await axios.get(`http://localhost/jualsparepart/api/get_user.php?id=${localUser.id}`);
        
        if(resUser.data && resUser.data.id) {
            setUser(resUser.data); // Update state biar tampilan berubah
            localStorage.setItem('user', JSON.stringify(resUser.data)); // Update storage biar data baru tersimpan
        } else {
            setUser(localUser);
        }

        // 3. Ambil produk
        const resProd = await axios.get('http://localhost/jualsparepart/api/products.php');
        setProducts(resProd.data);
      } catch (err) { 
        console.log("Gagal memuat data");
        setUser(localUser); // fallback ke data lama jika API mati
      }
    };
    fetchData();
  }, []); // Kosong berarti jalan setiap kali komponen muncul (saat navigasi balik dari cart)

  if (!user) return <div style={{color:'#fff', textAlign:'center', marginTop:'50px'}}>Loading Profile...</div>;

  // ... sisa return JSX (Nav dan produk) tetap sama ...
  if (!user) return <Navigate to="/login" />;

  return (
    <div style={{ backgroundColor: '#000', minHeight: '100vh', color: '#fff', width: '100%' }}>
      <nav style={{ 
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', 
        padding: '25px 8%', backgroundColor: '#000', borderBottom: '1px solid #1a1a1a',
        position: 'sticky', top: 0, zIndex: 100 
      }}>
        <div>
          <h1 style={{ letterSpacing: '10px', margin: 0, fontSize: '24px', fontWeight: '900' }}>
            AUTOMOBILI <span style={{ color: '#d4af37' }}>LAMBORGHINI</span>
          </h1>
          <p style={{ color: '#555', fontSize: '10px', letterSpacing: '4px', margin: '5px 0 0 0' }}>GENUINE SPARE PARTS ACCESS</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
          <div style={{ textAlign: 'right', borderRight: '1px solid #222', paddingRight: '20px' }}>
            <p style={{ color: '#555', fontSize: '10px', margin: 0, letterSpacing: '2px' }}>MY BALANCE</p>
            <span style={{ color: '#d4af37', fontWeight: 'bold', fontSize: '16px' }}>
                Rp {user?.saldo ? Number(user.saldo).toLocaleString() : '0'}
            </span>
          </div>

          <Link to="/cart" style={{ color: '#fff', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ position: 'relative' }}>
              <span style={{ fontSize: '20px' }}>🛒</span>
              {cartCount > 0 && (
                <span style={{ position: 'absolute', top: '-8px', right: '-10px', backgroundColor: '#d4af37', color: '#000', borderRadius: '50%', padding: '2px 6px', fontSize: '10px', fontWeight: 'bold' }}>{cartCount}</span>
              )}
            </div>
            <span style={{ fontSize: '12px', letterSpacing: '1px' }}>CART</span>
          </Link>
          <button onClick={() => {localStorage.clear(); window.location.href='/login'}} style={{ background: 'none', border: '1px solid #d4af37', color: '#d4af37', padding: '10px 25px', cursor: 'pointer', letterSpacing: '2px', fontWeight:'bold' }}>LOGOUT</button>
        </div>
      </nav>

      <div style={{ width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div style={{ maxWidth: '1400px', width: '90%', padding: '60px 0' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '40px' }}>
            {products.map(p => (
              <div key={p.id} style={styles.productCard}>
                <div style={{ height: '240px', overflow: 'hidden' }}>
                  <img src={`http://localhost/jualsparepart/api/${p.gambar}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="part" />
                </div>
                <div style={{ padding: '30px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ color: '#d4af37', fontSize: '10px', letterSpacing: '3px', fontWeight: 'bold' }}>REF NO. LP-{p.id}</span>
                    <span style={{ fontSize: '10px', color: p.stok > 0 ? '#0f0' : '#f00' }}>{p.stok > 0 ? `STOK: ${p.stok}` : 'OUT OF STOCK'}</span>
                  </div>
                  <h3 style={{ margin: '15px 0', fontSize: '20px', textTransform: 'uppercase', height: '50px', overflow: 'hidden' }}>{p.nama_sparepart}</h3>
                  <p style={{ color: '#777', fontSize: '14px', height: '45px', overflow: 'hidden', lineHeight: '1.5' }}>{p.deskripsi}</p>
                  <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #1a1a1a', paddingTop: '25px' }}>
                    <div>
                      <p style={{ color: '#444', fontSize: '10px', margin: 0 }}>PRICE TAG</p>
                      <span style={{ fontSize: '20px', fontWeight: 'bold' }}>Rp {Number(p.harga).toLocaleString()}</span>
                    </div>
                    <button 
                      disabled={p.stok <= 0}
                      onClick={() => addToCart(p)} 
                      style={{ 
                        backgroundColor: p.stok > 0 ? '#d4af37' : '#333', 
                        color: '#000', border: 'none', padding: '12px 20px', 
                        fontWeight: '900', cursor: p.stok > 0 ? 'pointer' : 'not-allowed', fontSize: '11px' 
                      }}>
                      {p.stok > 0 ? 'ADD TO CART' : 'SOLD OUT'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// --- KOMPONEN CART PAGE ---
const CartPage = ({ cart, setCart }) => {
  const [address, setAddress] = useState({ street: '', city: '', phone: '' });
  const navigate = useNavigate();

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(item => item.id === id ? { ...item, qty: Math.max(1, item.qty + delta) } : item));
  };

  const removeItem = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const totalPrice = cart.reduce((sum, item) => sum + (item.harga * item.qty), 0);

  const handleCheckout = async () => {
    if (!address.street || !address.phone) return alert("Isi alamat & no telp dulu!");
    const user = JSON.parse(localStorage.getItem('user'));
    
    try {
        const res = await axios.post('http://localhost/jualsparepart/api/checkout.php', {
            user_id: user.id,
            cart: cart,
            total_harga: totalPrice
        });

        if (res.data.status === 'success') {
            alert("TRANSAKSI BERHASIL!");
            
            // --- SINKRONISASI SALDO SETELAH CHECKOUT ---
            const resUpdate = await axios.get(`http://localhost/jualsparepart/api/get_user.php?id=${user.id}`);
            if (resUpdate.data && resUpdate.data.id) {
                localStorage.setItem('user', JSON.stringify(resUpdate.data));
            }
            
            setCart([]); 
            navigate('/dashboard');
            window.location.reload(); // Paksa reload agar balance di navbar terupdate
        } else {
            alert(res.data.message);
        }
    } catch (err) { 
        alert("Gagal melakukan checkout. Periksa saldo atau koneksi."); 
    }
  };

  return (
    <div style={{ backgroundColor: '#000', minHeight: '100vh', color: '#fff', padding: '60px 5%' }}>
      <Link to="/dashboard" style={{ color: '#d4af37', textDecoration: 'none', fontWeight: 'bold' }}>← BACK TO CATALOG</Link>
      <h1 style={{ letterSpacing: '5px', marginTop: '30px' }}>YOUR SELECTIONS</h1>
      {cart.length === 0 ? (
        <h2 style={{ color: '#333', textAlign: 'center', marginTop: '50px' }}>CART IS EMPTY</h2>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '50px', marginTop: '30px' }}>
          <div>
            {cart.map(item => (
              <div key={item.id} style={{ display: 'flex', gap: '20px', borderBottom: '1px solid #1a1a1a', padding: '20px 0', alignItems: 'center' }}>
                <img src={`http://localhost/jualsparepart/api/${item.gambar}`} width="100" height="100" style={{objectFit: 'cover'}} alt="item" />
                <div style={{ flex: 1 }}>
                  <h3 style={{margin: 0}}>{item.nama_sparepart}</h3>
                  <p style={{color: '#d4af37'}}>Rp {Number(item.harga).toLocaleString()}</p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <button onClick={() => updateQty(item.id, -1)} style={styles.qtyBtn}>-</button>
                  <span>{item.qty}</span>
                  <button onClick={() => updateQty(item.id, 1)} style={styles.qtyBtn}>+</button>
                  <button onClick={() => removeItem(item.id)} style={{background:'none', border:'none', color:'red', cursor:'pointer', fontWeight:'bold'}}>X</button>
                </div>
              </div>
            ))}
          </div>
          <div style={{ backgroundColor: '#050505', padding: '30px', border: '1px solid #1a1a1a' }}>
            <h3 style={{borderBottom: '1px solid #d4af37', paddingBottom: '10px'}}>SHIPPING</h3>
            <input placeholder="STREET ADDRESS" style={styles.input} onChange={e => setAddress({...address, street: e.target.value})} />
            <input placeholder="PHONE NUMBER" style={styles.input} onChange={e => setAddress({...address, phone: e.target.value})} />
            <div style={{marginTop: '20px'}}>
              <p style={{color: '#555', margin: 0}}>TOTAL</p>
              <h2 style={{color: '#d4af37', marginTop: '5px'}}>Rp {totalPrice.toLocaleString()}</h2>
            </div>
            <button onClick={handleCheckout} style={{...styles.button, marginTop: '20px'}}>CONFIRM ORDER</button>
          </div>
        </div>
      )}
    </div>
  );
};

// --- MAIN APP ---
function App() {
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('cart');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    setCart(prev => {
      const exist = prev.find(x => x.id === product.id);
      if (exist) return prev.map(x => x.id === product.id ? {...x, qty: x.qty + 1} : x);
      return [...prev, {...product, qty: 1}];
    });
    alert("Added to cart!");
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<CustomerDashboard addToCart={addToCart} cartCount={cart.length} />} />
        <Route path="/cart" element={<CartPage cart={cart} setCart={setCart} />} />
        <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
      </Routes>
    </Router>
  );
}

const styles = {
  
  container: { height: '100vh', backgroundColor: '#000', display: 'flex', justifyContent: 'center', alignItems: 'center' },
  card: { width: '380px', padding: '50px 40px', border: '1px solid #1a1a1a', textAlign: 'center', backgroundColor: '#050505' },
  brand: { color: '#fff', fontSize: '32px', letterSpacing: '8px', fontWeight: '900', margin: 0 },
  tagline: { color: '#d4af37', fontSize: '11px', letterSpacing: '3px', marginBottom: '30px' },
  form: { display: 'flex', flexDirection: 'column', gap: '15px' },
  input: { padding: '15px', backgroundColor: '#0f0f0f', border: '1px solid #222', color: '#fff', width: '100%', outline: 'none' },
  button: {
  padding: '15px',
  background: 'linear-gradient(45deg, #d4af37 0%, #f2d06b 100%)',
  color: '#000',
  border: 'none',
  fontWeight: '900',
  cursor: 'pointer',
  width: '100%',
  letterSpacing: '2px',
  textTransform: 'uppercase'
},
  link: { color: '#555', fontSize: '12px', display: 'block', marginTop: '20px', textDecoration: 'none' },
  td: { padding: '15px', textAlign: 'left', borderBottom: '1px solid #111' },
  qtyBtn: { backgroundColor: '#1a1a1a', color: '#fff', padding: '5px 12px', cursor: 'pointer', border: '1px solid #333' },
  productCard: {
  backgroundColor: '#0a0a0a',
  border: '1px solid #1a1a1a',
  borderRadius: '4px', // Lamborghini suka sudut tegas, jangan terlalu bulat
  transition: 'all 0.3s ease',
  overflow: 'hidden',
  position: 'relative',
  // Tambahkan hover effect di CSS atau inline
  '&:hover': {
    border: '1px solid #d4af37',
    transform: 'translateY(-10px)',
    boxShadow: '0 10px 30px rgba(212, 175, 55, 0.1)'
  }
}
};

export default App;