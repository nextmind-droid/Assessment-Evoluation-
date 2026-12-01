
import React, { useEffect, useState } from "react";
import EvaluateSubmission from "./EvaluateSubmission";

function AnonymousSubmissions({ onBack }) {
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [message, setMessage] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewName, setPreviewName] = useState("");

  // Generate a unique token for submissions that do not have one
  const generateToken = () => {
    const uniqueId =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

    return `AAES-${uniqueId}`;
  };

  const loadSubmissions = () => {
    const saved = JSON.parse(
      localStorage.getItem("submissions") || "[]"
    );

    const updated = saved.map((item) => ({
      ...item,
      anonymousToken: item.anonymousToken || generateToken()
    }));

    localStorage.setItem("submissions", JSON.stringify(updated));
    setSubmissions(updated);
  };

  useEffect(() => {
    loadSubmissions();
  }, []);

  // Remove temporary preview URL when the preview is closed or changed
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const getSubmissionFile = (submission, onSuccess) => {
    const request = indexedDB.open("AAESDatabase", 1);

    request.onsuccess = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains("submissionFiles")) {
        setMessage("Submission file storage was not found.");
        db.close();
        return;
      }

      const transaction = db.transaction(
        "submissionFiles",
        "readonly"
      );

      const getRequest = transaction
        .objectStore("submissionFiles")
        .get(submission.id);

      getRequest.onsuccess = () => {
        const file = getRequest.result;
        db.close();

        if (!file) {
          setMessage("File not found in browser storage.");
          return;
        }

        onSuccess(file);
      };

      getRequest.onerror = () => {
        setMessage("Unable to access the submitted file.");
        db.close();
      };
    };

    request.onerror = () => {
      setMessage("Unable to access submitted files.");
    };
  };

  const handleDownload = (submission) => {
    setMessage("");

    getSubmissionFile(submission, (file) => {
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");

      link.href = url;
      link.download = submission.fileName || "submission-file";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMessage("File downloaded successfully!");
    });
  };

  const handlePreview = (submission) => {
    setMessage("");

    const fileName = submission.fileName || "";
    const isPdf = fileName.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setMessage("Preview is available only for PDF files.");
      return;
    }

    getSubmissionFile(submission, (file) => {
      const url = URL.createObjectURL(file);
      setPreviewName(fileName);
      setPreviewUrl(url);
      setMessage("");
    });
  };

  const closePreview = () => {
    setPreviewUrl("");
    setPreviewName("");
  };

  const pendingCount = submissions.filter(
    (item) => item.status !== "Evaluated"
  ).length;

  if (selectedSubmission) {
    return (
      <EvaluateSubmission
        submission={selectedSubmission}
        onBack={() => {
          setSelectedSubmission(null);
          loadSubmissions();
        }}
      />
    );
  }

  return (
    <div className="dashboard">
      <button onClick={onBack}>
        ← Back to Faculty Dashboard
      </button>

      <h1>Anonymous Submissions</h1>
      <p>Review submissions using anonymous identification tokens.</p>

      <div className="dashboard-cards">
        <div className="card">
          <h3>Total Submissions</h3>
          <h2>{submissions.length}</h2>
        </div>

        <div className="card">
          <h3>Pending Evaluation</h3>
          <h2>{pendingCount}</h2>
        </div>

        <div className="card">
          <h3>Completed Evaluations</h3>
          <h2>{submissions.length - pendingCount}</h2>
        </div>
      </div>

      {message && (
        <p style={{ color: "#5b21b6", margin: "15px 0" }}>
          {message}
        </p>
      )}

      <h2>Submitted Assignments</h2>

      {submissions.length === 0 ? (
        <p>No student submissions available yet.</p>
      ) : (
        <div>
          {submissions.map((item, index) => (
            <div className="card" key={item.id || index}>
              <h3>Submission #{index + 1}</h3>

              <p>
                <b>Anonymous Token:</b>{" "}
                <span style={{ color: "#5b21b6", fontWeight: "bold" }}>
                  {item.anonymousToken}
                </span>
              </p>

              <p>
                <b>Assignment:</b> {item.assignmentTitle || "Not specified"}
              </p>

              <p>
                <b>File:</b> {item.fileName || "Submitted file"}
              </p>

              <p>
                <b>Submitted At:</b> {item.submittedAt || "Not specified"}
              </p>

              <p>
                <b>Status:</b> {item.status || "Submitted"}
              </p>

              <button onClick={() => handlePreview(item)}>
                Preview PDF
              </button>

              <button
                onClick={() => handleDownload(item)}
                style={{ marginLeft: "10px" }}
              >
                Download Assignment
              </button>

              {item.status === "Evaluated" ? (
                <p style={{ color: "green", marginTop: "12px" }}>
                  Evaluation Completed
                </p>
              ) : (
                <button
                  onClick={() => setSelectedSubmission(item)}
                  style={{ marginLeft: "10px" }}
                >
                  Evaluate Assignment
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {previewUrl && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0, 0, 0, 0.75)",
            zIndex: 1000,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            padding: "20px"
          }}
        >
          <div
            style={{
              background: "white",
              width: "95%",
              maxWidth: "1000px",
              height: "90vh",
              borderRadius: "12px",
              padding: "15px",
              display: "flex",
              flexDirection: "column",
              gap: "12px"
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px"
              }}
            >
              <h3 style={{ margin: 0, overflowWrap: "anywhere" }}>
                {previewName}
              </h3>

              <button onClick={closePreview}>
                Close Preview ✕
              </button>
            </div>

            <iframe
              src={previewUrl}
              title="PDF Submission Preview"
              style={{
                width: "100%",
                flex: 1,
                border: "1px solid #ddd",
                borderRadius: "8px"
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default AnonymousSubmissions;
