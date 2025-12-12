import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  register,
  getProvinces,
  getCities,
  getDistricts,
} from "../services/api";
import { toast } from "react-toastify";

function Register({ setUser }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    phone: "",
    address: "",
    store_name: "",
    store_description: "",
    pic_name: "",
    pic_phone: "",
    pic_email: "",
    pic_street: "",
    pic_rt: "",
    pic_rw: "",
    pic_kelurahan: "",
    pic_province_id: "",
    pic_province_name: "",
    pic_city_id: "",
    pic_city_name: "",
    pic_district_id: "",
    pic_district_name: "",
    pic_ktp_number: "",
    pic_photo: null,
    pic_ktp_file: null,
  });

  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [previewPhoto, setPreviewPhoto] = useState(null);
  const [previewKTP, setPreviewKTP] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false); // BARU

  useEffect(() => {
    fetchProvinces();
  }, []);

  const fetchProvinces = async () => {
    try {
      const response = await getProvinces();
      setProvinces(response.data);
    } catch (error) {
      console.error("Error fetching provinces:", error);
    }
  };

  const handleProvinceChange = async (e) => {
    const provinceId = e.target.value;
    const provinceName = e.target.options[e.target.selectedIndex].text;

    setFormData({
      ...formData,
      pic_province_id: provinceId,
      pic_province_name: provinceName,
      pic_city_id: "",
      pic_city_name: "",
      pic_district_id: "",
      pic_district_name: "",
    });

    setCities([]);
    setDistricts([]);

    if (provinceId) {
      try {
        const response = await getCities(provinceId);
        setCities(response.data);
      } catch (error) {
        console.error("Error fetching cities:", error);
      }
    }
  };

  const handleCityChange = async (e) => {
    const cityId = e.target.value;
    const cityName = e.target.options[e.target.selectedIndex].text;

    setFormData({
      ...formData,
      pic_city_id: cityId,
      pic_city_name: cityName,
      pic_district_id: "",
      pic_district_name: "",
    });

    setDistricts([]);

    if (cityId) {
      try {
        const response = await getDistricts(cityId);
        setDistricts(response.data);
      } catch (error) {
        console.error("Error fetching districts:", error);
      }
    }
  };

  const handleDistrictChange = (e) => {
    const districtId = e.target.value;
    const districtName = e.target.options[e.target.selectedIndex].text;

    setFormData({
      ...formData,
      pic_district_id: districtId,
      pic_district_name: districtName,
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    const fieldName = e.target.name;

    setFormData({ ...formData, [fieldName]: file });

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (fieldName === "pic_photo") {
          setPreviewPhoto(reader.result);
        } else if (fieldName === "pic_ktp_file") {
          setPreviewKTP(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true); // BARU

    const submitData = new FormData();
    Object.keys(formData).forEach((key) => {
      if (formData[key] !== null && formData[key] !== "") {
        submitData.append(key, formData[key]);
      }
    });

    try {
      const response = await register(submitData);

      // BARU: Tampilkan notifikasi sukses dan redirect ke login
      toast.success(
        "Registrasi berhasil! Silakan menunggu verifikasi dari admin. Anda akan menerima email setelah akun diverifikasi.",
        { autoClose: 5000 }
      );

      // BARU: Redirect ke login setelah 2 detik
      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (error) {
      setIsSubmitting(false); // BARU
      const errorMsg =
        error.response?.data?.message || error.response?.data?.errors
          ? Object.values(error.response.data.errors).flat().join(", ")
          : "Registrasi gagal";
      toast.error(errorMsg);
    }
  };

  return (
    <div style={{
      backgroundColor: 'var(--gray-50)',
      minHeight: '100vh',
      paddingTop: '70px'
    }}>
      <div className="form-container" style={{ maxWidth: "800px" }}>
        <h2>Formulir Registrasi Data Penjual</h2>

        {/* BARU: Info Banner */}
        <div
          style={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            padding: "1rem",
            borderRadius: "8px",
            marginBottom: "1.5rem",
            textAlign: "center",
          }}
        >
          <p style={{ margin: 0, fontSize: "0.95rem" }}>
            ℹ Setelah registrasi, akun Anda akan diverifikasi oleh admin. Silakan
            cek email untuk informasi lebih lanjut.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Informasi Toko */}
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
              🏪 Informasi Toko
            </h3>

            <div className="form-group">
              <label>Nama Toko *</label>
              <input
                type="text"
                name="store_name"
                value={formData.store_name}
                onChange={handleChange}
                required
                disabled={isSubmitting}
              />
            </div>

            <div className="form-group">
              <label>Deskripsi Singkat</label>
              <textarea
                name="store_description"
                value={formData.store_description}
                onChange={handleChange}
                rows="3"
                placeholder="Jelaskan tentang toko Anda..."
                disabled={isSubmitting}
              />
            </div>
          </div>
          {/* Informasi PIC */}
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
              👨‍💼 Penanggung Jawab (PIC)
            </h3>

            <div className="form-group">
              <label>Nama Lengkap PIC *</label>
              <input
                type="text"
                name="pic_name"
                value={formData.pic_name}
                onChange={handleChange}
                required
                disabled={isSubmitting}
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
                  value={formData.pic_phone}
                  onChange={handleChange}
                  required
                  placeholder="08xxxxxxxxxx"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label>Email PIC *</label>
                <input
                  type="email"
                  name="pic_email"
                  value={formData.pic_email}
                  onChange={handleChange}
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>
          {/* Alamat PIC dengan Dropdown */}
          <div
            style={{
              background: "#e3f2fd",
              padding: "1.5rem",
              borderRadius: "8px",
              marginBottom: "1.5rem",
            }}
          >
            <h3
              style={{
                color: "#1976d2",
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
                value={formData.pic_street}
                onChange={handleChange}
                required
                placeholder="Contoh: Jl. Merdeka No. 123"
                disabled={isSubmitting}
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
                  value={formData.pic_rt}
                  onChange={handleChange}
                  required
                  placeholder="001"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label>RW *</label>
                <input
                  type="text"
                  name="pic_rw"
                  value={formData.pic_rw}
                  onChange={handleChange}
                  required
                  placeholder="002"
                  disabled={isSubmitting}
                />
              </div>

              <div className="form-group">
                <label>Kelurahan *</label>
                <input
                  type="text"
                  name="pic_kelurahan"
                  value={formData.pic_kelurahan}
                  onChange={handleChange}
                  required
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                gap: "1rem",
              }}
            >
              <div className="form-group">
                <label>Provinsi *</label>
                <select
                  value={formData.pic_province_id}
                  onChange={handleProvinceChange}
                  required
                  disabled={isSubmitting}
                >
                  <option value="">Pilih Provinsi</option>
                  {provinces.map((prov) => (
                    <option key={prov.id} value={prov.id}>
                      {prov.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Kota/Kabupaten *</label>
                <select
                  value={formData.pic_city_id}
                  onChange={handleCityChange}
                  required
                  disabled={!formData.pic_province_id || isSubmitting}
                >
                  <option value="">Pilih Kota</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Kecamatan *</label>
                <select
                  value={formData.pic_district_id}
                  onChange={handleDistrictChange}
                  required
                  disabled={!formData.pic_city_id || isSubmitting}
                >
                  <option value="">Pilih Kecamatan</option>
                  {districts.map((dist) => (
                    <option key={dist.id} value={dist.id}>
                      {dist.name}
                    </option>
                  ))}
                </select>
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
              <label>Nomor KTP PIC *</label>
              <input
                type="text"
                name="pic_ktp_number"
                value={formData.pic_ktp_number}
                onChange={handleChange}
                required
                maxLength={16}
                placeholder="16 digit nomor KTP"
                disabled={isSubmitting}
              />
            </div>

            <div className="form-group">
              <label>Foto PIC * (JPG/PNG, Max: 2MB)</label>
              <input
                type="file"
                name="pic_photo"
                onChange={handleFileChange}
                accept="image/jpeg,image/png,image/jpg"
                required
                disabled={isSubmitting}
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
              <label>Foto/Scan KTP PIC * (JPG/PNG, Max: 2MB)</label>
              <input
                type="file"
                name="pic_ktp_file"
                onChange={handleFileChange}
                accept="image/jpeg,image/png,image/jpg"
                required
                disabled={isSubmitting}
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
          <div style={{ display: "flex", gap: "10px", marginTop: "1rem" }}>
            {/* Tombol Submit */}
            <button
              type="submit"
              className="btn btn-primary"
              style={{ flex: 1 }}
              disabled={isSubmitting}
            >
              {isSubmitting ? "Mengirim..." : "Registrasi Penjual"}
            </button>

            {/* Tombol Batal */}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/login")}
              style={{ flex: 1 }}
              disabled={isSubmitting}
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Register;
