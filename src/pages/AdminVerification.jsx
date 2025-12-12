import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import {
  getPendingStores,
  getStoreDetail,
  approveStore,
  rejectStore,
  getVerificationHistory,
} from "../services/api";

function AdminVerification() {
  const [activeTab, setActiveTab] = useState("pending");
  const [pendingStores, setPendingStores] = useState([]);
  const [verificationHistory, setVerificationHistory] = useState({
    approved: [],
    rejected: [],
  });
  const [selectedStore, setSelectedStore] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    if (activeTab === "pending") {
      fetchPendingStores();
    } else {
      fetchVerificationHistory();
    }
  }, [activeTab]);

  const fetchPendingStores = async () => {
    try {
      setLoading(true);
      const response = await getPendingStores();
      setPendingStores(response.data.data);
    } catch (error) {
      console.error("Error fetching pending stores:", error);
      toast.error("Gagal memuat data pending stores");
    } finally {
      setLoading(false);
    }
  };

  const fetchVerificationHistory = async () => {
    try {
      setLoading(true);
      const response = await getVerificationHistory();
      setVerificationHistory(response.data.data);
    } catch (error) {
      console.error("Error fetching verification history:", error);
      toast.error("Gagal memuat riwayat verifikasi");
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetail = async (storeId) => {
    try {
      const response = await getStoreDetail(storeId);
      setSelectedStore(response.data.data);
      setShowModal(true);
      setModalType("detail");
    } catch (error) {
      console.error("Error fetching store detail:", error);
      toast.error("Gagal memuat detail store");
    }
  };

  const handleApprove = (store) => {
    setSelectedStore(store);
    setModalType("approve");
    setShowModal(true);
  };

  const handleReject = (store) => {
    setSelectedStore(store);
    setModalType("reject");
    setRejectionReason("");
    setShowModal(true);
  };

  const confirmApprove = async () => {
    if (!selectedStore) return;

    try {
      setProcessing(true);
      await approveStore(selectedStore.id);
      toast.success("Store berhasil diapprove! Email telah dikirim ke seller.");
      setShowModal(false);
      fetchPendingStores();
    } catch (error) {
      console.error("Error approving store:", error);
      toast.error(error.response?.data?.message || "Gagal approve store");
    } finally {
      setProcessing(false);
    }
  };

  const confirmReject = async () => {
    if (!selectedStore || !rejectionReason.trim()) {
      toast.error("Alasan penolakan harus diisi");
      return;
    }

    try {
      setProcessing(true);
      await rejectStore(selectedStore.id, {
        rejection_reason: rejectionReason,
      });
      toast.success("Store berhasil ditolak! Email telah dikirim ke seller.");
      setShowModal(false);
      setRejectionReason("");
      fetchPendingStores();
    } catch (error) {
      console.error("Error rejecting store:", error);
      toast.error(error.response?.data?.message || "Gagal reject store");
    } finally {
      setProcessing(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "60vh",
        }}
      >
        <div className="loading">Memuat data...</div>
      </div>
    );
  }

  return (
    <div className="container" style={{ marginTop: "2rem" }}>
      <h1 style={{ marginBottom: "2rem" }}>✅ Verifikasi Seller</h1>

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          gap: "1rem",
          marginBottom: "2rem",
          borderBottom: "2px solid #e0e0e0",
        }}
      >
        <button
          onClick={() => setActiveTab("pending")}
          style={{
            padding: "0.75rem 2rem",
            border: "none",
            background: "none",
            borderBottom:
              activeTab === "pending" ? "3px solid #667eea" : "none",
            color: activeTab === "pending" ? "#667eea" : "#666",
            fontWeight: activeTab === "pending" ? "bold" : "normal",
            cursor: "pointer",
            fontSize: "1rem",
          }}
        >
          ⏳ Pending ({pendingStores.length})
        </button>
        <button
          onClick={() => setActiveTab("history")}
          style={{
            padding: "0.75rem 2rem",
            border: "none",
            background: "none",
            borderBottom:
              activeTab === "history" ? "3px solid #667eea" : "none",
            color: activeTab === "history" ? "#667eea" : "#666",
            fontWeight: activeTab === "history" ? "bold" : "normal",
            cursor: "pointer",
            fontSize: "1rem",
          }}
        >
          📋 Riwayat
        </button>
      </div>

      {/* Pending Stores Tab */}
      {activeTab === "pending" && (
        <div>
          {pendingStores.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "3rem",
                background: "#f5f5f5",
                borderRadius: "12px",
              }}
            >
              <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🎉</div>
              <h3>Tidak ada store yang menunggu verifikasi</h3>
              <p style={{ color: "#666" }}>
                Semua pendaftaran seller telah diverifikasi
              </p>
            </div>
          ) : (
            <div style={{ display: "grid", gap: "1.5rem" }}>
              {pendingStores.map((store) => (
                <div
                  key={store.id}
                  style={{
                    background: "white",
                    padding: "1.5rem",
                    borderRadius: "12px",
                    boxShadow: "0 3px 15px rgba(0,0,0,0.1)",
                    border: "2px solid #ffc107",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "1rem",
                    }}
                  >
                    <div>
                      <h3 style={{ margin: "0 0 0.5rem 0", color: "#667eea" }}>
                        🏪 {store.name}
                      </h3>
                      <p style={{ margin: "0.25rem 0", color: "#666" }}>
                        <strong>PIC:</strong> {store.pic_name}
                      </p>
                      <p style={{ margin: "0.25rem 0", color: "#666" }}>
                        <strong>Email:</strong> {store.pic_email}
                      </p>
                      <p style={{ margin: "0.25rem 0", color: "#666" }}>
                        <strong>Phone:</strong> {store.pic_phone}
                      </p>
                      <p style={{ margin: "0.25rem 0", color: "#666" }}>
                        <strong>Lokasi:</strong> {store.pic_city_name},{" "}
                        {store.pic_province_name}
                      </p>
                      <p
                        style={{
                          margin: "0.5rem 0 0 0",
                          fontSize: "0.85rem",
                          color: "#999",
                        }}
                      >
                        📅 Dikirim: {formatDate(store.created_at)}
                      </p>
                    </div>
                    <span
                      style={{
                        background: "#ffc107",
                        color: "white",
                        padding: "0.5rem 1rem",
                        borderRadius: "20px",
                        fontSize: "0.85rem",
                        fontWeight: "bold",
                      }}
                    >
                      ⏳ PENDING
                    </span>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      gap: "0.75rem",
                      marginTop: "1rem",
                    }}
                  >
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleViewDetail(store.id)}
                      style={{ flex: 1 }}
                    >
                      👁️ Lihat Detail
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleApprove(store)}
                      style={{
                        flex: 1,
                        background: "#4CAF50",
                        borderColor: "#4CAF50",
                      }}
                    >
                      ✅ Approve
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => handleReject(store)}
                      style={{
                        flex: 1,
                        background: "#f44336",
                        borderColor: "#f44336",
                      }}
                    >
                      ❌ Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* History Tab */}
      {activeTab === "history" && (
        <div style={{ display: "grid", gap: "2rem" }}>
          {/* Approved */}
          <div>
            <h3 style={{ color: "#4CAF50", marginBottom: "1rem" }}>
              ✅ Approved ({verificationHistory.approved.length})
            </h3>
            <div style={{ display: "grid", gap: "1rem" }}>
              {verificationHistory.approved.length === 0 ? (
                <p style={{ color: "#666", fontStyle: "italic" }}>
                  Belum ada store yang diapprove
                </p>
              ) : (
                verificationHistory.approved.map((store) => (
                  <div
                    key={store.id}
                    style={{
                      background: "white",
                      padding: "1rem",
                      borderRadius: "8px",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                      borderLeft: "4px solid #4CAF50",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <div>
                        <h4 style={{ margin: "0 0 0.5rem 0" }}>{store.name}</h4>
                        <p style={{ margin: "0.25rem 0", fontSize: "0.9rem" }}>
                          📧 {store.pic_email}
                        </p>
                        <p
                          style={{
                            margin: "0.5rem 0 0 0",
                            fontSize: "0.85rem",
                            color: "#666",
                          }}
                        >
                          ✅ Diapprove: {formatDate(store.verified_at)}
                        </p>
                        {store.verifier && (
                          <p
                            style={{
                              margin: "0.25rem 0 0 0",
                              fontSize: "0.85rem",
                              color: "#666",
                            }}
                          >
                            👤 Oleh: {store.verifier.name}
                          </p>
                        )}
                      </div>
                      <button
                        className="btn btn-secondary"
                        onClick={() => handleViewDetail(store.id)}
                        style={{ height: "fit-content" }}
                      >
                        👁️ Detail
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Rejected */}
          <div>
            <h3 style={{ color: "#f44336", marginBottom: "1rem" }}>
              ❌ Rejected ({verificationHistory.rejected.length})
            </h3>
            <div style={{ display: "grid", gap: "1rem" }}>
              {verificationHistory.rejected.length === 0 ? (
                <p style={{ color: "#666", fontStyle: "italic" }}>
                  Belum ada store yang direject
                </p>
              ) : (
                verificationHistory.rejected.map((store) => (
                  <div
                    key={store.id}
                    style={{
                      background: "white",
                      padding: "1rem",
                      borderRadius: "8px",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                      borderLeft: "4px solid #f44336",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <h4 style={{ margin: "0 0 0.5rem 0" }}>{store.name}</h4>
                        <p style={{ margin: "0.25rem 0", fontSize: "0.9rem" }}>
                          📧 {store.pic_email}
                        </p>
                        <p
                          style={{
                            margin: "0.5rem 0",
                            padding: "0.5rem",
                            background: "#ffebee",
                            borderRadius: "4px",
                            fontSize: "0.9rem",
                          }}
                        >
                          <strong>Alasan:</strong> {store.rejection_reason}
                        </p>
                        <p
                          style={{
                            margin: "0.5rem 0 0 0",
                            fontSize: "0.85rem",
                            color: "#666",
                          }}
                        >
                          ❌ Ditolak: {formatDate(store.verified_at)}
                        </p>
                        {store.verifier && (
                          <p
                            style={{
                              margin: "0.25rem 0 0 0",
                              fontSize: "0.85rem",
                              color: "#666",
                            }}
                          >
                            👤 Oleh: {store.verifier.name}
                          </p>
                        )}
                      </div>
                      <button
                        className="btn btn-secondary"
                        onClick={() => handleViewDetail(store.id)}
                        style={{ height: "fit-content" }}
                      >
                        👁️ Detail
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && selectedStore && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
            padding: "1rem",
          }}
          onClick={() => !processing && setShowModal(false)}
        >
          <div
            style={{
              background: "white",
              padding: "2rem",
              borderRadius: "12px",
              maxWidth: "600px",
              width: "100%",
              maxHeight: "90vh",
              overflow: "auto",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Detail */}
            {modalType === "detail" && (
              <>
                <h2 style={{ marginTop: 0 }}>Detail Store</h2>
                <div style={{ display: "grid", gap: "1rem" }}>
                  <div>
                    <strong>Nama Toko:</strong>
                    <p>{selectedStore.store?.name || selectedStore.name}</p>
                  </div>
                  <div>
                    <strong>Deskripsi:</strong>
                    <p>
                      {selectedStore.store?.description ||
                        selectedStore.description ||
                        "-"}
                    </p>
                  </div>
                  <div>
                    <strong>Nama PIC:</strong>
                    <p>
                      {selectedStore.store?.pic_name || selectedStore.pic_name}
                    </p>
                  </div>
                  <div>
                    <strong>Email PIC:</strong>
                    <p>
                      {selectedStore.store?.pic_email ||
                        selectedStore.pic_email}
                    </p>
                  </div>
                  <div>
                    <strong>Phone PIC:</strong>
                    <p>
                      {selectedStore.store?.pic_phone ||
                        selectedStore.pic_phone}
                    </p>
                  </div>
                  <div>
                    <strong>Alamat Lengkap:</strong>
                    <p>
                      {selectedStore.store?.pic_street ||
                        selectedStore.pic_street}
                      , RT {selectedStore.store?.pic_rt || selectedStore.pic_rt}
                      /RW {selectedStore.store?.pic_rw || selectedStore.pic_rw}
                      <br />
                      {selectedStore.store?.pic_kelurahan ||
                        selectedStore.pic_kelurahan}
                      ,{" "}
                      {selectedStore.store?.pic_district_name ||
                        selectedStore.pic_district_name}
                      <br />
                      {selectedStore.store?.pic_city_name ||
                        selectedStore.pic_city_name}
                      ,{" "}
                      {selectedStore.store?.pic_province_name ||
                        selectedStore.pic_province_name}
                    </p>
                  </div>
                  <div>
                    <strong>No. KTP:</strong>
                    <p>
                      {selectedStore.store?.pic_ktp_number ||
                        selectedStore.pic_ktp_number}
                    </p>
                  </div>

                  {/* Foto PIC */}
                  {(selectedStore.pic_photo_url ||
                    selectedStore.store?.pic_photo ||
                    selectedStore.pic_photo) && (
                    <div>
                      <strong>Foto PIC:</strong>
                      <img
                        src={
                          selectedStore.pic_photo_url ||
                          `http://localhost:8000/storage/${
                            selectedStore.store?.pic_photo ||
                            selectedStore.pic_photo
                          }`
                        }
                        alt="Foto PIC"
                        style={{
                          maxWidth: "100%",
                          marginTop: "0.5rem",
                          borderRadius: "8px",
                          border: "2px solid #ddd",
                        }}
                      />
                    </div>
                  )}

                  {/* Foto KTP */}
                  {(selectedStore.pic_ktp_url ||
                    selectedStore.store?.pic_ktp_file ||
                    selectedStore.pic_ktp_file) && (
                    <div>
                      <strong>Foto KTP:</strong>
                      <img
                        src={
                          selectedStore.pic_ktp_url ||
                          `http://localhost:8000/storage/${
                            selectedStore.store?.pic_ktp_file ||
                            selectedStore.pic_ktp_file
                          }`
                        }
                        alt="Foto KTP"
                        style={{
                          maxWidth: "100%",
                          marginTop: "0.5rem",
                          borderRadius: "8px",
                          border: "2px solid #ddd",
                        }}
                      />
                    </div>
                  )}
                </div>
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowModal(false)}
                  style={{ width: "100%", marginTop: "1.5rem" }}
                >
                  Tutup
                </button>
              </>
            )}

            {/* Modal Approve Confirmation */}
            {modalType === "approve" && (
              <>
                <h2 style={{ marginTop: 0, color: "#4CAF50" }}>
                  ✅ Konfirmasi Approve
                </h2>
                <p>
                  Apakah Anda yakin ingin <strong>APPROVE</strong> store{" "}
                  <strong>{selectedStore.name}</strong>?
                </p>
                <p style={{ color: "#666", fontSize: "0.9rem" }}>
                  Email berisi username dan password akan dikirim ke{" "}
                  <strong>{selectedStore.pic_email}</strong>
                </p>
                <div
                  style={{
                    display: "flex",
                    gap: "1rem",
                    marginTop: "1.5rem",
                  }}
                >
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                    style={{ flex: 1 }}
                    disabled={processing}
                  >
                    Batal
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={confirmApprove}
                    style={{
                      flex: 1,
                      background: "#4CAF50",
                      borderColor: "#4CAF50",
                    }}
                    disabled={processing}
                  >
                    {processing ? "Processing..." : "Ya, Approve"}
                  </button>
                </div>
              </>
            )}

            {/* Modal Reject Confirmation */}
            {modalType === "reject" && (
              <>
                <h2 style={{ marginTop: 0, color: "#f44336" }}>
                  ❌ Konfirmasi Reject
                </h2>
                <p>
                  Apakah Anda yakin ingin <strong>REJECT</strong> store{" "}
                  <strong>{selectedStore.name}</strong>?
                </p>
                <div className="form-group">
                  <label>
                    <strong>Alasan Penolakan *</strong>
                  </label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows="4"
                    placeholder="Tuliskan alasan mengapa store ini ditolak..."
                    required
                    disabled={processing}
                    style={{ width: "100%" }}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: "1rem",
                    marginTop: "1.5rem",
                  }}
                >
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowModal(false)}
                    style={{ flex: 1 }}
                    disabled={processing}
                  >
                    Batal
                  </button>
                  <button
                    className="btn btn-primary"
                    onClick={confirmReject}
                    style={{
                      flex: 1,
                      background: "#f44336",
                      borderColor: "#f44336",
                    }}
                    disabled={processing || !rejectionReason.trim()}
                  >
                    {processing ? "Processing..." : "Ya, Reject"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminVerification;
