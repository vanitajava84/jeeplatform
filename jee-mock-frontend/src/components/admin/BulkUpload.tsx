import { useState } from "react";

const API_URL = "http://localhost:8081";

function BulkUpload() {
    const [file, setFile] = useState<File | null>(null);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleUpload = async () => {
        if (!file) {
            setMessage("Please select a CSV file first.");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        setLoading(true);
        setMessage("");

        try {
            const response = await fetch(`${API_URL}/bulk-import/csv`, {
                method: "POST",
                body: formData
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "CSV upload failed.");
            }

            setMessage(
                `Import completed! Imported: ${result.importedQuestions}, Skipped: ${result.skippedQuestions}`
            );

            setFile(null);
        } catch (error) {
            setMessage(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={containerStyle}>
            <h2>Bulk Upload Questions</h2>

            <p>
                Upload a CSV file containing your JEE mock test questions.
            </p>

            <input
                type="file"
                accept=".csv,text/csv"
                onChange={e => {
                    setFile(e.target.files?.[0] || null);
                    setMessage("");
                }}
            />

            {file && (
                <p>Selected file: {file.name}</p>
            )}

            <button
                type="button"
                onClick={handleUpload}
                disabled={loading || !file}
                style={buttonStyle}
            >
                {loading ? "Uploading..." : "Upload Questions"}
            </button>

            {message && <p>{message}</p>}
        </div>
    );
}

const containerStyle: React.CSSProperties = {
    maxWidth: "750px",
    margin: "30px auto",
    padding: "25px",
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    boxShadow: "0 2px 12px rgba(0,0,0,0.08)"
};

const buttonStyle: React.CSSProperties = {
    display: "block",
    marginTop: "20px",
    padding: "12px 24px",
    backgroundColor: "#2563eb",
    color: "#ffffff",
    border: "none",
    borderRadius: "6px",
    cursor: "pointer"
};

export default BulkUpload;