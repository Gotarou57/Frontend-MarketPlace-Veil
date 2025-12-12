import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createProduct, getCategories } from "../services/api";
import { toast } from "react-toastify";

function AddProduct() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category_id: "",
    images: [],
  });

  const [previews, setPreviews] = useState([]);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await getCategories();
      setCategories(response.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);

    if (files.length === 0) return;

    // Validasi ukuran file (max 2MB per file)
    const maxSize = 2 * 1024 * 1024; // 2MB
    const oversizedFiles = files.filter((file) => file.size > maxSize);

    if (oversizedFiles.length > 0) {
      toast.error(`Beberapa file terlalu besar. Maksimal 2MB per file.`);
      return;
    }

    // Validasi total gambar (max 5)
    if (formData.images.length + files.length > 5) {
      toast.error("Maksimal 5 gambar per produk");
      return;
    }

    // Add new images
    const newImages = [...formData.images, ...files];
    setFormData({
      ...formData,
      images: newImages,
    });

    // Create previews
    const newPreviews = files.map((file) => ({
      url: URL.createObjectURL(file),
      name: file.name,
    }));

    setPreviews([...previews, ...newPreviews]);
  };

  const removeImage = (index) => {
    // Remove from formData
    const newImages = formData.images.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      images: newImages,
    });

    // Remove preview and revoke URL to free memory
    URL.revokeObjectURL(previews[index].url);
    const newPreviews = previews.filter((_, i) => i !== index);
    setPreviews(newPreviews);
  };

  const moveImage = (index, direction) => {
    const newImages = [...formData.images];
    const newPreviews = [...previews];

    const targetIndex = direction === "up" ? index - 1 : index + 1;

    // Swap images
    [newImages[index], newImages[targetIndex]] = [
      newImages[targetIndex],
      newImages[index],
    ];
    [newPreviews[index], newPreviews[targetIndex]] = [
      newPreviews[targetIndex],
      newPreviews[index],
    ];

    setFormData({ ...formData, images: newImages });
    setPreviews(newPreviews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.images.length === 0) {
      toast.error("Minimal 1 gambar produk harus diupload");
      return;
    }

    // BARU: Validasi tambahan
    if (!formData.minimal_pemesanan || formData.minimal_pemesanan < 1) {
      toast.error("Minimal pemesanan harus minimal 1");
      return;
    }

    if (!formData.berat_satuan || formData.berat_satuan < 1) {
      toast.error("Berat satuan harus diisi minimal 1 gram");
      return;
    }

    const data = new FormData();
    data.append("name", formData.name);
    data.append("description", formData.description);
    data.append("price", formData.price);
    data.append("stock", formData.stock);
    data.append("category_id", formData.category_id);
    data.append("minimal_pemesanan", formData.minimal_pemesanan); // BARU
    data.append("berat_satuan", formData.berat_satuan); // BARU
    data.append("kondisi", formData.kondisi); // BARU

    // Append multiple images
    formData.images.forEach((img, index) => {
      data.append("images[]", img);
      data.append(`display_order[${index}]`, index);
      data.append(`is_primary[${index}]`, index === 0 ? 1 : 0);
    });

    try {
      await createProduct(data);
      toast.success("Produk berhasil ditambahkan!");

      // Cleanup previews
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));

      navigate("/seller/dashboard");
    } catch (error) {
      const errorMsg = error.response?.data?.errors
        ? Object.values(error.response.data.errors).flat().join(", ")
        : error.response?.data?.message || "Gagal menambahkan produk";

      toast.error(errorMsg);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, []);

  return (
    <div className="form-container" style={{ maxWidth: "700px" }}>
      <h2>Tambah Produk Baru</h2>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Nama Produk *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Deskripsi *</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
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
            <label>Harga *</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
            />
          </div>

          <div className="form-group">
            <label>Stok *</label>
            <input
              type="number"
              name="stock"
              value={formData.stock}
              onChange={handleChange}
              min="0"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Kategori *</label>
          <select
            name="category_id"
            value={formData.category_id}
            onChange={handleChange}
            required
          >
            <option value="">Pilih Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        {/* BARU: 3 FIELD TAMBAHAN */}
        <div
          style={{
            background: "#fff3e0",
            padding: "1.5rem",
            borderRadius: "8px",
            marginBottom: "1rem",
            border: "2px solid #ff9800",
          }}
        >
          <h3
            style={{
              margin: "0 0 1rem 0",
              color: "#e65100",
              fontSize: "1.1rem",
            }}
          >
            📋 Informasi Tambahan Produk
          </h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "1rem",
            }}
          >
            <div className="form-group">
              <label>
                Minimal Pemesanan *
                <span
                  style={{
                    fontSize: "0.85rem",
                    color: "#666",
                    display: "block",
                  }}
                >
                  Jumlah minimum item yang harus dibeli
                </span>
              </label>
              <input
                type="number"
                name="minimal_pemesanan"
                value={formData.minimal_pemesanan}
                onChange={handleChange}
                min="1"
                required
                placeholder="Contoh: 1"
              />
            </div>

            <div className="form-group">
              <label>
                Berat Satuan (gram) *
                <span
                  style={{
                    fontSize: "0.85rem",
                    color: "#666",
                    display: "block",
                  }}
                >
                  Berat per item dalam gram
                </span>
              </label>
              <input
                type="number"
                name="berat_satuan"
                value={formData.berat_satuan}
                onChange={handleChange}
                min="1"
                required
                placeholder="Contoh: 500"
              />
              {formData.berat_satuan && formData.berat_satuan >= 1000 && (
                <small
                  style={{
                    color: "#667eea",
                    display: "block",
                    marginTop: "5px",
                  }}
                >
                  ≈ {(formData.berat_satuan / 1000).toFixed(2)} kg
                </small>
              )}
            </div>
          </div>

          <div className="form-group">
            <label>
              Kondisi Produk *
              <span
                style={{ fontSize: "0.85rem", color: "#666", display: "block" }}
              >
                Pilih kondisi produk yang dijual
              </span>
            </label>
            <select
              name="kondisi"
              value={formData.kondisi}
              onChange={handleChange}
              required
              style={{
                padding: "0.75rem",
                fontSize: "1rem",
                border: "2px solid #ddd",
                borderRadius: "6px",
              }}
            >
              <option value="Baru">🆕 Baru - Produk baru/segel</option>
              <option value="Bekas">
                ♻️ Bekas - Produk second/bekas pakai
              </option>
            </select>
          </div>
        </div>

        {/* MULTIPLE IMAGES UPLOAD */}
        <div className="form-group">
          <label>
            Gambar Produk *
            <span
              style={{ fontSize: "0.85rem", color: "#666", marginLeft: "8px" }}
            >
              (Min: 1, Max: 5 gambar | Max: 2MB per file)
            </span>
          </label>
          <input
            type="file"
            name="images"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            multiple
            onChange={handleImageChange}
            disabled={formData.images.length >= 5}
            style={{ marginBottom: "8px" }}
          />
          <small style={{ color: "#666", display: "block", marginTop: "5px" }}>
            📸 Gambar pertama akan menjadi gambar utama produk
          </small>
        </div>

        {/* PREVIEW GRID WITH CONTROLS */}
        {previews.length > 0 && (
          <div style={{ marginTop: "15px" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "10px",
              }}
            >
              <strong>Preview Gambar ({previews.length}/5)</strong>
              {previews.length > 0 && (
                <small style={{ color: "#666" }}>⭐ = Gambar Utama</small>
              )}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
                gap: "15px",
              }}
            >
              {previews.map((preview, index) => (
                <div
                  key={index}
                  style={{
                    position: "relative",
                    border:
                      index === 0 ? "3px solid #4CAF50" : "2px solid #ddd",
                    borderRadius: "8px",
                    overflow: "hidden",
                    backgroundColor: "#f9f9f9",
                  }}
                >
                  {/* Primary Badge */}
                  {index === 0 && (
                    <div
                      style={{
                        position: "absolute",
                        top: "5px",
                        left: "5px",
                        backgroundColor: "#4CAF50",
                        color: "white",
                        padding: "2px 8px",
                        borderRadius: "4px",
                        fontSize: "0.75rem",
                        fontWeight: "bold",
                        zIndex: 2,
                      }}
                    >
                      ⭐ Utama
                    </div>
                  )}

                  {/* Image */}
                  <img
                    src={preview.url}
                    alt={`Preview ${index + 1}`}
                    style={{
                      width: "100%",
                      height: "150px",
                      objectFit: "cover",
                    }}
                  />

                  {/* Controls */}
                  <div
                    style={{
                      padding: "8px",
                      backgroundColor: "white",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "5px",
                    }}
                  >
                    {/* Order Controls */}
                    <div style={{ display: "flex", gap: "3px" }}>
                      <button
                        type="button"
                        onClick={() => moveImage(index, "up")}
                        disabled={index === 0}
                        style={{
                          padding: "4px 8px",
                          fontSize: "0.75rem",
                          backgroundColor: index === 0 ? "#e0e0e0" : "#2196F3",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: index === 0 ? "not-allowed" : "pointer",
                        }}
                        title="Pindah ke kiri"
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(index, "down")}
                        disabled={index === previews.length - 1}
                        style={{
                          padding: "4px 8px",
                          fontSize: "0.75rem",
                          backgroundColor:
                            index === previews.length - 1
                              ? "#e0e0e0"
                              : "#2196F3",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor:
                            index === previews.length - 1
                              ? "not-allowed"
                              : "pointer",
                        }}
                        title="Pindah ke kanan"
                      >
                        →
                      </button>
                    </div>

                    {/* Delete Button */}
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      style={{
                        padding: "4px 8px",
                        fontSize: "0.75rem",
                        backgroundColor: "#f44336",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                      title="Hapus gambar"
                    >
                      🗑️
                    </button>
                  </div>

                  {/* Image Name */}
                  <div
                    style={{
                      padding: "5px 8px",
                      fontSize: "0.7rem",
                      color: "#666",
                      backgroundColor: "#f5f5f5",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {preview.name}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: "flex", gap: "1rem", marginTop: "25px" }}>
          <button
            type="submit"
            className="btn btn-primary"
            style={{ flex: 1 }}
            disabled={formData.images.length === 0}
          >
            Tambah Produk
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            style={{ flex: 1 }}
            onClick={() => {
              // Cleanup previews before navigate
              previews.forEach((preview) => URL.revokeObjectURL(preview.url));
              navigate("/seller/dashboard");
            }}
          >
            Batal
          </button>
        </div>
      </form>
    </div>
  );
}

export default AddProduct;
