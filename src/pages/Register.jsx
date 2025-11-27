import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { register, setupStore } from "../services/api";
import { toast } from "react-toastify";

function Register({ setUser }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // Step 1: User Info, Step 2: Store Info
  const [tempToken, setTempToken] = useState(null);

  // Form data step 1 (User)
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    role: "buyer",
    phone: "",
    address: "",
  });

  // Form data step 2 (Store)
  const [storeData, setStoreData] = useState({
    store_name: "",
    store_description: "",
    pic_name: "",
    pic_phone: "",
    pic_email: "",
    pic_street: "",
    pic_rt: "",
    pic_rw: "",
    pic_kelurahan: "",
    pic_city: "",
    pic_province: "",
    pic_ktp_number: "",
    pic_photo: null,
    pic_ktp_file: null,
  });

  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [previewKTP, setPreviewKTP] = useState(null);

  const handleUserChange = (e) => {
    setUserData({
      ...userData,
      [e.target.name]: e.target.value,
    });
  };

  const handleStoreChange = (e) => {
    if (e.target.name === "pic_photo" || e.target.name === "pic_ktp_file") {
      const file = e.target.files[0];
      setStoreData({ ...storeData, [e.target.name]: file });

      if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (e.target.name === "pic_photo") {
            setPreviewPhoto(reader.result);
          } else {
            setPreviewKTP(reader.result);
          }
        };
        reader.readAsDataURL(file);
      }
    } else {
      setStoreData({
        ...storeData,
        [e.target.name]: e.target.value,
      });
    }
  };

  const handleStep1Submit = async (e) => {
    e.preventDefault();
    try {
      const response = await register(userData);

      // Jika buyer, langsung selesai
      if (userData.role === "buyer") {
        localStorage.setItem("token", response.data.token);
        setUser(response.data.user);
        toast.success("Registrasi berhasil!");
        navigate("/");
      }
      // Jika seller, lanjut ke step 2
      else {
        setTempToken(response.data.token);
        localStorage.setItem("token", response.data.token);
        setStep(2);
        toast.info("Silakan lengkapi informasi toko Anda");
      }
    } catch (error) {
      const errorMsg = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat().join(", ")
        : "Registrasi gagal";
      toast.error(errorMsg);
    }
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    Object.keys(storeData).forEach((key) => {
      if (storeData[key] !== null) {
        formData.append(key, storeData[key]);
      }
    });

    try {
      const response = await setupStore(formData);
      setUser(response.data.user);
      toast.success("Setup toko berhasil!");
      navigate("/seller/dashboard");
    } catch (error) {
      const errorMsg = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat().join(", ")
        : "Setup toko gagal";
      toast.error(errorMsg);
    }
  };

  return (
    <div
      className="form-container"
      style={{ maxWidth: step === 2 ? "700px" : "500px" }}
    >
      {step === 1 ? (
        <>
          <h2>Register - Langkah 1/2</h2>
          <p
            style={{ textAlign: "center", color: "#666", marginBottom: "2rem" }}
          >
            Buat akun Anda
          </p>
          <form onSubmit={handleStep1Submit}>
            <div className="form-group">
              <label>Nama Lengkap *</label>
              <input
                type="text"
                name="name"
                value={userData.name}
                onChange={handleUserChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                name="email"
                value={userData.email}
                onChange={handleUserChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Password *</label>
              <input
                type="password"
                name="password"
                value={userData.password}
                onChange={handleUserChange}
                required
                minLength={6}
              />
            </div>

            <div className="form-group">
              <label>Konfirmasi Password *</label>
              <input
                type="password"
                name="password_confirmation"
                value={userData.password_confirmation}
                onChange={handleUserChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Daftar Sebagai *</label>
              <select
                name="role"
                value={userData.role}
                onChange={handleUserChange}
              >
                <option value="buyer">Pembeli</option>
                <option value="seller">Penjual</option>
              </select>
              {userData.role === "seller" && (
                <small
                  style={{
                    color: "#667eea",
                    display: "block",
                    marginTop: "0.5rem",
                  }}
                >
                  ℹ️ Sebagai penjual, Anda perlu melengkapi informasi toko di
                  langkah berikutnya
                </small>
              )}
            </div>

            <div className="form-group">
              <label>Telepon</label>
              <input
                type="text"
                name="phone"
                value={userData.phone}
                onChange={handleUserChange}
              />
            </div>

            <div className="form-group">
              <label>Alamat</label>
              <textarea
                name="address"
                value={userData.address}
                onChange={handleUserChange}
                rows="3"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%" }}
            >
              {userData.role === "buyer"
                ? "Daftar"
                : "Lanjutkan ke Informasi Toko →"}
            </button>

            <p style={{ textAlign: "center", marginTop: "1rem" }}>
              Sudah punya akun?{" "}
              <span
                onClick={() => navigate("/login")}
                style={{
                  color: "#667eea",
                  cursor: "pointer",
                  fontWeight: "500",
                }}
              >
                Login di sini
              </span>
            </p>
          </form>
        </>
      ) : (
        <>
          <h2>Register - Langkah 2/2</h2>
          <p
            style={{ textAlign: "center", color: "#666", marginBottom: "2rem" }}
          >
            📋 Lengkapi Informasi Toko & PIC (Penanggung Jawab)
          </p>
          <form onSubmit={handleStep2Submit}>
            {/* Informasi Toko */}
            <div
              style={{
                background: "#f8f9ff",
                padding: "1.5rem",
                borderRadius: "8px",
                marginBottom: "1.5rem",
              }}
            >
              <h3
                style={{
                  color: "#667eea",
                  marginBottom: "1rem",
                  fontSize: "1.1rem",
                }}
              >
                🏪 Informasi Toko
              </h3>

              <div className="form-group">
                <label>Nama Toko *</label>
                <input
                  type="text"
                  name="store_name"
                  value={storeData.store_name}
                  onChange={handleStoreChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Deskripsi Singkat Toko</label>
                <textarea
                  name="store_description"
                  value={storeData.store_description}
                  onChange={handleStoreChange}
                  rows="3"
                  placeholder="Jelaskan tentang toko Anda..."
                />
              </div>
            </div>

            {/* Informasi PIC */}
            <div
              style={{
                background: "#fff4e6",
                padding: "1.5rem",
                borderRadius: "8px",
                marginBottom: "1.5rem",
              }}
            >
              <h3
                style={{
                  color: "#f57c00",
                  marginBottom: "1rem",
                  fontSize: "1.1rem",
                }}
              >
                👤 Informasi Penanggung Jawab (PIC)
              </h3>

              <div className="form-group">
                <label>Nama Lengkap PIC *</label>
                <input
                  type="text"
                  name="pic_name"
                  value={storeData.pic_name}
                  onChange={handleStoreChange}
                  required
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                }}
              >
                <div className="form-group">
                  <label>No. Handphone PIC *</label>
                  <input
                    type="text"
                    name="pic_phone"
                    value={storeData.pic_phone}
                    onChange={handleStoreChange}
                    required
                    placeholder="08xxxxxxxxxx"
                  />
                </div>

                <div className="form-group">
                  <label>Email PIC *</label>
                  <input
                    type="email"
                    name="pic_email"
                    value={storeData.pic_email}
                    onChange={handleStoreChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Nomor KTP PIC *</label>
                <input
                  type="text"
                  name="pic_ktp_number"
                  value={storeData.pic_ktp_number}
                  onChange={handleStoreChange}
                  required
                  maxLength={16}
                  placeholder="16 digit nomor KTP"
                />
              </div>
            </div>

            {/* Alamat PIC */}
            <div
              style={{
                background: "#e8f5e9",
                padding: "1.5rem",
                borderRadius: "8px",
                marginBottom: "1.5rem",
              }}
            >
              <h3
                style={{
                  color: "#2e7d32",
                  marginBottom: "1rem",
                  fontSize: "1.1rem",
                }}
              >
                📍 Alamat PIC
              </h3>

              <div className="form-group">
                <label>Nama Jalan *</label>
                <input
                  type="text"
                  name="pic_street"
                  value={storeData.pic_street}
                  onChange={handleStoreChange}
                  required
                  placeholder="Contoh: Jl. Merdeka No. 123"
                />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr 2fr",
                  gap: "1rem",
                }}
              >
                <div className="form-group">
                  <label>RT *</label>
                  <input
                    type="text"
                    name="pic_rt"
                    value={storeData.pic_rt}
                    onChange={handleStoreChange}
                    required
                    placeholder="001"
                  />
                </div>

                <div className="form-group">
                  <label>RW *</label>
                  <input
                    type="text"
                    name="pic_rw"
                    value={storeData.pic_rw}
                    onChange={handleStoreChange}
                    required
                    placeholder="002"
                  />
                </div>

                <div className="form-group">
                  <label>Kelurahan *</label>
                  <input
                    type="text"
                    name="pic_kelurahan"
                    value={storeData.pic_kelurahan}
                    onChange={handleStoreChange}
                    required
                  />
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                }}
              >
                <div className="form-group">
                  <label>Kabupaten/Kota *</label>
                  <input
                    type="text"
                    name="pic_city"
                    value={storeData.pic_city}
                    onChange={handleStoreChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Provinsi *</label>
                  <input
                    type="text"
                    name="pic_province"
                    value={storeData.pic_province}
                    onChange={handleStoreChange}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Upload Dokumen */}
            <div
              style={{
                background: "#fce4ec",
                padding: "1.5rem",
                borderRadius: "8px",
                marginBottom: "1.5rem",
              }}
            >
              <h3
                style={{
                  color: "#c2185b",
                  marginBottom: "1rem",
                  fontSize: "1.1rem",
                }}
              >
                📄 Upload Dokumen
              </h3>

              <div className="form-group">
                <label>Foto PIC * (Format: JPG/PNG, Max: 2MB)</label>
                <input
                  type="file"
                  name="pic_photo"
                  onChange={handleStoreChange}
                  accept="image/jpeg,image/png,image/jpg"
                  required
                />
                {previewPhoto && (
                  <div style={{ marginTop: "1rem" }}>
                    <img
                      src={previewPhoto}
                      alt="Preview Foto PIC"
                      style={{
                        maxWidth: "200px",
                        maxHeight: "200px",
                        borderRadius: "8px",
                        border: "2px solid #ddd",
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Foto/Scan KTP PIC * (Format: JPG/PNG, Max: 2MB)</label>
                <input
                  type="file"
                  name="pic_ktp_file"
                  onChange={handleStoreChange}
                  accept="image/jpeg,image/png,image/jpg"
                  required
                />
                {previewKTP && (
                  <div style={{ marginTop: "1rem" }}>
                    <img
                      src={previewKTP}
                      alt="Preview KTP"
                      style={{
                        maxWidth: "100%",
                        maxHeight: "200px",
                        borderRadius: "8px",
                        border: "2px solid #ddd",
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: "flex", gap: "1rem" }}>
              <button
                type="button"
                className="btn btn-secondary"
                style={{ flex: 1 }}
                onClick={() => {
                  if (
                    window.confirm(
                      "Apakah Anda yakin ingin kembali? Data yang sudah diisi akan hilang."
                    )
                  ) {
                    localStorage.removeItem("token");
                    setStep(1);
                  }
                }}
              >
                ← Kembali
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                style={{ flex: 2 }}
              >
                Selesaikan Registrasi
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}

export default Register;
