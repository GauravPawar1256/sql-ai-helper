
import { useRef, useState } from "react";
import {
  Sparkles,
  Database,
  Code2,
  Copy,
  Upload,
  FileSpreadsheet,
  CheckCircle,
  XCircle,
  Loader2,
  ArrowRight,
  Table2,
  BarChart3,
  Lightbulb,
} from "lucide-react";

import { generateSQL, uploadDataset } from "../services/api";
import ChartDisplay from "../components/ChartDisplay";
import "../App.css";

function Dashboard() {
  const fileInputRef = useRef(null);

  const [datasetInfo, setDatasetInfo] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const [question, setQuestion] = useState("");
  const [sql, setSql] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [validation, setValidation] = useState(null);
  const [queryResults, setQueryResults] = useState(null);

  // ==============================
  // DATASET UPLOAD
  // ==============================

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      setUploading(true);
      setUploadError("");
      setError("");
      setDatasetInfo(null);
      setQueryResults(null);
      setSql("");
      setExplanation("");
      setValidation(null);

      const data = await uploadDataset(file);

      console.log("UPLOAD API RESPONSE:", data);

      if (!data?.success) {
        throw new Error(data?.message || "Dataset upload failed.");
      }

      // Read dataset information from the API response
      const info = data.dataset;

      if (!info) {
        throw new Error(
          "Dataset information not found in API response."
        );
      }

      setDatasetInfo({
        ...info,
        filename: info.filename || file.name,
      });

    } catch (err) {
      setUploadError(
        err.response?.data?.detail ||
          err.message ||
          "Unable to upload dataset."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  // ==============================
  // GENERATE SQL
  // ==============================

  const handleGenerate = async () => {
    if (!datasetInfo) {
      setError("Please upload a dataset first.");
      return;
    }

    if (!question.trim()) {
      setError("Please enter your question.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSql("");
      setExplanation("");
      setValidation(null);
      setQueryResults(null);

      const data = await generateSQL(question.trim());

      if (!data?.success) {
        setError(data?.message || "SQL generation failed.");
        return;
      }

      if (!data.relevant) {
        setError(
          data.message ||
            "Your question cannot be answered using this dataset."
        );
        return;
      }

      if (!data.sql_query) {
        setError(data.message || "Unable to generate SQL.");
        return;
      }

      setSql(data.sql_query);
      setExplanation(data.explanation || "");
      setValidation(data.validation || null);

      if (data.execution?.success) {
        setQueryResults(data.execution);
      } else {
        setError(
          data.execution?.message ||
            "SQL was generated, but execution did not succeed."
        );
      }

    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.message ||
          "Unable to generate SQL. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // COPY SQL
  // ==============================

  const copySQL = async () => {
    if (!sql) return;

    try {
      await navigator.clipboard.writeText(sql);
    } catch {
      setError("Unable to copy SQL query.");
    }
  };

  // ==============================
  // MISSING VALUES
  // ==============================

  const missingValues = datasetInfo?.missing_values
    ? Object.values(datasetInfo.missing_values).reduce(
        (sum, value) => sum + Number(value || 0),
        0
      )
    : 0;

  // ==============================
  // HEADER
  // ==============================

  const renderHeader = () => (
    <header className="topbar">
      <div>
        <span className="breadcrumb">Workspace / </span>
        <strong>Ask Your Data</strong>
      </div>

      <div className="online-status">
        <span />
        API Ready
      </div>
    </header>
  );

  // ==============================
  // WELCOME SECTION
  // ==============================

  const renderWelcome = () => (
    <section className="welcome-section">
      <div>
        <div className="welcome-tag">
          <Sparkles size={15} />
          AI DATA ANALYSIS ASSISTANT
        </div>

        <h1>
          Explore your data with <span>QueryAI</span>
        </h1>

        <p>
          Upload a dataset, ask a question in plain English, and get a validated
          SQL query with real results and visualizations.
        </p>
      </div>
    </section>
  );

  // ==============================
  // DATASET UPLOAD SECTION
  // ==============================

  const renderDatasetUpload = () => (
    <section className="generator-card">
      <div className="section-heading">
        <div>
          <div className="heading-icon">
            <Upload size={20} />
          </div>

          <div>
            <h2>Dataset</h2>
            <p>Upload a CSV or Excel file to begin your analysis.</p>
          </div>
        </div>

        {datasetInfo && (
          <span className="model-badge">
            <span />
            Dataset ready
          </span>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".csv,.xlsx,.xls"
        onChange={handleUpload}
        style={{ display: "none" }}
      />

      <div className="upload-area">
        <div className="upload-icon">
          <FileSpreadsheet size={26} />
        </div>

        <div className="upload-copy">
          <strong>
            {datasetInfo?.filename || "Upload your dataset"}
          </strong>

          <p>Supported formats: CSV, XLSX and XLS</p>
        </div>

        <button
          className="generate-button"
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? (
            <Loader2 size={17} />
          ) : (
            <Upload size={17} />
          )}

          {uploading
            ? "Uploading..."
            : datasetInfo
              ? "Replace Dataset"
              : "Choose File"}
        </button>
      </div>

      {uploadError && (
        <p className="error-message">{uploadError}</p>
      )}

      {datasetInfo && (
        <div className="dataset-details">
          <div className="dataset-success">
            <CheckCircle size={18} />
            <span>Dataset uploaded successfully</span>
          </div>

          {/* DATASET STATISTICS */}

          <div className="stats-grid">
            <div className="stat-card">
              <span>Total Rows</span>
              <h3>{datasetInfo.total_rows ?? 0}</h3>
            </div>

            <div className="stat-card">
              <span>Total Columns</span>
              <h3>
                {datasetInfo.total_columns ??
                  datasetInfo.columns?.length ??
                  0}
              </h3>
            </div>

            <div className="stat-card">
              <span>Missing Values</span>
              <h3>{missingValues}</h3>
            </div>
          </div>

          {/* AVAILABLE COLUMNS */}

          {datasetInfo.columns?.length > 0 && (
            <div className="dataset-columns">
              <strong>Available Columns</strong>

              <div className="column-list">
                {datasetInfo.columns.map((column) => (
                  <span key={column} className="model-badge">
                    {column}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* DATASET PREVIEW */}

          {datasetInfo.preview?.length > 0 && (
            <div className="results-table-wrapper dataset-preview">
              <div className="table-title">
                Dataset Preview
              </div>

              <table className="results-table">
                <thead>
                  <tr>
                    {Object.keys(datasetInfo.preview[0]).map(
                      (column) => (
                        <th key={column}>{column}</th>
                      )
                    )}
                  </tr>
                </thead>

                <tbody>
                  {datasetInfo.preview.slice(0, 5).map(
                    (row, index) => (
                      <tr key={index}>
                        {Object.keys(datasetInfo.preview[0]).map(
                          (column) => (
                            <td key={column}>
                              {row[column] == null
                                ? "NULL"
                                : String(row[column])}
                            </td>
                          )
                        )}
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );

  // ==============================
  // ASK YOUR DATA
  // ==============================

  const renderQuestionPanel = () => (
    <section className="generator-card">
      <div className="section-heading">
        <div>
          <div className="heading-icon">
            <Sparkles size={20} />
          </div>

          <div>
            <h2>Ask Your Data</h2>
            <p>
              Describe the analysis you need using everyday language.
            </p>
          </div>
        </div>

        <span className="model-badge">
          <span />
          Gemini AI
        </span>
      </div>

      <label className="input-label" htmlFor="data-question">
        YOUR QUESTION
      </label>

      <textarea
        id="data-question"
        value={question}
        onChange={(event) => {
          setQuestion(event.target.value);
          setError("");
        }}
        placeholder="Example: What is the average exam_marks?"
        rows={4}
      />

      {error && (
        <p className="error-message">{error}</p>
      )}

      <div className="generator-footer">
        <span>Natural language to SQL</span>

        <button
          className="generate-button"
          type="button"
          onClick={handleGenerate}
          disabled={loading || !datasetInfo}
        >
          {loading ? (
            <Loader2 size={17} />
          ) : (
            <Sparkles size={17} />
          )}

          {loading ? "Processing..." : "Generate & Execute"}

          {!loading && <ArrowRight size={16} />}
        </button>
      </div>

      {!datasetInfo && (
        <p className="helper-message">
          Upload a dataset above to enable SQL generation.
        </p>
      )}
    </section>
  );

  // ==============================
  // GENERATED SQL RESULT
  // ==============================

  const renderSQLResult = () => (
    <section className="output-card">
      <div className="output-heading">
        <div>
          <h2>
            <Code2 size={19} />
            Generated SQL
          </h2>

          <p>
            Generated by Gemini and checked by your SQL validator.
          </p>
        </div>

        <button
          className="copy-button"
          type="button"
          onClick={copySQL}
          disabled={!sql}
        >
          <Copy size={15} />
          Copy SQL
        </button>
      </div>

      <div className="code-editor">
        <div className="editor-top">
          <div className="window-dots">
            <i />
            <i />
            <i />
          </div>

          <span>query.sql</span>
          <span className="mysql-label">SQLITE</span>
        </div>

        <textarea
          className="sql-code"
          value={sql}
          readOnly
          placeholder="Your generated SQL query will appear here..."
          spellCheck="false"
        />
      </div>

      {validation && (
        <div className="validation-message">
          {validation.valid ? (
            <p className="success-message">
              <CheckCircle size={16} />
              {validation.message}
            </p>
          ) : (
            <p className="error-message">
              <XCircle size={16} />
              {validation.message}
            </p>
          )}
        </div>
      )}

      {explanation && (
        <div className="sql-explanation">
          <strong>SQL Explanation</strong>
          <p>{explanation}</p>
        </div>
      )}
    </section>
  );

  // ==============================
  // QUERY RESULTS & VISUALIZATION
  // ==============================

  const renderResults = () => (
    <section className="history-card">
      <div className="history-heading">
        <div>
          <h2>
            <Table2 size={19} />
            Query Results
          </h2>

          <p>Actual output returned by SQLite.</p>
        </div>

        {queryResults && (
          <span className="result-count">
            {queryResults.row_count ??
              queryResults.rows?.length ??
              0}{" "}
            rows
          </span>
        )}
      </div>

      {queryResults ? (
        <>
          {queryResults.truncated && (
            <p className="helper-message">
              Showing the first 1000 rows.
            </p>
          )}

          {queryResults.columns?.length > 0 &&
          queryResults.rows?.length > 0 ? (
            <div className="results-table-wrapper query-results-scroll">
              <table className="results-table">
                <thead>
                  <tr>
                    {queryResults.columns.map((column) => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {queryResults.rows.map((row, index) => (
                    <tr key={index}>
                      {queryResults.columns.map((column) => (
                        <td key={column}>
                          {row[column] == null
                            ? "NULL"
                            : String(row[column])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state">
              <Database size={30} />
              <p>
                Query executed, but no rows were returned.
              </p>
            </div>
          )}

          {queryResults.rows?.length > 0 &&
            queryResults.columns?.length > 0 && (
              <div className="visualization-section">
                <div className="subsection-heading">
                  <BarChart3 size={18} />
                  <h3>Visualization</h3>
                </div>

                <ChartDisplay
                  columns={queryResults.columns}
                  rows={queryResults.rows}
                />
              </div>
            )}
        </>
      ) : (
        <div className="empty-state">
          <Database size={30} />
          <p>
            Your SQL results will appear here after execution.
          </p>
        </div>
      )}
    </section>
  );

  // ==============================
  // MAIN DASHBOARD
  // ==============================

  return (
    <div className="app-layout no-sidebar">
      <main className="main-content no-sidebar-content">
        {renderHeader()}

        <section className="dashboard-content">
          {renderWelcome()}

          {renderDatasetUpload()}

          {renderQuestionPanel()}

          {(sql || validation || explanation) &&
            renderSQLResult()}

          {renderResults()}

          {/* AI INSIGHTS - PHASE 3 */}

          {/* <section className="generator-card insights-preview">
            <div className="section-heading">
              <div>
                <div className="heading-icon">
                  <Lightbulb size={20} />
                </div>

                <div>
                  <h2>AI Insights</h2>
                  <p>
                    Business insights based on your query results.
                  </p>
                </div>
              </div>

              <span className="coming-soon-badge">
                PHASE 3
              </span>
            </div>

            <div className="empty-state">
              <Sparkles size={27} />
              <p>
                AI-powered summaries and recommendations are coming next.
              </p>
            </div>
          </section> */}

          {/* FOOTER */}

          <footer className="footer">
            <span>QueryAI © 2026</span>
            <span>Devloped By Gaurav</span>
            <span>React · FastAPI · Gemini · SQLite</span>
          </footer>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
